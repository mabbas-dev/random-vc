export async function fetchOnlineCount(): Promise<number> {
  const base = process.env.SOCKET_INTERNAL_URL || "http://localhost:3001";
  try {
    const res = await fetch(`${base}/online`, { cache: "no-store" });
    if (!res.ok) return 0;
    const data = (await res.json()) as { count?: number };
    return typeof data.count === "number" ? data.count : 0;
  } catch {
    return 0;
  }
}
