"use client";

import * as React from "react";
import { STATIC_ENTRIES, visibleEntries, type PaletteEntry } from "@/lib/search/palette";
import { blockedBy } from "@/lib/access/features";
import { lectureOnlyAllowed } from "@/lib/auth/scope";
import { CommandPalette } from "./command-palette";

/** The search with the menu places this person may open, and the full list once it is in. Loaded by PaletteHost. */
export function PaletteWithPlaces({
  list,
  flags,
  blocked,
  scope,
  defaultOpen,
  onOpen,
  admin,
  viewOnly = false,
}: {
  /** Topics, medicines and the rest; null until they arrive. */
  list: PaletteEntry[] | null;
  flags: Record<string, string>;
  blocked: string[];
  scope: "full" | "lectures_only";
  defaultOpen: boolean;
  onOpen: () => void;
  admin: boolean;
  /** A View Admin: pages for Super Admins only are left out. */
  viewOnly?: boolean;
}) {
  const blockedKey = blocked.join(",");
  const base = React.useMemo(() => {
    const allowed = !admin && scope === "lectures_only" ? lectureOnlyAllowed : undefined;
    const off = blockedKey ? blockedKey.split(",") : [];
    return visibleEntries(STATIC_ENTRIES, { flags, isAdmin: admin, viewOnly, allowed, blocked: (href) => Boolean(blockedBy(href, off)) });
  }, [flags, admin, viewOnly, scope, blockedKey]);
  const entries = React.useMemo(() => (list ? [...base, ...list] : base), [base, list]);
  return <CommandPalette entries={entries} defaultOpen={defaultOpen} onOpen={onOpen} loading={!list} admin={admin} />;
}
