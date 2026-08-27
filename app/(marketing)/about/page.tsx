import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "About",
  "Learn how Aether random video chat works and what we do not do.",
);

export default function AboutPage() {
  return <CmsLegalPage slug="about" />;
}
