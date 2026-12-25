"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

/** The pages that say "Today" or "Tomorrow". */
const DAY_PAGES = new Set(["/dashboard", "/clinic", "/opd"]);
const OLD_AFTER = 5 * 60_000;

/**
 * A page left open on a phone keeps yesterday's words: "OPD tomorrow" on the
 * day itself (a student nearly missed her turn, 25 Dec 2026). Coming back to
 * one of these pages after five minutes loads it afresh; what is typed stays.
 * `at` is when the server made the page, so an old saved copy is caught too.
 */
export function FreshDay({ at }: { at: number }) {
  const router = useRouter();
  const path = usePathname();
  const last = React.useRef(at);
  const first = React.useRef(true);
  React.useEffect(() => {
    // A page just walked to is new; only the first one can be an old copy.
    if (!first.current) last.current = Date.now();
    first.current = false;
    if (!DAY_PAGES.has(path)) return;
    const check = () => {
      if (document.visibilityState !== "visible" || Math.abs(Date.now() - last.current) < OLD_AFTER) return;
      last.current = Date.now();
      router.refresh();
    };
    check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    window.addEventListener("online", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
      window.removeEventListener("online", check);
    };
  }, [path, router]);
  return null;
}
