import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { siteSettingsUpdateSchema } from "@/lib/validation";
import { invalidateSettingsCache } from "@/lib/settings";
import { setMatchFallbackSeconds, setMaintenanceMode } from "@/server/runtime-config";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const faqs = await prisma.fAQ.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ settings, faqs });
}

export async function PATCH(request: Request) {
  const { admin, error } = await requireAdmin(request);
  if (error || !admin) return error;

  const parsed = siteSettingsUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: {
      id: "default",
      siteName: parsed.data.siteName || "Aether",
      siteDescription: parsed.data.siteDescription || "Random live video chat",
      heroTitle: parsed.data.heroTitle || "Meet Someone New",
      heroSubtitle: parsed.data.heroSubtitle || "Connect instantly.",
      ctaText: parsed.data.ctaText || "Start Video Chat",
      aboutText: parsed.data.aboutText || "Aether is a random video chat platform.",
      footerText: parsed.data.footerText || "Stay kind.",
      contactEmail: parsed.data.contactEmail || "hello@example.com",
      ...parsed.data,
    },
  });

  if (typeof parsed.data.matchFallbackSeconds === "number") {
    setMatchFallbackSeconds(parsed.data.matchFallbackSeconds);
  }
  if (typeof parsed.data.maintenanceMode === "boolean") {
    setMaintenanceMode(parsed.data.maintenanceMode);
  }
  invalidateSettingsCache();

  await prisma.moderationAction.create({
    data: { adminId: admin.id, type: "settings_update", note: "Updated site settings" },
  });

  return NextResponse.json({ settings });
}
