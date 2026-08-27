import { legalMetadata, LegalPage } from "@/components/marketing/legal-page";
import { prisma } from "@/lib/prisma";

export const metadata = legalMetadata(
  "FAQ",
  "Answers about matching, privacy, reports, and how live video chat works.",
);

export default async function FaqPage() {
  const faqs = await prisma.fAQ.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
  });

  return (
    <LegalPage
      title="Frequently asked questions"
      description="Straightforward answers. If yours is missing, use the contact page."
    >
      {faqs.map((faq) => (
        <section key={faq.id}>
          <h2>{faq.question}</h2>
          <p>{faq.answer}</p>
        </section>
      ))}
    </LegalPage>
  );
}
