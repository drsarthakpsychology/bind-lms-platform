"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { SITE_FACT_GROUPS, SITE_FACT_NAMES, SITE_PRICE_NOTE, SITE_SEATS_NOTE, SITE_TRAINED_NOTE, siteClock, siteLine, siteValueWords, type SiteFact, type SiteFactBody, type SiteFactKey, type SiteFactsAdmin, type SiteFactState, type SiteFactUndoBody, type SiteFactValue } from "@/lib/app-api/contract-site";
import { cn } from "@/lib/utils";
import { Block, Field, RowItem, Rows, btn, control } from "../_v2/kit";
import { DayPicker } from "./day-picker";

/**
 * Every fact of the public website. Closed, a row says what is set and who set
 * it. Open, it shows the line exactly as visitors will read it while he types.
 */
export type FactActions = { save: (b: SiteFactBody) => Promise<Res<SiteFactsAdmin>>; undo: (b: SiteFactUndoBody) => Promise<Res<SiteFactsAdmin>> };
const LOST = { ok: false as const, error: "Could not reach the server. Try again." };
const statesOf = (facts: SiteFact[]) => Object.fromEntries(facts.map((f) => [f.key, { value: f.value, shown: f.shown }])) as Record<SiteFactKey, SiteFactState>;
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function FactsDesk({ data: first, actions }: { data: SiteFactsAdmin; actions: FactActions }) {
  const [data, setData] = React.useState(first);
  const [open, setOpen] = React.useState<SiteFactKey | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const states = statesOf(data.facts);
  const write = data.canWrite && data.ready;
  const send = async (work: Promise<Res<SiteFactsAdmin>>, word: string) => {
    setBusy(true);
    const r = await work.catch(() => LOST);
    setBusy(false);
    if (!r.ok) {
      setFault(r.error);
      toast.error(r.error);
      return;
    }
    setFault(null);
    setData(r.data);
    setOpen(null);
    toast.success(word);
  };
  // The three facts of the start make one line, so it stands here once.
  const now = [...new Set(SITE_FACT_GROUPS.flatMap((g) => g.keys).map((k) => siteLine(states, k, data.today, data.counted)))].filter((x): x is string => !!x);
  const day = states.date.value.day;
  const passed = states.date.shown && !!day && day < data.today;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <Block title="Visitors read now">
        <ul className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-r-card,12px)] bg-[var(--ds-tint)] p-4 type-body" data-testid="visitors-read">
          {now.map((line) => (
            <li key={line} className="[overflow-wrap:anywhere]">
              {line}
            </li>
          ))}
        </ul>
      </Block>
      {passed ? (
        <p role="status" className="type-small font-semibold text-status-alert-fg">
          The start date has passed, so visitors read nothing about the start or the seats. Set a new date, or take the date away.
        </p>
      ) : null}
      {SITE_FACT_GROUPS.map((g) => (
        <Block key={g.title} title={g.title}>
          <Rows label={g.title}>
            {g.keys.map((k) => {
              const f = data.facts.find((x) => x.key === k)!;
              return (
                <RowItem key={k}>
                  {open === k ? (
                    <Edit
                      fact={f}
                      data={data}
                      busy={busy}
                      fault={fault}
                      onBack={() => setOpen(null)}
                      onSave={(s) => void send(actions.save({ key: k, rev: f.rev, ...s }), "Saved. Visitors read it now.")}
                    />
                  ) : (
                    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="flex min-w-0 flex-col">
                        {g.keys.length > 1 || SITE_FACT_NAMES[k] !== g.title ? <span className="type-small text-muted-foreground">{SITE_FACT_NAMES[k]}</span> : null}
                        <span className="type-body font-semibold [overflow-wrap:anywhere]">
                          {siteValueWords(k, f)}
                          {k === "trained" && f.value.auto && data.counted !== null ? `: ${data.counted} now` : ""}
                        </span>
                        {f.by && f.at ? <span className="type-caption text-muted-foreground">{`${f.by}, ${when(f.at)}`}</span> : null}
                      </div>
                      {write ? (
                        <span className="flex shrink-0 flex-wrap gap-2">
                          {f.before ? (
                            <button type="button" disabled={busy} className={cn(btn.ghost, "h-auto min-h-11 max-w-64 whitespace-normal py-1 text-left lg:pointer-fine:min-h-9")} onClick={() => void send(actions.undo({ key: k, rev: f.rev }), "The value before is back.")}>
                              {`Undo, back to: ${siteValueWords(k, f.before).slice(0, 60)}`}
                            </button>
                          ) : null}
                          <button type="button" disabled={busy} className={btn.quiet} aria-label={`Change: ${SITE_FACT_NAMES[k]}`} onClick={() => { setFault(null); setOpen(k); }}>
                            Change
                          </button>
                        </span>
                      ) : null}
                    </div>
                  )}
                </RowItem>
              );
            })}
          </Rows>
        </Block>
      ))}
    </div>
  );
}

/** "" while the box is empty: an empty box must never be sent as 0. */
const numberOf = (t: string): number | null => (/^\d+$/.test(t.trim()) ? Number(t.trim()) : null);

function Edit({ fact, data, busy, fault, onBack, onSave }: { fact: SiteFact; data: SiteFactsAdmin; busy: boolean; fault: string | null; onBack: () => void; onSave: (s: SiteFactState) => void }) {
  const k = fact.key;
  const [v, setV] = React.useState<SiteFactValue>(fact.value);
  const [n, setN] = React.useState(typeof fact.value.n === "number" ? String(fact.value.n) : "");
  const [shown, setShown] = React.useState(fact.shown);
  const hasNumber = k === "seats" || k === "price" || k === "workshops" || (k === "trained" && !v.auto);
  const value: SiteFactValue = hasNumber ? { ...v, n: numberOf(n) } : v;
  // An empty price is a choice, anything else that is not a number is a mistake.
  const missing = hasNumber && value.n === null && !(k === "price" && !n.trim());
  const line = missing ? null : siteLine({ ...statesOf(data.facts), [k]: { value, shown } }, k, data.today, data.counted);
  const set = (x: SiteFactValue) => setV({ ...v, ...x });
  const text = (label: string, field: "text" | "line", max: number, rows = 1) => (
    <Field label={label}>
      {rows > 1 ? (
        <textarea rows={rows} maxLength={max} value={v[field] ?? ""} onChange={(e) => set({ [field]: e.target.value })} className={cn(control, "h-auto min-h-20 py-2")} />
      ) : (
        <input value={v[field] ?? ""} maxLength={max} inputMode={k === "whatsapp" || k === "phone" ? "tel" : undefined} onChange={(e) => set({ [field]: e.target.value })} className={control} />
      )}
    </Field>
  );
  const number = (label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input inputMode="numeric" value={n} maxLength={7} onChange={(e) => setN(e.target.value)} className={cn(control, "max-w-40 type-num")} />
    </Field>
  );
  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!missing) onSave({ value, shown });
      }}
    >
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
        <legend className="mb-3 type-body font-semibold">{SITE_FACT_NAMES[k]}</legend>
        {k === "seats" ? number("How many seats are left?", SITE_SEATS_NOTE) : null}
        {k === "price" ? (
          <>
            {number("Rupees, with GST", SITE_PRICE_NOTE)}
            {text("The line under it", "line", 160, 2)}
          </>
        ) : null}
        {k === "trained" ? (
          <>
            <label className="flex min-h-11 items-center gap-3 type-small font-semibold">
              <Switch checked={!!v.auto} onCheckedChange={(auto) => set({ auto })} />
              Count by itself
            </label>
            {v.auto ? <span className="type-small text-muted-foreground">{data.counted === null ? "It could not be counted just now." : `${data.counted} now.`}</span> : number("How many?")}
          </>
        ) : null}
        {k === "trained" ? <span className="type-small text-muted-foreground">{SITE_TRAINED_NOTE}</span> : null}
        {k === "workshops" ? (
          <>
            {number("More than how many?")}
            {text("What it was", "line", 80)}
          </>
        ) : null}
        {k === "date" ? (
          <div className="flex min-w-0 flex-col items-start gap-2">
            <DayPicker label="First day" value={v.day ?? null} from={data.today} onChange={(d) => setV({ day: d })} />
            <span className="type-small text-muted-foreground">Without a date they read your words. After this day the line goes away by itself.</span>
            {v.day ? (
              <button type="button" className={btn.quiet} onClick={() => setV({ day: null })}>
                No date
              </button>
            ) : null}
          </div>
        ) : null}
        {k === "hours" ? (
          <span className="grid max-w-md grid-cols-2 gap-3">
            <TimeChoice label="From" value={v.from ?? ""} onChange={(from) => set({ from })} />
            <TimeChoice label="To" value={v.to ?? ""} onChange={(to) => set({ to })} />
          </span>
        ) : null}
        {k === "courses" ? text("Hours, with commas", "text", 40) : null}
        {k === "gstin" ? text("The 15 letters and numbers. Empty: nothing is shown", "text", 20) : null}
        {k === "batch" ? text("Name", "text", 40) : null}
        {k === "start" ? text("After the name of the batch", "text", 60) : null}
        {k === "whatsapp" || k === "phone" ? text("Number", "text", 24) : null}
        {k === "address" ? text("Address", "text", 200, 2) : null}
        {k === "announcement" ? text("Your line", "text", 140, 2) : null}
        <label className="flex min-h-11 items-center gap-3 type-small font-semibold">
          <Switch checked={shown} onCheckedChange={setShown} />
          Show it on the website
        </label>
      </fieldset>
      <div className="flex min-w-0 flex-col gap-1 rounded-[var(--ds-r-card,12px)] bg-[var(--ds-tint)] p-4" aria-live="polite" data-testid="preview">
        <span className="type-caption text-muted-foreground">Visitors will read</span>
        <span className={cn("type-body [overflow-wrap:anywhere]", line ? "font-semibold" : "text-muted-foreground")}>{missing ? "Write a number first." : (line ?? "Nothing about this.")}</span>
      </div>
      {fault ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {fault}
        </p>
      ) : null}
      <span className="flex gap-2">
        <button type="submit" disabled={busy || missing} className={btn.primary}>
          {busy ? "Saving" : "Save"}
        </button>
        <button type="button" disabled={busy} className={btn.ghost} onClick={onBack}>
          Back
        </button>
      </span>
    </form>
  );
}

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
function TimeChoice({ label, value, onChange }: { label: string; value: string; onChange: (t: string) => void }) {
  return (
    <span className="flex min-w-0 flex-col gap-1.5">
      <span className="type-small font-semibold">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="min-h-11 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[...new Set([...HALF_HOURS, value])].filter(Boolean).sort().map((t) => (
            <SelectItem key={t} value={t}>
              {siteClock(t)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </span>
  );
}
