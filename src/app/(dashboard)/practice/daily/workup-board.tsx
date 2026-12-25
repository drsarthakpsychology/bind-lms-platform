"use client";

/**
 * The Daily case as a full work-up, stage by stage. Every move goes to the
 * server, which replays the saved log, so a student can leave at any stage
 * and come back to the same place. Only what the student has opened is ever
 * on this page; each stage is marked once it is sent.
 */
import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Clock, LoaderCircle, ShieldAlert, Stethoscope, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { btnPrimary, btnSecondary, card, chip } from "@/lib/games/ui/styles";
import fx from "@/lib/games/ui/fx.module.css";
import { LearnLink } from "@/lib/games/ui/learn-link";
import type { WorkupView } from "@/lib/games/daily/workup/view";
import type { WAction } from "@/lib/games/daily/workup/engine";
import { CaseTimeline, Genogram } from "./case-diagrams";
import { BudgetLine, CollateralPanel, daysWord, InvestigationDebrief, RankPicker, rupees, SnapStep } from "./investigation-parts";
import { FILL, fillTo } from "@/components/ds/parts";

type Move = (a: WAction) => void;

const GRADE_WORD = { best: "Best", ok: "Acceptable", unsafe: "Unsafe" } as const;
const GRADE_TONE = { best: "bg-status-success-bg text-status-success-fg", ok: "bg-status-pending-bg", unsafe: "bg-status-alert-bg text-status-alert-fg" } as const;
const PLAN_WORD = { core: "Core step", ok: "Fine, not essential", avoid: "Leave out" } as const;
const PLAN_TONE = { core: "bg-status-success-bg text-status-success-fg", ok: "bg-status-pending-bg", avoid: "bg-status-alert-bg text-status-alert-fg" } as const;
const NEED_WORD = { 2: "Needed", 1: "Reasonable", 0: "Not needed now" } as const;

export function WorkupBoard({ w, pending, error, onMove, hints, header, end, half = null }: { /** Days in a row, on today's case: after the first half the day is done and the rest waits for a tap. Null: straight on. */ half?: number | null; w: WorkupView; pending: boolean; error: string | null; onMove: Move; hints: React.ReactNode; header: React.ReactNode; end: React.ReactNode }) {
  const over = w.stage >= 8;
  const name = (w.opening?.who ?? "The patient").split(",")[0];
  // Risk and a first diagnosis are in: today counts. Formulation and plan come when the student wants them.
  const [goOn, setGoOn] = React.useState(false);
  const rest = half !== null && w.stage === 6 && !goOn;
  const top = React.useRef<HTMLDivElement>(null);
  const last = React.useRef(w.stage);
  React.useEffect(() => {
    // A new stage scrolls its heading into view and takes focus, for keyboard and screen reader users.
    if (w.stage !== last.current) {
      last.current = w.stage;
      const h = top.current?.querySelector<HTMLElement>("[data-current-stage] h2");
      h?.focus({ preventScroll: true });
      h?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [w.stage]);

  return (
    <div ref={top} className="space-y-4">
      <header className={cn(card, "space-y-3 p-4 hard-shadow-sm")}>
        {header}
      </header>

      {/* A long case: who it is, the stage and the points stay in view while the page scrolls. */}
      {!over ? (
        <div className="sticky top-0 z-10 -mx-1 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md border-2 border-foreground bg-card px-3 py-1.5 text-sm md:top-[var(--top-h)]">
          <p className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <strong>{name}</strong>
            <span className="text-muted-foreground"> · Stage {Math.min(w.stage + 1, w.stages.length)} of {w.stages.length}: {w.stages[w.stage]?.label}</span>
          </p>
          <p className="shrink-0">
            Points so far <strong className="tabular-nums">{w.score.total}</strong> of 100
          </p>
        </div>
      ) : null}

      {error ? (
        <p role="status" className={cn(card, "p-3 text-sm")}>
          {error}
        </p>
      ) : null}

      <Stage n={0} w={w} title="Referral and first look">
        <Referral w={w} />
        {w.stage === 0 ? <Next label="Start the history" onClick={() => onMove({ t: "w", k: "next", inv: true })} pending={pending} /> : null}
      </Stage>

      {w.history ? (
        <Stage n={1} w={w} title="History taking">
          <History w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {w.mse ? (
        <Stage n={2} w={w} title="Mental state examination">
          <Mse w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {w.risk ? (
        <Stage n={3} w={w} title="Risk assessment">
          <Risk w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {w.tests ? (
        <Stage n={4} w={w} title="Tests and rating scales">
          <Tests w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {w.ddx ? (
        <Stage n={5} w={w} title="Differential diagnosis">
          <Ddx w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {rest ? (
        <section data-current-stage="" data-half-done className={cn(card, "space-y-3 p-4 hard-shadow-sm")}>
          <h2 tabIndex={-1} className="text-lg font-bold leading-tight outline-none">
            Done for today
          </h2>
          <p>{half && half > 0 ? `${half} ${half === 1 ? "day" : "days"} in a row.` : "Today counts for your streak."} The formulation and the plan are left. Do them now or any time today, for the full points.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={() => setGoOn(true)}>
              Finish the full work-up <ArrowRight className="size-4" aria-hidden />
            </button>
            <Link href="/practise" className={btnSecondary}>
              Later
            </Link>
          </div>
        </section>
      ) : null}

      {w.formulation && !rest ? (
        <Stage n={6} w={w} title="Formulation: the 5 Ps">
          <Formulation w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {w.plan ? (
        <Stage n={7} w={w} title="Your plan">
          <Plan w={w} onMove={onMove} pending={pending} />
        </Stage>
      ) : null}

      {!over && w.stage <= 5 && hints ? <section className={cn(card, "space-y-2 p-4")} aria-label="Hints">{hints}</section> : null}

      {!over ? (
        <p className="text-center text-sm text-muted-foreground">
          Your work is saved after every step. You can leave and carry on later.
        </p>
      ) : null}

      {pending ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <LoaderCircle className="size-4 animate-spin" aria-hidden /> Saving…
        </p>
      ) : null}

      {over && w.debrief ? <Debrief w={w} name={name} end={end} /> : null}
    </div>
  );
}

/** One stage: open while it is the current one, folded away (and reopenable) once done. */
function Stage({ n, w, title, children }: { n: number; w: WorkupView; title: string; children: React.ReactNode }) {
  const now = w.stage === n;
  const reduce = useReducedMotion();
  const [shown, setShown] = React.useState(false);
  const open = now || shown;
  const id = `stage-${n}`;
  return (
    <section data-current-stage={now ? "" : undefined} aria-labelledby={id} className={cn(card, "p-3 sm:p-4", now && "hard-shadow-sm", now && reduce === false && fx.rise)}>
      <div className="flex items-center gap-3">
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-md border-2 border-foreground font-pix text-sm", now ? "bg-primary text-primary-foreground" : "bg-card")}>{n < w.stage ? <Check className="size-4" aria-hidden /> : n + 1}</span>
        <h2 id={id} tabIndex={-1} className="min-w-0 flex-1 text-lg font-bold leading-tight outline-none">
          {title}
        </h2>
        {!now ? (
          <button type="button" className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-link" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setShown((o) => !o)}>
            {open ? "Hide" : "Show"}
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        ) : null}
      </div>
      {open ? (
        <div id={`${id}-body`} className="mt-3 space-y-3">
          {children}
        </div>
      ) : null}
    </section>
  );
}

function Next({ label, onClick, pending, disabled = false }: { label: string; onClick: () => void; pending: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={cn(btnPrimary, "w-full sm:w-auto")} disabled={pending || disabled} onClick={onClick}>
      {label} <ArrowRight className="size-4" aria-hidden />
    </button>
  );
}

function Quote({ children }: { children: React.ReactNode }) {
  return <p className="whitespace-pre-line border-l-4 border-primary pl-3 leading-relaxed">{children}</p>;
}

function Referral({ w }: { w: WorkupView }) {
  const r = w.referral;
  const o = w.opening;
  return (
    <div className="space-y-3">
      <dl className="grid gap-2 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="font-bold">Referred by</dt>
        <dd>{r.from}</dd>
        <dt className="font-bold">The note says</dt>
        <dd>{r.reason}</dd>
        <dt className="font-bold">Why now</dt>
        <dd>{r.whyNow}</dd>
        <dt className="font-bold">Where</dt>
        <dd>{w.setting}</dd>
      </dl>
      {o ? (
        <div className="space-y-1 rounded-md border-2 border-dashed border-foreground p-3">
          <p className="font-bold">{o.who}</p>
          <p className="italic">&ldquo;{o.says}&rdquo;</p>
          <p className="text-sm text-muted-foreground">How long: {o.since}</p>
        </div>
      ) : null}
      <div className="space-y-2">
        <h3 className="text-eyebrow text-link">As they walk in</h3>
        {r.arrive.map((p, i) => (
          <p key={i} className="leading-relaxed">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

function TimeBar({ used, budget }: { used: number; budget: number }) {
  const left = budget - used;
  return (
    <div className="space-y-1">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Clock className="size-4" aria-hidden /> {left} of {budget} minutes left
      </p>
      <div className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-card" role="meter" aria-valuemin={0} aria-valuemax={budget} aria-valuenow={used} aria-label="Interview time used">
        <div className={`${FILL} bg-primary`} style={fillTo((used / budget) * 100)} />
      </div>
    </div>
  );
}

function History({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const h = w.history!;
  const now = w.stage === 1;
  const left = h.budget - h.used;
  return (
    <div className="space-y-3">
      {now ? <TimeBar used={h.used} budget={h.budget} /> : null}
      {now ? <p className="text-sm text-muted-foreground">You cannot ask everything in one interview. Choose what this patient most needs.</p> : null}
      <ul className="space-y-2">
        {h.areas
          .filter((a) => now || a.asked)
          .map((a) => (
            <li key={a.id} className={cn("rounded-md border-2 p-3", a.asked ? "border-foreground bg-background" : "border-dashed border-foreground")}>
              {a.asked ? (
                <div className="space-y-2">
                  <h3 className="font-bold">{a.label}</h3>
                  <Quote>{a.text}</Quote>
                  {a.follow.length ? (
                    <ul className="space-y-2">
                      {a.follow.map((f) => (
                        <li key={f.id}>
                          {f.asked ? (
                            <div className="space-y-1 rounded-md bg-status-info-bg p-2 text-status-info-fg">
                              <p className="text-sm font-bold">{f.ask}</p>
                              <p className="text-sm leading-relaxed">{f.text}</p>
                              {f.flag ? <span className={cn(chip, "bg-card text-xs text-foreground")}>This mattered</span> : null}
                            </div>
                          ) : now ? (
                            <button type="button" className="flex min-h-11 w-full items-center gap-2 rounded-md border-2 border-dashed border-foreground px-3 py-2 text-left text-sm font-semibold hover:bg-accent disabled:opacity-50" disabled={pending || left < f.cost} onClick={() => onMove({ t: "w", k: "ask", id: f.id })}>
                              <span className="min-w-0 flex-1">Ask: {f.ask}</span>
                              <span className="shrink-0 text-xs text-muted-foreground">{f.cost} min</span>
                            </button>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : (
                <button type="button" className="flex min-h-11 w-full items-center gap-2 text-left font-semibold disabled:opacity-50" disabled={pending || left < a.cost} onClick={() => onMove({ t: "w", k: "ask", id: a.id })}>
                  <span className="min-w-0 flex-1">{a.label}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">{a.cost} min</span>
                </button>
              )}
            </li>
          ))}
      </ul>
      {w.investigation?.collateral ? <CollateralPanel c={w.investigation.collateral} now={now} onMove={onMove} pending={pending} /> : null}
      {now ? <Next label="Done with the history" onClick={() => onMove({ t: "w", k: "next" })} pending={pending} /> : null}
    </div>
  );
}

function Mse({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const m = w.mse!;
  const now = w.stage === 2;
  const [marked, setMarked] = React.useState<string[]>([]);
  const examined = m.domains.filter((d) => d.examined);
  if (now && w.investigation?.snapNow === "h") return <SnapStep inv={w.investigation} at="h" onMove={onMove} pending={pending} />;
  return (
    <div className="space-y-3">
      {now ? (
        <p className="text-sm text-muted-foreground">
          Examine up to {m.max} areas ({m.max - examined.length} left). Tick what is abnormal, then send your findings.
        </p>
      ) : null}
      {now ? (
        <div className="flex flex-wrap gap-2">
          {m.domains
            .filter((d) => !d.examined)
            .map((d) => (
              <button key={d.id} type="button" className={cn(btnSecondary, "min-h-11 px-3 text-sm")} disabled={pending || examined.length >= m.max} onClick={() => onMove({ t: "w", k: "exam", id: d.id })}>
                <Stethoscope className="size-4" aria-hidden /> {d.label}
              </button>
            ))}
        </div>
      ) : null}
      <ul className="space-y-2">
        {(m.submitted && w.stage >= 8 ? m.domains : examined).map((d) => {
          const isMarked = m.submitted ? !!d.marked : marked.includes(d.id);
          const right = m.submitted && d.examined ? isMarked === d.abnormal : null;
          return (
            <li key={d.id} className={cn("rounded-md border-2 border-foreground p-3", !d.examined && "border-dashed opacity-80")}>
              <div className="flex flex-wrap items-start gap-2">
                <p className="min-w-0 flex-1">
                  <span className="font-bold">{d.label}.</span> {d.finding}
                </p>
                {now ? (
                  <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                    <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={isMarked} onChange={(e) => setMarked((s) => (e.target.checked ? [...s, d.id] : s.filter((x) => x !== d.id)))} />
                    Abnormal
                  </label>
                ) : null}
              </div>
              {m.submitted ? (
                <p className={cn("mt-1 text-sm font-semibold", right === false && "text-status-alert-fg")}>
                  {!d.examined ? "Not examined. " : right ? <Check className="mr-1 inline size-4" aria-hidden /> : <X className="mr-1 inline size-4" aria-hidden />}
                  {d.abnormal ? "Abnormal" : "Within normal limits"}
                  {d.examined ? (isMarked ? ", you marked it abnormal." : ", you marked it normal.") : "."}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {now ? <Next label="Send my findings" onClick={() => onMove({ t: "w", k: "mse", ids: marked })} pending={pending} disabled={!examined.length} /> : null}
    </div>
  );
}

function Risk({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const r = w.risk!;
  const now = w.stage === 3;
  const [level, setLevel] = React.useState<string | null>(null);
  const [act, setAct] = React.useState<number | null>(null);
  const shown = r.picked?.level ?? level;
  if (now && w.investigation?.snapNow === "m") return <SnapStep inv={w.investigation} at="m" onMove={onMove} pending={pending} />;
  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {r.questions.map((q) => (
          <li key={q.id}>
            {q.answer ? (
              <div className="space-y-1 rounded-md border-2 border-foreground bg-background p-3">
                <p className="font-bold">{q.label}</p>
                <p className="leading-relaxed">{q.answer}</p>
                {!q.asked ? <p className="text-sm text-muted-foreground">Not asked.</p> : null}
              </div>
            ) : now ? (
              <button type="button" className="flex min-h-11 w-full items-center gap-2 rounded-md border-2 border-dashed border-foreground px-3 py-2 text-left font-semibold hover:bg-accent" disabled={pending} onClick={() => onMove({ t: "w", k: "rq", id: q.id })}>
                <ShieldAlert className="size-4 shrink-0" aria-hidden /> Ask about: {q.label}
              </button>
            ) : (
              <p className="text-sm text-muted-foreground">Not asked: {q.label}.</p>
            )}
          </li>
        ))}
      </ul>
      <fieldset className="space-y-2">
        <legend className="font-bold">How high is the risk today?</legend>
        <div className="flex flex-wrap gap-2">
          {r.levels.map((lv) => (
            <label key={lv} className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border-2 border-foreground px-3 font-semibold capitalize", shown === lv ? "bg-primary text-primary-foreground" : "bg-card", !now && "cursor-default")}>
              <input type="radio" name={`risk-${w.caseId}`} className="sr-only" value={lv} checked={shown === lv} disabled={!now} onChange={() => setLevel(lv)} />
              {lv}
            </label>
          ))}
        </div>
        {r.truth ? (
          <p className={cn("rounded-md p-3 text-sm", r.truth.level === r.picked?.level ? "bg-status-success-bg text-status-success-fg" : "bg-status-pending-bg")}>
            <span className="font-bold capitalize">Risk is {r.truth.level}. </span>
            {r.truth.why}
          </p>
        ) : null}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="font-bold">What do you do now?</legend>
        <ul className="space-y-2">
          {r.actions.map((a) => {
            const picked = r.picked ? r.picked.act === a.i : act === a.i;
            return (
              <li key={a.i}>
                <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-md border-2 border-foreground p-3", picked ? "bg-accent" : "bg-card", !now && "cursor-default")}>
                  <input type="radio" name={`act-${w.caseId}`} className="mt-1 size-5 shrink-0 accent-[var(--primary)]" checked={picked} disabled={!now} onChange={() => setAct(a.i)} />
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block leading-snug">{a.text}</span>
                    {a.grade ? (
                      <span className={cn("block rounded-md p-2 text-sm", GRADE_TONE[a.grade])}>
                        <span className="font-bold">{GRADE_WORD[a.grade]}{picked ? ", your choice" : ""}. </span>
                        {a.why}
                      </span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {now ? <Next label="Send my risk decision" onClick={() => level && act !== null && onMove({ t: "w", k: "risk", lv: level, i: act })} pending={pending} disabled={!level || act === null} /> : null}
    </div>
  );
}

function Tests({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const t = w.tests!;
  const now = w.stage === 4;
  const ordered = t.items.filter((x) => x.ordered).length;
  const left = t.budget === null ? Infinity : t.budget - t.spent.rs;
  return (
    <div className="space-y-3">
      {now ? <p className="text-sm text-muted-foreground">Order up to {t.max} ({t.max - ordered} left). Order what will change your thinking.</p> : null}
      {now || t.budget !== null ? <BudgetLine t={t} /> : null}
      <ul className="space-y-2">
        {t.items.map((x) => (
          <li key={x.id} className={cn("rounded-md border-2 p-3", x.ordered ? "border-foreground bg-background" : "border-dashed border-foreground")}>
            {x.result ? (
              <div className="space-y-1">
                <p>
                  <span className="font-bold">{x.label}.</span> {x.result}
                </p>
                {!x.ordered ? <p className="text-sm text-muted-foreground">Not ordered.</p> : null}
              </div>
            ) : now ? (
              <button type="button" className="flex min-h-11 w-full items-center gap-2 text-left font-semibold disabled:opacity-50" disabled={pending || ordered >= t.max || x.cost.rs > left} onClick={() => onMove({ t: "w", k: "test", id: x.id })}>
                <span className="min-w-0 flex-1">
                  {x.label}
                  {t.budget !== null ? (
                    <span className="block text-sm font-normal text-muted-foreground">
                      {x.cost.rs ? rupees(x.cost.rs) : "No charge"} · result {daysWord(x.cost.days)}
                      {x.cost.rs > left ? ", over what is left" : ""}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-sm text-link">Order</span>
              </button>
            ) : (
              <p className="font-semibold">{x.label}</p>
            )}
            {x.need !== null ? (
              <p className="mt-1 text-sm text-muted-foreground">
                <span className="font-bold text-foreground">{NEED_WORD[x.need]}. </span>
                {x.why}
              </p>
            ) : null}
            {x.unsafe && !x.ordered ? (
              <p className="mt-1 rounded-md bg-status-alert-bg p-2 text-sm text-status-alert-fg">
                <span className="font-bold">Unsafe to skip. </span>
                {x.unsafe}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      {now ? <Next label="Done with tests" onClick={() => onMove({ t: "w", k: "next" })} pending={pending} /> : null}
    </div>
  );
}

function Ddx({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const d = w.ddx!;
  const now = w.stage === 5;
  const [rank, setRank] = React.useState<string[]>([]);
  const [conf, setConf] = React.useState<number[]>([]);
  const ranked = d.ranked ?? rank;
  if (now && w.investigation) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">Your final three, most likely first, and how likely each is now.</p>
        <RankPicker pool={d.pool} ranked={rank} conf={conf} onRank={setRank} onConf={setConf} disabled={pending} label="Diagnoses to rank" />
        <Next label="Send my ranking" onClick={() => onMove({ t: "w", k: "ddx", ids: rank, c: conf })} pending={pending} disabled={rank.length !== 3} />
      </div>
    );
  }
  const toggle = (id: string) => setRank((r) => (r.includes(id) ? r.filter((x) => x !== id) : r.length < 3 ? [...r, id] : r));
  const why = new Map((d.why ?? []).map((x) => [x.id, x]));
  return (
    <div className="space-y-3">
      {now ? <p className="text-sm text-muted-foreground">Pick three, most likely first. Tap again to take one out.</p> : null}
      <ul className="space-y-2" aria-label="Diagnoses to rank">
        {d.pool.map((x) => {
          const at = ranked.indexOf(x.id);
          const f = why.get(x.id);
          return (
            <li key={x.id}>
              <button type="button" aria-pressed={at >= 0} disabled={!now || pending} onClick={() => toggle(x.id)} className={cn("flex min-h-11 w-full items-start gap-3 rounded-md border-2 border-foreground p-3 text-left disabled:cursor-default", at >= 0 ? "bg-accent" : "bg-card", f?.correct && "bg-status-success-bg text-status-success-fg")}>
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-md border-2 border-foreground font-pix text-sm", at >= 0 ? "bg-primary text-primary-foreground" : "bg-background")} aria-hidden>
                  {at >= 0 ? at + 1 : ""}
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block font-semibold">
                    {x.name}
                    {at >= 0 ? <span className="sr-only">, your choice {at + 1}</span> : null}
                  </span>
                  {f ? (
                    <span className="block text-sm leading-snug">
                      {f.correct ? <strong>The diagnosis. </strong> : f.key ? <strong>A key look-alike. </strong> : null}
                      {f.text}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {d.answer ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border-2 border-foreground bg-status-success-bg p-3 text-status-success-fg">
          <p className="font-bold">
            The diagnosis: {d.answer.name}
            <span className="block text-sm font-normal">{d.answer.chapter}</span>
          </p>
          <LearnLink topic={d.answer.name} newTab className="text-current" />
        </div>
      ) : null}
      {now ? <Next label="Send my ranking" onClick={() => onMove({ t: "w", k: "ddx", ids: rank })} pending={pending} disabled={rank.length !== 3} /> : null}
    </div>
  );
}

function Formulation({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const f = w.formulation!;
  const now = w.stage === 6;
  const [m, setM] = React.useState<Record<string, string>>({});
  const done = f.factors.filter((x) => m[x.id]).length;
  return (
    <div className="space-y-3">
      {now ? <p className="text-sm text-muted-foreground">Place each factor in one of the five Ps.</p> : null}
      <ul className="space-y-2">
        {f.factors.map((x) => {
          const val = x.placed ?? m[x.id] ?? "";
          const ok = x.truth ? x.truth === x.placed : null;
          return (
            <li key={x.id} className="space-y-2 rounded-md border-2 border-foreground p-3">
              <p className="leading-snug">{x.text}</p>
              <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span className="sr-only">Which P: {x.text}</span>
                <select className="min-h-11 w-full rounded-md border-2 border-foreground bg-card px-2 sm:w-auto" value={val} disabled={!now} onChange={(e) => setM((s) => ({ ...s, [x.id]: e.target.value }))}>
                  <option value="" disabled>
                    Choose a P
                  </option>
                  {f.ps.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              {x.truth ? (
                <p className={cn("text-sm font-semibold", !ok && "text-status-alert-fg")}>
                  {ok ? <Check className="mr-1 inline size-4" aria-hidden /> : <X className="mr-1 inline size-4" aria-hidden />}
                  {ok ? "Right" : `Better as ${f.ps.find((p) => p.id === x.truth)!.label.toLowerCase()}`}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {f.factors[0]?.truth ? <FiveBoard f={f} /> : null}
      {now ? <Next label="Send my formulation" onClick={() => onMove({ t: "w", k: "form", m })} pending={pending} disabled={done < f.factors.length} /> : null}
    </div>
  );
}

/** The marked formulation laid out as the 5 Ps grid. */
function FiveBoard({ f }: { f: NonNullable<WorkupView["formulation"]> }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" aria-label="The formulation">
      {f.ps.map((p) => (
        <div key={p.id} className={cn("rounded-md border-2 border-foreground p-3", p.id === "presenting" && "sm:col-span-2", p.id === "protective" && "bg-status-success-bg text-status-success-fg")}>
          <h3 className="text-eyebrow">{p.label}</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {f.factors
              .filter((x) => x.truth === p.id)
              .map((x) => (
                <li key={x.id}>{x.text}</li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Plan({ w, onMove, pending }: { w: WorkupView; onMove: Move; pending: boolean }) {
  const p = w.plan!;
  const now = w.stage === 7;
  const [picked, setPicked] = React.useState<string[]>([]);
  return (
    <div className="space-y-3">
      {now ? <p className="text-sm text-muted-foreground">Choose the steps you would take as the psychologist. Leave out anything unsafe or outside your role.</p> : null}
      <ul className="space-y-2">
        {p.items.map((x) => {
          const on = p.submitted ? x.picked : picked.includes(x.id);
          return (
            <li key={x.id}>
              <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-md border-2 border-foreground p-3", on ? "bg-accent" : "bg-card", !now && "cursor-default")}>
                <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--primary)]" checked={on} disabled={!now} onChange={(e) => setPicked((s) => (e.target.checked ? [...s, x.id] : s.filter((y) => y !== x.id)))} />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block leading-snug">{x.text}</span>
                  {x.grade ? (
                    <span className={cn("block rounded-md p-2 text-sm", PLAN_TONE[x.grade])}>
                      <span className="font-bold">
                        {PLAN_WORD[x.grade]}
                        {on ? ", you chose it" : ""}.{" "}
                      </span>
                      {x.why}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {now ? <Next label="Finish the case" onClick={() => onMove({ t: "w", k: "plan", ids: picked })} pending={pending} disabled={!picked.length} /> : null}
    </div>
  );
}

function Debrief({ w, name, end }: { w: WorkupView; name: string; end: React.ReactNode }) {
  const d = w.debrief!;
  const s = w.score;
  return (
    <section className={cn(card, "space-y-5 p-4 hard-shadow-sm")} aria-labelledby="debrief-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="debrief-h" className="text-xl font-bold">
          Debrief
        </h2>
        <p className="font-pix text-3xl tabular-nums" aria-label={`Score ${s.total} out of 100`}>
          {s.total}
          <span className="text-base text-muted-foreground">/100</span>
        </p>
      </div>

      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">Score by stage</caption>
        <tbody>
          {s.parts.map((p) => (
            <tr key={p.id} className="border-b border-foreground/20 align-top">
              <th scope="row" className="py-2 pr-2 text-left font-semibold">
                {p.label}
                {p.notes.length ? <span className="block text-xs font-normal text-muted-foreground">{p.notes.join(" ")}</span> : null}
              </th>
              <td className="w-14 py-2 sm:w-28">
                <div className="h-2.5 overflow-hidden rounded-full border border-foreground bg-card" aria-hidden>
                  <div className="h-full bg-primary" style={{ width: `${(p.got / p.max) * 100}%` }} />
                </div>
              </td>
              <td className="w-14 py-2 text-right tabular-nums">
                {p.got}/{p.max}
              </td>
            </tr>
          ))}
          {s.hintLoss ? (
            <tr>
              <th scope="row" className="py-2 text-left font-semibold">
                Hints
              </th>
              <td />
              <td className="py-2 text-right tabular-nums">−{s.hintLoss}</td>
            </tr>
          ) : null}
        </tbody>
      </table>

      {w.investigation?.debrief ? <InvestigationDebrief inv={w.investigation} reasoning={s.reasoning ?? null} /> : null}

      <Block title="The consultant's walkthrough">
        {d.walk.map((p, i) => (
          <p key={i} className="leading-relaxed">
            {p}
          </p>
        ))}
      </Block>

      {d.missed.length ? (
        <Block title="What you missed">
          <ul className="list-disc space-y-1 pl-5">
            {d.missed.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </Block>
      ) : null}

      <div className="space-y-5">
        <Block title="Timeline">
          <CaseTimeline items={d.timeline} name={name} />
        </Block>
        <Block title="Family tree">
          <Genogram people={d.genogram.people} links={d.genogram.links} name={name} />
        </Block>
      </div>

      <Block title="Common errors">
        <ul className="list-disc space-y-1 pl-5">
          {d.errors.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </Block>

      <Block title="Take away">
        <ul className="list-disc space-y-1 pl-5">
          {d.learn.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </Block>

      <details className="rounded-md border-2 border-foreground p-3">
        <summary className="min-h-11 cursor-pointer content-center font-bold">The full case file</summary>
        <ul className="mt-2 space-y-3">
          {d.file.map((x, i) => (
            <li key={i} className="text-sm">
              <p className="font-bold">
                {x.area}
                {!x.asked ? <span className="font-normal text-muted-foreground"> (not asked)</span> : null}
              </p>
              <p className="leading-relaxed">{x.text}</p>
            </li>
          ))}
        </ul>
      </details>

      {end}
    </section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <h3 className="text-eyebrow text-link">{title}</h3>
      {children}
    </div>
  );
}
