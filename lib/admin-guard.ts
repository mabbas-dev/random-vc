import { getAdminFromCookies } from "@/lib/auth";
import { originAllowed } from "@/lib/utils";
import { NextResponse } from "next/server";

export async function requireAdmin(request?: Request) {
  if (request && request.method !== "GET" && !originAllowed(request)) {
    return {
      admin: null,
      error: NextResponse.json({ error: "Invalid origin" }, { status: 403 }),
    };
  }
  const admin = await getAdminFromCookies();
  if (!admin) {
    return {
      admin: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { admin, error: null };
}
