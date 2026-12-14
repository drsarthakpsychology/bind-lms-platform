"use client";

import * as React from "react";
import { haptic } from "@/lib/haptics";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { btn } from "../_v2/kit";

type Status = "off" | "live" | "unlocked";

const OPTIONS: readonly { value: Status; label: string }[] = [
  { value: "off", label: "Hidden" },
  { value: "live", label: "Live" },
  { value: "unlocked", label: "Unlock" },
];

const STATUS_TEXT: Record<Status, string> = {
  off: "Hidden",
  live: "Yet to be live",
  unlocked: "Unlocked",
};

const STATUS_TONE: Record<Status, string> = {
  off: "bg-status-info-bg text-status-info-fg",
  live: "bg-status-pending-bg text-status-pending-fg",
  unlocked: "bg-status-success-bg text-status-success-fg",
};

/**
 * The new page passes `status: "off" | "live" | "unlocked"`. The old page still
 * passes `enabled` + `liveForCohortOne` booleans: keep a fallback so either
 * shape works until the page is migrated.
 */
function normalizeStatus(
  status: string | undefined,
  enabled: boolean | undefined,
  liveForCohortOne: boolean | undefined,
): Status {
  if (status === "off" || status === "live" || status === "unlocked") return status;
  if (enabled === true) return liveForCohortOne ? "unlocked" : "live";
  return "off";
}

/**
 * A single feature-flag row: label + three-state segmented control
 * (Hidden / Live / Unlock) that persists to the DB.
 */
export function FlagToggle({
  flagKey,
  label,
  status,
  enabled,
  liveForCohortOne,
  description,
  v2 = false,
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
}) {
  const [value, setValue] = React.useState<Status>(() =>
    normalizeStatus(status, enabled, liveForCohortOne),
  );
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(false);
  /** Hiding takes a feature away from students: asked first, as in the app. */
  const [askHide, setAskHide] = React.useState(false);

  async function handleChange(next: Status) {
    if (busy || next === value) return;
    const prev = value;
    haptic("tap");
    setValue(next);
    setError(false);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: flagKey, status: next }),
      });
      if (!res.ok) throw new Error(`flag save failed: ${res.status}`);
      haptic("success");
    } catch {
      setValue(prev);
      setError(true);
      haptic("warning");
    } finally {
      setBusy(false);
    }
  }

  function pick(next: Status) {
    if (busy || next === value) return;
    if (next === "off") {
      haptic("tap");
      setAskHide(true);
      return;
    }
    setAskHide(false);
    void handleChange(next);
  }

  const confirmHide = askHide ? (
    <div role="group" aria-label={`Hide ${label}?`} className="flex min-w-0 flex-col gap-2 pt-2">
      <p className="type-small [overflow-wrap:anywhere]">Hide {label}? Students stop seeing it until you switch it back.</p>
      <span className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          className={btn.danger}
          onClick={() => {
            setAskHide(false);
            void handleChange("off");
          }}
        >
          Hide
        </button>
        <button type="button" className={btn.ghost} onClick={() => setAskHide(false)}>
          Keep it
        </button>
      </span>
    </div>
  ) : null;

  if (v2) {
    return (
      <li className="flex min-w-0 flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="min-w-0 md:flex-1">
          <p className="type-body font-semibold [overflow-wrap:anywhere]">{label}</p>
          {description ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{description}</p> : null}
          {error && !busy ? (
            <p role="alert" className="type-small font-semibold text-status-alert-fg">
              Could not save. Try again.
            </p>
          ) : null}
        </div>
        <div className="flex w-full min-w-0 shrink-0 flex-col md:w-72">
          <SegmentedControl<Status> value={value} onValueChange={pick} options={OPTIONS} label={`${label} status`} className="w-full [&>button]:flex-1" />
          {confirmHide}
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
        className="mt-auto w-full pt-3 [&>button]:flex-1"
      />
      {confirmHide}

      {error && !busy && (
        <p className="mt-2 text-caption font-medium text-destructive">
          Couldn&apos;t save. Try again.
        </p>
      )}
    </div>
  );
}
