"use client";

import { flagEmoji } from "@/lib/geo";

export function CountryBadge({
  code,
  name,
  className,
}: {
  code?: string | null;
  name?: string | null;
  className?: string;
}) {
  if (!code && !name) return null;
  const flag = flagEmoji(code);
  return (
    <span className={className}>
      {flag ? <span className="mr-1.5">{flag}</span> : null}
      {name || code}
    </span>
  );
}
