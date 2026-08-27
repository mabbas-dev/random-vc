import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Safety",
  "Practical safety guidance for live random video chat.",
);

export default function SafetyPage() {
  return <CmsLegalPage slug="safety" />;
}
