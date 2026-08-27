import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Terms of Use",
  "Rules for using random video chat. Have counsel adapt this template to your jurisdiction.",
);

export default function TermsPage() {
  return <CmsLegalPage slug="terms" />;
}
