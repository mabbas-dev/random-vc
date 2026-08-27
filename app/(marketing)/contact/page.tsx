import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the team about product, safety, or advertising questions.",
};

export default function ContactPage() {
  return (
    <article id="main" className="mx-auto w-full max-w-xl px-4 py-16">
      <h1 className="font-display text-4xl">Contact</h1>
      <p className="mt-3 text-muted-foreground">
        For product questions, safety concerns, or advertising inquiries. Do not send illegal
        content.
      </p>
      <ContactForm />
    </article>
  );
}
