"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const reasons = [
  { value: "harassment", label: "Harassment" },
  { value: "nudity", label: "Nudity / sexual content" },
  { value: "spam", label: "Spam" },
  { value: "hate", label: "Hate / abuse" },
  { value: "fake", label: "Fake / bot" },
  { value: "other", label: "Other" },
];

export function ReportModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, description?: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("harassment");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Dialog open={open} onClose={onClose} title="Report this person">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          A still of the other person is saved with this report for admin review.
        </p>
        <div>
          <Label htmlFor="report-reason">Reason</Label>
          <select
            id="report-reason"
            className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {reasons.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="report-desc">Details (optional)</Label>
          <Textarea
            id="report-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            className="mt-1"
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await onSubmit(reason, description || undefined);
                onClose();
              } catch (e) {
                setError(e instanceof Error ? e.message : "Could not send report");
              } finally {
                setBusy(false);
              }
            }}
          >
            Submit report
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
