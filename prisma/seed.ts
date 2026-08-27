import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_PAGES } from "../lib/legal-content";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.");
  }
  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash },
    create: { email: email.toLowerCase(), passwordHash },
  });

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      heroImageUrl:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
    },
    create: {
      id: "default",
      siteName: "Aether",
      siteDescription: "Meet someone new through random live video chat.",
      heroTitle: "Meet Someone New",
      heroSubtitle:
        "Instantly connect with a random person through live video chat. Choose who you want to meet, or let chance decide.",
      ctaText: "Start Video Chat",
      aboutText:
        "Aether is a random 1-to-1 live video chat platform. Two people, one live conversation, no recordings. We match you with someone currently online using optional gender preference and a fair fallback if that preference is not available.",
      footerText: "Meet someone new. Stay kind. Stay safe.",
      contactEmail: "hello@example.com",
      matchFallbackSeconds: Number(process.env.MATCH_FALLBACK_SECONDS || 15),
      seoTitle: "Aether — Random Live Video Chat",
      seoDescription:
        "Connect instantly with a random person over live video. Gender preference with smart fallback matching. No account required.",
      heroImageUrl:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
    },
  });

  const faqs = [
    {
      question: "Do I need an account?",
      answer:
        "No. Aether uses an anonymous session so you can start chatting without creating a profile. You can still report or block someone from the video screen.",
      order: 1,
    },
    {
      question: "How does gender preference work?",
      answer:
        "You can choose to meet men, women, or anyone. We first try to honor that preference. If nobody matching it is available after a short wait, we connect you with another compatible person who is online.",
      order: 2,
    },
    {
      question: "Is my video stored?",
      answer:
        "No. Video and audio are sent peer-to-peer with WebRTC. Aether does not record, store, or replay calls.",
      order: 3,
    },
    {
      question: "What if nobody is online?",
      answer:
        "You will stay in a searching state until someone else joins. The live counter on the homepage reflects currently connected sessions.",
      order: 4,
    },
    {
      question: "How do I report someone?",
      answer:
        "Use Report on the video screen or the public report page. Our team reviews reports and can restrict abusive sessions.",
      order: 5,
    },
    {
      question: "Does blocking last forever?",
      answer:
        "A block is stored against your anonymous session so you are not immediately rematched with that person. If you clear cookies you start a new session.",
      order: 6,
    },
  ];

  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    await prisma.fAQ.createMany({ data: faqs });
  }

  for (const page of DEFAULT_PAGES) {
    await prisma.sitePage.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        description: page.description,
        body: page.body,
      },
      create: {
        slug: page.slug,
        title: page.title,
        description: page.description,
        body: page.body,
      },
    });
  }

  console.log("Seed complete.");
  console.log(`Admin login: ${email.toLowerCase()}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
