"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { ClinicOpdDurationKey, ClinicOpdEngineMode, ClinicOpdRules, ClinicOpdRulesBody } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Field, Notice, btn, control } from "../../_v2/kit";
import { failText, type SettingsActions } from "./board-actions";
import { DURATION_OPTIONS, MODE_HINT, MODE_LABEL, WEEKDAY_NAMES } from "./board-logic";
import { useCalm } from "./use-calm";

/**
 * Planner settings of one cohort: how it runs (off, show me first,
 * automatic), when it plans by itself, the limits that keep days steady,
 * case papers, and the start date for each internship length. Each number
 * has one plain line saying what it does. The mode saves on the tap (with
 * Undo); the rest saves with one button.
 */

type Num = "holdDays" | "noticeDays" | "changeBudget" | "minGainDays" | "maxPerWeek" | "expectedCasesPerVisit" | "docGraceDays" | "offlineDocDays" | "paperMaxMb";

const NUMBERS: { key: Num; label: string; hint: string; min: number; max: number; step?: number; group: "steady" | "papers" }[] = [
  { key: "expectedCasesPerVisit", label: "Cases expected in one visit", hint: "Only for planning how many visits a student needs. Students still say how many cases they really took.", min: 0.5, max: 10, step: 0.5, group: "steady" },
  { key: "holdDays", label: "Do not move days within the next", hint: "Days from today. These days stay as they are, unless a student has finished.", min: 0, max: 14, group: "steady" },
  { key: "noticeDays", label: "Give new days at least this many days ahead", hint: "Seats closer than this are listed as free for you to fill.", min: 0, max: 14, group: "steady" },
  { key: "changeBudget", label: "Most automatic changes for one student in a week", hint: "Your own changes do not count.", min: 0, max: 7, group: "steady" },
  { key: "minGainDays", label: "Move a day earlier only if it gains at least", hint: "Days. Stops small moves that only confuse students.", min: 1, max: 14, group: "steady" },
  { key: "maxPerWeek", label: "Most OPD days for one student in a week", hint: "Monday to Saturday.", min: 1, max: 6, group: "steady" },
  { key: "docGraceDays", label: "Case paper due within", hint: "Days after the visit.", min: 0, max: 14, group: "papers" },
  { key: "offlineDocDays", label: "Paper for an offline case due within", hint: "Days after you add the case.", min: 1, max: 90, group: "papers" },
  { key: "paperMaxMb", label: "Largest paper", hint: "MB, one PDF.", min: 1, max: 20, group: "papers" },
];

export function BoardSettings({ cohortId, rules, write, actions: given }: { cohortId: string; rules: ClinicOpdRules; write: boolean; actions: SettingsActions }) {
  const actions = useCalm(given);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {!write ? <Notice>You can see these settings. Only the Super Admin, or staff given the settings permission, can change them.</Notice> : null}
      <ModePick cohortId={cohortId} mode={rules.mode} write={write} save={actions.saveRules} />
      <RulesForm key={JSON.stringify(rules)} cohortId={cohortId} rules={rules} write={write} save={actions.saveRules} />
      <StartRules key={JSON.stringify(rules.startRules)} cohortId={cohortId} rules={rules.startRules} write={write} save={actions.saveStartRules} />
    </div>
  );
}

function ModePick({ cohortId, mode, write, save }: { cohortId: string; mode: ClinicOpdEngineMode; write: boolean; save: SettingsActions["saveRules"] }) {
  const router = useRouter();
  const [shown, setShown] = React.useState(mode);
  const [seen, setSeen] = React.useState(mode);
  if (seen !== mode) {
    setSeen(mode);
    setShown(mode);
  }
  const [busy, setBusy] = React.useState(false);
  // Turning it on changes how every OPD day is made, so it asks first. Off and Undo do not.
  const [ask, setAsk] = React.useState<ClinicOpdEngineMode | null>(null);
  async function pick(next: ClinicOpdEngineMode, undo = false) {
    setAsk(null);
    if (busy || next === shown) return;
    const was = shown;
    setShown(next);
    setBusy(true);
    const r = await save({ cohortId, mode: next });
    setBusy(false);
    if (!r.ok) {
      setShown(was);
      return void toast.error(failText(r));
    }
    if (undo) toast(`Planner back to ${MODE_LABEL[next]}.`);
    else toast.success(`Planner: ${MODE_LABEL[next]}.`, { duration: 8000, action: { label: "Undo", onClick: () => void pick(was, true) } });
    router.refresh();
  }
  return (
    <Block title="Automatic planning">
      <div role="radiogroup" aria-label="Planner" className="grid min-w-0 gap-2 sm:grid-cols-3">
        {(["off", "review", "auto"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={shown === m}
            disabled={!write || busy}
            onClick={() => (m === shown ? undefined : m === "off" ? void pick(m) : setAsk(m))}
            className={cn(
              "flex min-h-20 min-w-0 flex-col items-start gap-1 rounded-[var(--ds-radius)] border-[1.5px] px-4 py-3 text-left outline-none transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
              shown === m ? "border-foreground bg-[var(--ds-tint)]" : "border-[var(--ds-card-line)] hover:border-foreground/60",
            )}
          >
            <span className="type-small font-bold">{MODE_LABEL[m]}</span>
            <span className="type-caption text-muted-foreground">{MODE_HINT[m]}</span>
          </button>
        ))}
      </div>
      {ask ? (
        <div role="alertdialog" aria-label="Turn on automatic planning?" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
          <p className="type-small font-semibold">Turn on automatic planning?</p>
          <p className="type-small text-muted-foreground">{ask === "auto" ? "It changes OPD days by itself and tells the students." : "It suggests changes to OPD days. Nothing is saved until you press Apply."} While it is on you cannot make a schedule in step 4 or put students on a day by hand.</p>
          <span className="flex flex-wrap gap-2">
            <button type="button" className={btn.ink} onClick={() => void pick(ask)}>
              Turn on
            </button>
            <button type="button" className={btn.ghost} onClick={() => setAsk(null)}>
              Keep it as it is
            </button>
          </span>
        </div>
      ) : null}
    </Block>
  );
}

function RulesForm({ cohortId, rules, write, save }: { cohortId: string; rules: ClinicOpdRules; write: boolean; save: SettingsActions["saveRules"] }) {
  const router = useRouter();
  const [nums, setNums] = React.useState<Record<Num, string>>(() => Object.fromEntries(NUMBERS.map((n) => [n.key, String(rules[n.key])])) as Record<Num, string>);
  const [day, setDay] = React.useState(rules.weeklyRunDay);
  const [time, setTime] = React.useState(rules.weeklyRunTime);
  const [topUps, setTopUps] = React.useState(rules.autoTopUps);
  const [bump, setBump] = React.useState(rules.bump);
  const [mmcq, setMmcq] = React.useState(rules.docKinds.includes("mmcq"));
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<{ text: string; field?: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body: ClinicOpdRulesBody = { cohortId };
    for (const n of NUMBERS) {
      const v = Number(nums[n.key]);
      if (!Number.isFinite(v) || v < n.min || v > n.max || (!n.step && !Number.isInteger(v))) return setErr({ text: `${n.label}: write a whole number from ${n.min} to ${n.max}.`, field: n.key });
      if (v !== rules[n.key]) (body as Record<string, unknown>)[n.key] = v;
    }
    if (day !== rules.weeklyRunDay) body.weeklyRunDay = day;
    if (time !== rules.weeklyRunTime) body.weeklyRunTime = time;
    if (topUps !== rules.autoTopUps) body.autoTopUps = topUps;
    if (bump !== rules.bump) body.bump = bump;
    const kinds: ("case" | "mmcq")[] = mmcq ? ["case", "mmcq"] : ["case"];
    if (kinds.join() !== rules.docKinds.join()) body.docKinds = kinds;
    if (Object.keys(body).length === 1) return setErr({ text: "Nothing changed." });
    setErr(null);
    setBusy(true);
    const r = await save(body);
    setBusy(false);
    if (!r.ok) return setErr({ text: failText(r), field: r.fields?.[0] });
    toast.success("Settings saved. The planner uses them from its next run.");
    router.refresh();
  }

  const numField = (key: Num) => {
    const n = NUMBERS.find((x) => x.key === key)!;
    return (
      <Field key={key} label={n.label} hint={n.hint}>
        <input
          type="number"
          inputMode={n.step ? "decimal" : "numeric"}
          min={n.min}
          max={n.max}
          step={n.step ?? 1}
          value={nums[key]}
          disabled={!write}
          aria-invalid={err?.field === key || undefined}
          onChange={(e) => setNums((s) => ({ ...s, [key]: e.target.value }))}
          className={cn(control, "w-32")}
        />
      </Field>
    );
  };

  return (
    <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <Block title="When it plans by itself">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <Field label="Every week on" hint="India time. You can also press Plan now at any time.">
            <span className="flex min-w-0 gap-2">
              <select value={day} disabled={!write} onChange={(e) => setDay(Number(e.target.value))} className={cn(control, "w-40")}>
                {WEEKDAY_NAMES.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
              <input type="time" value={time} disabled={!write} onChange={(e) => setTime(e.target.value)} className={cn(control, "w-32")} aria-label="Time" />
            </span>
          </Field>
          <label className="flex min-h-11 items-start gap-2 pt-6 type-small">
            <input type="checkbox" checked={topUps} disabled={!write} onChange={(e) => setTopUps(e.target.checked)} className="mt-0.5 size-4" />
            <span>
              <span className="font-semibold">Fill gaps between weekly plans</span>
              <span className="block type-caption text-muted-foreground">When a student finishes or misses a visit, plan again soon instead of waiting for the week.</span>
            </span>
          </label>
        </div>
      </Block>
      <Block title="Keep days steady">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          {NUMBERS.filter((n) => n.group === "steady").map((n) => numField(n.key))}
          <label className="flex min-h-11 items-start gap-2 type-small sm:col-span-2">
            <input type="checkbox" checked={bump === "high_only"} disabled={!write} onChange={(e) => setBump(e.target.checked ? "high_only" : "off")} className="mt-0.5 size-4" />
            <span>
              <span className="font-semibold">High priority may take a seat given to someone else</span>
              <span className="block type-caption text-muted-foreground">Never in the days that are held, and only if the other student can still finish in time.</span>
            </span>
          </label>
        </div>
      </Block>
      <Block title="Case PDFs">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          {NUMBERS.filter((n) => n.group === "papers").map((n) => numField(n.key))}
          <label className="flex min-h-11 items-start gap-2 type-small">
            <input type="checkbox" checked={mmcq} disabled={!write} onChange={(e) => setMmcq(e.target.checked)} className="mt-0.5 size-4" />
            <span>
              <span className="font-semibold">Also ask for the MMCQ paper</span>
              <span className="block type-caption text-muted-foreground">The case paper is always asked for.</span>
            </span>
          </label>
        </div>
      </Block>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err.text}
        </p>
      ) : null}
      {write ? (
        <div>
          <button type="submit" className={btn.ink} disabled={busy}>
            {busy ? "Saving" : "Save settings"}
          </button>
        </div>
      ) : null}
    </form>
  );
}

function StartRules({ cohortId, rules, write, save }: { cohortId: string; rules: ClinicOpdRules["startRules"]; write: boolean; save: SettingsActions["saveStartRules"] }) {
  const router = useRouter();
  const [dates, setDates] = React.useState<Record<ClinicOpdDurationKey, string>>(() => Object.fromEntries(DURATION_OPTIONS.map((o) => [o.id, rules.find((r) => r.durationKey === o.id)?.startDate ?? ""])) as Record<ClinicOpdDurationKey, string>);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await save({ cohortId, rules: DURATION_OPTIONS.map((o) => ({ durationKey: o.id, startDate: dates[o.id] || null })) });
    setBusy(false);
    if (!r.ok) return setErr(failText(r));
    setErr(null);
    toast.success("Start dates saved.");
    router.refresh();
  }
  return (
    <Block title="When OPD starts">
      <p className="type-small text-muted-foreground">Students get no OPD day before the start date for their internship length. Empty: the batch&apos;s OPD start date. A date set on one student wins.</p>
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DURATION_OPTIONS.map((o) => (
            <Field key={o.id} label={`${o.label} students start on`}>
              <input type="date" value={dates[o.id]} disabled={!write} onChange={(e) => setDates((s) => ({ ...s, [o.id]: e.target.value }))} className={control} />
            </Field>
          ))}
        </div>
        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : null}
        {write ? (
          <div>
            <button type="submit" className={btn.quiet} disabled={busy}>
              {busy ? "Saving" : "Save start dates"}
            </button>
          </div>
        ) : null}
      </form>
    </Block>
  );
}
