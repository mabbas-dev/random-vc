import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserSessionFromCookies } from "@/lib/auth";
import { reportCreateSchema } from "@/lib/validation";
import { reportLimiter } from "@/lib/rate-limit";
import { originAllowed } from "@/lib/utils";
import { bufferFromSnapshotPart, saveReportSnapshot } from "@/lib/report-snapshot";

async function parseReport(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    return {
      fields: {
        reportedSessionId: String(form.get("reportedSessionId") || ""),
        reason: String(form.get("reason") || ""),
        description: form.get("description") ? String(form.get("description")) : undefined,
      },
      snapshot: await bufferFromSnapshotPart(form.get("snapshot")),
    };
  }

  const body = await request.json().catch(() => null);
  return {
    fields: {
      reportedSessionId: body?.reportedSessionId,
      reason: body?.reason,
      description: body?.description,
    },
    snapshot: await bufferFromSnapshotPart(typeof body?.snapshot === "string" ? body.snapshot : null),
  };
}

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await getUserSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Start a chat session first." }, { status: 401 });
  }

  if (!reportLimiter.allow(session.sessionId)) {
    return NextResponse.json({ error: "Too many reports. Please wait." }, { status: 429 });
  }

  const parsedBody = await parseReport(request).catch(() => null);
  const parsed = reportCreateSchema.safeParse(parsedBody?.fields);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report." }, { status: 400 });
  }

  if (parsed.data.reportedSessionId === session.sessionId) {
    return NextResponse.json({ error: "You cannot report yourself." }, { status: 400 });
  }

  const reported = await prisma.userSession.findUnique({
    where: { id: parsed.data.reportedSessionId },
    select: { id: true },
  });
  if (!reported) {
    return NextResponse.json({ error: "Unknown session." }, { status: 404 });
  }

  const report = await prisma.report.create({
    data: {
      reporterSessionId: session.sessionId,
      reportedSessionId: parsed.data.reportedSessionId,
      reason: parsed.data.reason,
      description: parsed.data.description,
    },
  });

  if (parsedBody?.snapshot) {
    const fileName = await saveReportSnapshot(report.id, parsedBody.snapshot).catch(() => null);
    if (fileName) {
      await prisma.report.update({
        where: { id: report.id },
        data: { snapshotFile: fileName },
      });
    }
  }

  return NextResponse.json({ ok: true, id: report.id });
}
