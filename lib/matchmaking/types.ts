export type Gender = "male" | "female" | "unspecified";
export type PreferredGender = "male" | "female" | "any";
export type QueueStatus = "waiting" | "matched";

export interface WaitingUser {
  socketId: string;
  sessionId: string;
  gender: Gender;
  preferredGender: PreferredGender;
  joinedAt: number;
  status: QueueStatus;
  blockedSessionIds: Set<string>;
  countryCode?: string | null;
  countryName?: string | null;
}

export interface MatchPair {
  a: WaitingUser;
  b: WaitingUser;
}

export interface MatchmakingService {
  enqueue(user: Omit<WaitingUser, "status">): WaitingUser;
  dequeueBySocket(socketId: string): WaitingUser | undefined;
  dequeueBySession(sessionId: string): WaitingUser | undefined;
  getBySocket(socketId: string): WaitingUser | undefined;
  getBySession(sessionId: string): WaitingUser | undefined;
  size(): number;
  tryMatch(now?: number): MatchPair | null;
  drainMatches(now?: number): MatchPair[];
}

export function prefersPartner(
  user: Pick<WaitingUser, "preferredGender" | "joinedAt">,
  partnerGender: Gender,
  now: number,
  fallbackMs: number,
): boolean {
  if (user.preferredGender === "any") return true;
  if (partnerGender === user.preferredGender) return true;
  return now - user.joinedAt >= fallbackMs;
}

export function isBlockedPair(a: WaitingUser, b: WaitingUser): boolean {
  return (
    a.blockedSessionIds.has(b.sessionId) ||
    b.blockedSessionIds.has(a.sessionId)
  );
}

export function areCompatible(
  a: WaitingUser,
  b: WaitingUser,
  now: number,
  fallbackMs: number,
): boolean {
  if (a.socketId === b.socketId) return false;
  if (a.sessionId === b.sessionId) return false;
  if (a.status !== "waiting" || b.status !== "waiting") return false;
  if (isBlockedPair(a, b)) return false;
  return (
    prefersPartner(a, b.gender, now, fallbackMs) &&
    prefersPartner(b, a.gender, now, fallbackMs)
  );
}
