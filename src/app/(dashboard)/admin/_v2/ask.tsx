"use client";

import * as React from "react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { btn } from "./kit";

/** One question before something that cannot be taken back: what will happen, then yes or no. The app's twin is ConfirmSheet. */
export function Ask({ open, title, body, confirm, danger, busy, typed, onConfirm, onClose }: { open: boolean; title: string; body: React.ReactNode; confirm: string; danger?: boolean; busy?: boolean; /** They must type this word first (for something very big). */ typed?: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent>{open ? <Body {...{ title, body, confirm, danger, busy, typed, onConfirm, onClose }} /> : null}</DialogContent>
    </Dialog>
  );
}

/** Mounted fresh each time, so the typed word never stays from last time. */
function Body({ title, body, confirm, danger, busy, typed, onConfirm, onClose }: Omit<React.ComponentProps<typeof Ask>, "open">) {
  const [word, setWord] = React.useState("");
  const ok = !typed || word.trim().toUpperCase() === typed;
  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{body}</DialogDescription>
      </DialogHeader>
      {typed ? (
        <label className="flex min-w-0 flex-col gap-1 type-small font-semibold">
          Type {typed} to go on
          <input value={word} onChange={(e) => setWord(e.target.value)} autoCapitalize="characters" autoComplete="off" className="h-11 min-w-0 rounded-md border border-[var(--ds-field-line,var(--ds-card-line))] bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
      ) : null}
      <DialogFooter>
        <button type="button" className={btn.quiet} onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="button" className={danger ? btn.danger : btn.primary} onClick={onConfirm} disabled={busy || !ok} aria-busy={busy || undefined}>
          {confirm}
        </button>
      </DialogFooter>
    </>
  );
}
