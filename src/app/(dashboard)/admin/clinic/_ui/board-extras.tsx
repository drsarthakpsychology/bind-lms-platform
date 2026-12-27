"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { dayShort } from "@/components/clinic/format";
import type { ClinicBatch, ClinicOpdExtraWithView, ClinicOpdExtrasView } from "@/lib/app-api/contract";
import { Block, Empty, Notice, Status, btn, control, rowList } from "../../_v2/kit";
import type { ExtrasActions } from "./board-actions";
import { BATCH_WORD } from "./board-logic";
import { useCalm } from "./use-calm";
import { useFresh } from "@/components/live/use-fresh";

const BATCHES: ClinicBatch[] = ["morning", "evening"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type SlotInput = { date: string; batch: ClinicBatch; capacity: number };

/**
 * The "Extra days" tab of the OPD board: offer extra days (title, note, dates
 * with room), watch each one's interest and used seats, open and close it, and
 * put a student on a slot (the admin alone writes the day). Closes by hand only.
 */
export function BoardExtras({ cohortId, data, canWrite, actions: given }: { cohortId: string; data: ClinicOpdExtrasView; canWrite: boolean; actions: ExtrasActions }) {
  const router = useRouter();
  const actions = useCalm(given);
  const [view, setView] = useFresh<ClinicOpdExtrasView>(data);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(async () => {
    const r = await actions.list(cohortId);
    if (r.ok) {
      setView(r.data);
      setError(null);
    } else setError(r.error);
  }, [actions, cohortId, setView]);

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusy(true);
    try {
      const r = await fn();
      if (!r.ok && r.error) setError(r.error);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (!view.ready) return <Empty>Extra days are not switched on yet.</Empty>;

  const write = canWrite && view.canWrite;

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {write ? (
        <OfferForm
          busy={busy}
          onCreate={async (title, note, slots) => {
            const r = await actions.create({ cohortId, title, note: note || undefined, slots });
            if (r.ok) {
              setView(r.data);
              setError(null);
              router.refresh();
              return { ok: true };
            }
            return { ok: false, error: r.error };
          }}
        />
      ) : null}
      {error ? <Notice>{error}</Notice> : null}
      {!view.extras.length ? (
        <Empty>No extra days offered yet. Offer one above when you want extra exposure on top of the schedule.</Empty>
      ) : (
        <Block title="Extra days" count={view.extras.length}>
          <div className={rowList}>
            {view.extras.map((e) => (
              <ExtraRow
                key={e.id}
                extra={e}
                students={view.students}
                write={write}
                busy={busy}
                onOpen={() => run(async () => {
                  const r = await actions.patch(e.id, { action: "open" });
                  return r.ok ? { ok: true } : { ok: false, error: r.error };
                })}
                onClose={() => run(async () => {
                  const r = await actions.patch(e.id, { action: "close" });
                  return r.ok ? { ok: true } : { ok: false, error: r.error };
                })}
                onAllocate={(userId, date, batch) => run(async () => {
                  const r = await actions.allocate(e.id, { userId, date, batch });
                  return r.ok ? { ok: true } : { ok: false, error: r.error };
                })}
                onRelease={(assignmentId) => run(async () => {
                  const r = await actions.release(e.id, { assignmentId });
                  return r.ok ? { ok: true } : { ok: false, error: r.error };
                })}
                onDecide={(userId, decision) => run(async () => {
                  const r = await actions.decide(e.id, { userId, decision });
                  return r.ok ? { ok: true } : { ok: false, error: r.error };
                })}
              />
            ))}
          </div>
        </Block>
      )}
    </div>
  );
}

function statusTone(s: ClinicOpdExtraWithView["status"]): "ok" | "quiet" {
  return s === "open" ? "ok" : "quiet";
}

function OfferForm({ busy, onCreate }: { busy: boolean; onCreate: (title: string, note: string, slots: SlotInput[]) => Promise<{ ok: boolean; error?: string }> }) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [note, setNote] = React.useState("");
  const [slots, setSlots] = React.useState<SlotInput[]>([{ date: "", batch: "morning", capacity: 7 }]);
  const [error, setError] = React.useState<string | null>(null);

  const submit = async () => {
    const clean = slots.filter((s) => s.date);
    if (!title.trim() || !clean.length) {
      setError("Add a title and at least one date.");
      return;
    }
    setError(null);
    const r = await onCreate(title.trim(), note.trim(), clean);
    if (!r.ok) setError(r.error ?? "That did not save. Try again.");
    else {
      setTitle("");
      setNote("");
      setSlots([{ date: "", batch: "morning", capacity: 7 }]);
      setOpen(false);
    }
  };

  if (!open) {
    return (
      <button type="button" className={btn.primary} onClick={() => setOpen(true)}>
        Offer extra days
      </button>
    );
  }

  return (
    <Block title="Offer extra days">
      <div className="flex min-w-0 flex-col gap-3">
        <label className="flex min-w-0 flex-col gap-1">
          <span className="type-small font-semibold">Title</span>
          <input className={control} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Saturday extra clinic" maxLength={140} />
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="type-small font-semibold">Note</span>
          <input className={control} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" maxLength={500} />
        </label>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="type-small font-semibold">Dates</span>
          {slots.map((s, i) => (
            <div key={i} className="flex min-w-0 flex-wrap items-center gap-2">
              <input aria-label={`Date ${i + 1}`} type="date" className={control} value={s.date} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))} />
              <select aria-label={`Time of day ${i + 1}`} className={control} value={s.batch} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, batch: e.target.value as ClinicBatch } : x)))}>
                {BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {cap(b)}
                  </option>
                ))}
              </select>
              <input type="number" min={1} max={200} className={control} value={s.capacity} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, capacity: Math.max(1, Math.min(200, Number(e.target.value) || 1)) } : x)))} aria-label="Capacity" />
              <button type="button" className={btn.quiet} onClick={() => setSlots(slots.filter((_, j) => j !== i))} aria-label="Remove date">
                Remove
              </button>
            </div>
          ))}
          <button type="button" className={btn.ghost} onClick={() => setSlots([...slots, { date: "", batch: "morning", capacity: 7 }])}>
            Add a date
          </button>
        </div>
        {error ? <p className="type-small text-status-alert-fg">{error}</p> : null}
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" className={btn.primary} disabled={busy} onClick={submit}>
            Save
          </button>
          <button type="button" className={btn.ghost} disabled={busy} onClick={() => setOpen(false)}>
            Cancel
          </button>
        </div>
      </div>
    </Block>
  );
}

function ExtraRow({ extra, students, write, busy, onOpen, onClose, onAllocate, onRelease, onDecide }: {
  extra: ClinicOpdExtraWithView;
  students: ClinicOpdExtrasView["students"];
  write: boolean;
  busy: boolean;
  onOpen: () => void;
  onClose: () => void;
  onAllocate: (userId: string, date: string, batch: ClinicBatch) => void;
  onRelease: (assignmentId: string) => void;
  onDecide: (userId: string, decision: "accept" | "decline") => void;
}) {
  const [userId, setUserId] = React.useState("");
  const [slotKey, setSlotKey] = React.useState("");
  return (
    <div className="flex min-w-0 flex-col gap-3 py-4">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <p className="type-body font-semibold">{extra.title}</p>
          {extra.note ? <p className="type-small text-muted-foreground">{extra.note}</p> : null}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <Status tone={statusTone(extra.status)}>{cap(extra.status)}</Status>
          <span className="type-num type-small text-muted-foreground">
            {extra.interests.interested} interested, {extra.interests.accepted} placed
          </span>
        </div>
      </div>

      <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
        {extra.slots.map((s) => (
          <li key={`${s.date}|${s.batch}`} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
            <span className="type-small font-semibold capitalize">
              {dayShort(s.date)}, {BATCH_WORD[s.batch]}
            </span>
            <span className="type-num type-small text-muted-foreground">
              {s.used} of {s.capacity}
            </span>
          </li>
        ))}
      </ul>

      {write ? (
        <div className="flex min-w-0 flex-col gap-2">
          {extra.status === "draft" || extra.status === "closed" ? (
            <button type="button" className={btn.quiet} disabled={busy} onClick={onOpen}>
              Open
            </button>
          ) : (
            <button type="button" className={btn.quiet} disabled={busy} onClick={onClose}>
              Close
            </button>
          )}
          {extra.status === "open" ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <select aria-label="Student" className={control} value={userId} onChange={(e) => setUserId(e.target.value)}>
                <option value="">Student</option>
                {students.map((st) => (
                  <option key={st.userId} value={st.userId}>
                    {st.name ?? "Student"} {st.roll ? `(${st.roll})` : ""}
                  </option>
                ))}
              </select>
              <select aria-label="Date" className={control} value={slotKey} onChange={(e) => setSlotKey(e.target.value)}>
                <option value="">Date</option>
                {extra.slots.map((s) => (
                  <option key={`${s.date}|${s.batch}`} value={`${s.date}|${s.batch}`}>
                    {dayShort(s.date)}, {BATCH_WORD[s.batch]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={btn.primary}
                disabled={busy || !userId || !slotKey}
                onClick={() => {
                  const [date, batch] = slotKey.split("|") as [string, ClinicBatch];
                  onAllocate(userId, date, batch);
                }}
              >
                Allocate
              </button>
            </div>
          ) : null}
          {extra.allocations.length ? (
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
              {extra.allocations.map((a) => (
                <li key={a.assignmentId} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
                  <span className="type-small">
                    {students.find((st) => st.userId === a.userId)?.name ?? "Student"} on {dayShort(a.date)}, {BATCH_WORD[a.batch]}
                  </span>
                  <button type="button" className={btn.danger} disabled={busy} onClick={() => onRelease(a.assignmentId)}>
                    Take back
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {extra.status === "open" && extra.interests.interested ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <select aria-label="Interested student" className={control} value={userId} onChange={(e) => setUserId(e.target.value)}>
                <option value="">Interested student</option>
                {students.map((st) => (
                  <option key={st.userId} value={st.userId}>
                    {st.name ?? "Student"} {st.roll ? `(${st.roll})` : ""}
                  </option>
                ))}
              </select>
              <button type="button" className={btn.quiet} disabled={busy || !userId} onClick={() => onDecide(userId, "accept")}>
                Accept
              </button>
              <button type="button" className={btn.ghost} disabled={busy || !userId} onClick={() => onDecide(userId, "decline")}>
                Decline
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
