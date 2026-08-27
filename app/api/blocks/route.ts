import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserSessionFromCookies } from "@/lib/auth";
import { originAllowed } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  blockedSessionId: z.string().min(8).max(64),
});

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await getUserSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (parsed.data.blockedSessionId === session.sessionId) {
    return NextResponse.json({ error: "You cannot block yourself." }, { status: 400 });
  }

  await prisma.block.upsert({
    where: {
      blockerSessionId_blockedSessionId: {
        blockerSessionId: session.sessionId,
        blockedSessionId: parsed.data.blockedSessionId,
      },
    },
    update: {},
    create: {
      blockerSessionId: session.sessionId,
      blockedSessionId: parsed.data.blockedSessionId,
    },
  });

  return NextResponse.json({ ok: true });
}
