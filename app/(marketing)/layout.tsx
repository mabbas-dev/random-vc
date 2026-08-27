import { getSiteSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { CookieBanner } from "@/components/marketing/cookie-banner";
import { MaintenanceScreen } from "@/components/marketing/maintenance-screen";

export const dynamic = "force-dynamic";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      {settings.maintenanceMode ? (
        <MaintenanceScreen siteName={settings.siteName} />
      ) : (
        <>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-card focus:px-4 focus:py-2">
            Skip to content
          </a>
          <SiteHeader siteName={settings.siteName} logoUrl={settings.logoUrl} ctaText={settings.ctaText} />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter settings={settings} />
          <CookieBanner />
        </>
      )}
    </div>
  );
}
