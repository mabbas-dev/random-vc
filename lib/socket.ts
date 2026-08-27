import { io, type Socket } from "socket.io-client";

export function getSocketUrl() {
  if (typeof window !== "undefined") {
    const configured = process.env.NEXT_PUBLIC_SOCKET_URL;
    if (window.location.protocol === "https:") {
      return window.location.origin;
    }
    if (configured) return configured;
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_SOCKET_URL || undefined;
}

export function connectPublicSocket(): Socket {
  return io(`${getSocketUrl() || ""}/public`, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
  });
}

export function connectAppSocket(socketToken: string): Socket {
  return io(getSocketUrl(), {
    path: "/socket.io",
    withCredentials: true,
    transports: ["websocket", "polling"],
    auth: { token: socketToken },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
  });
}
