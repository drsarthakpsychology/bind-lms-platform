"use client";

import * as React from "react";

/**
 * What the visitor is holding, only to word a help line ("Safari" or
 * "Chrome"). Never use it to hide a job: every phone gets every page.
 */
export type Device = {
  kind: "iphone" | "android" | "computer";
  /** Opened from its icon on the Home Screen. */
  installed: boolean;
  /** Opened inside another app (Instagram, WhatsApp, Facebook), which may not hand over the camera. */
  inApp: boolean;
};

const NAMED = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|LinkedInApp|Snapchat|\bLine\/|MicroMessenger|TelegramBot/i;

/** Pure: the device from what the browser says about itself. */
export function deviceFrom(ua: string, touchPoints: number, installed: boolean): Device {
  // An iPad calls itself a Mac; only the iPad has a touch screen.
  const kind = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1) ? "iphone" : /Android/.test(ua) ? "android" : "computer";
  // A page inside an app: Android says "wv"; on iPhone the word Safari is missing.
  const inside = kind === "android" ? /; wv\)/.test(ua) : kind === "iphone" ? !/Safari\//.test(ua) : false;
  return { kind, installed, inApp: !installed && (NAMED.test(ua) || inside) };
}

const noop = () => () => {};
function read(): string {
  const installed = (navigator as Navigator & { standalone?: boolean }).standalone === true || (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches);
  const d = deviceFrom(navigator.userAgent, navigator.maxTouchPoints ?? 0, installed);
  return `${d.kind}|${d.installed ? 1 : ""}|${d.inApp ? 1 : ""}`;
}

/** Null on the server and in the first draw, so both draw the same. */
export function useDevice(): Device | null {
  const s = React.useSyncExternalStore(noop, read, () => "");
  return React.useMemo(() => {
    if (!s) return null;
    const [kind, installed, inApp] = s.split("|");
    return { kind: kind as Device["kind"], installed: Boolean(installed), inApp: Boolean(inApp) };
  }, [s]);
}
