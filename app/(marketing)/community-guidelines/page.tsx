import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Community Guidelines",
  "What is allowed on Aether random video chat.",
);

export default function GuidelinesPage() {
  return <CmsLegalPage slug="community-guidelines" />;
}
