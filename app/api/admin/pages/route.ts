import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { sitePageUpdateSchema } from "@/lib/validation";
import { listSitePages } from "@/lib/pages";
import { DEFAULT_PAGES } from "@/lib/legal-content";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const dbPages = await listSitePages();
  const pages = DEFAULT_PAGES.map((fallback) => {
    const row = dbPages.find((p) => p.slug === fallback.slug);
    return row
      ? {
          slug: row.slug,
          title: row.title,
          description: row.description,
          body: row.body,
          updatedAt: row.updatedAt,
        }
      : { ...fallback, updatedAt: new Date() };
  });
  return NextResponse.json({ pages });
}

export async function PUT(request: Request) {
  const { admin, error } = await requireAdmin(request);
  if (error || !admin) return error;

  const parsed = sitePageUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid page content." }, { status: 400 });
  }

  const page = await prisma.sitePage.upsert({
    where: { slug: parsed.data.slug },
    update: {
      title: parsed.data.title,
      description: parsed.data.description || "",
      body: parsed.data.body,
    },
    create: {
      slug: parsed.data.slug,
      title: parsed.data.title,
      description: parsed.data.description || "",
      body: parsed.data.body,
    },
  });

  await prisma.moderationAction.create({
    data: {
      adminId: admin.id,
      type: "page_update",
      note: `Updated /${parsed.data.slug}`,
    },
  });

  return NextResponse.json({ page });
}
