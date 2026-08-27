import { createServer } from "node:https";
import { networkInterfaces } from "node:os";
import httpProxy from "http-proxy";
import selfsigned from "selfsigned";

function lanAddresses(): string[] {
  const ips = new Set<string>(["127.0.0.1"]);
  const nets = networkInterfaces();
  for (const addrs of Object.values(nets)) {
    for (const addr of addrs || []) {
      if (addr.family === "IPv4" && !addr.internal) ips.add(addr.address);
    }
  }
  return [...ips];
}

const ips = lanAddresses();
const httpsPort = Number(process.env.HTTPS_PORT || 3443);
const webTarget = "http://127.0.0.1:3000";
const socketTarget = "http://127.0.0.1:3001";

const pems = selfsigned.generate([{ name: "commonName", value: ips[1] || "localhost" }], {
  keySize: 2048,
  days: 365,
  algorithm: "sha256",
  extensions: [
    {
      name: "subjectAltName",
      altNames: [
        { type: 2, value: "localhost" },
        ...ips.map((ip) => ({ type: 7, ip })),
      ],
    },
  ],
});

const proxy = httpProxy.createProxyServer({ ws: true, xfwd: true, changeOrigin: true });

proxy.on("error", (error, _req, res) => {
  console.error("HTTPS proxy error", error.message);
  if (res && "writeHead" in res && typeof res.writeHead === "function" && !res.headersSent) {
    res.writeHead(502);
    res.end("Bad gateway");
  }
});

function targetFor(url?: string) {
  return url?.startsWith("/socket.io") ? socketTarget : webTarget;
}

const server = createServer({ key: pems.private, cert: pems.cert }, (req, res) => {
  proxy.web(req, res, { target: targetFor(req.url) });
});

server.on("upgrade", (req, socket, head) => {
  proxy.ws(req, socket, head, { target: targetFor(req.url) });
});

server.listen(httpsPort, "0.0.0.0", () => {
  console.log("");
  console.log("Phone (Samsung Chrome) — use HTTPS, not the http://192.168... link:");
  for (const ip of ips.filter((v) => v !== "127.0.0.1")) {
    console.log(`  https://${ip}:${httpsPort}`);
  }
  console.log("  Chrome will warn about the certificate. Tap Advanced → Proceed.");
  console.log("");
});
