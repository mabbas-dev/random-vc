import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Privacy Policy",
  "How anonymous sessions, reports, and cookies are handled. Not legal advice.",
);

export default function PrivacyPage() {
  return <CmsLegalPage slug="privacy" />;
}
