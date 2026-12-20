"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { STATIC_ENTRIES, visibleEntries, type PaletteEntry } from "@/lib/search/palette";
import { OPEN_SEARCH_EVENT, searchKey } from "@/lib/search/triggers";
import { blockedBy } from "@/lib/access/features";
import { lectureOnlyAllowed } from "@/lib/auth/scope";

// The search itself loads as its own small file after the page is up, so it
// never slows the first screen.
const CommandPalette = dynamic(() => import("./command-palette").then((m) => m.CommandPalette), { ssr: false });

/** Where the full list comes from: topics, medicines, Quick Reference and, for admins, students. */
export const SEARCH_INDEX_URL = "/api/search/index";

type Props = { isAdmin?: boolean; flags?: Record<string, string>; blocked?: string[]; scope?: "full" | "lectures_only" };

/**
 * Light search host, mounted once by the signed-in shell. It holds only the
 * menu places (so search answers at once), loads the search code when the
 * browser is idle, and fetches the full list the first time search opens.
 * Until the search code is in, it listens for ⌘K, "/" and the top bar's
 * search box itself, so no early tap is lost: search then mounts already open.
 */
export function PaletteHost({ isAdmin = false, flags = {}, blocked = [], scope = "full" }: Props) {
  const [mounted, setMounted] = React.useState(false);
  const [openAtMount, setOpenAtMount] = React.useState(false);
  const [loaded, setLoaded] = React.useState<{ key: string; entries: PaletteEntry[] } | null>(null);
  const inflight = React.useRef<string | null>(null);

  // Admin side and student side get different lists; a view switch fetches again.
  const key = `${isAdmin ? "a" : "s"}:${scope}`;
  const blockedKey = blocked.join(",");

  const base = React.useMemo(() => {
    const allowed = !isAdmin && scope === "lectures_only" ? lectureOnlyAllowed : undefined;
    const off = blockedKey ? blockedKey.split(",") : [];
    return visibleEntries(STATIC_ENTRIES, { flags, isAdmin, allowed, blocked: (href) => Boolean(blockedBy(href, off)) });
  }, [flags, isAdmin, scope, blockedKey]);

  const heavy = loaded?.key === key ? loaded.entries : null;
  const entries = React.useMemo(() => (heavy ? [...base, ...heavy] : base), [base, heavy]);

  const loadList = React.useCallback(() => {
    if (heavy || inflight.current === key) return;
    inflight.current = key;
    fetch(`${SEARCH_INDEX_URL}?v=${encodeURIComponent(key)}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? (r.json() as Promise<{ entries?: PaletteEntry[] }>) : Promise.reject(new Error(String(r.status)))))
      .then((a) => setLoaded({ key, entries: Array.isArray(a.entries) ? a.entries : [] }))
      .catch(() => undefined) // offline: the menu places still answer, and the next open tries again
      .finally(() => {
        if (inflight.current === key) inflight.current = null;
      });
  }, [heavy, key]);

  // Load the search code when the browser is idle.
  React.useEffect(() => {
    if (mounted) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMounted(true), { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(() => setMounted(true), 1500);
    return () => clearTimeout(t);
  }, [mounted]);

  // Before the search code is in: catch the first key or tap and open on arrival.
  React.useEffect(() => {
    if (mounted) return;
    function openNow() {
      setOpenAtMount(true);
      setMounted(true);
    }
    function onKey(e: KeyboardEvent) {
      if (!searchKey(e)) return;
      e.preventDefault();
      openNow();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, openNow);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, openNow);
    };
  }, [mounted]);

  if (!mounted) return null;
  return <CommandPalette entries={entries} defaultOpen={openAtMount} onOpen={loadList} loading={!heavy} admin={isAdmin} />;
}
