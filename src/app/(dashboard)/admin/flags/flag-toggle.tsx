"use client";

import * as React from "react";
import { toast } from "sonner";
import { haptic } from "@/lib/haptics";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

/** What the owner picks. The stored words stay "off" and "unlocked"; an older "live" counts as Off. */
type Status = "off" | "unlocked";

const OPTIONS: readonly { value: Status; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "unlocked", label: "On" },
];

const STATUS_TEXT: Record<Status, string> = {
  off: "Off",
  unlocked: "On",
};

const STATUS_TONE: Record<Status, string> = {
  off: "bg-status-info-bg text-status-info-fg",
  unlocked: "bg-status-success-bg text-status-success-fg",
};

const ERROR_LINE = {
  offline: "Not saved, the switch went back. Could not reach the server: check your internet, then pick it again.",
  server: "Not saved, the switch went back. Try again in a minute.",
  changed: "Changed by someone else just now. The switch shows how it stands. Pick again if you still want to.",
} as const;

/**
 * The new page passes `status`. The old page still
 * passes `enabled` + `liveForCohortOne` booleans: keep a fallback so either
 * shape works until the page is migrated.
 */
function normalizeStatus(
  status: string | undefined,
  enabled: boolean | undefined,
  liveForCohortOne: boolean | undefined,
): Status {
  if (status) return status === "unlocked" ? "unlocked" : "off";
  return enabled && liveForCohortOne ? "unlocked" : "off";
}

/**
 * A single feature-flag row: label + On or Off switch that persists to the DB.
 */
export function FlagToggle({
  flagKey,
  label,
  status,
  enabled,
  liveForCohortOne,
  description,
  v2 = false,
  disabled = false,
}: {
  flagKey: string;
  label: string;
  /** One line on what the tool is, so the switch makes sense. */
  description?: string;
  status?: string;
  enabled?: boolean;
  liveForCohortOne?: boolean;
  /** Admin v2: a plain row (text left, switch right) instead of a card. */
  v2?: boolean;
  /** View admins see the switches but cannot change them. */
  disabled?: boolean;
}) {
  const [value, setValue] = React.useState<Status>(() =>
    normalizeStatus(status, enabled, liveForCohortOne),
  );
  const [busy, setBusy] = React.useState(false);
  /** What went wrong: the server was not reached, or it was and said no. */
  const [error, setError] = React.useState<keyof typeof ERROR_LINE | null>(null);
  /** As stored when last seen: it goes along with the change. */
  const last = React.useRef<string | undefined>(status);
  // The latest value and busy state, for an Undo pressed after later renders.
  const now = React.useRef({ value, busy });
  React.useLayoutEffect(() => {
    now.current = { value, busy };
  });

  /**
   * Every pick saves at once. Hiding takes a feature away from students, so it
   * says so with Undo (back to what it was) instead of asking first.
   */
  async function handleChange(next: Status, undo = true, stored: string = next) {
    if (now.current.busy || next === now.current.value) return;
    const prev = now.current.value;
    now.current = { value: next, busy: true };
    haptic("tap");
    setValue(next);
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: flagKey, status: stored, ...(last.current ? { from: last.current } : {}) }),
      }).catch(() => null);
      if (!res) throw new Error("offline");
      if (res.status === 409) {
        const b = (await res.json().catch(() => null)) as { now?: string } | null;
        if (b?.now) {
          last.current = b.now;
          setValue(normalizeStatus(b.now, undefined, undefined));
          setError("changed");
          haptic("warning");
          return;
        }
      }
      if (!res.ok) throw new Error("server");
      if (last.current) last.current = stored;
      haptic("success");
      if (next === "unlocked" && undo) toast.success(`${label} is on for students.`, { duration: 8000, action: { label: "Undo", onClick: () => void handleChange(prev, false, status === "live" ? "live" : prev) } });
      if (next === "off" && undo) toast.success(`${label} is off. Students no longer see it, and their progress is kept.`, { duration: 8000, action: { label: "Undo", onClick: () => void handleChange(prev, false) } });
    } catch (e) {
      setValue(prev);
      setError((e as Error).message === "offline" ? "offline" : "server");
      haptic("warning");
    } finally {
      setBusy(false);
    }
  }

  function pick(next: Status) {
    if (disabled) return;
    void handleChange(next);
  }

  if (v2) {
    return (
      <li className="flex min-w-0 flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="min-w-0 md:flex-1">
          <p className="type-body font-semibold [overflow-wrap:anywhere]">{label}</p>
          {description ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{description}</p> : null}
          {error && !busy ? (
            <p role="alert" className="type-small font-semibold text-status-alert-fg">
              {ERROR_LINE[error]}
            </p>
          ) : null}
        </div>
        <div className="flex w-full min-w-0 shrink-0 flex-col md:w-72">
          <SegmentedControl<Status> value={value} onValueChange={pick} options={OPTIONS} label={`${label}: on or off`} disabled={disabled} className="w-full [&>button]:flex-1" />
        </div>
      </li>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border-2 border-foreground bg-card px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{label}</p>
          {description ? <p className="mt-0.5 text-caption text-muted-foreground">{description}</p> : null}
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-md border-2 border-border px-2 py-0.5 text-caption font-semibold hard-shadow-flat",
            STATUS_TONE[value],
          )}
        >
          {STATUS_TEXT[value]}
        </span>
      </div>

      <SegmentedControl<Status>
        value={value}
        onValueChange={pick}
        options={OPTIONS}
        label={`${label} status`}
        disabled={disabled}
        className="mt-auto w-full pt-3 [&>button]:flex-1"
      />

      {error && !busy && (
        <p className="mt-2 text-caption font-medium text-destructive">
          {ERROR_LINE[error]}
        </p>
      )}
    </div>
  );
}
