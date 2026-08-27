import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") || "unknown";
}

export function originAllowed(request: Request): boolean {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  if (!origin && !referer) return true;
  if (origin && appUrl && origin === appUrl) return true;
  if (referer && appUrl && referer.startsWith(appUrl)) return true;
  if (process.env.NODE_ENV !== "production") {
    try {
      const url = new URL(origin || referer || "");
      return isDevHost(url.hostname);
    } catch {
      return false;
    }
  }
  return false;
}

function isDevHost(hostname: string): boolean {
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") return true;
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
  return false;
}
