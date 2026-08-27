import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { readReportSnapshot } from "@/lib/report-snapshot";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const report = await prisma.report.findUnique({
    where: { id },
    select: { snapshotFile: true },
  });
  if (!report?.snapshotFile) {
    return NextResponse.json({ error: "No snapshot." }, { status: 404 });
  }

  try {
    const bytes = await readReportSnapshot(report.snapshotFile);
    return new NextResponse(Uint8Array.from(bytes), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Snapshot missing." }, { status: 404 });
  }
}
