"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import type { LiveNumber } from "@/lib/app-api/contract";

/** The pages that show what other people change: Today, clinic, OPD, and the admin's Today, clinic and messages. */
const LIVE = /^\/(dashboard|clinic|opd|attendance|leave|team|schedule|admin|admin\/(clinic(\/.*)?|inbox|doubts|review))$/;
/** Somebody is writing, or has a panel open: the page waits, nothing they typed may move. */
const busy = () => {
  const a = document.activeElement;
  return Boolean((a instanceof HTMLElement && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) || document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]'));
};

/**
 * Asks "has anything changed?" every 10 seconds while a live page is in front
 * (/api/live, one number) and loads the page afresh only when it moved, so the
 * website and the phone show the same. Shows nothing itself.
 */
export function LiveRefresh() {
  const router = useRouter();
  const path = usePathname();
  React.useEffect(() => {
    if (!LIVE.test(path)) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last: string | null = null;
    let due = false;
    let every = 10;
    let etag: string | null = null;
    const next = (s = every) => {
      clearTimeout(timer);
      if (!stop) timer = setTimeout(ask, s * 1000);
    };
    async function ask() {
      if (stop || document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/live", { cache: "no-store", headers: etag ? { "If-None-Match": etag } : {} });
        // Signed out elsewhere: the next page they open says so.
        if (res.status === 401) return;
        if (res.status === 200) {
          etag = res.headers.get("ETag");
          const { data } = (await res.json()) as { data: LiveNumber };
          every = Math.max(5, data.every);
          const now = `${data.n}${data.closed}`;
          if (last !== null && now !== last) due = true;
          last = now;
        } else if (res.status !== 304) return next(60);
        if (due && !busy() && !stop) {
          due = false;
          router.refresh();
        }
        next();
      } catch {
        next(30);
      }
    }
    const shown = () => {
      if (document.visibilityState === "visible") next(0.3);
      else clearTimeout(timer);
    };
    document.addEventListener("visibilitychange", shown);
    next(0.3);
    return () => {
      stop = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", shown);
    };
  }, [path, router]);
  return null;
}
