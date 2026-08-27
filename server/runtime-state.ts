import { InMemoryMatchmakingService } from "./matchmaking-service";
import { SessionManager } from "./session-manager";
import { getMatchFallbackSeconds } from "./runtime-config";

type RuntimeState = {
  matchmaking: InMemoryMatchmakingService;
  sessions: SessionManager;
  rooms: Map<string, string>;
};

const g = globalThis as typeof globalThis & { __aetherRuntime?: RuntimeState };

export function getRuntimeState(): RuntimeState {
  if (!g.__aetherRuntime) {
    g.__aetherRuntime = {
      matchmaking: new InMemoryMatchmakingService({
        fallbackMs: getMatchFallbackSeconds() * 1000,
      }),
      sessions: new SessionManager(),
      rooms: new Map<string, string>(),
    };
  }
  return g.__aetherRuntime;
}

export function getOnlineCount() {
  return getRuntimeState().sessions.onlineCount();
}
