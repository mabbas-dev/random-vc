import { prisma } from "./prisma";
import { countryFromCode, lookupCountry, type CountryInfo } from "./geo";

export async function getSessionCountry(sessionId: string): Promise<CountryInfo | null> {
  const row = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: { countryCode: true, countryName: true },
  });
  if (row?.countryCode) {
    return {
      code: row.countryCode,
      name: row.countryName || countryFromCode(row.countryCode)?.name || row.countryCode,
    };
  }
  return null;
}

export async function rememberSessionCountry(options: {
  sessionId: string;
  ip?: string | null;
  headers?: Headers;
  clientCode?: string | null;
}): Promise<CountryInfo | null> {
  const existing = await getSessionCountry(options.sessionId);
  const lookedUp = await lookupCountry({ ip: options.ip, headers: options.headers });
  const fromClient = countryFromCode(options.clientCode);
  const next = lookedUp || existing || fromClient;
  if (!next) return null;
  if (existing?.code === next.code && existing.name === next.name) return existing;

  await prisma.userSession.update({
    where: { id: options.sessionId },
    data: { countryCode: next.code, countryName: next.name, lastSeenAt: new Date() },
  });
  return next;
}
