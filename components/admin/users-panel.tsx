"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CountryBadge } from "@/components/video/country-badge";

type UserRow = {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  bannedAt: string | null;
  banReason: string | null;
  countryCode: string | null;
  countryName: string | null;
  _count: { reportsReceived: number; reportsFiled: number; blocksReceived: number };
};

export function UsersPanel() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState<UserRow[]>([]);

  async function load(query = q) {
    const res = await fetch(`/api/admin/users${query ? `?q=${encodeURIComponent(query)}` : ""}`);
    const data = await res.json();
    setUsers(data.users || []);
  }

  useEffect(() => {
    load("").catch(() => toast.error("Could not load sessions"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ban(id: string, banned: boolean) {
    const res = await fetch("/api/admin/users/ban", {
      method: banned ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id, reason: banned ? "Unbanned" : "Banned by admin" }),
    });
    if (!res.ok) toast.error("Action failed");
    else {
      toast.success(banned ? "Unbanned" : "Banned");
      load();
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl">Sessions</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Anonymous session records for moderation. Report snapshots are stored with each report.
      </p>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search session id"
          aria-label="Search session id"
        />
        <Button type="submit">Search</Button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-border">
        {users.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No sessions yet.</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3">Session</th>
                <th className="p-3">Country</th>
                <th className="p-3">Last seen</th>
                <th className="p-3">Reports</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="p-3 font-mono text-xs">{u.id}</td>
                  <td className="p-3">
                    <CountryBadge code={u.countryCode} name={u.countryName} className="text-sm" />
                    {!u.countryCode && !u.countryName ? "—" : null}
                  </td>
                  <td className="p-3">{new Date(u.lastSeenAt).toLocaleString()}</td>
                  <td className="p-3">{u._count.reportsReceived}</td>
                  <td className="p-3">{u.bannedAt ? "Banned" : "Active"}</td>
                  <td className="p-3">
                    <Button size="sm" variant={u.bannedAt ? "outline" : "destructive"} onClick={() => ban(u.id, !!u.bannedAt)}>
                      {u.bannedAt ? "Unban" : "Ban"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
