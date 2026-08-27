"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const reasons = [
  { value: "harassment", label: "Harassment" },
  { value: "nudity", label: "Nudity / sexual content" },
  { value: "spam", label: "Spam" },
  { value: "hate", label: "Hate / abuse" },
  { value: "fake", label: "Fake / bot" },
  { value: "other", label: "Other" },
];

export function ReportForm() {
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mt-8 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setPending(true);
        try {
          const res = await fetch("/api/reports", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reportedSessionId: String(form.get("reportedSessionId") || ""),
              reason: String(form.get("reason") || ""),
              description: String(form.get("description") || ""),
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not send report");
          toast.success("Report submitted");
          e.currentTarget.reset();
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Could not send report");
        } finally {
          setPending(false);
        }
      }}
    >
      <div>
        <Label htmlFor="reportedSessionId">Session ID</Label>
        <Input id="reportedSessionId" name="reportedSessionId" required className="mt-1" />
      </div>
      <div>
        <Label htmlFor="reason">Reason</Label>
        <select
          id="reason"
          name="reason"
          required
          className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
        >
          {reasons.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="description">Details (optional)</Label>
        <Textarea id="description" name="description" className="mt-1" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit report"}
      </Button>
    </form>
  );
}
