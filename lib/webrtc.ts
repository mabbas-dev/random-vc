export type WebRtcCheck =
  | { status: "ok" }
  | { status: "insecure" }
  | { status: "unsupported" };

function peerConnectionCtor(): typeof RTCPeerConnection | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as Window & {
    webkitRTCPeerConnection?: typeof RTCPeerConnection;
    mozRTCPeerConnection?: typeof RTCPeerConnection;
  };
  return window.RTCPeerConnection || w.webkitRTCPeerConnection || w.mozRTCPeerConnection;
}

function hasGetUserMedia(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    webkitGetUserMedia?: unknown;
    mozGetUserMedia?: unknown;
  };
  return Boolean(
    navigator.mediaDevices?.getUserMedia || nav.webkitGetUserMedia || nav.mozGetUserMedia,
  );
}

export function detectWebRtc(): WebRtcCheck {
  if (typeof window === "undefined") return { status: "unsupported" };
  if (!window.isSecureContext) return { status: "insecure" };
  if (!peerConnectionCtor() || !hasGetUserMedia()) return { status: "unsupported" };
  return { status: "ok" };
}

export function webrtcReady(): boolean {
  return detectWebRtc().status === "ok";
}
