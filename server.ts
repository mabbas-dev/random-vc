import { createServer } from "node:http";
import { parse } from "node:url";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { attachSocketServer } from "./server/socket-server";
import { prisma } from "./lib/prisma";
import { setMatchFallbackSeconds, setMaintenanceMode } from "./server/runtime-config";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = Number(process.env.PORT || 3000);
const appUrl = process.env.NEXT_PUBLIC_APP_URL || `http://${hostname}:${port}`;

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
  const app = next({ dev, hostname, port });
  const handle = app.getRequestHandler();
  await app.prepare();
  await bootstrapRuntimeConfig();

  const httpServer = createServer((req, res) => {
    const parsed = parse(req.url || "", true);
    handle(req, res, parsed).catch((error) => {
      console.error("Request handler error", error);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end("Internal Server Error");
      }
    });
  });

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: appUrl,
      credentials: true,
    },
    path: "/socket.io",
    pingInterval: 20000,
    pingTimeout: 20000,
  });

  attachSocketServer(io);

  httpServer.listen(port, () => {
    console.log(`Aether ready on ${appUrl}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
