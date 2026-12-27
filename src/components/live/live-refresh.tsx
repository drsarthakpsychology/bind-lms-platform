"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import type { LiveNumber } from "@/lib/app-api/contract";
import { keepWords } from "@/lib/drafts/kept-words";

/** The pages that show what other people change: Today, clinic, OPD, and the admin's Today, clinic and messages. */
const LIVE = /^\/(dashboard|clinic|opd|attendance|leave|team|schedule|admin|admin\/(clinic(\/.*)?|inbox|doubts|review))$/;
/** Open to a student also while the app is closed (the layout's own rule): nothing to load afresh there. */
const OWN = /^\/(settings|me|notifications)(\/|$)/;
/** A lecture and its files, where somebody stays long: closed is known within half a minute. */
const STAYS = /^\/courses\/[^/]+\/(lessons|materials)\//;
/** Any page that shows nothing of others only asks whether the app is closed, or open again. */
const STAYS_EVERY = 30;
const QUIET_EVERY = 60;
/** Closing waits this long for somebody who is writing, never longer. What they wrote is kept (lib/drafts/kept-words.ts). */
const WRITING_MS = 10_000;
/** Some seconds less, never the same: many open pages must not ask in the same moment. */
const spread = (s: number) => s * (0.85 + Math.random() * 0.15);
const writing = () => {
  const a = document.activeElement;
  return a instanceof HTMLElement && (a.isContentEditable || (/^(INPUT|TEXTAREA)$/.test(a.tagName) && Boolean((a as HTMLInputElement).value)));
};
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
 * `owner`: a student's own id. A lecture and every other page ask too, so the closed page comes
 * within a minute wherever they are. The page that goes saves its place first
 * (progress-ping.ts), also out of full screen.
 *
 * `closed`: what the page in front was made with. Walking from page to page
 * does not make the frame again, so without this a student who walked into a
 * closed app never saw the closed page, and one on it never saw it open again
 * or reached their own settings.
 */
export function LiveRefresh({ closed = false, owner = null }: { closed?: boolean; owner?: string | null }) {
  const router = useRouter();
  const path = usePathname();
  const at = React.useRef(path);
  /** The fields somebody wrote in on this page. */
  const typed = React.useRef(new Set<HTMLElement>());
  /** When it was last known, so that going from page to page does not ask each time. */
  const asked = React.useRef(0);
  React.useEffect(() => {
    if (!owner) return;
    const list = typed.current;
    const onInput = (e: Event) => {
      if (e.target instanceof HTMLElement) list.add(e.target);
      for (const el of list) if (!el.isConnected) list.delete(el);
    };
    document.addEventListener("input", onInput, true);
    return () => document.removeEventListener("input", onInput, true);
  }, [owner]);
  React.useEffect(() => {
    if (at.current === path) return;
    at.current = path;
    if (closed) router.refresh();
  }, [path, closed, router]);
  React.useEffect(() => {
    const live = LIVE.test(path);
    if (!closed && !live && !owner) return;
    const quiet = STAYS.test(path) ? STAYS_EVERY : QUIET_EVERY;
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last: string | null = null;
    let due = false;
    let every = live ? 10 : quiet;
    let shut = closed;
    let turned = 0;
    let etag: string | null = null;
    const next = (s = every) => {
      clearTimeout(timer);
      if (!stop) timer = setTimeout(ask, (s > 5 ? spread(s) : s) * 1000);
    };
    async function ask() {
      if (stop || document.visibilityState !== "visible") return;
      try {
        const res = await fetch(live ? "/api/live" : "/api/live?quiet=1", { cache: "no-store", headers: etag ? { "If-None-Match": etag } : {} });
        // Signed out elsewhere: the next page they open says so. One refusal can be a mistake, so it goes on asking.
        if (res.status === 401) return next(60);
        if (res.status === 200) {
          etag = res.headers.get("ETag");
          const { data } = (await res.json()) as { data: LiveNumber };
          every = live ? Math.max(5, data.every) : quiet;
          if (live && last !== null && data.n !== last) due = true;
          last = data.n;
          shut = data.closed;
          asked.current = Date.now();
        } else if (res.status === 304) asked.current = Date.now();
        else return next(live ? 60 : quiet);
        // Closed or opened: also over an open panel, and a half-written line holds it for a moment only.
        if (shut !== closed && !(shut && OWN.test(path))) {
          turned ||= Date.now();
          if (writing() && Date.now() - turned < WRITING_MS) return next(5);
          if (stop) return;
          due = false;
          if (shut && owner) keepWords(owner, typed.current);
          router.refresh();
          return next();
        }
        turned = 0;
        if (due && !busy() && !stop) {
          due = false;
          router.refresh();
        }
        next();
      } catch {
        next(30);
      }
    }
    // A quiet page that was told a moment ago waits until it is time again.
    const soon = () => next(live || closed ? 0.3 : Math.max(0.3, quiet - (Date.now() - asked.current) / 1000));
    const shown = () => {
      if (document.visibilityState === "visible") soon();
      else clearTimeout(timer);
    };
    document.addEventListener("visibilitychange", shown);
    soon();
    return () => {
      stop = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", shown);
    };
  }, [path, router, closed, owner]);
  return null;
}
