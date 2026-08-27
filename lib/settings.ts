import { prisma } from "./prisma";

export type PublicSettings = {
  siteName: string;
  siteDescription: string;
  logoUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  aboutText: string;
  footerText: string;
  contactEmail: string;
  socialTwitter: string | null;
  socialInstagram: string | null;
  socialDiscord: string | null;
  matchFallbackSeconds: number;
  maintenanceMode: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoOgImage: string | null;
  heroImageUrl: string | null;
};

const FALLBACK: PublicSettings = {
  siteName: "Aether",
  siteDescription: "Meet someone new through random live video chat.",
  logoUrl: null,
  heroTitle: "Meet Someone New",
  heroSubtitle:
    "Instantly connect with a random person through live video chat. Choose who you want to meet, or let chance decide.",
  ctaText: "Start Video Chat",
  aboutText:
    "Aether is a random 1-to-1 live video chat platform. We connect two people at a time over peer-to-peer video. We do not record or store your video or audio.",
  footerText: "Meet someone new. Stay kind. Stay safe.",
  contactEmail: "hello@example.com",
  socialTwitter: null,
  socialInstagram: null,
  socialDiscord: null,
  matchFallbackSeconds: 15,
  maintenanceMode: false,
  seoTitle: "Aether — Random Live Video Chat",
  seoDescription:
    "Connect instantly with a random person over live video. Gender preference with smart fallback matching. No account required.",
  seoOgImage: null,
  heroImageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
};

let cache: { value: PublicSettings; expiresAt: number } | null = null;
const TTL_MS = 5_000;

export async function getSiteSettings(): Promise<PublicSettings> {
  if (cache && cache.expiresAt > Date.now()) return cache.value;
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const value: PublicSettings = row
      ? {
          siteName: row.siteName,
          siteDescription: row.siteDescription,
          logoUrl: row.logoUrl,
          heroTitle: row.heroTitle,
          heroSubtitle: row.heroSubtitle,
          ctaText: row.ctaText,
          aboutText: row.aboutText,
          footerText: row.footerText,
          contactEmail: row.contactEmail,
          socialTwitter: row.socialTwitter,
          socialInstagram: row.socialInstagram,
          socialDiscord: row.socialDiscord,
          matchFallbackSeconds: row.matchFallbackSeconds,
          maintenanceMode: row.maintenanceMode,
          seoTitle: row.seoTitle,
          seoDescription: row.seoDescription,
          seoOgImage: row.seoOgImage,
          heroImageUrl: row.heroImageUrl,
        }
      : FALLBACK;
    cache = { value, expiresAt: Date.now() + TTL_MS };
    return value;
  } catch {
    return FALLBACK;
  }
}

export function invalidateSettingsCache() {
  cache = null;
}

export { FALLBACK as DEFAULT_SETTINGS };
