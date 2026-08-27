import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { fetchOnlineCount } from "@/lib/online-count";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [users, reports, pendingReports, bans, recent, onlineUsers] = await Promise.all([
    prisma.userSession.count(),
    prisma.report.count(),
    prisma.report.count({ where: { status: "pending" } }),
    prisma.userSession.count({ where: { bannedAt: { not: null } } }),
    prisma.moderationAction.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    fetchOnlineCount(),
  ]);

  return NextResponse.json({
    totalUsers: users,
    onlineUsers,
    totalReports: reports,
    pendingReports,
    bannedSessions: bans,
    recentActivity: recent,
  });
}
