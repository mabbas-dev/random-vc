import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { faqUpsertSchema } from "@/lib/validation";
import { invalidateSettingsCache } from "@/lib/settings";

export async function POST(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return error;

  const parsed = faqUpsertSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid FAQ." }, { status: 400 });
  }

  const faq = parsed.data.id
    ? await prisma.fAQ.update({
        where: { id: parsed.data.id },
        data: {
          question: parsed.data.question,
          answer: parsed.data.answer,
          order: parsed.data.order ?? 0,
          published: parsed.data.published ?? true,
        },
      })
    : await prisma.fAQ.create({
        data: {
          question: parsed.data.question,
          answer: parsed.data.answer,
          order: parsed.data.order ?? 0,
          published: parsed.data.published ?? true,
        },
      });

  invalidateSettingsCache();
  return NextResponse.json({ faq });
}

export async function DELETE(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const body = (await request.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await prisma.fAQ.delete({ where: { id: body.id } });
  invalidateSettingsCache();
  return NextResponse.json({ ok: true });
}
