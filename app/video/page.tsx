import type { Metadata, Viewport } from "next";
import { VideoApp } from "@/components/video/video-app";
import { getSiteSettings } from "@/lib/settings";
import { MaintenanceScreen } from "@/components/marketing/maintenance-screen";

export const metadata: Metadata = {
  title: "Video chat",
  description: "Start a random 1-to-1 live video conversation.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export const dynamic = "force-dynamic";

export default async function VideoPage() {
  const settings = await getSiteSettings();
  if (settings.maintenanceMode) {
    return <MaintenanceScreen siteName={settings.siteName} />;
  }
  return <VideoApp />;
}
