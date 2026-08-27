import Link from "next/link";
import type { PublicSettings } from "@/lib/settings";

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/safety", label: "Safety" },
  { href: "/community-guidelines", label: "Guidelines" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/report", label: "Report" },
  { href: "/advertise", label: "Advertise" },
];

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-xl">{settings.siteName}</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{settings.footerText}</p>
        </div>
        <div>
          <p className="text-sm font-medium">Explore</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            {footerLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium">Contact</p>
          <a className="mt-3 block text-sm text-muted-foreground hover:text-foreground" href={`mailto:${settings.contactEmail}`}>
            {settings.contactEmail}
          </a>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {settings.siteName}. Video is never recorded.
      </div>
    </footer>
  );
}
