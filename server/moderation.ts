import { prisma } from "../lib/prisma";

export async function getBlockedSessionIds(sessionId: string): Promise<Set<string>> {
  const now = new Date();
  const [outgoing, incoming] = await Promise.all([
    prisma.block.findMany({
      where: {
        blockerSessionId: sessionId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { blockedSessionId: true },
    }),
    prisma.block.findMany({
      where: {
        blockedSessionId: sessionId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { blockerSessionId: true },
    }),
  ]);

  const ids = new Set<string>();
  for (const row of outgoing) ids.add(row.blockedSessionId);
  for (const row of incoming) ids.add(row.blockerSessionId);
  return ids;
}

export async function isSessionBanned(sessionId: string): Promise<boolean> {
  const session = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: { bannedAt: true },
  });
  return Boolean(session?.bannedAt);
}

export async function touchSession(sessionId: string) {
  await prisma.userSession.update({
    where: { id: sessionId },
    data: { lastSeenAt: new Date() },
  });
}

export async function getSessionLocation(sessionId: string) {
  const row = await prisma.userSession.findUnique({
    where: { id: sessionId },
    select: { countryCode: true, countryName: true },
  });
  return {
    countryCode: row?.countryCode || null,
    countryName: row?.countryName || null,
  };
}
