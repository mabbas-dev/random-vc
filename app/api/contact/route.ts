import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { contactLimiter } from "@/lib/rate-limit";
import { getClientIp, originAllowed } from "@/lib/utils";

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ip = getClientIp(request.headers);
  if (!contactLimiter.allow(ip)) {
    return NextResponse.json({ error: "Too many messages. Please wait." }, { status: 429 });
  }

  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }

  await prisma.moderationAction.create({
    data: {
      type: "contact_message",
      note: `${parsed.data.name} <${parsed.data.email}>: ${parsed.data.message}`,
    },
  });

  return NextResponse.json({ ok: true });
}
