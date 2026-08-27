import { prisma } from "./prisma";
import { DEFAULT_PAGES, type PageCopy, type PageSlug } from "./legal-content";

export async function getSitePage(slug: PageSlug): Promise<PageCopy> {
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug)!;
  try {
    const row = await prisma.sitePage.findUnique({ where: { slug } });
    if (!row) return fallback;
    return {
      slug,
      title: row.title,
      description: row.description,
      body: row.body,
    };
  } catch {
    return fallback;
  }
}

export async function listSitePages() {
  try {
    return await prisma.sitePage.findMany({ orderBy: { slug: "asc" } });
  } catch {
    return [];
  }
}
