"use client";

import { useEffect, useState } from "react";
import { connectPublicSocket } from "@/lib/socket";
import { formatCount } from "@/lib/utils";

export function OnlineCount({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);

  useEffect(() => {
    const socket = connectPublicSocket();
    socket.on("online:count", (payload: { count: number }) => {
      if (typeof payload?.count === "number") setCount(payload.count);
    });
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);

  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-sm">
      <span className="relative flex h-2.5 w-2.5">
        <span className="pulse-ring absolute inset-0 rounded-full bg-accent" />
        <span className="relative h-2.5 w-2.5 rounded-full bg-accent" />
      </span>
      <span>
        <strong className="text-foreground">{formatCount(count)}</strong>{" "}
        {count === 1 ? "person" : "people"} online now
      </span>
    </p>
  );
}
