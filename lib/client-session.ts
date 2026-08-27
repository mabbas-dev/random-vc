const DEVICE_KEY = "aether-device-id";
const PREFS_KEY = "aether-prefs";

import type { Gender, PreferredGender } from "@/lib/matchmaking/types";

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function loadPrefs(): { gender: Gender; preferredGender: PreferredGender } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { gender?: Gender; preferredGender?: PreferredGender };
    if (
      parsed.gender &&
      parsed.preferredGender &&
      ["male", "female", "unspecified"].includes(parsed.gender) &&
      ["male", "female", "any"].includes(parsed.preferredGender)
    ) {
      return { gender: parsed.gender, preferredGender: parsed.preferredGender };
    }
  } catch {
    return null;
  }
  return null;
}

export function savePrefs(gender: Gender, preferredGender: PreferredGender) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFS_KEY, JSON.stringify({ gender, preferredGender }));
}
