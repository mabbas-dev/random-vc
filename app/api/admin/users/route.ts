import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";

export async function GET(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  const users = await prisma.userSession.findMany({
    where: q ? { id: { contains: q } } : undefined,
    orderBy: { lastSeenAt: "desc" },
    take: 80,
    include: {
      _count: {
        select: {
          reportsReceived: true,
          reportsFiled: true,
          blocksReceived: true,
        },
      },
    },
  });

  return NextResponse.json({ users });
}
