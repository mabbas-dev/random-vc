import type { Metadata } from "next";
import type { ReactNode } from "react";

export function LegalPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <article id="main" className="mx-auto w-full max-w-3xl px-4 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Information</p>
      <h1 className="mt-3 font-display text-4xl">{title}</h1>
      {description ? <p className="mt-4 text-muted-foreground">{description}</p> : null}
      <div className="prose-legal mt-10 space-y-6 text-sm leading-7 text-muted-foreground [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-foreground [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:text-foreground">
        {children}
      </div>
    </article>
  );
}

export function legalMetadata(title: string, description: string): Metadata {
  return { title, description };
}
