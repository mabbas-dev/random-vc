"use client";

import { useEffect, useState } from "react";
import type { Gender, PreferredGender } from "@/lib/matchmaking/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { loadPrefs, savePrefs } from "@/lib/client-session";

const genders: { id: Gender; label: string; hint: string }[] = [
  { id: "male", label: "Male", hint: "I am male" },
  { id: "female", label: "Female", hint: "I am female" },
  { id: "unspecified", label: "Prefer not to say", hint: "Keep this private" },
];

const prefs: { id: PreferredGender; label: string; hint: string }[] = [
  { id: "male", label: "Men", hint: "Prefer to meet men" },
  { id: "female", label: "Women", hint: "Prefer to meet women" },
  { id: "any", label: "Anyone", hint: "No preference" },
];

export function SetupWizard({
  onReady,
  editPreferences = false,
}: {
  onReady: (gender: Gender, preferred: PreferredGender) => Promise<void>;
  editPreferences?: boolean;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(editPreferences ? 1 : 1);
  const [gender, setGender] = useState<Gender | null>(null);
  const [preferred, setPreferred] = useState<PreferredGender | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = loadPrefs();
    if (stored) {
      setGender(stored.gender);
      setPreferred(stored.preferredGender);
      setStep(editPreferences ? 1 : 3);
    } else {
      setStep(1);
    }
    setReady(true);
  }, [editPreferences]);

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-[2rem] border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg rounded-[2rem] border border-border bg-card p-6 shadow-xl">
      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {step === 3 && !editPreferences && gender && preferred ? "Ready" : `Step ${step} of 3`}
      </p>
      {step === 1 ? (
        <>
          <h1 className="mt-2 font-display text-3xl">Who are you?</h1>
          <p className="mt-2 text-sm text-muted-foreground">Used only for matching. Not shown as a profile.</p>
          <div className="mt-6 grid gap-3">
            {genders.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGender(g.id)}
                className={cn(
                  "rounded-2xl border px-4 py-4 text-left",
                  gender === g.id ? "border-primary bg-primary/10" : "border-border hover:bg-muted",
                )}
              >
                <span className="block font-medium">{g.label}</span>
                <span className="text-sm text-muted-foreground">{g.hint}</span>
              </button>
            ))}
          </div>
          <Button className="mt-6 w-full" disabled={!gender} onClick={() => setStep(2)}>
            Continue
          </Button>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <h1 className="mt-2 font-display text-3xl">Who do you want to meet?</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We’ll try this first. If nobody is available after a short wait, you’ll be matched with
            another compatible person.
          </p>
          <div className="mt-6 grid gap-3">
            {prefs.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setPreferred(g.id)}
                className={cn(
                  "rounded-2xl border px-4 py-4 text-left",
                  preferred === g.id ? "border-primary bg-primary/10" : "border-border hover:bg-muted",
                )}
              >
                <span className="block font-medium">{g.label}</span>
                <span className="text-sm text-muted-foreground">{g.hint}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button className="flex-1" disabled={!preferred} onClick={() => setStep(3)}>
              Continue
            </Button>
          </div>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <h1 className="mt-2 font-display text-3xl">Camera & microphone</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your browser will ask for permission. Video is sent peer-to-peer and is not recorded.
            Change matching choices later from video settings.
          </p>
          {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
          <div className="mt-6 flex gap-3">
            <Button
              className="flex-1"
              disabled={busy || !gender || !preferred}
              onClick={async () => {
                if (!gender || !preferred) return;
                setBusy(true);
                setError(null);
                try {
                  savePrefs(gender, preferred);
                  await onReady(gender, preferred);
                } catch (e) {
                  const name = e instanceof Error ? e.name : "";
                  if (name === "NotAllowedError") {
                    setError("Camera or microphone was blocked. Allow access in your browser settings.");
                  } else if (name === "NotFoundError") {
                    setError("No camera or microphone was found.");
                  } else {
                    setError(e instanceof Error ? e.message : "Could not start video.");
                  }
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Starting…" : "Allow & start"}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
