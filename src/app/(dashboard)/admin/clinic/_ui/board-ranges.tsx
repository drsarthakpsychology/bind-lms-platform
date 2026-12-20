"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { ClinicOpdAwayRange } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Status, btn, control } from "../../_v2/kit";
import { failText, type BoardActions } from "./board-actions";
import { rangeStatusText, rangeText } from "./board-logic";

/**
 * Stretches of OPD days away on the admin board. Students set up to 31 days
 * themselves; longer ones wait here for Approve or Decline. In the student
 * panel the admin adds, changes or removes any stretch (an override). Every
 * change shows in a toast with Undo, which puts the stretch back as it was.
 */

type RangeActions = Pick<BoardActions, "addRange" | "patchRange" | "removeRange">;

/** The board's list of stretches waiting for approval. */
export function AwayRequests({ requests, cohortId, write, actions }: { requests: (ClinicOpdAwayRange & { userId: string; name: string | null })[]; cohortId: string; write: boolean; actions: RangeActions }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  if (!requests.length) return null;
  async function decide(r: ClinicOpdAwayRange & { name: string | null }, status: "approved" | "declined", undo = false) {
    if (!actions.patchRange) return;
    setBusy(r.id);
    const res = await actions.patchRange(r.id, { cohortId, status });
    setBusy(null);
    if (!res.ok) return void toast.error(failText(res));
    const who = r.name ?? "The student";
    if (undo) toast(`Back to waiting: ${who}, ${rangeText(r)}.`);
    else
      toast.success(status === "approved" ? `${who} is away ${rangeText(r)}. The planner keeps those days free.` : `Declined: ${who}, ${rangeText(r)}.`, {
        duration: 8000,
        action: { label: "Undo", onClick: () => void back(r) },
      });
    router.refresh();
  }
  async function back(r: ClinicOpdAwayRange & { name: string | null }) {
    if (!actions.patchRange) return;
    const res = await actions.patchRange(r.id, { cohortId, status: "pending" });
    if (!res.ok) return void toast.error(failText(res));
    toast(`Back to waiting: ${r.name ?? "the student"}, ${rangeText(r)}.`);
    router.refresh();
  }
  return (
    <Block title="Days away to approve" count={requests.length}>
      <p className="type-small text-muted-foreground">Longer than 31 days, or asked to start soon. The planner does not use them until you approve.</p>
      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {requests.map((r) => (
          <li key={r.id} className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
            <span className="min-w-0 type-small [overflow-wrap:anywhere]">
              <span className="font-semibold">{r.name ?? "Student"}</span>: {rangeText(r)}
              {r.reason ? <span className="text-muted-foreground">. {r.reason}</span> : null}
            </span>
            {write && actions.patchRange ? (
              <span className="flex gap-2">
                <button type="button" className={btn.ink} disabled={busy !== null} onClick={() => void decide(r, "approved")}>
                  Approve
                </button>
                <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void decide(r, "declined")}>
                  Decline
                </button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** One student's stretches in the student panel: add, change, approve, remove. */
export function StudentRanges({ ranges, userId, name, cohortId, write, actions, after }: { ranges: ClinicOpdAwayRange[]; userId: string; name: string | null; cohortId: string; write: boolean; actions: RangeActions; after: () => void }) {
  const [editing, setEditing] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const who = name ?? "The student";

  async function remove(r: ClinicOpdAwayRange) {
    if (!actions.removeRange) return;
    setBusy(true);
    const res = await actions.removeRange(r.id, cohortId);
    setBusy(false);
    if (!res.ok) return void toast.error(failText(res));
    const gone = res.data.range;
    toast.success(`Removed: ${rangeText(gone)}.`, {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: async () => {
          // The same stretch back (same maker), with the status it had.
          if (!actions.patchRange) return;
          const put = await actions.patchRange(gone.id, { cohortId, status: gone.status });
          if (!put.ok) return void toast.error(failText(put));
          toast(`Put back: ${rangeText(gone)}.`);
          after();
        },
      },
    });
    after();
  }

  async function save(r: ClinicOpdAwayRange | null, from: string, to: string): Promise<string | null> {
    if (!from || !to) return "Pick the first and the last day.";
    if (to < from) return "The last day is before the first day. Swap them.";
    setBusy(true);
    const res = r ? await actions.patchRange!(r.id, { cohortId, from, to, ...(r.status !== "approved" ? { status: "approved" as const } : {}) }) : await actions.addRange!({ cohortId, userId, from, to });
    setBusy(false);
    if (!res.ok) return failText(res);
    setEditing(null);
    if (r) {
      toast.success(`Changed to ${rangeText(res.data.range)}.`, {
        duration: 8000,
        action: {
          label: "Undo",
          onClick: async () => {
            const b = await actions.patchRange!(r.id, { cohortId, from: r.from, to: r.to, status: r.status });
            if (!b.ok) return void toast.error(failText(b));
            toast(`Back to ${rangeText(r)}.`);
            after();
          },
        },
      });
    } else {
      const made = res.data.range;
      toast.success(`${who} is away ${rangeText(made)}.`, {
        duration: 8000,
        action: {
          label: "Undo",
          onClick: async () => {
            const b = await actions.removeRange!(made.id, cohortId);
            if (!b.ok) return void toast.error(failText(b));
            toast("Stretch removed.");
            after();
          },
        },
      });
    }
    after();
    return null;
  }

  const can = write && Boolean(actions.addRange && actions.patchRange && actions.removeRange);
  return (
    <section aria-labelledby={`ranges-${userId}`} className="flex min-w-0 flex-col gap-2">
      <h3 id={`ranges-${userId}`} className="type-h3">
        Days away
      </h3>
      {ranges.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {ranges.map((r) => (
            <li key={r.id} className="flex min-w-0 flex-col gap-1 py-2">
              {editing === r.id ? (
                <RangeForm initial={r} busy={busy} onSave={(f, t) => save(r, f, t)} onCancel={() => setEditing(null)} label="Save" />
              ) : (
                <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0 type-small">
                    <span className="font-semibold">{rangeText(r)}</span>
                    {rangeStatusText(r.status) ? (
                      <Status tone={r.status === "pending" ? "warn" : "quiet"} className="ml-2">
                        {rangeStatusText(r.status)}
                      </Status>
                    ) : null}
                    {r.reason ? <span className="block text-muted-foreground">{r.reason}</span> : null}
                  </span>
                  {can ? (
                    <span className="flex gap-1">
                      <button type="button" className={btn.ghost} disabled={busy} onClick={() => setEditing(r.id)}>
                        Change
                      </button>
                      <button type="button" className={btn.ghost} disabled={busy} onClick={() => void remove(r)}>
                        Remove
                      </button>
                    </span>
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-small text-muted-foreground">No stretches of days away.</p>
      )}
      {can ? editing === "new" ? <RangeForm initial={null} busy={busy} onSave={(f, t) => save(null, f, t)} onCancel={() => setEditing(null)} label="Add" /> : (
        <div>
          <button type="button" className={btn.quiet} onClick={() => setEditing("new")}>
            Add days away
          </button>
        </div>
      ) : null}
    </section>
  );
}

function RangeForm({ initial, busy, onSave, onCancel, label }: { initial: { from: string; to: string } | null; busy: boolean; onSave: (from: string, to: string) => Promise<string | null>; onCancel: () => void; label: string }) {
  const id = React.useId();
  const [from, setFrom] = React.useState(initial?.from ?? "");
  const [to, setTo] = React.useState(initial?.to ?? "");
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <form
      noValidate
      className="flex min-w-0 flex-wrap items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr(await onSave(from, to));
      }}
    >
      <label className="flex min-w-0 flex-col gap-1">
        <span className="type-caption font-semibold text-muted-foreground">From</span>
        <input id={`${id}-f`} type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={cn(control, "w-44")} />
      </label>
      <label className="flex min-w-0 flex-col gap-1">
        <span className="type-caption font-semibold text-muted-foreground">To</span>
        <input id={`${id}-t`} type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={cn(control, "w-44")} />
      </label>
      <button type="submit" className={btn.ink} disabled={busy}>
        {label}
      </button>
      <button type="button" className={btn.ghost} onClick={onCancel}>
        Cancel
      </button>
      {err ? (
        <p role="alert" className="w-full type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </form>
  );
}
