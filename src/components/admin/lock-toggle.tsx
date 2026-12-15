"use client";

import { Lock, Unlock } from "lucide-react";
import { setAccountStatus } from "@/app/(dashboard)/admin/students/actions";
import { SaveError } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";
import { cn } from "@/lib/utils";

/**
 * One-click Lock/Unlock toggle for a student's whole access. Locking is the
 * unconditional every-request override (`profiles.status = blocked`): the
 * student is cut off on their very next request, even mid-session. Unlocking
 * restores access on the next request with no re-login.
 *
 * The switch flips on the tap; if the save fails it flips back and says why.
 */
export function LockToggle({
  userId,
  status,
}: {
  userId: string;
  status: "active" | "blocked";
}) {
  const lock = useOptimisticSave(status);
  const locked = lock.shown === "blocked";

  function flip() {
    const next = locked ? "active" : "blocked";
    lock.commit(next, () => setAccountStatus(userId, next, next === "blocked" ? "Admin lock" : undefined));
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={flip}
        aria-busy={lock.busy || undefined}
        aria-pressed={locked}
        aria-label={locked ? "Locked. Unlock this student's access" : "Unlocked. Lock this student's access"}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-md border-2 px-3 text-small font-semibold transition-colors",
          locked
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-card text-foreground hover:bg-accent active:translate-y-px",
        )}
      >
        {locked ? <Lock className="size-3.5" aria-hidden /> : <Unlock className="size-3.5" aria-hidden />}
        {locked ? "Locked" : "Unlocked"}
      </button>
      <SaveError message={lock.error} />
    </span>
  );
}
