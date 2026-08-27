import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { reportStatusSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const parsedStatus = status ? reportStatusSchema.safeParse(status) : null;

  const reports = await prisma.report.findMany({
    where: parsedStatus?.success ? { status: parsedStatus.data } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      reported: {
        select: {
          id: true,
          bannedAt: true,
          countryCode: true,
          countryName: true,
        },
      },
    },
  });

  return NextResponse.json({
    reports: reports.map((report) => ({
      ...report,
      hasSnapshot: Boolean(report.snapshotFile),
    })),
  });
}

export async function PATCH(request: Request) {
  const { admin, error } = await requireAdmin(request);
  if (error || !admin) return error;

  const body = await request.json().catch(() => null) as {
    id?: string;
    status?: string;
  } | null;
  const status = reportStatusSchema.safeParse(body?.status);
  if (!body?.id || !status.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const report = await prisma.report.update({
    where: { id: body.id },
    data: { status: status.data },
  });

  await prisma.moderationAction.create({
    data: {
      adminId: admin.id,
      sessionId: report.reportedSessionId,
      type: `report_${status.data}`,
      note: `Report ${report.id} marked ${status.data}`,
    },
  });

  return NextResponse.json({ report });
}
