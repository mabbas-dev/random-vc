import { networkInterfaces } from "node:os";
import { NextResponse } from "next/server";

function lanIPv4(): string | null {
  const nets = networkInterfaces();
  for (const addrs of Object.values(nets)) {
    for (const addr of addrs || []) {
      if (addr.family === "IPv4" && !addr.internal) return addr.address;
    }
  }
  return null;
}

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const ip = lanIPv4();
  const httpsPort = process.env.HTTPS_PORT || "3443";
  return NextResponse.json({
    ip,
    httpUrl: ip ? `http://${ip}:3000` : null,
    httpsUrl: ip ? `https://${ip}:${httpsPort}` : null,
  });
}
