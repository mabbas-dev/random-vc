import type { Metadata } from "next";
import { ReportForm } from "@/components/marketing/report-form";

export const metadata: Metadata = {
  title: "Report",
  description: "Report harassment, spam, or other abuse from a video chat session.",
};

export default function ReportPage() {
  return (
    <article id="main" className="mx-auto w-full max-w-xl px-4 py-16">
      <h1 className="font-display text-4xl">Report a user</h1>
      <p className="mt-3 text-muted-foreground">
        If you still have the other person’s session from a recent chat, paste it below. From the
        video screen you can report without copying IDs.
      </p>
      <ReportForm />
    </article>
  );
}
