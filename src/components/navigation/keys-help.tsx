"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { isTypingTarget } from "@/lib/search/triggers";
import { keysFor, type KeyRow } from "./page-keys";

/** "?" opens one short list of the keys for the page you are on. Nothing is on screen until then. */
export function KeysHelp() {
  const [rows, setRows] = React.useState<KeyRow[] | null>(null);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "?" || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || isTypingTarget(e.target)) return;
      // Never over an open panel, and never in a timed test.
      if (document.querySelector('[role="dialog"]') || window.location.pathname.startsWith("/prep/mock")) return;
      e.preventDefault();
      setRows(keysFor(window.location.pathname, Boolean(document.querySelector("[data-list-finder] input:not(:disabled)"))));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <Dialog open={rows !== null} onOpenChange={(o) => !o && setRows(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogTitle>Keys on this page</DialogTitle>
        <DialogDescription className="sr-only">What each key does here</DialogDescription>
        <dl className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
          {(rows ?? []).map((r) => (
            <div key={r.keys} className="flex min-w-0 items-center justify-between gap-4 py-2.5">
              <dd className="min-w-0 type-small">{r.does}</dd>
              <dt className="order-last shrink-0">
                <kbd className="rounded-md border border-[var(--ds-card-line)] px-2 py-0.5 type-small font-semibold">{r.keys}</kbd>
              </dt>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
