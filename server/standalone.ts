import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import { attachSocketServer, getOnlineCount } from "./socket-server";
import { prisma } from "../lib/prisma";
import { setMatchFallbackSeconds, setMaintenanceMode } from "./runtime-config";

const port = Number(process.env.SOCKET_PORT || 3001);
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function bootstrapRuntimeConfig() {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (settings) {
      setMatchFallbackSeconds(settings.matchFallbackSeconds);
      setMaintenanceMode(settings.maintenanceMode);
    } else {
      setMatchFallbackSeconds(Number(process.env.MATCH_FALLBACK_SECONDS || 15));
    }
  } catch {
    setMatchFallbackSeconds(Number(process.env.MATCH_FALLBACK_SECONDS || 15));
  }
}

async function main() {
  await bootstrapRuntimeConfig();

  const httpServer = createServer((req, res) => {
    if (req.url === "/online") {
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": appUrl,
      });
      res.end(JSON.stringify({ count: getOnlineCount() }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "aether-signaling" }));
  });

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NODE_ENV === "production" ? appUrl : true,
      credentials: true,
    },
    path: "/socket.io",
    pingInterval: 20000,
    pingTimeout: 20000,
  });

  attachSocketServer(io);

  httpServer.listen(port, () => {
    console.log(`Aether signaling ready on port ${port}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
