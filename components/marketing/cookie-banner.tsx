"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("aether-cookie-consent");
    if (!stored) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-3xl border border-border bg-card p-4 shadow-2xl sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">
          We use essential cookies to keep your anonymous session working. We do not use advertising
          or analytics cookies unless you later opt in.{" "}
          <Link href="/cookies" className="underline">
            Cookie information
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            onClick={() => {
              window.localStorage.setItem("aether-cookie-consent", "essential");
              setVisible(false);
            }}
          >
            Essential only
          </Button>
          <Button
            onClick={() => {
              window.localStorage.setItem("aether-cookie-consent", "accepted");
              setVisible(false);
            }}
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
