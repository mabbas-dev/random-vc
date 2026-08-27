import { NextResponse } from "next/server";
import { getUserSessionFromCookies } from "@/lib/auth";
import { getIceServers } from "@/lib/ice";

export async function GET(request: Request) {
  const session = await getUserSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { iceServers: getIceServers(request) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
