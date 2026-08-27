import { CmsLegalPage } from "@/components/marketing/cms-legal-page";
import { legalMetadata } from "@/components/marketing/legal-page";

export const metadata = legalMetadata(
  "Advertise",
  "Legitimate advertising opportunities. No fake ads or click fraud.",
);

export default function AdvertisePage() {
  return <CmsLegalPage slug="advertise" />;
}
