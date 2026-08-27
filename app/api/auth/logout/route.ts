import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieOptions } from "@/lib/auth";
import { originAllowed } from "@/lib/utils";

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const jar = await cookies();
  jar.delete(adminCookieOptions().name);
  return NextResponse.json({ ok: true });
}
