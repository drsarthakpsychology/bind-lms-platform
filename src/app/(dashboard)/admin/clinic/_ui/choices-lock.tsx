"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import type { Res } from "@/components/clinic/result";
import { clock, dayShort } from "@/components/clinic/format";
import { instant, localDate, localTime } from "@/lib/clinic/time";
import type { ClinicOpdRules } from "@/lib/app-api/contract";
import { Block, Field, btn, control } from "../../_v2/kit";

/**
 * Step 1, with the OPD dates (owner, 21 Dec 2026; was in step 2): "Students can change choices until <date and time>" (India time).
 * After that date students see their choices read only and ask the admin;
 * admin changes still work. Students are not shown the date before it.
 */
export function ChoicesLock({ cohortId, value, at, save, canWrite }: { cohortId: string; value: string | null; /** The exact moment (ISO), when the server has the lock-time column. */ at?: string | null; save: (body: { cohortId: string; choicesLockOn?: string | null; choicesLockAt?: string | null }) => Promise<Res<ClinicOpdRules>>; canWrite: boolean }) {
  const router = useRouter();
  // The saved moment: the exact time when there is one, else the end of the saved day (the older rule).
  const savedAt = at ? Date.parse(at) : value ? instant(value, "23:59") : NaN;
  const was = Number.isNaN(savedAt) ? null : { date: localDate(savedAt), time: localTime(savedAt) };
  const [date, setDate] = React.useState(was?.date ?? "");
  const [time, setTime] = React.useState(was?.time ?? "23:59");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [now] = React.useState(() => Date.now());
  const picked = date && time ? instant(date, time) : NaN;
  const changed = !was || date !== was.date || time !== was.time;
  // Still ahead (the server says the same): a moment already past would lock everyone out at once.
  const early = Boolean(changed && !Number.isNaN(picked) && picked <= now);
  const line = (d: string, t: string) => `Students can change until ${dayShort(d)}, ${clock(t)}.`;
  async function send(next: number | null) {
    if (next !== null && changed && next <= now) return setMsg({ ok: false, text: "Pick a date and time that is still ahead. Students need time to fill the form." });
    setBusy(true);
    setMsg(null);
    const r = await save({ cohortId, choicesLockAt: next === null ? null : new Date(next).toISOString() }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setMsg({ ok: true, text: next === null ? "Saved. Students can change any time." : `Saved. ${line(localDate(next), localTime(next))}` });
    router.refresh();
  }
  return (
    <Block title="Students can change choices until">
      {canWrite ? (
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <Field label="Last day" className="w-48">
            <input type="date" value={date} min={localDate(now)} onChange={(e) => setDate(e.target.value)} className={control} data-testid="choices-lock-date" />
          </Field>
          <Field label="Time (India)" className="w-36">
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={control} data-testid="choices-lock-time" />
          </Field>
          <button type="button" className={btn.ink} disabled={busy || !date || !time || early || !changed} onClick={() => void send(picked)}>
            {busy ? "Saving" : "Save"}
          </button>
          {was ? (
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => void send(null)}>
              No last day
            </button>
          ) : null}
        </div>
      ) : (
        <p className="type-small">{was ? `${dayShort(was.date)}, ${clock(was.time)}` : "No last day."}</p>
      )}
      {early ? <p role="alert" className="type-small text-status-alert-fg">Pick a date and time that is still ahead. Students need time to fill the form.</p> : null}
      {was ? <p className="type-small font-semibold" data-testid="choices-lock-line">{line(was.date, was.time)}</p> : null}
      <p className="type-small text-muted-foreground">After this time students see their choices but cannot change them. You still can.</p>
      {msg ? (
        <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "type-small text-muted-foreground" : "type-small text-status-alert-fg"}>
          {msg.text}
        </p>
      ) : null}
    </Block>
  );
}
