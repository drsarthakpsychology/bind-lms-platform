"use client";

import * as React from "react";
import Link from "next/link";

import { primaryButton, quietButton } from "@/components/ds/parts";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ClinicMyRound } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { useOffIndia } from "./pref-form";
import { PREF_POPUP, openUntilLine, showPrefPopup } from "./round-format";

/**
 * Home only: a small popup for an invited student whose OPD preference is open
 * and not saved yet. Once per browser session (sessionStorage; a blocked store
 * shows it once per page load). "Later" closes it; it comes back next session
 * until the preference is saved.
 */

const KEY = (roundId: string) => `vibha:opd-pref-popup:${roundId}`;
/** This page load's decision per round, so the answer stays the same while the page lives. */
const decided = new Map<string, boolean>();

function firstTime(roundId: string): boolean {
  const k = KEY(roundId);
  const known = decided.get(k);
  if (known !== undefined) return known;
  let show = true;
  try {
    show = window.sessionStorage.getItem(k) !== "1";
    window.sessionStorage.setItem(k, "1");
  } catch {
    // Storage blocked (private mode, test): shown once per page load.
  }
  decided.set(k, show);
  return show;
}

const noop = () => () => undefined;

export function PrefPopup({ data }: { data: ClinicMyRound | null }) {
  const want = showPrefPopup(data);
  const roundId = data?.round?.id ?? "";
  const first = React.useSyncExternalStore(noop, () => (want ? firstTime(roundId) : false), () => false);
  const [closed, setClosed] = React.useState(false);
  const off = useOffIndia();
  if (!want || !data?.round) return null;
  const close = () => {
    decided.set(KEY(roundId), false);
    setClosed(true);
  };
  return (
    <Dialog open={first && !closed} onOpenChange={(o) => (o ? undefined : close())}>
      <DialogContent showCloseButton={false} className="gap-5 sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="type-h3">{PREF_POPUP.title}</DialogTitle>
          <DialogDescription className="type-body text-foreground">{PREF_POPUP.line}</DialogDescription>
        </DialogHeader>
        <p className="type-small text-muted-foreground">{openUntilLine(data.round.closesAt, off)}</p>
        <DialogFooter className="gap-2">
          <button type="button" className={quietButton} onClick={close}>
            {PREF_POPUP.later}
          </button>
          <Link href="/opd" className={cn(primaryButton, "justify-center")} onClick={close}>
            {PREF_POPUP.fill}
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Test only: forget this page load's decisions. */
export function resetPrefPopup() {
  decided.clear();
}
