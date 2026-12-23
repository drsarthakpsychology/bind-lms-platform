"use client";

import * as React from "react";

import type { Res } from "@/components/clinic/result";

/** One action at a time: busy at once, a second tap ignored, a plain line when it fails. */
export function useOnce() {
  const lock = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  async function run<T>(fn: () => Promise<Res<T>>, done: (data: T) => void): Promise<boolean> {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError(null);
    const r = await fn().catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    lock.current = false;
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return false;
    }
    done(r.data);
    return true;
  }
  return { busy, error, run };
}

/** "23 Dec, 11:05 am" in India. */
export const whenLine = (at: string) => new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
