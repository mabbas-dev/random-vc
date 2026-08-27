import {
  areCompatible,
  type MatchPair,
  type MatchmakingService,
  type WaitingUser,
} from "../lib/matchmaking/types";

export interface InMemoryMatchmakingOptions {
  fallbackMs: number;
  now?: () => number;
}

/**
 * In-process matchmaking queue.
 *
 * Isolated behind MatchmakingService so it can later be swapped for a
 * PostgreSQL-backed or otherwise distributed implementation without
 * changing socket handlers.
 */
export class InMemoryMatchmakingService implements MatchmakingService {
  private readonly bySocket = new Map<string, WaitingUser>();
  private readonly bySession = new Map<string, WaitingUser>();
  private fallbackMs: number;
  private readonly nowFn: () => number;

  constructor(options: InMemoryMatchmakingOptions) {
    this.fallbackMs = options.fallbackMs;
    this.nowFn = options.now ?? (() => Date.now());
  }

  setFallbackMs(ms: number) {
    this.fallbackMs = Math.max(0, ms);
  }

  getFallbackMs() {
    return this.fallbackMs;
  }

  enqueue(user: Omit<WaitingUser, "status">): WaitingUser {
    this.dequeueBySocket(user.socketId);
    this.dequeueBySession(user.sessionId);

    const waiting: WaitingUser = { ...user, status: "waiting" };
    this.bySocket.set(waiting.socketId, waiting);
    this.bySession.set(waiting.sessionId, waiting);
    return waiting;
  }

  dequeueBySocket(socketId: string): WaitingUser | undefined {
    const user = this.bySocket.get(socketId);
    if (!user) return undefined;
    this.bySocket.delete(user.socketId);
    this.bySession.delete(user.sessionId);
    return user;
  }

  dequeueBySession(sessionId: string): WaitingUser | undefined {
    const user = this.bySession.get(sessionId);
    if (!user) return undefined;
    this.bySocket.delete(user.socketId);
    this.bySession.delete(user.sessionId);
    return user;
  }

  getBySocket(socketId: string): WaitingUser | undefined {
    return this.bySocket.get(socketId);
  }

  getBySession(sessionId: string): WaitingUser | undefined {
    return this.bySession.get(sessionId);
  }

  size(): number {
    return this.bySocket.size;
  }

  tryMatch(now: number = this.nowFn()): MatchPair | null {
    const waiting = [...this.bySocket.values()].filter(
      (u) => u.status === "waiting",
    );

    waiting.sort((a, b) => a.joinedAt - b.joinedAt);

    for (let i = 0; i < waiting.length; i++) {
      const a = waiting[i];
      if (a.status !== "waiting") continue;

      let fallbackPartner: WaitingUser | undefined;

      for (let j = i + 1; j < waiting.length; j++) {
        const b = waiting[j];
        if (b.status !== "waiting") continue;
        if (!areCompatible(a, b, now, this.fallbackMs)) continue;

        const preferred =
          (a.preferredGender === "any" || b.gender === a.preferredGender) &&
          (b.preferredGender === "any" || a.gender === b.preferredGender);

        if (preferred) {
          return this.markMatched(a, b);
        }

        fallbackPartner ??= b;
      }

      if (fallbackPartner) {
        return this.markMatched(a, fallbackPartner);
      }
    }

    return null;
  }

  drainMatches(now: number = this.nowFn()): MatchPair[] {
    const matches: MatchPair[] = [];
    let pair = this.tryMatch(now);
    while (pair) {
      matches.push(pair);
      pair = this.tryMatch(now);
    }
    return matches;
  }

  private markMatched(a: WaitingUser, b: WaitingUser): MatchPair {
    a.status = "matched";
    b.status = "matched";
    this.bySocket.delete(a.socketId);
    this.bySocket.delete(b.socketId);
    this.bySession.delete(a.sessionId);
    this.bySession.delete(b.sessionId);
    return { a, b };
  }
}
