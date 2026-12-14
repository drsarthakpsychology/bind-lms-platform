"use client";

/**
 * The investigation layer of the daily work-up: committing a running
 * differential, collateral on a time budget, what tests cost, and the
 * debrief that sets the student's path beside the consultant's.
 * Only what the server sent is drawn here; nothing is marked in the browser.
 */
import * as React from "react";
import { ArrowRight, Check, Clock, FileText, IndianRupee, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { btnPrimary, chip } from "@/lib/games/ui/styles";
import type { InvestigationView, WorkupView } from "@/lib/games/daily/workup/view";
import type { WAction } from "@/lib/games/daily/workup/engine";
import { FILL, fillTo } from "@/components/ds/parts";

type Move = (a: WAction) => void;

/** Rough confidence, in words. The numbers are only weights for scoring. */
export const CONF = [
  { v: 6, word: "Likely" },
  { v: 3, word: "Possible" },
  { v: 1, word: "Less likely" },
] as const;
const DEFAULT_CONF = [6, 3, 1];

export function confWord(v: number): string {
  return v >= 5 ? "Likely" : v >= 2 ? "Possible" : "Less likely";
}

/** Pick three from the pool, most likely first, each with a rough confidence. */
export function RankPicker({
  pool,
  ranked,
  conf,
  onRank,
  onConf,
  disabled,
  label,
}: {
  pool: { id: string; name: string }[];
  ranked: string[];
  conf: number[];
  onRank: (ids: string[]) => void;
  onConf: (c: number[]) => void;
  disabled: boolean;
  label: string;
}) {
  const toggle = (id: string) => {
    if (ranked.includes(id)) {
      const at = ranked.indexOf(id);
      onRank(ranked.filter((x) => x !== id));
      onConf(conf.filter((_, i) => i !== at));
    } else if (ranked.length < 3) {
      onRank([...ranked, id]);
      onConf([...conf, DEFAULT_CONF[ranked.length]]);
    }
  };
  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-2" aria-label={label}>
        {pool.map((x) => {
          const at = ranked.indexOf(x.id);
          return (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={at >= 0}
                disabled={disabled || (at < 0 && ranked.length >= 3)}
                onClick={() => toggle(x.id)}
                className={cn("inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-foreground px-3 text-left text-sm font-semibold transition-colors duration-150 disabled:opacity-50", at >= 0 ? "bg-accent" : "bg-card hover:bg-accent")}
              >
                {at >= 0 ? (
                  <span className="grid size-6 place-items-center rounded-md border-2 border-foreground bg-primary font-pix text-xs text-primary-foreground" aria-hidden>
                    {at + 1}
                  </span>
                ) : null}
                {x.name}
                {at >= 0 ? <span className="sr-only">, your choice {at + 1}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {ranked.length ? (
        <ol className="space-y-2">
          {ranked.map((id, i) => (
            <li key={id} className="flex flex-wrap items-center gap-2 rounded-md border-2 border-foreground bg-background p-2">
              <span className="min-w-0 flex-1 font-semibold">
                {i + 1}. {pool.find((x) => x.id === id)?.name ?? id}
              </span>
              <span role="radiogroup" aria-label={`How likely: ${pool.find((x) => x.id === id)?.name ?? id}`} className="flex flex-wrap gap-1">
                {CONF.map((c) => (
                  <button
                    key={c.v}
                    type="button"
                    role="radio"
                    aria-checked={conf[i] === c.v}
                    disabled={disabled}
                    onClick={() => onConf(conf.map((x, j) => (j === i ? c.v : x)))}
                    className={cn("min-h-11 rounded-md border-2 border-foreground px-2 text-xs font-bold", conf[i] === c.v ? "bg-foreground text-background" : "bg-card hover:bg-accent")}
                  >
                    {c.word}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

const SNAP_TITLE = { h: "Your differential after the history", m: "Your differential after the mental state" } as const;

/** A running differential, committed before the stage goes on. */
export function SnapStep({ inv, at, onMove, pending }: { inv: InvestigationView; at: "h" | "m"; onMove: Move; pending: boolean }) {
  const [ids, setIds] = React.useState<string[]>([]);
  const [conf, setConf] = React.useState<number[]>([]);
  const prev = inv.snaps[inv.snaps.length - 1];
  return (
    <div className="space-y-3 rounded-md border-2 border-dashed border-foreground p-3">
      <h3 className="font-bold">{SNAP_TITLE[at]}</h3>
      <p className="text-sm text-muted-foreground">Pick your three most likely, first the most likely, and say how likely each is.</p>
      {prev ? (
        <p className="text-sm">
          <span className="font-semibold">Last time: </span>
          {prev.items.map((x) => `${x.name} (${confWord(x.c).toLowerCase()})`).join(", ")}
        </p>
      ) : null}
      <RankPicker pool={inv.pool ?? []} ranked={ids} conf={conf} onRank={setIds} onConf={setConf} disabled={pending} label="Diagnoses to choose from" />
      <button type="button" className={cn(btnPrimary, "w-full sm:w-auto")} disabled={pending || ids.length !== 3} onClick={() => onMove({ t: "w", k: "ddx-snap", at, ids, c: conf })}>
        Commit this list <ArrowRight className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function rupees(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function daysWord(d: number): string {
  return d === 0 ? "same day" : d === 1 ? "next day" : `${d} days`;
}

/** Informants and documents, on their own time budget. */
export function CollateralPanel({ c, now, onMove, pending }: { c: NonNullable<InvestigationView["collateral"]>; now: boolean; onMove: Move; pending: boolean }) {
  const left = c.budget - c.used;
  const shown = c.sources.filter((s) => now || s.opened || s.text);
  if (!shown.length) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-eyebrow text-link">Collateral: whom to ask, what to read</h3>
      {now ? (
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4" aria-hidden /> {left} of {c.budget} minutes left for collateral
        </p>
      ) : null}
      <ul className="space-y-2">
        {shown.map((s) => {
          const Icon = s.kind === "person" ? User : FileText;
          return (
            <li key={s.id} className={cn("rounded-md border-2 p-3", s.opened ? "border-foreground bg-background" : "border-dashed border-foreground")}>
              {s.text ? (
                <div className="space-y-1">
                  <p className="flex items-center gap-2 font-bold">
                    <Icon className="size-4 shrink-0" aria-hidden /> {s.who}
                    {!s.opened ? <span className="font-normal text-muted-foreground">(not opened)</span> : null}
                  </p>
                  <p className="leading-relaxed">{s.text}</p>
                  {s.why ? (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-bold text-foreground">{s.yield === 2 ? "Changed the picture. " : s.yield === 1 ? "Added something. " : "Added little. "}</span>
                      {s.why}
                    </p>
                  ) : null}
                </div>
              ) : (
                <button type="button" className="flex min-h-11 w-full items-center gap-2 text-left font-semibold disabled:opacity-50" disabled={pending || left < s.cost} onClick={() => onMove({ t: "w", k: "coll", id: s.id })}>
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1">
                    {s.label}
                    <span className="block text-sm font-normal text-muted-foreground">{s.who}</span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">{s.cost} min</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** What the family can still spend on tests. */
export function BudgetLine({ t }: { t: NonNullable<WorkupView["tests"]> }) {
  if (t.budget === null) return null;
  const left = t.budget - t.spent.rs;
  return (
    <div className="space-y-1">
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <IndianRupee className="size-4" aria-hidden /> {rupees(left)} of {rupees(t.budget)} left for tests
        {t.spent.days ? <span className="font-normal text-muted-foreground">· last result in {daysWord(t.spent.days)}</span> : null}
      </p>
      <div className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-card" role="meter" aria-valuemin={0} aria-valuemax={t.budget} aria-valuenow={t.spent.rs} aria-label="Money spent on tests">
        <div className={`${FILL} bg-primary`} style={fillTo((t.spent.rs / t.budget) * 100)} />
      </div>
    </div>
  );
}

const MOVE_TONE = { toward: "bg-status-success-bg text-status-success-fg", held: "bg-status-success-bg text-status-success-fg", flat: "bg-status-pending-bg", stuck: "bg-status-pending-bg", away: "bg-status-alert-bg text-status-alert-fg" } as const;

/** The student's trail, and the consultant's path beside it when the case has one. */
export function InvestigationDebrief({ inv, reasoning }: { inv: InvestigationView; reasoning: { got: number; max: number; notes: string[] } | null }) {
  const d = inv.debrief;
  if (!d) return null;
  return (
    <div className="space-y-5">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-eyebrow text-link">Your reasoning</h3>
          {reasoning ? (
            <p className="font-pix text-2xl tabular-nums" aria-label={`Reasoning ${reasoning.got} out of ${reasoning.max}`}>
              {reasoning.got}
              <span className="text-base text-muted-foreground">/{reasoning.max}</span>
            </p>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {(
            [
              ["Question order", d.parts.order, 6],
              ["Differential updates", d.parts.ddx, 12],
              ["Tests and collateral", d.parts.invest, 4],
              ["Safety", d.parts.safety, 8],
            ] as const
          ).map(([k, v, max]) => (
            <div key={k} className="rounded-md border-2 border-foreground p-2">
              <dt className="text-xs font-bold">{k}</dt>
              <dd className="font-pix text-lg tabular-nums">
                {v}
                <span className="text-xs text-muted-foreground">/{max}</span>
              </dd>
            </div>
          ))}
        </dl>
        {reasoning?.notes.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {reasoning.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="min-w-0 space-y-2">
        <h3 className="text-eyebrow text-link">Your differential, step by step</h3>
        {inv.snaps.length ? (
          <ol className="space-y-2">
            {inv.snaps.map((s) => {
              const fit = d.fit.find((f) => f.at === s.at)?.fit;
              const path = d.path?.ddx.find((x) => x.at === s.at);
              return (
                <li key={s.at} className="space-y-2 rounded-md border-2 border-foreground p-3">
                  <p className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    {s.label}
                    {fit !== null && fit !== undefined ? <span className={cn(chip, "bg-card text-xs")}>Match {Math.round(fit * 100)}%</span> : null}
                  </p>
                  <div className={cn("grid gap-2 text-sm", path && "sm:grid-cols-2")}>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground">Yours</p>
                      <ol className="list-decimal pl-5">
                        {s.items.map((x) => (
                          <li key={x.id}>
                            {x.name} <span className="text-muted-foreground">({confWord(x.c).toLowerCase()})</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    {path ? (
                      <div>
                        <p className="text-xs font-bold text-muted-foreground">The consultant</p>
                        <ol className="list-decimal pl-5">
                          {path.ideal.map((x) => (
                            <li key={x.name}>
                              {x.name} <span className="text-muted-foreground">({confWord(x.c).toLowerCase()})</span>
                            </li>
                          ))}
                        </ol>
                        <p className="mt-1 leading-snug">{path.why}</p>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">You did not commit a differential along the way.</p>
        )}
        {d.steps.length ? (
          <ul className="space-y-1">
            {d.steps.map((x) => (
              <li key={x.from} className={cn("rounded-md p-2 text-sm", MOVE_TONE[x.move])}>
                <span className="font-bold">
                  {x.from} to {x.to.toLowerCase()}:{" "}
                </span>
                {x.label}.
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {d.path ? (
        <div className="min-w-0 space-y-3">
          <h3 className="text-eyebrow text-link">The consultant&apos;s path beside yours</h3>
          <PathBlock title="Key questions" rows={d.path.ask.ideal} yours={d.path.ask.yours} />
          <PathBlock title="Mental state" rows={d.path.mse.ideal} yours={d.path.mse.yours} />
          <PathBlock title="Tests" rows={d.path.tests.ideal} yours={d.path.tests.yours} />
        </div>
      ) : null}
    </div>
  );
}

function PathBlock({ title, rows, yours }: { title: string; rows: { label: string; why: string; done: boolean }[]; yours: string[] }) {
  return (
    <details className="rounded-md border-2 border-foreground p-3" open>
      <summary className="min-h-11 cursor-pointer content-center font-bold">
        {title}: {rows.filter((r) => r.done).length} of {rows.length} on the path
      </summary>
      <ol className="mt-2 space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-2 text-sm">
            {r.done ? <Check className="mt-0.5 size-4 shrink-0" aria-label="You did this" /> : <X className="mt-0.5 size-4 shrink-0 text-status-alert-fg" aria-label="You missed this" />}
            <span className="min-w-0">
              <span className="font-semibold">{r.label}. </span>
              {r.why}
            </span>
          </li>
        ))}
      </ol>
      {yours.length ? (
        <p className="mt-2 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Your order: </span>
          {yours.join(", ")}.
        </p>
      ) : null}
    </details>
  );
}
