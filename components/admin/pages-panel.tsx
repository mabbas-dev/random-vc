"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PAGE_SLUGS } from "@/lib/legal-content";

type PageRow = {
  slug: string;
  title: string;
  description: string;
  body: string;
};

export function PagesPanel() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [slug, setSlug] = useState<string>("terms");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/admin/pages")
      .then((r) => r.json())
      .then((data) => setPages(data.pages || []))
      .catch(() => toast.error("Could not load pages"));
  }, []);

  const current = pages.find((p) => p.slug === slug);

  function patch(partial: Partial<PageRow>) {
    setPages((list) => list.map((p) => (p.slug === slug ? { ...p, ...partial } : p)));
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Pages</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Edit public copy. Use Markdown-style headings: lines starting with ## become section titles,
        and lines starting with - become bullets. Save each page separately.
      </p>
      <div className="mt-6">
        <Label htmlFor="slug">Page</Label>
        <select
          id="slug"
          className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        >
          {PAGE_SLUGS.map((s) => (
            <option key={s} value={s}>
              /{s}
            </option>
          ))}
        </select>
      </div>
      {current ? (
        <form
          className="mt-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            try {
              const res = await fetch("/api/admin/pages", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(current),
              });
              if (!res.ok) throw new Error("Save failed");
              toast.success(`Saved /${current.slug}`);
            } catch {
              toast.error("Could not save page");
            } finally {
              setPending(false);
            }
          }}
        >
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              className="mt-1"
              value={current.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="description">Short description</Label>
            <Input
              id="description"
              className="mt-1"
              value={current.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="body">Body</Label>
            <Textarea
              id="body"
              className="mt-1 min-h-[28rem] font-mono text-xs"
              value={current.body}
              onChange={(e) => patch({ body: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save page"}
          </Button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">Loading page…</p>
      )}
    </div>
  );
}
