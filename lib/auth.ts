import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const ADMIN_COOKIE = "admin_session";
const USER_COOKIE = "vc_session";

function secretKey(name: string): Uint8Array {
  const value = process.env[name];
  if (!value || value.length < 32) {
    throw new Error(`${name} must be set to a string of at least 32 characters`);
  }
  return new TextEncoder().encode(value);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminToken(adminId: string, email: string): Promise<string> {
  return new SignJWT({ sub: adminId, email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secretKey("ADMIN_SESSION_SECRET"));
}

export async function verifyAdminToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey("ADMIN_SESSION_SECRET"));
  if (payload.role !== "admin" || !payload.sub) return null;
  return { adminId: payload.sub, email: String(payload.email || "") };
}

export async function createUserSessionToken(sessionId: string): Promise<string> {
  return new SignJWT({ sub: sessionId, role: "user" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey("SESSION_SECRET"));
}

export async function verifyUserSessionToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey("SESSION_SECRET"));
  if (payload.role !== "user" || !payload.sub) return null;
  return { sessionId: payload.sub };
}

export async function getAdminFromCookies() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  try {
    const session = await verifyAdminToken(token);
    if (!session) return null;
    const admin = await prisma.admin.findUnique({
      where: { id: session.adminId },
      select: { id: true, email: true },
    });
    return admin;
  } catch {
    return null;
  }
}

export async function getUserSessionFromCookies() {
  const jar = await cookies();
  const token = jar.get(USER_COOKIE)?.value;
  if (!token) return null;
  try {
    return await verifyUserSessionToken(token);
  } catch {
    return null;
  }
}

export function adminCookieOptions() {
  return {
    name: ADMIN_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}

export function userCookieOptions() {
  return {
    name: USER_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

export function parseCookieHeader(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return undefined;
}

export { ADMIN_COOKIE, USER_COOKIE };
