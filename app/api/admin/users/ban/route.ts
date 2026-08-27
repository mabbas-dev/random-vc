import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { moderationActionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const { admin, error } = await requireAdmin(request);
  if (error || !admin) return error;

  const parsed = moderationActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const session = await prisma.userSession.update({
    where: { id: parsed.data.sessionId },
    data: {
      bannedAt: new Date(),
      banReason: parsed.data.reason || "Banned by admin",
    },
  });

  await prisma.ban.create({
    data: {
      sessionId: session.id,
      reason: parsed.data.reason || "Banned by admin",
      createdBy: admin.id,
    },
  });

  await prisma.moderationAction.create({
    data: {
      adminId: admin.id,
      sessionId: session.id,
      type: "ban",
      note: parsed.data.reason,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { admin, error } = await requireAdmin(request);
  if (error || !admin) return error;

  const parsed = moderationActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  await prisma.userSession.update({
    where: { id: parsed.data.sessionId },
    data: { bannedAt: null, banReason: null },
  });

  await prisma.ban.updateMany({
    where: { sessionId: parsed.data.sessionId },
    data: { expiresAt: new Date() },
  });

  await prisma.moderationAction.create({
    data: {
      adminId: admin.id,
      sessionId: parsed.data.sessionId,
      type: "unban",
      note: parsed.data.reason,
    },
  });

  return NextResponse.json({ ok: true });
}
