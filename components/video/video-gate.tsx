"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { detectWebRtc, type WebRtcCheck } from "@/lib/webrtc";

export function VideoGate({
  supported,
  children,
}: {
  supported: boolean;
  children: ReactNode;
}) {
  const [check, setCheck] = useState<WebRtcCheck | null>(null);
  const [httpsUrl, setHttpsUrl] = useState<string | null>(null);

  useEffect(() => {
    setCheck(detectWebRtc());
    fetch("/api/dev/access")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.httpsUrl) setHttpsUrl(data.httpsUrl);
      })
      .catch(() => undefined);
  }, []);

  const status = check?.status;
  const ready = status === "ok" || (status == null && supported);

  if (status == null) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-[2rem] border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Checking camera support…</p>
      </div>
    );
  }

  if (ready) return children;

  if (status === "insecure") {
    return (
      <div className="mx-auto w-full max-w-lg rounded-[2rem] border border-border bg-card p-8 text-center">
        <h1 className="font-display text-2xl">Chrome needs a secure link</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Your S22 Ultra Chrome supports live video. Camera and microphone are blocked on plain
          <code className="mx-1">http://</code> Wi‑Fi addresses. Open the HTTPS address instead.
        </p>
        {httpsUrl ? (
          <p className="mt-4 break-all font-medium text-foreground">{httpsUrl}</p>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            On the computer running Aether, use <code>npm run dev</code> and open the
            <strong> https://192.168...:3443 </strong> URL printed in the terminal.
          </p>
        )}
        <ol className="mt-6 list-decimal space-y-2 px-4 text-left text-sm text-muted-foreground">
          <li>Same Wi‑Fi as the computer</li>
          <li>Open the https link in Chrome</li>
          <li>Tap Advanced, then Proceed (self-signed certificate)</li>
          <li>Allow camera and microphone</li>
        </ol>
        {httpsUrl ? (
          <Button className="mt-6" onClick={() => window.location.assign(httpsUrl)}>
            Open secure link
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg rounded-[2rem] border border-border bg-card p-8 text-center">
      <h1 className="font-display text-2xl">Live video is not available</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        This browser build does not expose WebRTC. Try the latest Chrome, Edge, Firefox, or Safari
        over HTTPS.
      </p>
    </div>
  );
}
