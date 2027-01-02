"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Phone } from "lucide-react";
import { toast } from "sonner";

import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { AdminCall, AdminCalls, CallDecideBody, CallResult, CallSetup } from "@/lib/app-api/contract";
import { TOPICS, WEEKDAYS, clockWords, dayWords, pastLine, whenWords } from "@/lib/calls/words";
import { cn } from "@/lib/utils";
import { Block, Empty, Field, More, RowItem, Rows, Status, btn, control } from "../_v2/kit";

/**
 * The admin's calls: what is coming, how the last ones went, the record, and
 * when calls are taken. A note is private: no student ever gets it.
 */
export type CallActions = { decide: (b: CallDecideBody) => Promise<Res<CallResult>>; save: (s: CallSetup) => Promise<Res<CallResult>> };
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
type Run = (b: CallDecideBody, undo?: boolean) => Promise<boolean>;

export function CallsDesk({ data: all, actions, first }: { data: AdminCalls; actions: CallActions; /** The call a notice is about: it stands on top, once. */ first?: string }) {
  const router = useRouter();
  const named = first ? [...all.toMark, ...all.upcoming, ...all.past].find((c) => c.id === first) : undefined;
  const rest = (list: AdminCall[]) => (named ? list.filter((c) => c.id !== named.id) : list);
  const data = { ...all, toMark: rest(all.toMark), upcoming: rest(all.upcoming), past: rest(all.past) };
  const [busy, setBusy] = React.useState<string | null>(null);
  const [find, setFind] = React.useState("");
  const run: Run = async (b, undo = false) => {
    if (busy) return false;
    setBusy(b.id);
    const r = await actions.decide(b).catch(() => LOST);
    setBusy(null);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    toast.success(r.data.message, undo ? { duration: 10_000, action: { label: "Undo", onClick: () => void run({ id: b.id, action: "undo" }) } } : undefined);
    router.refresh();
    return true;
  };
  const w = find.trim().toLowerCase();
  const past = data.past.filter((c) => !w || (c.name ?? "").toLowerCase().includes(w) || (c.roll ?? "").toLowerCase().includes(w));
  const row = (c: AdminCall) => <Call key={c.id} c={c} today={data.today} write={data.canWrite} busy={busy !== null} run={run} />;
  const none = !data.setup.hours.length;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      {none ? <Setup setup={data.setup} today={data.today} write={data.canWrite} save={actions.save} first /> : null}
      {named ? (
        <Block title="From your notice">
          <Rows label="The call from your notice">{row(named)}</Rows>
        </Block>
      ) : null}
      {data.toMark.length ? (
        <Block title="How did it go?" count={data.toMark.length}>
          <Rows label="Calls to write down">{data.toMark.map(row)}</Rows>
        </Block>
      ) : null}
      <Block title="Coming up" count={data.upcoming.length || undefined}>
        {data.upcoming.length ? <Rows label="Calls coming up">{data.upcoming.map(row)}</Rows> : <Empty>{data.setup.paused ? "No calls booked. New bookings are paused." : named?.status === "booked" ? "No other calls booked." : "No calls booked."}</Empty>}
      </Block>
      {data.past.length ? (
        <More summary={`Earlier calls (${data.past.length})`}>
          <div className="flex min-w-0 flex-col gap-3">
            <Field label="Find a student">
              <input type="search" value={find} onChange={(e) => setFind(e.target.value)} className={control} />
            </Field>
            {past.length ? <Rows label="Earlier calls">{past.map(row)}</Rows> : <Empty>No call with that name.</Empty>}
          </div>
        </More>
      ) : null}
      {none ? null : (
        <More summary="When you take calls">
          <Setup key={JSON.stringify(data.setup)} setup={data.setup} today={data.today} write={data.canWrite} save={actions.save} />
        </More>
      )}
    </div>
  );
}

function Call({ c, today, write, busy, run }: { c: AdminCall; today: string; write: boolean; busy: boolean; run: Run }) {
  const [form, setForm] = React.useState<"note" | "cancel" | null>(null);
  const [text, setText] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  const start = (f: "note" | "cancel") => {
    setErr(null);
    setText(f === "note" ? (c.note ?? "") : "");
    setForm(f);
  };
  const over = c.status === "over";
  return (
    <RowItem>
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex min-w-0 flex-col">
          <span className="type-body font-semibold type-num">{whenWords(c.startsAt, today)}</span>
          <span className="flex min-w-0 flex-wrap gap-x-2 type-small">
            <StudentLink userId={c.userId}>{c.name ?? "Student"}</StudentLink>
            {c.roll ? <span className="text-muted-foreground">{c.roll}</span> : null}
          </span>
        </span>
        {c.status === "done" ? <Status tone="ok">Done</Status> : c.status === "missed" ? <Status tone="warn">Did not pick up</Status> : c.status === "cancelled" ? <Status tone="quiet">{c.cancelledBy === "student" ? "Student cancelled" : "You cancelled"}</Status> : null}
      </span>
      <span className="type-small [overflow-wrap:anywhere]">
        <span className="font-semibold">{TOPICS[c.topic]}.</span> {c.reason}
      </span>
      {c.status === "cancelled" && c.cancelReason ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{pastLine(c)}</span> : null}
      {c.note && form !== "note" ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">Your note: {c.note}</span> : null}
      {form ? (
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (form === "cancel" && !text.trim()) return setErr("Write the reason for the student.");
            if (await run({ id: c.id, action: form, text: text.trim() })) setForm(null);
          }}
        >
          <Field label={form === "note" ? "Private note" : "Why? The student sees this"} hint={form === "note" ? "Only admins see it." : undefined}>
            <textarea autoFocus rows={3} value={text} maxLength={form === "note" ? 1000 : 300} onChange={(e) => { setErr(null); setText(e.target.value); }} className={cn(control, "h-auto min-h-24 py-2")} />
          </Field>
          {err ? (
            <p role="alert" className="type-small text-status-alert-fg">
              {err}
            </p>
          ) : null}
          <span className="flex gap-2">
            <button type="submit" disabled={busy} className={btn.ink}>
              {form === "note" ? "Save note" : "Cancel the call"}
            </button>
            <button type="button" disabled={busy} className={btn.ghost} onClick={() => setForm(null)}>
              Back
            </button>
          </span>
        </form>
      ) : (
        <span className={cn("flex flex-wrap gap-2", !over && "max-sm:gap-x-1")}>
          {c.status === "booked" || over ? (
            <a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} aria-label={`Call ${c.name ?? "this student"}`} className={btn.quiet}>
              <Phone aria-hidden /> <span className="type-num">{c.phone}</span>
            </a>
          ) : null}
          {write && over ? (
            <>
              <button type="button" disabled={busy} className={btn.ink} onClick={() => void run({ id: c.id, action: "done" }, true)}>
                Done
              </button>
              <button type="button" disabled={busy} className={btn.quiet} onClick={() => void run({ id: c.id, action: "missed" }, true)}>
                Did not pick up
              </button>
            </>
          ) : null}
          {write ? (
            <button type="button" disabled={busy} className={btn.ghost} onClick={() => start("note")}>
              {c.note ? "Change note" : "Add note"}
            </button>
          ) : null}
          {write && c.status === "booked" ? (
            <button type="button" disabled={busy} className={btn.ghost} onClick={() => start("cancel")}>
              Cancel
            </button>
          ) : null}
        </span>
      )}
    </RowItem>
  );
}

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const NOTICE = [0, 1, 2, 3, 6, 12, 24, 48];

function Setup({ setup, today, write, save, first = false }: { setup: CallSetup; today: string; write: boolean; save: CallActions["save"]; first?: boolean }) {
  const router = useRouter();
  const [s, setS] = React.useState(setup);
  const [days, setDays] = React.useState<number[]>([]);
  const [start, setStart] = React.useState("");
  const [end, setEnd] = React.useState("");
  const [off, setOff] = React.useState("");
  const [msg, setMsg] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const changed = JSON.stringify(s) !== JSON.stringify(setup);
  const hours = [...s.hours].sort((a, b) => ORDER.indexOf(a.weekday) - ORDER.indexOf(b.weekday) || a.start.localeCompare(b.start));
  const add = () => {
    if (!days.length) return setMsg("Pick at least one day.");
    if (!start || !end || end <= start) return setMsg("Write a start time and a later end time.");
    setMsg(null);
    setS({ ...s, hours: [...s.hours.filter((h) => !(days.includes(h.weekday) && h.start === start && h.end === end)), ...days.map((weekday) => ({ weekday, start, end }))] });
    setDays([]);
    setStart("");
    setEnd("");
  };
  const send = async () => {
    setBusy(true);
    const r = await save(s).catch(() => LOST);
    setBusy(false);
    if (!r.ok) return setMsg(r.error);
    setMsg(null);
    toast.success(r.data.message);
    router.refresh();
  };
  return (
    <Block title={first ? "Start here: when do you take calls?" : "Your hours"}>
      <fieldset disabled={!write || busy} className="flex min-w-0 flex-col gap-5">
        {hours.length ? (
          <Rows label="Your hours">
            {hours.map((h) => (
              <RowItem key={`${h.weekday}-${h.start}-${h.end}`} className="flex-row! items-center justify-between gap-3">
                <span className="type-body">
                  <span className="font-semibold">{WEEKDAYS[h.weekday]}</span>, <span className="type-num">{clockWords(h.start)} to {clockWords(h.end)}</span>
                </span>
                <button type="button" className={btn.ghost} aria-label={`Remove ${WEEKDAYS[h.weekday]}, ${clockWords(h.start)} to ${clockWords(h.end)}`} onClick={() => setS({ ...s, hours: s.hours.filter((x) => x !== h) })}>
                  Remove
                </button>
              </RowItem>
            ))}
          </Rows>
        ) : null}
        <div className="flex min-w-0 flex-col gap-3">
          <span role="group" aria-label="Days" className="grid grid-cols-4 gap-1 min-[380px]:grid-cols-7 sm:flex sm:flex-wrap sm:gap-2">
            {ORDER.map((d) => (
              <button key={d} type="button" aria-pressed={days.includes(d)} aria-label={WEEKDAYS[d]} className={cn(btn.quiet, "max-sm:px-0", days.includes(d) && "bg-foreground! text-background!")} onClick={() => { setMsg(null); setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]); }}>
                {WEEKDAYS[d]!.slice(0, 3)}
              </button>
            ))}
          </span>
          <span className="grid grid-cols-2 gap-3 sm:max-w-md">
            <Field label="From">
              <input type="time" step={300} value={start} onChange={(e) => { setMsg(null); setStart(e.target.value); }} className={control} />
            </Field>
            <Field label="To">
              <input type="time" step={300} value={end} onChange={(e) => { setMsg(null); setEnd(e.target.value); }} className={control} />
            </Field>
          </span>
          <button type="button" className={cn(btn.quiet, "self-start")} onClick={add}>
            Add these hours
          </button>
        </div>
        <span className="grid min-w-0 gap-3 sm:grid-cols-3">
          <Field label="One call is">
            <select value={s.minutes} onChange={(e) => setS({ ...s, minutes: Number(e.target.value) })} className={control}>
              {[10, 15, 20, 30].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </Field>
          <Field label="Book at least this early">
            <select value={s.noticeHours} onChange={(e) => setS({ ...s, noticeHours: Number(e.target.value) })} className={control}>
              {[...new Set([...NOTICE, s.noticeHours])].sort((a, b) => a - b).map((h) => (
                <option key={h} value={h}>
                  {h === 0 ? "Any time" : h === 1 ? "1 hour before" : `${h} hours before`}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Up to how far ahead">
            <select value={s.daysAhead} onChange={(e) => setS({ ...s, daysAhead: Number(e.target.value) })} className={control}>
              {[...new Set([7, 14, 30, s.daysAhead])].sort((a, b) => a - b).map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </Field>
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <Field label="Days off" hint="No calls can be booked on these days.">
            <span className="flex gap-2">
              <input type="date" min={today} value={off} onChange={(e) => setOff(e.target.value)} className={control} />
              <button type="button" className={btn.quiet} onClick={() => { if (off && off >= today) setS({ ...s, daysOff: [...new Set([...s.daysOff, off])].sort() }); setOff(""); }}>
                Add
              </button>
            </span>
          </Field>
          {s.daysOff.length ? (
            <span className="flex flex-wrap gap-2">
              {s.daysOff.map((d) => (
                <button key={d} type="button" className={btn.ghost} aria-label={`Remove ${dayWords(d, today)} from days off`} onClick={() => setS({ ...s, daysOff: s.daysOff.filter((x) => x !== d) })}>
                  {dayWords(d, today)}, remove
                </button>
              ))}
            </span>
          ) : null}
        </div>
        <label className="flex min-h-11 items-center gap-3 type-body">
          <input type="checkbox" checked={s.paused} onChange={(e) => setS({ ...s, paused: e.target.checked })} className="size-5" />
          Pause new bookings
        </label>
        {msg ? (
          <p role="alert" className="type-small font-semibold text-status-alert-fg">
            {msg}
          </p>
        ) : null}
        {write ? (
          <button type="button" disabled={!changed || busy} className={cn(btn.primary, "self-start")} onClick={() => void send()}>
            {busy ? "Saving" : "Save"}
          </button>
        ) : null}
      </fieldset>
    </Block>
  );
}
