export class SessionManager {
  private readonly socketsBySession = new Map<string, Set<string>>();
  private readonly sessionBySocket = new Map<string, string>();

  register(sessionId: string, socketId: string): string | undefined {
    const previous = this.sessionBySocket.get(socketId);
    if (previous && previous !== sessionId) {
      this.unregister(socketId);
    }

    const existing = this.socketsBySession.get(sessionId);
    let displaced: string | undefined;

    if (existing && existing.size > 0) {
      const [first] = existing;
      displaced = first;
      this.unregister(first);
    }

    const set = this.socketsBySession.get(sessionId) ?? new Set<string>();
    set.add(socketId);
    this.socketsBySession.set(sessionId, set);
    this.sessionBySocket.set(socketId, sessionId);
    return displaced;
  }

  unregister(socketId: string): string | undefined {
    const sessionId = this.sessionBySocket.get(socketId);
    if (!sessionId) return undefined;
    this.sessionBySocket.delete(socketId);
    const set = this.socketsBySession.get(sessionId);
    if (set) {
      set.delete(socketId);
      if (set.size === 0) this.socketsBySession.delete(sessionId);
    }
    return sessionId;
  }

  getSession(socketId: string): string | undefined {
    return this.sessionBySocket.get(socketId);
  }

  getSocket(sessionId: string): string | undefined {
    const set = this.socketsBySession.get(sessionId);
    if (!set) return undefined;
    const [first] = set;
    return first;
  }

  hasSession(sessionId: string): boolean {
    return (this.socketsBySession.get(sessionId)?.size ?? 0) > 0;
  }

  onlineCount(): number {
    return this.socketsBySession.size;
  }
}
