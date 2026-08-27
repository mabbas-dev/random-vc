"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  SkipForward,
  PhoneOff,
  Flag,
  Ban,
  Maximize,
  Settings,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { SetupWizard } from "./setup-wizard";
import { ReportModal } from "./report-modal";
import { VideoGate } from "./video-gate";
import { DraggablePip } from "./draggable-pip";
import { CountryBadge } from "./country-badge";
import { useVideoSession } from "./use-video-session";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/utils";

function statusLabel(status: string, error: string | null) {
  if (status === "searching") return "Finding someone...";
  if (status === "connecting" || status === "connecting_socket") return "Connecting...";
  if (status === "connected") return "Connected";
  if (status === "disconnected") return "Partner disconnected";
  if (status === "error") return error || "Something went wrong";
  return "Ready";
}

export function VideoApp() {
  const session = useVideoSession();
  const [started, setStarted] = useState(false);
  const [editPreferences, setEditPreferences] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const snapshotRef = useRef<Blob | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const inCall = session.status === "connected" || session.status === "connecting";
  const searching = session.status === "searching" || session.status === "connecting_socket";

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    html.classList.add("video-app-lock");
    body.classList.add("video-app-lock");
    return () => {
      html.classList.remove("video-app-lock");
      body.classList.remove("video-app-lock");
    };
  }, []);

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      {!started ? (
        <>
          <header className="flex shrink-0 items-center justify-between px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <p className="text-sm text-muted-foreground">{formatCount(session.onlineCount)} online</p>
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto px-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <div className="mx-auto flex w-full max-w-2xl items-center py-4">
              <VideoGate supported={session.webrtcSupported}>
                <SetupWizard
                  key={editPreferences ? "edit-prefs" : "start"}
                  editPreferences={editPreferences}
                  onReady={async (gender, preferred) => {
                    await session.begin(gender, preferred);
                    setEditPreferences(false);
                    setStarted(true);
                  }}
                />
              </VideoGate>
            </div>
          </main>
        </>
      ) : (
        <div className="relative min-h-0 flex-1 overflow-hidden bg-black" ref={stageRef}>
          <video
            ref={session.remoteVideoRef}
            className="absolute inset-0 h-full w-full object-cover object-center"
            autoPlay
            playsInline
            aria-label="Remote video"
          />
          {searching ||
          session.status === "connecting" ||
          session.status === "disconnected" ||
          session.status === "idle" ||
          session.status === "error" ? (
            <div className="absolute inset-0 z-10 grid place-items-center bg-black/75 px-6 text-center text-white">
              <div className="max-w-md">
                {searching || session.status === "connecting" ? (
                  <>
                    <div className="mx-auto mb-6 h-24 w-24 rounded-full border-2 border-cyan-300/40">
                      <div className="pulse-ring mx-auto mt-8 h-8 w-8 rounded-full bg-cyan-300/80" />
                    </div>
                    <p className="font-display text-3xl sm:text-4xl">
                      {session.status === "connecting" ? "Connecting…" : "Finding someone…"}
                    </p>
                    <p className="mt-3 text-base text-white/80">
                      {session.status === "connecting"
                        ? "Hold on — we are opening the live video link."
                        : "Searching for a match. Keep this screen open."}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-3xl sm:text-4xl">
                      {statusLabel(session.status, session.error)}
                    </p>
                    {session.error ? <p className="mt-3 text-sm text-white/75">{session.error}</p> : null}
                    <Button className="mt-8 h-12 px-8 text-base" onClick={() => session.findNew()}>
                      Find Someone New
                    </Button>
                  </>
                )}
              </div>
            </div>
          ) : null}

          {session.needsAudioUnlock && session.status === "connected" ? (
            <button
              type="button"
              className="absolute inset-0 z-20 grid place-items-center bg-black/50 text-white"
              onClick={() => session.unlockRemoteAudio()}
            >
              <span className="rounded-full bg-white px-6 py-3 text-sm font-medium text-black">Tap for sound</span>
            </button>
          ) : null}

          <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-3 pb-8 pt-[max(0.6rem,env(safe-area-inset-top))]">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <p className="text-sm text-white/80">{formatCount(session.onlineCount)} online</p>
          </header>

          <div className="absolute left-3 top-[max(3.2rem,calc(env(safe-area-inset-top)+2.4rem))] z-30 flex max-w-[70%] flex-col gap-1">
            <div className="w-fit rounded-full bg-black/50 px-3 py-1 text-xs text-white">
              {statusLabel(session.status, session.error)}
            </div>
            {session.status === "connected" || session.status === "connecting" ? (
              <CountryBadge
                code={session.partnerCountry?.code}
                name={session.partnerCountry?.name}
                className="w-fit rounded-full bg-black/55 px-3 py-1 text-xs text-white"
              />
            ) : null}
          </div>

          <DraggablePip videoRef={session.localVideoRef} />

          <div className="absolute inset-x-0 bottom-0 z-40 flex flex-nowrap items-center justify-center gap-2 overflow-x-auto bg-gradient-to-t from-black/85 to-transparent px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10">
            <Control
              label={session.micOn ? "Mute microphone" : "Unmute microphone"}
              onClick={session.toggleMic}
            >
              {session.micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Control>
            <Control
              label={session.cameraOn ? "Turn camera off" : "Turn camera on"}
              onClick={session.toggleCamera}
            >
              {session.cameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Control>
            <Control label="Skip to next person" onClick={session.skip} disabled={!inCall && !searching}>
              <SkipForward className="h-5 w-5" />
            </Control>
            <Control
              label="End conversation"
              onClick={() => {
                session.endCall();
                setStarted(false);
              }}
              danger
            >
              <PhoneOff className="h-5 w-5" />
            </Control>
            <Control
              label="Report"
              onClick={async () => {
                snapshotRef.current = await session.captureReportSnapshot();
                setReportOpen(true);
              }}
              disabled={!session.partnerSessionId}
            >
              <Flag className="h-5 w-5" />
            </Control>
            <Control
              label="Block"
              onClick={async () => {
                try {
                  await session.blockPartner();
                  toast.success("Blocked. Finding someone else.");
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Could not block");
                }
              }}
              disabled={!session.partnerSessionId}
            >
              <Ban className="h-5 w-5" />
            </Control>
            <Control
              label="Fullscreen"
              onClick={() => {
                const el = stageRef.current;
                if (!el) return;
                if (document.fullscreenElement) document.exitFullscreen();
                else el.requestFullscreen().catch(() => undefined);
              }}
            >
              <Maximize className="h-5 w-5" />
            </Control>
            <Control label="Settings" onClick={() => setSettingsOpen((v) => !v)}>
              <Settings className="h-5 w-5" />
            </Control>
          </div>

          {settingsOpen ? (
            <div className="absolute bottom-24 left-3 right-3 z-50 rounded-2xl border border-white/10 bg-black/80 p-4 text-sm text-white sm:left-auto sm:w-80">
              <p className="font-medium">Settings</p>
              <p className="mt-2 text-white/70">
                Drag your camera preview anywhere. Matching choices are saved on this device.
              </p>
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => session.startMedia(true, true).catch((e) => toast.error(String(e)))}
              >
                Restart camera
              </Button>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() => {
                  session.endCall();
                  setEditPreferences(true);
                  setStarted(false);
                  setSettingsOpen(false);
                }}
              >
                Change preferences
              </Button>
            </div>
          ) : null}
        </div>
      )}

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onSubmit={async (reason, description) => {
          await session.reportPartner(reason, description, snapshotRef.current);
          snapshotRef.current = null;
          toast.success("Report sent");
        }}
      />
    </div>
  );
}

function Control({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center rounded-full text-white disabled:opacity-40 sm:h-12 sm:w-12",
        danger ? "bg-red-600 hover:bg-red-500" : "bg-white/15 hover:bg-white/25",
      )}
    >
      {children}
    </button>
  );
}
