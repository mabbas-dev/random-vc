"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

type Overview = {
  totalUsers: number;
  onlineUsers: number;
  totalReports: number;
  pendingReports: number;
  bannedSessions: number;
  recentActivity: { id: string; type: string; note: string | null; createdAt: string }[];
};

export function AdminDashboard() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) throw new Error("Could not load dashboard");
        setData(await r.json());
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading dashboard…</p>;

  const stats = [
    { label: "Total sessions", value: data.totalUsers },
    { label: "Online now", value: data.onlineUsers },
    { label: "Total reports", value: data.totalReports },
    { label: "Pending reports", value: data.pendingReports },
    { label: "Banned sessions", value: data.bannedSessions },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-2 font-display text-3xl">{s.value}</p>
          </Card>
        ))}
      </div>
      <h2 className="mt-10 font-display text-2xl">Recent activity</h2>
      <div className="mt-4 divide-y divide-border rounded-3xl border border-border">
        {data.recentActivity.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No moderation activity yet.</p>
        ) : (
          data.recentActivity.map((item) => (
            <div key={item.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
              <div>
                <p className="font-medium">{item.type}</p>
                <p className="text-sm text-muted-foreground">{item.note || "—"}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
