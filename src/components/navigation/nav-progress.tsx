"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getPendingNav, isRepeatPress, navDone, navKey, notePress, subscribePendingNav, type PendingNav } from "@/lib/nav/pending";
import styles from "./nav-progress.module.css";

/** The page being opened, or null. Re-renders when a page change starts or ends. */
export function usePendingNav(): PendingNav | null {
  return React.useSyncExternalStore(subscribePendingNav, getPendingNav, () => null);
}

/**
 * Where navigation should look "current": the page being opened while one
 * loads, so a tab or menu item lights up on the tap, not a second later.
 */
export function shownPlace(pathname: string, from: string | null | undefined, pending: PendingNav | null): { path: string; from: string | null } {
  if (!pending) return { path: pathname, from: from ?? null };
  const q = pending.key.indexOf("?");
  const pendingFrom = q >= 0 ? new URLSearchParams(pending.key.slice(q + 1)).get("from") : null;
  return { path: pending.path, from: pendingFrom };
}

/** A press on a link inside this site that the browser would follow in this tab. */
export function internalLinkKey(e: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey" | "target">): { a: HTMLAnchorElement; key: string } | null {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const t = e.target as Element | null;
  const a = t && typeof t.closest === "function" ? (t.closest("a[href]") as HTMLAnchorElement | null) : null;
  if (!a) return null;
  const target = a.getAttribute("target");
  if ((target && target !== "_self") || a.hasAttribute("download")) return null;
  const key = navKey(a.href);
  return key ? { a, key } : null;
}

/**
 * Clicks on links, seen before React handles them:
 * - a second tap on a link whose page is already loading is dropped (it would
 *   ask the server again and start the wait over);
 * - otherwise the link is remembered so it can be dimmed while its page loads.
 */
export function onLinkPressCapture(e: MouseEvent) {
  const hit = internalLinkKey(e);
  if (!hit) return;
  if (isRepeatPress(hit.key)) {
    e.preventDefault();
    return;
  }
  notePress(hit.a, hit.key);
}

/** Ends the page change once the address really changed. */
function DoneOnArrive() {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  React.useEffect(() => {
    navDone();
  }, [pathname, search]);
  return null;
}

/**
 * The thin bar at the top of every page while the next page loads, plus the
 * link-press listener. Mounted once in the root layout.
 */
export function NavProgress() {
  const pending = usePendingNav();

  React.useEffect(() => {
    document.addEventListener("click", onLinkPressCapture, true);
    // A page restored by the browser's Back keeps this module's state: clear it.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) navDone();
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onLinkPressCapture, true);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  // "done" is also the resting state: invisible, and the fade only plays
  // when it follows "loading".
  return (
    <>
      <div className={styles.bar} data-state={pending ? "loading" : "done"} data-nav-progress="" aria-hidden />
      <React.Suspense fallback={null}>
        <DoneOnArrive />
      </React.Suspense>
    </>
  );
}
