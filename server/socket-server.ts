import type { Server, Socket } from "socket.io";
import { verifyUserSessionToken, parseCookieHeader, USER_COOKIE } from "../lib/auth";
import { getRuntimeState } from "./runtime-state";
import { getMatchFallbackSeconds, getMaintenanceMode } from "./runtime-config";
import { getBlockedSessionIds, getSessionLocation, isSessionBanned, touchSession } from "./moderation";
import { joinQueueLimiter, signalLimiter, skipLimiter } from "../lib/rate-limit";
import { queueJoinSchema, sdpSchema } from "../lib/validation";
import type { Gender, PreferredGender } from "../lib/matchmaking/types";
import { getSocketClientIp } from "../lib/geo";
import { rememberSessionCountry } from "../lib/session-geo";

let matchTimer: NodeJS.Timeout | null = null;
let ioRef: Server | null = null;

export function getMatchmaking() {
  return getRuntimeState().matchmaking;
}

export function getSessionManager() {
  return getRuntimeState().sessions;
}

export function getOnlineCount() {
  return getRuntimeState().sessions.onlineCount();
}

function emitOnlineCount() {
  const count = getRuntimeState().sessions.onlineCount();
  ioRef?.emit("online:count", { count });
  ioRef?.of("/public").emit("online:count", { count });
}

function partnerOf(socketId: string): string | undefined {
  return getRuntimeState().rooms.get(socketId);
}

function unlink(socketId: string): string | undefined {
  const rooms = getRuntimeState().rooms;
  const partner = rooms.get(socketId);
  rooms.delete(socketId);
  if (partner) rooms.delete(partner);
  return partner;
}

function link(a: string, b: string) {
  const rooms = getRuntimeState().rooms;
  rooms.set(a, b);
  rooms.set(b, a);
}

function broadcastMatches() {
  const io = ioRef;
  if (!io) return;
  const { matchmaking } = getRuntimeState();
  matchmaking.setFallbackMs(getMatchFallbackSeconds() * 1000);
  const pairs = matchmaking.drainMatches();
  for (const { a, b } of pairs) {
    link(a.socketId, b.socketId);
    io.to(a.socketId).emit("match:found", {
      partnerSessionId: b.sessionId,
      role: "offerer",
      countryCode: b.countryCode || null,
      countryName: b.countryName || null,
    });
    io.to(b.socketId).emit("match:found", {
      partnerSessionId: a.sessionId,
      role: "answerer",
      countryCode: a.countryCode || null,
      countryName: a.countryName || null,
    });
  }
}

async function authenticateSocket(socket: Socket): Promise<string | null> {
  const authToken =
    typeof socket.handshake.auth?.token === "string" ? socket.handshake.auth.token : undefined;
  const header = socket.handshake.headers.cookie;
  const token = authToken || parseCookieHeader(header, USER_COOKIE);
  if (!token) return null;
  try {
    const session = await verifyUserSessionToken(token);
    return session?.sessionId ?? null;
  } catch {
    return null;
  }
}

export function attachSocketServer(io: Server) {
  ioRef = io;
  const { matchmaking, sessions } = getRuntimeState();

  if (matchTimer) clearInterval(matchTimer);
  matchTimer = setInterval(() => broadcastMatches(), 500);

  io.of("/public").on("connection", (socket) => {
    socket.emit("online:count", { count: sessions.onlineCount() });
  });

  io.use(async (socket, next) => {
    const sessionId = await authenticateSocket(socket);
    if (!sessionId) {
      next(new Error("unauthorized"));
      return;
    }
    if (await isSessionBanned(sessionId)) {
      next(new Error("banned"));
      return;
    }
    socket.data.sessionId = sessionId;
    next();
  });

  io.on("connection", async (socket) => {
    const sessionId = socket.data.sessionId as string;
    const displaced = sessions.register(sessionId, socket.id);
    if (displaced) {
      const leftover = unlink(displaced);
      if (leftover) {
        io.to(leftover).emit("match:ended", { reason: "partner_disconnected" });
      }
      matchmaking.dequeueBySocket(displaced);
      io.to(displaced).emit("session:replaced");
      io.sockets.sockets.get(displaced)?.disconnect(true);
    }

    const ip = getSocketClientIp(socket.handshake);
    rememberSessionCountry({ sessionId, ip }).catch(() => undefined);
    touchSession(sessionId).catch(() => undefined);
    socket.emit("online:count", { count: sessions.onlineCount() });
    emitOnlineCount();

    socket.on("queue:join", async (payload: unknown, ack?: (res: unknown) => void) => {
      try {
        if (!joinQueueLimiter.allow(sessionId)) {
          ack?.({ ok: false, error: "Too many matchmaking attempts. Please wait." });
          return;
        }
        if (await isSessionBanned(sessionId)) {
          ack?.({ ok: false, error: "This session has been restricted." });
          socket.disconnect(true);
          return;
        }
        if (getMaintenanceMode()) {
          ack?.({ ok: false, error: "The site is in maintenance mode." });
          return;
        }
        const parsed = queueJoinSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: "Invalid matchmaking preferences." });
          return;
        }

        const previousPartner = unlink(socket.id);
        if (previousPartner) {
          io.to(previousPartner).emit("match:ended", { reason: "partner_left" });
        }

        const blocked = await getBlockedSessionIds(sessionId);
        const location = await getSessionLocation(sessionId);
        matchmaking.enqueue({
          socketId: socket.id,
          sessionId,
          gender: parsed.data.gender as Gender,
          preferredGender: parsed.data.preferredGender as PreferredGender,
          joinedAt: Date.now(),
          blockedSessionIds: blocked,
          countryCode: location.countryCode,
          countryName: location.countryName,
        });
        ack?.({ ok: true });
        socket.emit("queue:searching");
        broadcastMatches();
      } catch {
        ack?.({ ok: false, error: "Could not join matchmaking." });
      }
    });

    socket.on("queue:leave", (ack?: (res: unknown) => void) => {
      matchmaking.dequeueBySocket(socket.id);
      ack?.({ ok: true });
    });

    socket.on("queue:skip", (ack?: (res: unknown) => void) => {
      if (!skipLimiter.allow(sessionId)) {
        ack?.({ ok: false, error: "You are skipping too quickly." });
        return;
      }
      const partner = unlink(socket.id);
      matchmaking.dequeueBySocket(socket.id);
      if (partner) {
        io.to(partner).emit("match:ended", { reason: "skipped" });
      }
      ack?.({ ok: true });
    });

    socket.on("call:end", () => {
      matchmaking.dequeueBySocket(socket.id);
      const partner = unlink(socket.id);
      if (partner) {
        io.to(partner).emit("match:ended", { reason: "ended" });
      }
      socket.emit("match:ended", { reason: "ended" });
    });

    const forwardSignal = (event: "signal:offer" | "signal:answer" | "signal:ice") => {
      socket.on(event, (payload: unknown, ack?: (res: unknown) => void) => {
        if (!signalLimiter.allow(sessionId)) {
          ack?.({ ok: false, error: "Signaling rate limited." });
          return;
        }
        const partner = partnerOf(socket.id);
        if (!partner) {
          ack?.({ ok: false, error: "Not in a call." });
          return;
        }
        if (event !== "signal:ice") {
          const parsed = sdpSchema.safeParse(payload);
          if (!parsed.success) {
            ack?.({ ok: false, error: "Invalid SDP." });
            return;
          }
          io.to(partner).emit(event, parsed.data);
        } else {
          io.to(partner).emit(event, payload);
        }
        ack?.({ ok: true });
      });
    };

    forwardSignal("signal:offer");
    forwardSignal("signal:answer");
    forwardSignal("signal:ice");

    socket.on("disconnect", () => {
      matchmaking.dequeueBySocket(socket.id);
      const partner = unlink(socket.id);
      if (partner) {
        io.to(partner).emit("match:ended", { reason: "partner_disconnected" });
      }
      sessions.unregister(socket.id);
      emitOnlineCount();
    });
  });
}
