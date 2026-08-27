"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "aether-pip-pos";
const PIP = { w: 108, h: 144 };

type Point = { x: number; y: number };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function readStored(): Point | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Point;
    if (typeof parsed.x === "number" && typeof parsed.y === "number") return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

export function DraggablePip({
  videoRef,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: Point;
    moved: boolean;
  } | null>(null);
  const [pos, setPos] = useState<Point>({ x: 12, y: 12 });

  const placeDefault = useCallback(() => {
    const parent = wrapRef.current?.offsetParent as HTMLElement | null;
    if (!parent) return { x: 12, y: 12 };
    const stored = readStored();
    const maxX = Math.max(8, parent.clientWidth - PIP.w - 8);
    const maxY = Math.max(8, parent.clientHeight - PIP.h - 8);
    if (stored) {
      return { x: clamp(stored.x, 8, maxX), y: clamp(stored.y, 8, maxY) };
    }
    return { x: maxX, y: 12 };
  }, []);

  useEffect(() => {
    const apply = () => setPos(placeDefault());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [placeDefault]);

  const bounds = useCallback(() => {
    const parent = wrapRef.current?.offsetParent as HTMLElement | null;
    const width = parent?.clientWidth ?? window.innerWidth;
    const height = parent?.clientHeight ?? window.innerHeight;
    return {
      maxX: Math.max(8, width - PIP.w - 8),
      maxY: Math.max(8, height - PIP.h - 8),
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="absolute left-0 top-0 z-50 cursor-grab touch-none select-none active:cursor-grabbing"
      style={{
        width: PIP.w,
        height: PIP.h,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          origin: pos,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        const { maxX, maxY } = bounds();
        setPos({
          x: clamp(drag.origin.x + dx, 8, maxX),
          y: clamp(drag.origin.y + dy, 8, maxY),
        });
      }}
      onPointerUp={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        setPos((current) => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
          } catch {
            /* ignore */
          }
          return current;
        });
      }}
    >
      <video
        ref={videoRef}
        className="h-full w-full rounded-2xl border border-white/25 object-cover shadow-xl"
        autoPlay
        muted
        playsInline
        aria-label="Your video. Drag to move."
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[10px] font-medium text-white/80 drop-shadow">
        Drag
      </span>
    </div>
  );
}
