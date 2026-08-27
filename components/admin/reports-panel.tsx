"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CountryBadge } from "@/components/video/country-badge";

type Report = {
  id: string;
  reporterSessionId: string;
  reportedSessionId: string;
  reason: string;
  description: string | null;
  status: string;
  createdAt: string;
  hasSnapshot: boolean;
  reported?: {
    id: string;
    bannedAt: string | null;
    countryCode: string | null;
    countryName: string | null;
  };
};

export function ReportsPanel() {
  const [status, setStatus] = useState("all");
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const q = status === "all" ? "" : `?status=${status}`;
    const res = await fetch(`/api/admin/reports${q}`);
    const data = await res.json();
    setReports(data.reports || []);
    setLoading(false);
  }, [status]);

  useEffect(() => {
    load().catch(() => toast.error("Could not load reports"));
  }, [load]);

  async function updateStatus(id: string, next: string) {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next }),
    });
    if (!res.ok) {
      toast.error("Could not update report");
      return;
    }
    toast.success(`Marked ${next}`);
    load();
  }

  async function ban(sessionId: string) {
    const res = await fetch("/api/admin/users/ban", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, reason: "Banned from report review" }),
    });
    if (!res.ok) toast.error("Could not ban session");
    else {
      toast.success("Session banned");
      load();
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl">Reports</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Each report saves a still of the other person so you can review and ban from this page.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {["all", "pending", "reviewed", "resolved"].map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading…</p>
        ) : reports.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No reports in this filter.</p>
        ) : (
          reports.map((r) => (
            <article key={r.id} className="rounded-3xl border border-border bg-card p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                {r.hasSnapshot ? (
                  <button
                    type="button"
                    className="shrink-0 overflow-hidden rounded-2xl border border-border"
                    onClick={() => setPreviewId(r.id)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/admin/reports/${r.id}/snapshot`}
                      alt={`Snapshot for ${r.reason} report`}
                      className="h-52 w-40 object-cover"
                    />
                  </button>
                ) : (
                  <div className="grid h-52 w-40 shrink-0 place-items-center rounded-2xl border border-dashed border-border text-center text-xs text-muted-foreground">
                    No snapshot
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium capitalize">{r.reason.replace("_", " ")}</p>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{r.status}</span>
                    {r.reported?.bannedAt ? (
                      <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-xs text-destructive">Banned</span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{r.description || "No extra details."}</p>
                  <p className="mt-3">
                    <CountryBadge
                      code={r.reported?.countryCode}
                      name={r.reported?.countryName}
                      className="text-sm"
                    />
                  </p>
                  <p className="mt-2 font-mono text-xs text-muted-foreground break-all">
                    Reported: {r.reportedSessionId}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => updateStatus(r.id, "reviewed")}>
                      Reviewed
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => updateStatus(r.id, "resolved")}>
                      Resolved
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={Boolean(r.reported?.bannedAt)}
                      onClick={() => ban(r.reportedSessionId)}
                    >
                      Ban this user
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {previewId ? (
        <button
          type="button"
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
          onClick={() => setPreviewId(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/admin/reports/${previewId}/snapshot`}
            alt="Report snapshot"
            className="max-h-[90vh] max-w-full rounded-2xl"
          />
        </button>
      ) : null}
    </div>
  );
}
