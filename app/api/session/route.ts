import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createUserSessionToken,
  getUserSessionFromCookies,
  userCookieOptions,
} from "@/lib/auth";
import { sessionCreateLimiter } from "@/lib/rate-limit";
import { getClientIp, originAllowed } from "@/lib/utils";
import { sessionDeviceSchema } from "@/lib/validation";
import { rememberSessionCountry } from "@/lib/session-geo";

async function jsonWithToken(sessionId: string, banned = false, setCookie = false) {
  if (banned) {
    return NextResponse.json(
      { error: "This device has been restricted and cannot start a new chat." },
      { status: 403 },
    );
  }
  const token = await createUserSessionToken(sessionId);
  const response = NextResponse.json({ sessionId, socketToken: token });
  if (setCookie) {
    const opts = userCookieOptions();
    response.cookies.set(opts.name, token, opts);
  }
  return response;
}

export async function GET() {
  const existing = await getUserSessionFromCookies();
  if (existing) {
    const row = await prisma.userSession.findUnique({
      where: { id: existing.sessionId },
      select: { id: true, bannedAt: true },
    });
    if (row?.bannedAt) {
      return jsonWithToken(row.id, true);
    }
    if (row) return jsonWithToken(row.id);
  }
  return NextResponse.json({ sessionId: null, socketToken: null });
}

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  if (!sessionCreateLimiter.allow(ip)) {
    return NextResponse.json({ error: "Too many sessions from this network." }, { status: 429 });
  }

  const body = await request.json().catch(() => ({}));
  const parsedDevice = sessionDeviceSchema.safeParse(body);
  const deviceId = parsedDevice.success ? parsedDevice.data.deviceId : undefined;
  const clientCode = parsedDevice.success ? parsedDevice.data.countryCode : undefined;

  async function persistGeo(sessionId: string) {
    await rememberSessionCountry({
      sessionId,
      ip,
      headers: request.headers,
      clientCode,
    }).catch(() => undefined);
  }

  if (deviceId) {
    const byDevice = await prisma.userSession.findUnique({
      where: { deviceId },
    });
    if (byDevice?.bannedAt) {
      return jsonWithToken(byDevice.id, true);
    }
    if (byDevice) {
      await prisma.userSession.update({
        where: { id: byDevice.id },
        data: { lastSeenAt: new Date() },
      });
      await persistGeo(byDevice.id);
      return jsonWithToken(byDevice.id, false, true);
    }
  }

  const existing = await getUserSessionFromCookies();
  if (existing) {
    const row = await prisma.userSession.findUnique({
      where: { id: existing.sessionId },
    });
    if (row?.bannedAt) {
      return jsonWithToken(row.id, true);
    }
    if (row) {
      if (deviceId && !row.deviceId) {
        await prisma.userSession.update({
          where: { id: row.id },
          data: { deviceId, lastSeenAt: new Date() },
        });
      }
      await persistGeo(row.id);
      return jsonWithToken(row.id, false, true);
    }
  }

  const session = await prisma.userSession.create({
    data: { deviceId },
  });
  await persistGeo(session.id);
  return jsonWithToken(session.id, false, true);
}
