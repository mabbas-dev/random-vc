"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Settings = Record<string, string | number | boolean | null>;
type FAQ = { id: string; question: string; answer: string; order: number; published: boolean };

export function SettingsPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data.settings);
        setFaqs(data.faqs || []);
      })
      .catch(() => toast.error("Could not load settings"));
  }, []);

  if (!settings) return <p className="text-muted-foreground">Loading settings…</p>;

  function field(name: string, label: string, multiline = false) {
    const value = String(settings?.[name] ?? "");
    return (
      <div>
        <Label htmlFor={name}>{label}</Label>
        {multiline ? (
          <Textarea
            id={name}
            className="mt-1"
            value={value}
            onChange={(e) => setSettings((s) => ({ ...s!, [name]: e.target.value }))}
          />
        ) : (
          <Input
            id={name}
            className="mt-1"
            value={value}
            onChange={(e) => setSettings((s) => ({ ...s!, [name]: e.target.value }))}
          />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Settings</h1>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await fetch("/api/admin/settings", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...settings,
              matchFallbackSeconds: Number(settings.matchFallbackSeconds),
              maintenanceMode: Boolean(settings.maintenanceMode),
              logoUrl: settings.logoUrl || null,
              socialTwitter: settings.socialTwitter || null,
              socialInstagram: settings.socialInstagram || null,
              socialDiscord: settings.socialDiscord || null,
              seoTitle: settings.seoTitle || null,
              seoDescription: settings.seoDescription || null,
              seoOgImage: settings.seoOgImage || null,
              heroImageUrl: settings.heroImageUrl || null,
            }),
          });
          if (!res.ok) toast.error("Could not save");
          else toast.success("Settings saved");
        }}
      >
        {field("siteName", "Website name")}
        {field("siteDescription", "Website description", true)}
        {field("logoUrl", "Logo URL")}
        {field("heroTitle", "Homepage headline")}
        {field("heroSubtitle", "Homepage subtitle", true)}
        {field("ctaText", "CTA text")}
        {field("aboutText", "About text", true)}
        {field("footerText", "Footer text")}
        {field("contactEmail", "Contact email")}
        {field("socialTwitter", "Twitter / X URL")}
        {field("socialInstagram", "Instagram URL")}
        {field("socialDiscord", "Discord URL")}
        {field("seoTitle", "SEO title")}
        {field("seoDescription", "SEO description", true)}
        {field("seoOgImage", "Open Graph image URL")}
        {field("heroImageUrl", "Homepage hero image URL")}
        <div>
          <Label htmlFor="matchFallbackSeconds">Match fallback seconds</Label>
          <Input
            id="matchFallbackSeconds"
            type="number"
            min={3}
            max={120}
            className="mt-1"
            value={String(settings.matchFallbackSeconds ?? 15)}
            onChange={(e) =>
              setSettings((s) => ({ ...s!, matchFallbackSeconds: Number(e.target.value) }))
            }
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(settings.maintenanceMode)}
            onChange={(e) => setSettings((s) => ({ ...s!, maintenanceMode: e.target.checked }))}
          />
          Maintenance mode
        </label>
        <Button type="submit">Save settings</Button>
      </form>

      <h2 className="mt-12 font-display text-2xl">FAQ entries</h2>
      <div className="mt-4 space-y-4">
        {faqs.map((faq) => (
          <div key={faq.id} className="rounded-2xl border border-border p-4">
            <Input
              value={faq.question}
              onChange={(e) =>
                setFaqs((list) => list.map((f) => (f.id === faq.id ? { ...f, question: e.target.value } : f)))
              }
            />
            <Textarea
              className="mt-2"
              value={faq.answer}
              onChange={(e) =>
                setFaqs((list) => list.map((f) => (f.id === faq.id ? { ...f, answer: e.target.value } : f)))
              }
            />
            <div className="mt-2 flex gap-2">
              <Button
                size="sm"
                onClick={async () => {
                  const res = await fetch("/api/admin/faqs", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(faq),
                  });
                  if (!res.ok) toast.error("Could not save FAQ");
                  else toast.success("FAQ saved");
                }}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={async () => {
                  await fetch("/api/admin/faqs", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: faq.id }),
                  });
                  setFaqs((list) => list.filter((f) => f.id !== faq.id));
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          onClick={async () => {
            const res = await fetch("/api/admin/faqs", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                question: "New question",
                answer: "Write the answer here.",
                order: faqs.length + 1,
                published: true,
              }),
            });
            const data = await res.json();
            if (data.faq) setFaqs((list) => [...list, data.faq]);
          }}
        >
          Add FAQ
        </Button>
      </div>
    </div>
  );
}
