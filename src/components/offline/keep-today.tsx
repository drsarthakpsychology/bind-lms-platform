"use client";

import * as React from "react";

export const LAST_TODAY = "vibha-last-today";
export type LastLine = { label: string; text: string };

/**
 * Today, kept for a moment with no internet: only the next OPD, the next class
 * and the case count, in words, in this browser. public/sw.js shows them on
 * public/offline.html, always with their time; every visit to Today replaces
 * them and signing out wipes them (WipeToday). Dates in the words are full
 * dates, never "Tomorrow", so an old copy cannot be read wrongly.
 */
export function KeepToday({ lines }: { lines: LastLine[] }) {
  const text = JSON.stringify(lines);
  React.useEffect(() => {
    try {
      localStorage.setItem(LAST_TODAY, JSON.stringify({ v: 1, at: Date.now(), lines: JSON.parse(text) as LastLine[] }));
    } catch {
      // Storage is full or off: the offline page then only says there is no internet.
    }
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, [text]);
  return null;
}

/** On the sign-in page: whoever comes next never sees the last student's day. */
export function WipeToday() {
  React.useEffect(() => {
    try {
      localStorage.removeItem(LAST_TODAY);
    } catch {
      // Nothing was kept either.
    }
  }, []);
  return null;
}
