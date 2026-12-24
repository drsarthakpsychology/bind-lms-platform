"use client";

import * as React from "react";
import { SochSpot } from "@/components/soch";
import { useOffline } from "@/lib/hooks/use-offline";
import { flushOnExit, flushSaves, getSaveStatus, getServerSaveStatus, installStaleWatch, reloadForNewVersion, setSaveOwner, subscribeSaveStatus } from "@/lib/save/client";

export const SAVE_NOTE_TEXT = {
  offline: "You are offline. Your work is kept and will send when you are back.",
  retrying: "Couldn't save, retrying",
  "signed-out": "Couldn't save. Sign in again to keep your work.",
  stale: "New version ready. Reload to keep saving.",
} as const;

/**
 * The note sits above the phone tab bar and any thumb bar or pinned action,
 * the same offset the toaster uses (components/ui/sonner.tsx). On wide screens
 * --nav-h is 0, so it sits 16px off the bottom edge.
 */
export const SAVE_NOTE_BOTTOM = "calc(var(--nav-h, 0px) + var(--thumb-h, 0px) + var(--sticky-h, 0px) + 16px)";

type Note = keyof typeof SAVE_NOTE_TEXT;

/** Offline, Soch holds the loose plug where the dot is. Otherwise the dot. */
function SochDot({ show, children }: { show: boolean; children: React.ReactNode }) {
  return show ? <SochSpot place="offline" alt="" size={52} fallback={children} className="-my-1" /> : children;
}

/**
 * Runs the save outbox for the signed-in student (src/lib/save/client.ts) and
 * shows a small note while the device is offline or a save keeps failing.
 * Mounted once by the dashboard layout. Renders nothing while all is well.
 */
export function SaveStatus({ owner }: { owner: string }) {
  const status = React.useSyncExternalStore(subscribeSaveStatus, getSaveStatus, getServerSaveStatus);
  const { offline } = useOffline();

  React.useEffect(() => {
    installStaleWatch();
    setSaveOwner(owner);
    const wake = () => void flushSaves();
    const onVis = () => {
      if (document.visibilityState === "hidden") void flushSaves({ keepalive: true });
      else wake();
    };
    window.addEventListener("online", wake);
    window.addEventListener("pagehide", flushOnExit);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("online", wake);
      window.removeEventListener("pagehide", flushOnExit);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [owner]);

  // A new version or a lost sign-in needs the student to act, so those win.
  // Offline explains a retry, so it replaces "retrying" while it lasts.
  const note: Note | null =
    status === "stale" || status === "signed-out" ? status : offline ? "offline" : status === "retrying" ? "retrying" : null;
  if (!note) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-note={note}
      style={{ bottom: SAVE_NOTE_BOTTOM }}
      className="fixed inset-x-0 z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-3 rounded-[var(--ds-radius)] border border-border bg-popover px-3.5 py-2.5 text-sm font-medium text-popover-foreground shadow-lg motion-safe:transition-opacity"
    >
      <SochDot show={note === "offline"}>
        <span
          className={`size-2 shrink-0 rounded-full ${note === "offline" ? "bg-muted-foreground" : note === "retrying" ? "bg-primary" : "bg-brand"}`}
          aria-hidden
        />
      </SochDot>
      <span>{SAVE_NOTE_TEXT[note]}</span>
      {note === "stale" ? (
        <button
          type="button"
          onClick={() => void reloadForNewVersion()}
          className="min-h-9 shrink-0 rounded-lg bg-foreground px-3 text-sm font-semibold text-background active:translate-y-px motion-reduce:active:translate-y-0"
        >
          Reload
        </button>
      ) : null}
    </div>
  );
}
