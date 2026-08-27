export type IceServer = {
  urls: string | string[];
  username?: string;
  credential?: string;
};

export function getPublicStunServer(): string {
  return process.env.NEXT_PUBLIC_STUN_SERVER || "stun:stun.l.google.com:19302";
}

function turnHostFromRequest(request?: Request): string {
  const configured = process.env.TURN_EXTERNAL_IP?.trim();
  if (configured) return configured;
  const host = request?.headers.get("host") || "";
  const hostname = host.split(":")[0];
  if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
    return hostname;
  }
  return "127.0.0.1";
}

/**
 * TURN credentials are never inlined into client bundles.
 * They are issued from the server via /api/ice after a valid session check.
 */
export function getIceServers(request?: Request): IceServer[] {
  const servers: IceServer[] = [
    {
      urls: [
        getPublicStunServer(),
        "stun:stun1.l.google.com:19302",
        "stun:stun2.l.google.com:19302",
      ],
    },
  ];

  const explicit = process.env.TURN_SERVER?.trim();
  const username = process.env.TURN_USERNAME?.trim();
  const credential = process.env.TURN_PASSWORD?.trim();
  if (username && credential) {
    const host = turnHostFromRequest(request);
    const urls = explicit
      ? [explicit]
      : [`turn:${host}:3478?transport=udp`, `turn:${host}:3478?transport=tcp`];
    servers.push({ urls, username, credential });
  } else if (explicit) {
    servers.push({
      urls: explicit,
      username: process.env.TURN_USERNAME || undefined,
      credential: process.env.TURN_PASSWORD || undefined,
    });
  }
  return servers;
}
