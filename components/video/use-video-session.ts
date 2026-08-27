"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { connectAppSocket } from "@/lib/socket";
import { webrtcReady } from "@/lib/webrtc";
import { getOrCreateDeviceId } from "@/lib/client-session";
import { captureVideoFrame, detectClientCountry } from "@/lib/client-capture";
import type { Gender, PreferredGender } from "@/lib/matchmaking/types";
import type { IceServer } from "@/lib/ice";

export type CallStatus =
  | "idle"
  | "connecting_socket"
  | "searching"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

type SignalRole = "offerer" | "answerer";

function serializeCandidate(candidate: RTCIceCandidate) {
  return {
    candidate: candidate.candidate,
    sdpMid: candidate.sdpMid,
    sdpMLineIndex: candidate.sdpMLineIndex,
    usernameFragment: candidate.usernameFragment,
  };
}

export function useVideoSession() {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [partnerSessionId, setPartnerSessionId] = useState<string | null>(null);
  const [partnerCountry, setPartnerCountry] = useState<{ code: string | null; name: string | null } | null>(
    null,
  );
  const [onlineCount, setOnlineCount] = useState(0);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [needsAudioUnlock, setNeedsAudioUnlock] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingIce = useRef<RTCIceCandidateInit[]>([]);
  const pendingOffer = useRef<RTCSessionDescriptionInit | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const iceServersRef = useRef<IceServer[]>([]);
  const prefsRef = useRef<{ gender: Gender; preferredGender: PreferredGender } | null>(null);
  const attachedRef = useRef(false);
  const makingPeer = useRef(false);

  const attachLocal = useCallback(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
      localVideoRef.current.play().catch(() => undefined);
    }
  }, []);

  const attachRemote = useCallback((stream: MediaStream) => {
    const el = remoteVideoRef.current;
    if (!el) return;
    el.srcObject = stream;
    el.playsInline = true;
    const play = el.play();
    if (play) {
      play.catch(() => setNeedsAudioUnlock(true));
    }
  }, []);

  const cleanupPeer = useCallback(() => {
    pendingIce.current = [];
    pendingOffer.current = null;
    makingPeer.current = false;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    pcRef.current?.close();
    pcRef.current = null;
    setPartnerSessionId(null);
    setPartnerCountry(null);
    setNeedsAudioUnlock(false);
  }, []);

  const stopLocal = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
  }, []);

  const applyPendingIce = useCallback(async () => {
    const pc = pcRef.current;
    if (!pc?.remoteDescription) return;
    const queued = pendingIce.current.splice(0);
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(candidate);
      } catch {
        /* ignore stale */
      }
    }
  }, []);

  const createPeer = useCallback(
    async (role: SignalRole) => {
      const heldOffer = pendingOffer.current;
      makingPeer.current = true;
      pendingIce.current = [];
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      pcRef.current?.close();
      pcRef.current = null;
      pendingOffer.current = heldOffer;
      setNeedsAudioUnlock(false);

      const pc = new RTCPeerConnection({
        iceServers: iceServersRef.current,
        iceCandidatePoolSize: 8,
        bundlePolicy: "max-bundle",
        rtcpMuxPolicy: "require",
      });
      pcRef.current = pc;

      localStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      pc.ontrack = (event) => {
        const stream = event.streams[0] ?? new MediaStream([event.track]);
        attachRemote(stream);
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit("signal:ice", { candidate: serializeCandidate(event.candidate) });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
          setStatus("connected");
          setError(null);
          remoteVideoRef.current?.play().catch(() => setNeedsAudioUnlock(true));
        }
        if (pc.connectionState === "failed") {
          setStatus("error");
          setError(
            "The video link failed. On a phone this is often the Wi‑Fi/carrier firewall. Stay on the same Wi‑Fi as the computer, then tap Find Someone New.",
          );
        }
        if (pc.connectionState === "disconnected") setStatus("disconnected");
      };

      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "failed") {
          pc.restartIce();
        }
      };

      if (role === "offerer") {
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
        await pc.setLocalDescription(offer);
        socketRef.current?.emit("signal:offer", { sdp: pc.localDescription });
      } else if (pendingOffer.current) {
        const offer = pendingOffer.current;
        pendingOffer.current = null;
        await pc.setRemoteDescription(offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketRef.current?.emit("signal:answer", { sdp: pc.localDescription });
        await applyPendingIce();
      }
      makingPeer.current = false;
    },
    [applyPendingIce, attachRemote],
  );

  const joinQueue = useCallback(() => {
    const prefs = prefsRef.current;
    if (!prefs || !socketRef.current) return;
    setStatus("searching");
    setError(null);
    socketRef.current.emit("queue:join", prefs, (res: { ok?: boolean; error?: string }) => {
      if (!res?.ok) {
        setStatus("error");
        setError(res?.error || "Could not join matchmaking.");
      }
    });
  }, []);

  const ensureSocket = useCallback(async (socketToken: string) => {
    if (socketRef.current) {
      if (!socketRef.current.connected) socketRef.current.connect();
      return socketRef.current;
    }
    setStatus("connecting_socket");
    const iceRes = await fetch("/api/ice", { cache: "no-store", credentials: "include" });
    if (!iceRes.ok) throw new Error("Could not load connection settings.");
    const iceJson = (await iceRes.json()) as { iceServers: IceServer[] };
    iceServersRef.current = iceJson.iceServers;

    const socket = connectAppSocket(socketToken);
    socketRef.current = socket;

    socket.on("connect", () => {
      if (prefsRef.current) joinQueue();
    });
    socket.on("connect_error", (err: Error) => {
      const msg = String(err?.message || "");
      setStatus("error");
      if (msg.includes("banned")) {
        setError("This session is restricted. If an admin just unbanned you, tap Find Someone New.");
      } else if (msg.includes("unauthorized")) {
        setError("Your session expired. Refresh the page and try again.");
      } else {
        setError("Could not reach the chat server. Refresh and try again.");
      }
    });
    socket.on("online:count", (payload: { count: number }) => {
      if (typeof payload?.count === "number") setOnlineCount(payload.count);
    });
    socket.on("session:replaced", () => {
      setError("This session was opened in another tab.");
      setStatus("error");
    });
    socket.on("queue:searching", () => setStatus("searching"));
    socket.on("match:found", async (payload: {
      partnerSessionId: string;
      role: SignalRole;
      countryCode?: string | null;
      countryName?: string | null;
    }) => {
      setPartnerSessionId(payload.partnerSessionId);
      setPartnerCountry({
        code: payload.countryCode || null,
        name: payload.countryName || null,
      });
      setStatus("connecting");
      await createPeer(payload.role);
    });
    socket.on("signal:offer", async (payload: { sdp: RTCSessionDescriptionInit }) => {
      if (!payload?.sdp) return;
      const pc = pcRef.current;
      if (!pc || makingPeer.current) {
        pendingOffer.current = payload.sdp;
        return;
      }
      await pc.setRemoteDescription(payload.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("signal:answer", { sdp: pc.localDescription });
      await applyPendingIce();
    });
    socket.on("signal:answer", async (payload: { sdp: RTCSessionDescriptionInit }) => {
      const pc = pcRef.current;
      if (!pc || !payload?.sdp) return;
      if (pc.signalingState === "stable") return;
      await pc.setRemoteDescription(payload.sdp);
      await applyPendingIce();
    });
    socket.on("signal:ice", async (payload: { candidate?: RTCIceCandidateInit }) => {
      if (!payload?.candidate) return;
      const pc = pcRef.current;
      if (!pc?.remoteDescription) {
        pendingIce.current.push(payload.candidate);
        return;
      }
      try {
        await pc.addIceCandidate(payload.candidate);
      } catch {
        /* ignore */
      }
    });
    socket.on("match:ended", () => {
      cleanupPeer();
      setStatus("disconnected");
    });
    socket.on("disconnect", () => {
      setStatus((current) => {
        if (current === "searching" || current === "connected" || current === "connecting") {
          setError("Disconnected from the server. Reconnecting…");
          return "error";
        }
        return current;
      });
    });

    return socket;
  }, [applyPendingIce, cleanupPeer, createPeer, joinQueue]);

  const startMedia = useCallback(
    async (video = true, audio = true) => {
      if (!webrtcReady()) {
        throw new Error("This page must be opened over HTTPS for camera access on a phone.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: video
          ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }
          : false,
        audio: audio ? { echoCancellation: true, noiseSuppression: true } : false,
      });
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = stream;
      setCameraOn(stream.getVideoTracks().some((t) => t.enabled));
      setMicOn(stream.getAudioTracks().some((t) => t.enabled));
      attachLocal();
      const pc = pcRef.current;
      if (pc) {
        const senders = pc.getSenders();
        for (const track of stream.getTracks()) {
          const sender = senders.find((s) => s.track?.kind === track.kind);
          if (sender) await sender.replaceTrack(track);
          else pc.addTrack(track, stream);
        }
      }
      return stream;
    },
    [attachLocal],
  );

  const begin = useCallback(
    async (gender: Gender, preferredGender: PreferredGender) => {
      prefsRef.current = { gender, preferredGender };
      setError(null);
      const country = await detectClientCountry();
      const sessionRes = await fetch("/api/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: getOrCreateDeviceId(),
          countryCode: country?.code,
        }),
      });
      const data = await sessionRes.json().catch(() => ({}));
      if (!sessionRes.ok) {
        throw new Error(data.error || "Could not create a session.");
      }
      if (!data.socketToken) {
        throw new Error("Could not authorize the video session.");
      }
      await startMedia(true, true);
      await ensureSocket(data.socketToken);
      if (socketRef.current?.connected) joinQueue();
    },
    [ensureSocket, joinQueue, startMedia],
  );

  const skip = useCallback(() => {
    cleanupPeer();
    socketRef.current?.emit("queue:skip", () => joinQueue());
  }, [cleanupPeer, joinQueue]);

  const endCall = useCallback(() => {
    socketRef.current?.emit("call:end");
    cleanupPeer();
    socketRef.current?.emit("queue:leave");
    setStatus("idle");
  }, [cleanupPeer]);

  const findNew = useCallback(() => {
    cleanupPeer();
    if (socketRef.current && !socketRef.current.connected) {
      socketRef.current.connect();
    }
    joinQueue();
  }, [cleanupPeer, joinQueue]);

  const unlockRemoteAudio = useCallback(() => {
    const el = remoteVideoRef.current;
    if (!el) return;
    el.muted = false;
    el.play()
      .then(() => setNeedsAudioUnlock(false))
      .catch(() => undefined);
  }, []);

  const toggleMic = useCallback(() => {
    const next = !micOn;
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  }, [micOn]);

  const toggleCamera = useCallback(() => {
    const next = !cameraOn;
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCameraOn(next);
  }, [cameraOn]);

  const captureReportSnapshot = useCallback(async () => {
    return captureVideoFrame(remoteVideoRef.current);
  }, []);

  const reportPartner = useCallback(
    async (reason: string, description?: string, snapshot?: Blob | null) => {
      if (!partnerSessionId) throw new Error("No partner to report.");
      const frame = snapshot ?? (await captureVideoFrame(remoteVideoRef.current));
      const form = new FormData();
      form.set("reportedSessionId", partnerSessionId);
      form.set("reason", reason);
      if (description) form.set("description", description);
      if (frame) form.set("snapshot", frame, "partner.jpg");
      const res = await fetch("/api/reports", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not report");
    },
    [partnerSessionId],
  );

  const blockPartner = useCallback(async () => {
    if (!partnerSessionId) throw new Error("No partner to block.");
    const res = await fetch("/api/blocks", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blockedSessionId: partnerSessionId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not block");
    skip();
  }, [partnerSessionId, skip]);

  useEffect(() => {
    attachLocal();
  });

  useEffect(() => {
    if (attachedRef.current) return;
    attachedRef.current = true;
    return () => {
      socketRef.current?.emit("queue:leave");
      socketRef.current?.removeAllListeners();
      socketRef.current?.disconnect();
      cleanupPeer();
      stopLocal();
    };
  }, [cleanupPeer, stopLocal]);

  return {
    status,
    error,
    partnerSessionId,
    partnerCountry,
    onlineCount,
    cameraOn,
    micOn,
    needsAudioUnlock,
    localVideoRef,
    remoteVideoRef,
    begin,
    skip,
    endCall,
    findNew,
    unlockRemoteAudio,
    toggleMic,
    toggleCamera,
    startMedia,
    reportPartner,
    captureReportSnapshot,
    blockPartner,
    webrtcSupported: webrtcReady(),
  };
}
