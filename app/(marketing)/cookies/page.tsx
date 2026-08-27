import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Cookies",
  "Essential cookies and local storage for sessions, preferences, and bans.",
);

export default function CookiesPage() {
  return <CmsLegalPage slug="cookies" />;
}
