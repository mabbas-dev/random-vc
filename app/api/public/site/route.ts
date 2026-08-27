import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { fetchOnlineCount } from "@/lib/online-count";

export async function GET() {
  const settings = await getSiteSettings();
  const faqs = await prisma.fAQ.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    select: { id: true, question: true, answer: true },
  });

  const online = await fetchOnlineCount();

  return NextResponse.json({
    settings: {
      siteName: settings.siteName,
      siteDescription: settings.siteDescription,
      logoUrl: settings.logoUrl,
      heroTitle: settings.heroTitle,
      heroSubtitle: settings.heroSubtitle,
      ctaText: settings.ctaText,
      aboutText: settings.aboutText,
      footerText: settings.footerText,
      contactEmail: settings.contactEmail,
      socialTwitter: settings.socialTwitter,
      socialInstagram: settings.socialInstagram,
      socialDiscord: settings.socialDiscord,
      maintenanceMode: settings.maintenanceMode,
      seoTitle: settings.seoTitle,
      seoDescription: settings.seoDescription,
    },
    faqs,
    onlineCount: online,
  });
}
