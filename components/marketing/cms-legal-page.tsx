import { LegalPage } from "@/components/marketing/legal-page";
import { MarkdownBody } from "@/components/marketing/markdown-body";
import { getSitePage } from "@/lib/pages";
import type { PageSlug } from "@/lib/legal-content";

export async function CmsLegalPage({ slug }: { slug: PageSlug }) {
  const page = await getSitePage(slug);
  return (
    <LegalPage title={page.title} description={page.description || undefined}>
      <MarkdownBody source={page.body} />
    </LegalPage>
  );
}
