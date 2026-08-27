import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  adminCookieOptions,
  createAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";
import { loginLimiter } from "@/lib/rate-limit";
import { getClientIp, originAllowed } from "@/lib/utils";

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  if (!loginLimiter.allow(`login:${ip}`)) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again later." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 400 });
  }

  const admin = await prisma.admin.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!admin || !(await verifyPassword(parsed.data.password, admin.passwordHash))) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const token = await createAdminToken(admin.id, admin.email);
  const jar = await cookies();
  const opts = adminCookieOptions();
  jar.set(opts.name, token, opts);

  await prisma.moderationAction.create({
    data: {
      adminId: admin.id,
      type: "admin_login",
      note: "Admin signed in",
    },
  });

  return NextResponse.json({ ok: true });
}
