export type CountryInfo = {
  code: string;
  name: string;
};

export function isPrivateIp(ip: string | null | undefined): boolean {
  const value = (ip || "").trim().replace(/^::ffff:/i, "");
  if (!value || value === "unknown" || value === "localhost" || value === "::1") return true;
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  const a = Number(parts[0]);
  const b = Number(parts[1]);
  if (a === 10 || a === 127) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

const cache = new Map<string, { value: CountryInfo | null; at: number }>();
const CACHE_MS = 24 * 60 * 60 * 1000;

function displayName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

export function normalizeCountryCode(value: string | null | undefined): string | null {
  const code = (value || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") return null;
  return code;
}

export function countryFromCode(code: string | null | undefined): CountryInfo | null {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return null;
  return { code: normalized, name: displayName(normalized) };
}

export function flagEmoji(code: string | null | undefined): string {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return "";
  return String.fromCodePoint(
    ...[...normalized].map((char) => 0x1f1e6 - 65 + char.charCodeAt(0)),
  );
}

export function countryFromHeaders(headers: Headers | { get(name: string): string | null }): CountryInfo | null {
  const raw =
    headers.get("cf-ipcountry") ||
    headers.get("x-vercel-ip-country") ||
    headers.get("x-country-code") ||
    headers.get("cloudfront-viewer-country");
  return countryFromCode(raw);
}

async function lookupPublicIp(ip: string): Promise<CountryInfo | null> {
  const cached = cache.get(ip);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code`,
      { signal: controller.signal, cache: "no-store" },
    );
    const data = (await res.json()) as {
      success?: boolean;
      country?: string;
      country_code?: string;
    };
    const info =
      data?.success && data.country_code
        ? { code: data.country_code.toUpperCase(), name: data.country || displayName(data.country_code) }
        : countryFromCode(data?.country_code);
    const value = info && normalizeCountryCode(info.code) ? { code: info.code.toUpperCase(), name: info.name } : null;
    cache.set(ip, { value, at: Date.now() });
    return value;
  } catch {
    cache.set(ip, { value: null, at: Date.now() });
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupCountry(options: {
  ip?: string | null;
  headers?: Headers | { get(name: string): string | null };
}): Promise<CountryInfo | null> {
  if (options.headers) {
    const fromHeader = countryFromHeaders(options.headers);
    if (fromHeader) return fromHeader;
  }
  const ip = (options.ip || "").trim();
  if (!ip || isPrivateIp(ip)) return null;
  return lookupPublicIp(ip);
}

export function getSocketClientIp(handshake: {
  address?: string;
  headers: { [key: string]: string | string[] | undefined };
}): string {
  const forwarded = handshake.headers["x-forwarded-for"];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (value) return value.split(",")[0]?.trim() || "unknown";
  const realIp = handshake.headers["x-real-ip"];
  const real = Array.isArray(realIp) ? realIp[0] : realIp;
  if (real) return real.trim();
  return handshake.address || "unknown";
}
