import Link from "next/link";
import {
  Shield,
  Shuffle,
  Sparkles,
  Video,
  Lock,
  Heart,
} from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { fetchOnlineCount } from "@/lib/online-count";
import { OnlineCount } from "@/components/marketing/online-count";

export default async function HomePage() {
  const settings = await getSiteSettings();
  let faqs: { id: string; question: string; answer: string }[] = [];
  try {
    faqs = await prisma.fAQ.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      take: 6,
    });
  } catch {
    faqs = [];
  }
  const online = await fetchOnlineCount();

  return (
    <div id="main">
      <section className="aurora relative overflow-hidden">
        <div className="mx-auto grid min-h-[88vh] w-full max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-accent">
              Live 1-to-1 video
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              {settings.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/video"
                className="inline-flex h-14 items-center justify-center rounded-full bg-primary px-8 text-base font-medium text-primary-foreground shadow-lg shadow-primary/20"
              >
                {settings.ctaText}
              </Link>
              <Link href="/safety" className="inline-flex h-14 items-center justify-center px-4 text-sm underline-offset-4 hover:underline">
                Read safety tips
              </Link>
            </div>
            <div className="mt-8">
              <OnlineCount initial={online} />
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border shadow-2xl sm:aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  settings.heroImageUrl ||
                  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80"
                }
                alt="People connecting over a live conversation"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
              <p className="absolute bottom-5 left-5 right-5 font-display text-xl text-white sm:text-2xl">
                Real people. Live video. No recordings.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20" aria-labelledby="how">
        <h2 id="how" className="font-display text-3xl sm:text-4xl">
          How it works
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { icon: Sparkles, title: "Choose who you are", body: "Select your gender, or prefer not to say. No account required." },
            { icon: Shuffle, title: "Pick a preference", body: "Meet men, women, or anyone. If that preference isn’t available after a short wait, we connect you with another compatible person." },
            { icon: Video, title: "Start talking", body: "Allow camera and microphone, then jump into a live 1-to-1 video chat. Skip anytime." },
          ].map((item) => (
            <article key={item.title} className="rounded-3xl border border-border bg-card p-6">
              <item.icon className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-4 font-display text-xl">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-card/40 py-20" aria-labelledby="random">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="random" className="font-display text-3xl sm:text-4xl">
              Random video chat, without the noise
            </h2>
            <p className="mt-4 text-muted-foreground">
              Aether is built for short, real conversations. One partner at a time. Peer-to-peer
              video so media stays between you and the other person.
            </p>
          </div>
          <ul className="grid gap-4">
            {[
              "Optional gender preference with fair fallback matching",
              "Skip, report, and block from the video screen",
              "Live online count from actual connected sessions",
              "No fake video, no stored recordings",
            ].map((t) => (
              <li key={t} className="rounded-2xl border border-border bg-background px-4 py-3 text-sm">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20" aria-labelledby="meet">
        <h2 id="meet" className="font-display text-3xl sm:text-4xl">
          Meet new people
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Talk with someone you would never have met otherwise. Keep it friendly, curious, and
          respectful — and leave whenever you like.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            { icon: Heart, title: "Human-scale", body: "Always one-to-one. No rooms, no crowds." },
            { icon: Shield, title: "Moderation tools", body: "Report and block land in a real review queue." },
            { icon: Lock, title: "Privacy first", body: "We do not keep your video or audio on our servers." },
          ].map((item) => (
            <article key={item.title} className="rounded-3xl border border-border p-6">
              <item.icon className="h-5 w-5 text-accent" aria-hidden />
              <h3 className="mt-3 font-display text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-card/40 py-20" aria-labelledby="privacy">
        <div className="mx-auto w-full max-w-6xl px-4">
          <h2 id="privacy" className="font-display text-3xl sm:text-4xl">
            Privacy & safety
          </h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Random video chat only works if people feel safe. Follow the community guidelines, do
            not share personal information, and use report if someone crosses a line. We can
            restrict abusive sessions.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/safety" className="rounded-full border border-border px-4 py-2 text-sm">
              Safety center
            </Link>
            <Link href="/community-guidelines" className="rounded-full border border-border px-4 py-2 text-sm">
              Community guidelines
            </Link>
            <Link href="/privacy" className="rounded-full border border-border px-4 py-2 text-sm">
              Privacy policy
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-8 grid gap-4">
          {faqs.map((faq) => (
            <details key={faq.id} className="rounded-2xl border border-border bg-card px-5 py-4">
              <summary className="cursor-pointer font-medium">{faq.question}</summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
        <Link href="/faq" className="mt-6 inline-block text-sm underline">
          View all FAQs
        </Link>
      </section>

      <section className="px-4 pb-24" aria-labelledby="cta">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary to-accent p-10 text-primary-foreground">
          <h2 id="cta" className="font-display text-4xl">
            Ready to meet someone new?
          </h2>
          <p className="mt-3 max-w-xl text-primary-foreground/85">
            Camera on, curiosity on. You can skip, end, or report at any moment.
          </p>
          <Link
            href="/video"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-background px-6 text-sm font-medium text-foreground"
          >
            {settings.ctaText}
          </Link>
        </div>
      </section>
    </div>
  );
}
