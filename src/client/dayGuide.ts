"use client";

import { useSyncExternalStore } from "react";

// The "Your day" guide on Today: shown until the owner hides it, on this phone only.
const HIDDEN_KEY = "stall:day-guide-hidden";

const listeners = new Set<() => void>();
// Used when the phone's storage is blocked, so hiding still works until a reload.
let fallbackOn = true;

export function subscribeDayGuide(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function dayGuideOn(): boolean {
  try {
    return localStorage.getItem(HIDDEN_KEY) !== "1";
  } catch {
    return fallbackOn;
  }
}

export function setDayGuideOn(on: boolean) {
  fallbackOn = on;
  try {
    if (on) localStorage.removeItem(HIDDEN_KEY);
    else localStorage.setItem(HIDDEN_KEY, "1");
  } catch {
    // Storage blocked: the change lasts until the page reloads.
  }
  for (const listener of listeners) listener();
}

/** False on the server and before the phone's storage is read, so the guide never flashes. */
export function useDayGuideOn(): boolean {
  return useSyncExternalStore(subscribeDayGuide, dayGuideOn, () => false);
}
