"use client";

import * as React from "react";
import { Check, ChevronRight, Eye, Image as ImageIcon, RotateCcw, Sparkles, TriangleAlert, X } from "lucide-react";
import type {
  BuildData,
  DecideData,
  GuessData,
  LinkData,
  MoodlineData,
  RevealData,
  SortData,
  SynapseData,
  WidgetData,
  WidgetKind,
  WorkedData,
} from "@/lib/study/types";
import { useExplainView } from "@/components/learn/view-toggle";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { HEAVY_WIDGETS } from "./widget-map";
import { Arrow, C, L, Label, P, R, Sheet } from "@/components/sketch/ink";
import { trackLearn } from "@/lib/learn/track";

/**
 * Pieces inside module text. The tasks (guess, choose, tick, sort) make the
 * student commit first and only then show why; plain facts (worked
 * examples, short questions with their answers) are shown straight away.
 * Colour is never the only cue: every verdict has an icon and a word.
 */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-foreground px-4 font-semibold transition-[transform,translate,scale,background-color] duration-fast active:translate-x-px active:translate-y-px";
const label = "flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-link";

function Verdict({ kind, children }: { kind: "good" | "ok" | "bad"; children: React.ReactNode }) {
  const map = {
    good: { cls: "bg-status-success-bg text-status-success-fg border-status-success-fg", Icon: Check, word: "Good call" },
    ok: { cls: "bg-status-pending-bg text-status-pending-fg border-foreground/40", Icon: ChevronRight, word: "Not wrong, but not best" },
    bad: { cls: "bg-status-alert-bg text-status-alert-fg border-status-alert-fg", Icon: TriangleAlert, word: "This causes harm" },
  }[kind];
  return (
    <div className={cn("vibha-pop mt-3 rounded-xl border-2 p-3 text-[0.95rem] leading-snug", map.cls)} role="status">
      <p className="flex items-center gap-1.5 font-bold">
        <map.Icon className="size-4" aria-hidden /> {map.word}
      </p>
      <div className="mt-1 text-foreground">{children}</div>
    </div>
  );
}

/** Stable order that isn't the authored order (no Math.random during render). */
function scramble<T>(arr: T[], seed: string): number[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return arr
    .map((_, i) => i)
    .sort((a, b) => (((a + 1) * (h | 1)) % 97) - (((b + 1) * (h | 1)) % 97));
}

/* ---------------------------------------------------------------- guess */
function Guess({ d }: { d: GuessData }) {
  const view = useExplainView();
  const mid = Math.round((d.min + d.max) / 2);
  const [v, setV] = React.useState(mid);
  const [locked, setLocked] = React.useState(false);
  const inRange = v >= d.answer[0] && v <= d.answer[1];
  const span = d.max - d.min || 1;
  const pct = (n: number) => ((n - d.min) / span) * 100;
  return (
    <div className={card}>
      <p className={label}><Sparkles className="size-3.5" aria-hidden /> Guess first</p>
      <p className="mt-2 text-lg font-semibold leading-snug"><Rich text={d.prompt} /></p>
      <div className="relative mt-6 pb-2">
        {locked ? (
          <span
            className="absolute top-[-0.4rem] h-6 rounded-md bg-brand/25 ring-2 ring-brand"
            style={{ left: `${pct(d.answer[0])}%`, width: `${Math.max(2, pct(d.answer[1]) - pct(d.answer[0]))}%` }}
            aria-hidden
          />
        ) : null}
        <input
          type="range"
          min={d.min}
          max={d.max}
          step={d.step ?? 1}
          value={v}
          disabled={locked}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label="Your guess"
          className="relative w-full accent-[var(--brand)]"
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{d.min} {d.unit}</span>
          <span>{d.max} {d.unit}</span>
        </div>
      </div>
      <p className="mt-1 text-center text-2xl font-black tabular-nums">
        {v} <span className="text-base font-semibold">{d.unit}</span>
      </p>
      {!locked ? (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            className={cn(btn, "bg-primary text-primary-foreground")}
            onClick={() => {
              setLocked(true);
              trackLearn({ type: "widget", kind: "guess", ok: inRange, prompt: d.prompt });
            }}
          >
            Check my guess
          </button>
        </div>
      ) : (
        <Verdict kind={inRange ? "good" : "ok"}>
          <p className="font-semibold">
            {inRange ? "Right in the zone." : "Outside the usual range."} The highlighted band shows it: about {d.answer[0]} to {d.answer[1]} {d.unit}.
          </p>
          <p className="mt-1"><Rich text={view === "clinician" && d.clinician ? d.clinician : d.reveal} /></p>
        </Verdict>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- decide */
function Decide({ d }: { d: DecideData }) {
  const [pick, setPick] = React.useState<number | null>(null);
  const [tried, setTried] = React.useState<number[]>([]);
  const c = pick === null ? null : d.choices[pick];
  return (
    <div className={card}>
      <p className={label}>Your call</p>
      <div className="mt-2 rounded-xl bg-muted p-3 text-[0.98rem] leading-relaxed"><Rich text={d.scene} /></div>
      <p className="mt-3 font-semibold"><Rich text={d.ask} /></p>
      <div className="mt-3 grid gap-2">
        {d.choices.map((ch, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={pick === i}
            onClick={() => {
              if (!tried.length) trackLearn({ type: "widget", kind: "decide", ok: ch.verdict === "best", prompt: d.ask });
              setPick(i);
              setTried((t) => (t.includes(i) ? t : [...t, i]));
            }}
            className={cn(
              "flex min-h-11 items-start gap-2 rounded-md border-2 px-3 py-2.5 text-left transition-colors",
              pick === i ? "border-foreground bg-brand text-brand-foreground" : "border-foreground/30 hover:border-foreground",
            )}
          >
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-current text-xs font-bold">
              {tried.includes(i) ? (ch.verdict === "best" ? <Check className="size-3" /> : ch.verdict === "harm" ? <X className="size-3" /> : "~") : String.fromCharCode(65 + i)}
            </span>
            <span><Rich text={ch.label} /></span>
          </button>
        ))}
      </div>
      {c ? (
        <Verdict kind={c.verdict === "best" ? "good" : c.verdict === "ok" ? "ok" : "bad"}>
          <p><span className="font-semibold">What happens: </span><Rich text={c.outcome} /></p>
          <p className="mt-1"><span className="font-semibold">Why: </span><Rich text={c.why} /></p>
        </Verdict>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- sort */
function Sort({ d }: { d: SortData }) {
  const order = React.useMemo(() => scramble(d.items, d.prompt), [d.items, d.prompt]);
  const [placed, setPlaced] = React.useState<Record<number, number>>({});
  const [held, setHeld] = React.useState<number | null>(null);
  const [checked, setChecked] = React.useState(false);
  const allPlaced = Object.keys(placed).length === d.items.length;
  const right = d.items.filter((it, i) => placed[i] === it.bucket).length;

  const place = (b: number) => {
    if (held === null || checked) return;
    setPlaced((p) => ({ ...p, [held]: b }));
    setHeld(null);
  };

  return (
    <div className={card}>
      <p className={label}>Sort it</p>
      <p className="mt-2 font-semibold"><Rich text={d.prompt} /></p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Cards to sort">
        {order.filter((i) => placed[i] === undefined).map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={held === i}
            onClick={() => setHeld(held === i ? null : i)}
            className={cn("min-h-11 rounded-md border-2 px-3 py-2 text-left text-[0.95rem] transition-transform duration-fast", held === i ? "-translate-y-0.5 border-foreground bg-primary text-primary-foreground shadow-[var(--shadow-hard-xs)]" : "border-foreground bg-card")}
          >
            <Rich text={d.items[i].text} />
          </button>
        ))}
        {allPlaced ? <p className="text-sm text-muted-foreground">All cards placed.</p> : null}
      </div>
      <div className={cn("mt-4 grid gap-3", d.buckets.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {d.buckets.map((b, bi) => (
          <div
            key={bi}
            role="button"
            tabIndex={0}
            onClick={() => place(bi)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && place(bi)}
            className={cn("min-h-28 rounded-xl border-2 border-dashed p-3 transition-colors", held !== null ? "border-foreground bg-muted" : "border-foreground/40")}
            aria-label={`Put in ${b}`}
          >
            <p className="text-sm font-bold"><Rich text={b} /></p>
            <ul className="mt-2 space-y-1.5">
              {d.items.map((it, i) =>
                placed[i] === bi ? (
                  <li key={i}>
                    <button
                      type="button"
                      disabled={checked}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlaced((p) => {
                          const n = { ...p };
                          delete n[i];
                          return n;
                        });
                      }}
                      className={cn(
                        "flex w-full items-start gap-1.5 rounded-md border-2 px-2 py-1.5 text-left text-sm",
                        !checked ? "border-foreground/30 bg-card" : it.bucket === bi ? "border-status-success-fg bg-status-success-bg" : "border-status-alert-fg bg-status-alert-bg",
                      )}
                    >
                      {checked ? it.bucket === bi ? <Check className="mt-0.5 size-3.5 shrink-0" aria-label="right" /> : <X className="mt-0.5 size-3.5 shrink-0" aria-label="wrong" /> : null}
                      <span>
                        <Rich text={it.text} />
                        {checked && it.bucket !== bi ? <span className="block text-xs">Belongs in: <Rich text={d.buckets[it.bucket]} />{it.why ? <> · <Rich text={it.why} /></> : null}</span> : null}
                      </span>
                    </button>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!checked ? (
          <button
            type="button"
            disabled={!allPlaced}
            onClick={() => {
              setChecked(true);
              trackLearn({ type: "widget", kind: "sort", ok: right === d.items.length, score: right / d.items.length, prompt: d.prompt });
            }}
            className={cn(btn, "bg-foreground text-background disabled:opacity-40")}
          >
            Check
          </button>
        ) : (
          <>
            <p className="font-bold tabular-nums" role="status">{right} of {d.items.length} right</p>
            <button type="button" onClick={() => { setPlaced({}); setChecked(false); }} className={cn(btn, "bg-card")}>
              <RotateCcw className="size-4" aria-hidden /> Again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- build */
function Build({ d }: { d: BuildData }) {
  const [ticks, setTicks] = React.useState<Record<number, boolean>>({});
  const [checked, setChecked] = React.useState(false);
  const chosen = d.symptoms.map((_, i) => Boolean(ticks[i]));
  const count = chosen.filter(Boolean).length;
  const hasCore = d.symptoms.some((s, i) => chosen[i] && s.core);
  const meets = count >= d.need && (!d.needCore || hasCore);
  const wrongTicks = d.symptoms.filter((s, i) => chosen[i] !== s.present).length;

  return (
    <div className={card}>
      <p className={label}>Build the diagnosis</p>
      <div className="mt-2 rounded-xl bg-muted p-3 text-[0.98rem] leading-relaxed"><Rich text={d.vignette} /></div>
      <p className="mt-3 text-sm"><span className="font-semibold">Rule: </span><Rich text={d.rule} /></p>
      <div className="top-2 z-10 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-foreground bg-card px-3 py-2 tall:sticky md:top-[calc(var(--top-h)+0.5rem)]">
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: Math.max(d.need, count) }, (_, i) => (
            <span key={i} className={cn("size-3.5 rounded-full border-2 border-foreground transition-colors duration-base", i < count ? "bg-brand" : "bg-card")} />
          ))}
        </div>
        <span className="min-w-0 text-sm font-semibold tabular-nums">{count} ticked · need {d.need}{d.needCore ? " incl. a core symptom" : ""}</span>
        <span className={cn("ml-auto text-sm font-bold", meets ? "text-foreground" : "text-muted-foreground")}>{meets ? "Threshold met" : "Not yet"}</span>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {d.symptoms.map((s, i) => {
          const wrong = checked && chosen[i] !== s.present;
          return (
            <li key={i}>
              <label className={cn("flex min-h-11 cursor-pointer items-start gap-2 rounded-md border-2 px-3 py-2", wrong ? "border-status-alert-fg bg-status-alert-bg" : checked && s.present ? "border-status-success-fg bg-status-success-bg" : chosen[i] ? "border-foreground bg-primary/30" : "border-foreground/30")}>
                <input type="checkbox" className="mt-1 size-4 accent-[var(--brand)]" checked={chosen[i]} disabled={checked} onChange={(e) => setTicks((t) => ({ ...t, [i]: e.target.checked }))} />
                <span className="text-[0.95rem] leading-snug">
                  <Rich text={s.label} />
                  {s.core ? <span className="ml-1.5 rounded-full border border-foreground px-1.5 text-[0.65rem] font-bold uppercase">core</span> : null}
                  {checked && (wrong || s.why) ? (
                    <span className="mt-0.5 block text-xs">
                      {wrong ? (s.present ? "It's in the story: " : "Not in the story: ") : ""}
                      {s.why ? <Rich text={s.why} /> : null}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!checked ? (
          <button type="button" onClick={() => { setChecked(true); trackLearn({ type: "widget", kind: "build", ok: wrongTicks === 0, score: 1 - wrongTicks / d.symptoms.length, prompt: d.rule }); }} className={cn(btn, "bg-foreground text-background")}>
            Check my picks
          </button>
        ) : (
          <button type="button" onClick={() => { setTicks({}); setChecked(false); }} className={cn(btn, "bg-card")}>
            <RotateCcw className="size-4" aria-hidden /> Again
          </button>
        )}
      </div>
      {checked ? (
        <Verdict kind={wrongTicks === 0 ? "good" : "ok"}>
          <p className="font-semibold">{wrongTicks === 0 ? "Every pick right." : `${wrongTicks} pick${wrongTicks === 1 ? "" : "s"} to fix (marked).`}</p>
          <p className="mt-1"><Rich text={d.verdict} /></p>
        </Verdict>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------- moodline */
function Moodline({ d }: { d: MoodlineData }) {
  const [pick, setPick] = React.useState<number | null>(null);
  const w = 340;
  const h = 170;
  const left = 78;
  const n = d.series.length;
  const x = (i: number) => left + 10 + (i * (w - left - 22)) / Math.max(1, n - 1);
  const y = (v: number) => h / 2 - (v * (h / 2 - 6)) / 3;
  const pts = d.series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  // Each zone is named in the margin, so the line never runs through a word.
  const zones: { name: string[]; from: number; to: number; cls: string }[] = [
    { name: ["mania"], from: 3, to: 2, cls: "fill-[var(--status-alert-bg)]" },
    { name: ["hypomania"], from: 2, to: 1, cls: "fill-[var(--muted)]" },
    { name: ["usual self"], from: 1, to: -1, cls: "" },
    { name: ["low mood"], from: -1, to: -2, cls: "fill-[var(--muted)]" },
    { name: ["major", "depression"], from: -2, to: -3, cls: "fill-[var(--status-info-bg)]" },
  ];
  return (
    <div className={card}>
      <p className={label}>Read the mood line</p>
      <p className="mt-2 font-semibold"><Rich text={d.prompt} /></p>
      <figure className="mt-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl border-2 border-foreground bg-background" role="img" aria-label={`Mood over time: ${d.series.join(", ")} (minus 3 very low to plus 3 very high)`}>
          {zones.map((z) => (
            <g key={z.name.join(" ")}>
              {z.cls ? <rect x={left} y={y(z.from)} width={w - left} height={y(z.to) - y(z.from)} className={z.cls} /> : null}
              {z.name.map((t, k) => (
                <text key={t} x={left - 6} y={(y(z.from) + y(z.to)) / 2 + 4 + (k - (z.name.length - 1) / 2) * 12} textAnchor="end" className="fill-foreground text-[11px] font-semibold">{t}</text>
              ))}
            </g>
          ))}
          <line x1={left} x2={left} y1="0" y2={h} className="stroke-foreground" strokeWidth="1.5" />
          <line x1={left} x2={w} y1={y(0)} y2={y(0)} className="stroke-foreground/40" strokeDasharray="4 4" />
          <polyline points={pts} fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="vibha-draw stroke-[var(--link)]" pathLength={1} />
          {d.series.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r="3.5" className="fill-foreground" />
          ))}
        </svg>
        {d.labels ? <figcaption className="mt-1 flex justify-between pl-[23%] text-xs text-muted-foreground">{d.labels.map((l) => <span key={l}>{l}</span>)}</figcaption> : null}
      </figure>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {d.options.map((o, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={pick === i}
            onClick={() => { if (pick === null) trackLearn({ type: "widget", kind: "moodline", ok: i === d.answer, prompt: d.prompt }); setPick(i); }}
            className={cn("min-h-11 rounded-md border-2 px-3 py-2 text-left", pick === null ? "border-foreground/30 hover:border-foreground" : i === d.answer ? "border-status-success-fg bg-status-success-bg" : pick === i ? "border-status-alert-fg bg-status-alert-bg" : "border-foreground/20 opacity-60")}
          >
            {pick !== null && i === d.answer ? <Check className="mr-1 inline size-4" aria-label="answer" /> : pick === i ? <X className="mr-1 inline size-4" aria-label="your pick" /> : null}
            <Rich text={o} />
          </button>
        ))}
      </div>
      {pick !== null ? <Verdict kind={pick === d.answer ? "good" : "ok"}><Rich text={d.why} /></Verdict> : null}
    </div>
  );
}

/* --------------------------------------------------------------- worked */
function Worked({ d }: { d: WorkedData }) {
  const [mine, setMine] = React.useState<Record<number, string>>({});
  const [open, setOpen] = React.useState<Record<number, boolean>>({});
  return (
    <div className={card}>
      <p className={label}>Worked example</p>
      <p className="mt-2 text-lg font-semibold"><Rich text={d.title} /></p>
      <ol className="mt-3 space-y-2">
        {d.steps.map((s, i) => (
          <li key={i} className="rounded-xl border-2 border-foreground/20 p-3">
            <p className="font-semibold"><span className="mr-1.5 text-link tabular-nums">{i + 1}.</span><Rich text={s.q} /></p>
            <p className="mt-1.5 text-[0.95rem]"><Rich text={s.a} /></p>
          </li>
        ))}
      </ol>
      {d.yourTurn?.length ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm font-bold">Your turn</p>
          {d.yourTurn.map((t, i) => (
            <div key={i} className="rounded-xl border-2 border-foreground p-3">
              <p className="font-semibold"><Rich text={t.q} /></p>
              <textarea value={mine[i] ?? ""} onChange={(e) => setMine({ ...mine, [i]: e.target.value })} rows={2} aria-label="Your answer" className="mt-2 w-full rounded-md border-2 border-foreground/40 bg-background p-2 text-[0.95rem]" placeholder="Your answer" />
              {open[i] ? (
                <p className="vibha-pop mt-2 rounded-md bg-muted p-2 text-[0.95rem]"><span className="font-semibold">Answer: </span><Rich text={t.a} /></p>
              ) : (
                <button type="button" onClick={() => { setOpen({ ...open, [i]: true }); trackLearn({ type: "widget", kind: "worked", ok: true, prompt: t.q }); }} className={cn(btn, "mt-2 min-h-10 bg-foreground text-sm text-background")}>
                  <Eye className="size-4" aria-hidden /> Show answer
                </button>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------- synapse */
const DRUG_TEXT: Record<SynapseData["drug"], { name: string; blocks: string }> = {
  ssri: { name: "SSRI", blocks: "blocks the serotonin recycling pump" },
  snri: { name: "SNRI", blocks: "blocks the serotonin and noradrenaline pumps" },
  maoi: { name: "MAOI", blocks: "stops the enzyme that breaks serotonin down" },
  none: { name: "No medicine", blocks: "" },
};

function Synapse({ d }: { d: SynapseData }) {
  const [on, setOn] = React.useState(false);
  const [stage, setStage] = React.useState(0); // 0 = start, 1 = later: receptors adapt, 2 = later still: rewiring
  const drug = DRUG_TEXT[d.drug];
  const inGap = on ? 9 : 4;
  const receptors = on && stage >= 1 ? 3 : 5;
  const dots = Array.from({ length: inGap }, (_, i) => i);
  const pumpBlocked = on && d.drug !== "maoi";
  return (
    <div className={card}>
      <p className={label}>Inside the synapse</p>
      <Sheet name="synapse" w={320} h={196} label={`Synapse: ${inGap} serotonin molecules in the gap, ${receptors} receptors on the receiving neuron${on ? `, ${drug.name} on` : ""}`} className="mx-auto mt-3 max-w-[30rem]">
        <P k="syn-send" d="M40 2 L280 2 L280 40 Q160 80 40 40 Z" sw={2} fill={C.wash} fillStyle="solid" />
        <Label x={150} y={26} size={14} anchor="middle">sending neuron</Label>
        <R k={`syn-pump-${pumpBlocked}`} x={236} y={34} w={26} h={16} sw={1.8} fill={pumpBlocked ? C.red : C.paper} fillStyle={pumpBlocked ? "hachure" : "solid"} gap={3} />
        <Label x={249} y={68} size={13} anchor="middle">{pumpBlocked ? "pump blocked" : "recycling pump"}</Label>
        {pumpBlocked ? <L k="syn-block" x1={230} y1={30} x2={268} y2={54} stroke={C.red} sw={3} single /> : null}
        <P k="syn-recv" d="M20 196 L20 146 Q160 116 300 146 L300 196 Z" sw={2} fill={C.wash} fillStyle="solid" />
        <Label x={160} y={184} size={14} anchor="middle">receiving neuron</Label>
        {Array.from({ length: receptors }, (_, i) => (
          <R key={`${receptors}-${i}`} k={`syn-rec-${receptors}-${i}`} x={70 + i * (180 / Math.max(1, receptors - 1 || 1))} y={136 - (i % 2) * 2} w={14} h={10} sw={1.4} fill={C.blue} fillStyle="solid" />
        ))}
        {dots.map((i) => (
          <circle key={i} r="4.5" fill={C.lime} stroke={C.ink} strokeWidth={1.2} className="vibha-float-dot" style={{ ["--dx" as string]: `${60 + ((i * 37) % 200)}px`, ["--dl" as string]: `${(i * 0.37) % 2.4}s` }} cx="0" cy="0" />
        ))}
        {!pumpBlocked ? <Arrow k="syn-back" from={[150, 96]} to={[240, 54]} bend={0.15} stroke={C.soft} sw={1.6} dash="4 4" /> : null}
      </Sheet>
      <div className="mt-3 flex flex-wrap gap-2">
        {d.drug !== "none" ? (
          <button type="button" onClick={() => { setOn(!on); setStage(0); }} aria-pressed={on} className={cn(btn, on ? "bg-foreground text-background" : "bg-primary text-primary-foreground")}>
            {on ? `Remove ${drug.name}` : `Add ${drug.name}`}
          </button>
        ) : null}
      </div>
      {on ? (
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Time on the medicine">
          {["First hours", "First weeks", "Weeks later"].map((t, k) => (
            <button key={t} type="button" aria-pressed={stage === k} onClick={() => setStage(k)} className={cn("min-h-11 rounded-md border-2 px-3 text-sm font-semibold", stage === k ? "border-foreground bg-foreground text-background" : "border-foreground/30 bg-card")}>
              {t}
            </button>
          ))}
        </div>
      ) : null}
      <p className="mt-3 text-[0.95rem] leading-snug" role="status">
        {!on
          ? "Serotonin is released into the gap, some reaches receptors, and the pump recycles the rest."
          : stage === 0
            ? `The ${drug.name} ${drug.blocks}. Within hours, more serotonin sits in the gap. But mood hasn't changed yet. Side effects like nausea can already appear. Why the delay?`
            : stage === 1
              ? "The receiving neuron adapts: it slowly reduces some receptors (downregulation). Side effects often fade around now."
              : "Later still, the brain rebuilds connections (neuroplasticity, helped by BDNF). This is when mood usually starts to lift, which is why the dose must be given time before judging it."}
      </p>
      {d.caption ? <p className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></p> : null}
    </div>
  );
}

/* --------------------------------------------------------------- reveal */
function Reveal({ d }: { d: RevealData }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-foreground bg-card p-4">
      <p className="font-semibold"><Rich text={d.prompt} /></p>
      <p className="mt-2 text-[0.95rem]"><Rich text={d.answer} /></p>
    </div>
  );
}

/**
 * A picture that lives somewhere else in the course: one closed line that
 * opens the same picture here, so nobody loses their place. Nothing of it is
 * drawn until it is opened. Also used in Exam Prep for a picture already shown.
 */
export function SamePicture({ d, children }: { d: LinkData; children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  if (!d.pic) return null;
  const own = (d.pic.data as { title?: unknown }).title;
  const name = d.title ?? (typeof own === "string" ? own : null);
  return (
    <div className="space-y-2">
      {d.note ? <p><Rich text={d.note} /></p> : null}
      <details className="group rounded-xl border-2 border-foreground/25 bg-card" onToggle={(e) => { if (e.currentTarget.open) setOpen(true); }}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-3 py-2 [&::-webkit-details-marker]:hidden">
          <ImageIcon className="size-5 shrink-0 text-link" aria-hidden />
          <span className="min-w-0 flex-1 text-[0.95rem] leading-snug">
            <span className="font-semibold">Same picture{name ? ": " : ""}</span>{name ? <Rich text={name} /> : null}
          </span>
          <ChevronRight className="size-5 shrink-0 transition-transform duration-fast group-open:rotate-90" aria-hidden />
        </summary>
        {open ? <div className="px-2 pb-2"><Widget kind={d.pic.kind} data={d.pic.data as WidgetData} />{children}</div> : null}
      </details>
    </div>
  );
}

export function Widget({ kind, data }: { kind: WidgetKind; data: WidgetData }) {
  switch (kind) {
    case "guess":
      return <Guess d={data as GuessData} />;
    case "decide":
      return <Decide d={data as DecideData} />;
    case "sort":
      return <Sort d={data as SortData} />;
    case "build":
      return <Build d={data as BuildData} />;
    case "moodline":
      return <Moodline d={data as MoodlineData} />;
    case "worked":
      return <Worked d={data as WorkedData} />;
    case "synapse":
      return <Synapse d={data as SynapseData} />;
    case "reveal":
      return <Reveal d={data as RevealData} />;
    case "link":
      return <SamePicture d={data as LinkData} />;
    default: {
      const Heavy = HEAVY_WIDGETS[kind];
      return Heavy ? <Heavy d={data as never} /> : null;
    }
  }
}

/** Content that shows only in one reading view. */
export function ViewOnly({ view, children }: { view: "student" | "clinician"; children: React.ReactNode }) {
  const v = useExplainView();
  if (v !== view) return null;
  return (
    <div className={cn("rounded-2xl border-2 p-4", view === "clinician" ? "border-foreground bg-foreground text-background [&_a]:text-primary" : "border-foreground/30 bg-card")}>
      <p className={cn("mb-2 text-xs font-semibold tracking-wide uppercase", view === "clinician" ? "text-primary" : "text-link")}>{view === "clinician" ? "Clinician view" : "In plain words"}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
