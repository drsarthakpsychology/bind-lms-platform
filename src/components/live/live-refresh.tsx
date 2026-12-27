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
 *
 * `closed`: what the page in front was made with. Walking from page to page
 * does not make the frame again, so without this a student who walked into a
 * closed app never saw the closed page, and one on it never saw it open again
 * or reached their own settings.
 */
export function LiveRefresh({ closed = false }: { closed?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const at = React.useRef(path);
  React.useEffect(() => {
    if (at.current === path) return;
    at.current = path;
    if (closed) router.refresh();
  }, [path, closed, router]);
  React.useEffect(() => {
    if (!closed && !LIVE.test(path)) return;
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
          if ((last !== null && now !== last) || data.closed !== closed) due = true;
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
  }, [path, router, closed]);
  return null;
}
