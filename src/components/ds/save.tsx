"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";

import { cn } from "@/lib/utils";
import { SuccessMark } from "./motion";
import { primaryButton } from "./parts";

/**
 * Save feedback (docs/design/MOTION_2026_11.md, section 9): the tap answers at
 * once, the wait is quiet, the end is clear, a failure is said in words.
 *
 *   useSaveState  runs one save and tracks it: idle, pending, slow (still
 *                 waiting after 400ms), saved (for 1.6s), error
 *   SaveButton    a button that keeps its label and its width through all of
 *                 it: a 14px ring only if the wait runs long, then "Saved"
 *                 with the tick
 *   SavedMark     the tick and "Saved", for a row or beside a field
 *   SaveError     the failure, in words, next to the control (never a toast alone)
 *   PendingRing   the one quiet ring for any wait that runs long
 *
 * Optimistic changes (the row moves, the switch flips) belong to the screen:
 * wrap them in React's useOptimistic inside a transition you start in the
 * `save` function. useSaveState sets its own state outside that transition, so
 * the button answers on the tap even while the transition waits.
 */

export const SAVE_SLOW_MS = 400;
export const SAVED_FOR_MS = 1600;
export const SAVE_FAILED = "Could not save. Check your connection and try again.";

export type SaveStatus = "idle" | "pending" | "slow" | "saved" | "error";

/** What a save may return: a server action result ({ ok: false } or { error }) counts as a failure. */
type SaveResult = unknown;

function failure(r: SaveResult): string | null {
  if (!r || typeof r !== "object") return null;
  const o = r as { ok?: unknown; error?: unknown };
  if (typeof o.error === "string" && o.error) return o.error;
  if (o.ok === false) return SAVE_FAILED;
  return null;
}

export function useSaveState({ slowAfter = SAVE_SLOW_MS, savedFor = SAVED_FOR_MS }: { slowAfter?: number; savedFor?: number } = {}) {
  const [status, setStatus] = React.useState<SaveStatus>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const busy = React.useRef(false);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const alive = React.useRef(true);

  const clear = React.useCallback(() => {
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
  }, []);

  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clear();
    };
  }, [clear]);

  /**
   * Run one save. A second tap while one is running is not lost: it is the
   * same save, so it is answered by the same button state and not sent twice.
   * Resolves true when it saved, false when it failed.
   */
  const run = React.useCallback(
    async (save: () => Promise<SaveResult> | SaveResult): Promise<boolean> => {
      if (busy.current) return false;
      busy.current = true;
      clear();
      setError(null);
      setStatus("pending");
      timers.current.push(setTimeout(() => alive.current && setStatus((s) => (s === "pending" ? "slow" : s)), slowAfter));
      let message: string | null;
      try {
        message = failure(await save());
      } catch {
        message = SAVE_FAILED;
      }
      busy.current = false;
      clear();
      if (!alive.current) return message === null;
      if (message) {
        setError(message);
        setStatus("error");
        return false;
      }
      setStatus("saved");
      timers.current.push(setTimeout(() => alive.current && setStatus((s) => (s === "saved" ? "idle" : s)), savedFor));
      return true;
    },
    [clear, slowAfter, savedFor],
  );

  const reset = React.useCallback(() => {
    clear();
    setError(null);
    setStatus("idle");
  }, [clear]);

  return { status, error, run, reset, pending: status === "pending" || status === "slow" };
}

/** The one quiet ring: shows only after `delayMs` (a fast answer never flashes it), then turns slowly. Still with Reduce Motion. */
export function PendingRing({ size = 14, delayMs = SAVE_SLOW_MS, className }: { size?: number; delayMs?: number; className?: string }) {
  return <span aria-hidden data-pending-ring className={cn("ds-pending-ring", className)} style={{ width: size, height: size, ["--ds-ring-wait" as string]: `${Math.max(0, Math.round(delayMs))}ms` }} />;
}

/** The tick and "Saved" (a row, a field, an admin action). Announced once. */
export function SavedMark({ children = "Saved", className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span role="status" data-saved-mark className={cn("inline-flex items-center gap-1.5 type-small font-semibold text-foreground", className)}>
      <SuccessMark size={16} className="[&_svg]:!size-2.5" />
      {children}
    </span>
  );
}

/** A save that failed, in words, next to the control that tried. Read out at once. */
export function SaveError({ message, className }: { message: string | null | undefined; className?: string }) {
  if (!message) return null;
  return (
    <p role="alert" data-save-error className={cn("type-small font-semibold text-destructive [overflow-wrap:anywhere]", className)}>
      {message}
    </p>
  );
}

/**
 * A save button that never changes width: the label stays while it waits,
 * a ring appears in its right edge only if the wait runs long, and "Saved"
 * with the tick takes the label's place for a moment (both sit in one grid
 * cell, so the wider one sets the width from the first frame). While it
 * waits a tap does nothing new but is still answered by the press.
 */
export function SaveButton({
  status,
  children,
  savedLabel = "Saved",
  className,
  type = "button",
  onClick,
  disabled,
  ...rest
}: Omit<React.ComponentProps<"button">, "children"> & { status: SaveStatus; children: React.ReactNode; savedLabel?: React.ReactNode }) {
  const waiting = status === "pending" || status === "slow";
  const saved = status === "saved";
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-busy={waiting || undefined}
      aria-disabled={waiting || undefined}
      data-save-status={status}
      onClick={(e) => {
        if (waiting) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={cn(primaryButton, "relative ds-press", className)}
    >
      <span className="grid min-w-0 place-items-center">
        <span className={cn("col-start-1 row-start-1 inline-flex min-w-0 items-center gap-2", saved && "invisible")}>{children}</span>
        <span aria-hidden={!saved} className={cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", !saved && "invisible")}>
          {saved ? <SuccessMark size={16} className="[&_svg]:!size-2.5" /> : <span className="size-4" />}
          {savedLabel}
        </span>
      </span>
      {status === "slow" ? <PendingRing delayMs={0} className="absolute top-1/2 right-1.5 -translate-y-1/2" /> : null}
      <span role="status" className="sr-only">
        {saved ? "Saved" : ""}
      </span>
    </button>
  );
}

/**
 * The submit button of a server-action form (Mark all read, Log out): on the
 * tap it turns busy and stops a second send, keeps its label and width, and
 * shows the quiet ring only if the wait runs past 400ms. Pass the look as
 * className (quietButton, a Button's classes).
 */
export function FormPendingButton({ children, className, pendingLabel, ...rest }: Omit<React.ComponentProps<"button">, "type"> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      {...rest}
      type="submit"
      disabled={pending || rest.disabled}
      aria-busy={pending || undefined}
      data-form-pending={pending ? "" : undefined}
      className={cn("relative", className)}
    >
      <span className="inline-flex min-w-0 items-center gap-2">{children}</span>
      {pending ? <PendingRing className="absolute top-1/2 right-1.5 -translate-y-1/2" /> : null}
      {pending && pendingLabel ? (
        <span role="status" className="sr-only">
          {pendingLabel}
        </span>
      ) : null}
    </button>
  );
}
