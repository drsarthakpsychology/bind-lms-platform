"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, FlaskConical, RotateCcw, ShieldAlert } from "lucide-react";
import { BackLink, Fold, PageFrame, primaryButton, quietButton } from "@/components/ds";
import { MobileChoiceList } from "@/components/mobile/mobile-choice-list";
import { motion, useReducedMotion } from "@/lib/motion";
import { emptyState, istToday, recordLabCheck, recordLabPractical, recordLabReflection, recordLabRun, type LearnState } from "@/lib/learn/engine";
import { getLearnState, initLearnStore, setLearnState, useLearnState } from "@/lib/learn/store";
import type { LabExperiment, LabSources } from "@/lib/lab/experiments";
import { classView } from "@/lib/lab/class";
import { STAGES, type ClassTotals, type Practical, type PracticalRun, type RunSummary, type StageId } from "@/lib/lab/practical";
import { LAB_KIND_LABEL, labKind, practicalById } from "@/lib/lab/practicals";
import { loadLabClass, saveLabProgress, saveLabRun } from "@/app/(dashboard)/games/lab/actions";
import { cn } from "@/lib/utils";
import { LabButton, Panel, type LabResult } from "./lab-ui";
import { RoughNote } from "./rough-note";
import { TrialStage } from "./trial-stage";
import { ClassStage } from "./practical/class-stage";
import { DataStage } from "./practical/data-stage";
import { DesignStage } from "./practical/design-stage";
import { ReportStage } from "./practical/report-stage";
import { StatsStage } from "./practical/stats-stage";
import { DigitSpanRunner, SerialPositionRunner } from "./runners/memory";
import { MullerLyerRunner, StroopRunner } from "./runners/attention";
import { BiasSpotterRunner, SchedulesRunner } from "./runners/thinking";
import { PavlovRunner } from "./runners/conditioning";
import { CorrelationRunner, DesignStudyRunner } from "./runners/methods";
import { ConservationRunner } from "./runners/development";
import { AttributionRunner } from "./runners/social";

/** The older five-step flow. Experiments that are practicals use the six stages instead. */
const RUNNERS: Record<string, React.ComponentType<{ onDone: (r: LabResult) => void }>> = {
  "digit-span": DigitSpanRunner,
  "serial-position": SerialPositionRunner,
  stroop: StroopRunner,
  "muller-lyer": MullerLyerRunner,
  schedules: SchedulesRunner,
  "bias-spotter": BiasSpotterRunner,
  pavlov: PavlovRunner,
  "design-study": DesignStudyRunner,
  "correlation-cause": CorrelationRunner,
  conservation: ConservationRunner,
  attribution: AttributionRunner,
};

const CLASSIC_STAGES = [
  { id: "run", label: "Do it" },
  { id: "result", label: "Your result" },
  { id: "why", label: "Why" },
  { id: "check", label: "Check" },
  { id: "reflect", label: "Reflect" },
] as const;
type ClassicStage = (typeof CLASSIC_STAGES)[number]["id"] | "done";

const EMPTY = emptyState();
const REFLECT_KEY = (id: string) => `vibha-lab-reflect-${id}`;

type Props = {
  exp: LabExperiment;
  /** Sources and review notes, sent for admins only. */
  sources?: LabSources;
  moduleTitles: Record<string, string>;
  serverState: LearnState | null;
  save: (s: LearnState) => Promise<unknown>;
  recheck: boolean;
  isAdmin: boolean;
  /** Admins only: is it hidden from students, and has a teacher checked it? */
  mark?: { hidden: boolean; checked: boolean };
};

export function ExperimentView(props: Props) {
  initLearnStore(props.serverState, props.save);
  const practical = practicalById(props.exp.id);
  return (
    <PageFrame area="practise">
      <div className="flex min-w-0 flex-col gap-3">
        <BackLink href="/games/lab">The Lab</BackLink>
        <header className="space-y-2">
          <p className="type-caption text-muted-foreground">
            {LAB_KIND_LABEL[labKind(props.exp.id)]} · {props.exp.area} · {props.exp.level}
          </p>
          <h1 className="type-h1 [overflow-wrap:anywhere]">{props.exp.title}</h1>
          <p className="max-w-[65ch] type-body text-muted-foreground">{props.exp.question}</p>
        </header>
      </div>

      {/* Sourcing and review notes are for admins only; students see the teaching. */}
      {props.isAdmin && props.sources && (
        <Fold
          title={
            <span className="flex items-center gap-2">
              <ShieldAlert className="size-4" aria-hidden /> Admins only: sources and review notes
            </span>
          }
        >
          {props.mark ? (
            <p className="mb-2 type-small font-semibold">
              {props.mark.checked ? "Checked by a teacher." : "Not checked by a teacher yet."} {props.mark.hidden ? "Hidden from students." : "Shown to students."}{" "}
              <Link href="/admin/lab/experiments" className="text-link underline underline-offset-4">
                Change
              </Link>
            </p>
          ) : null}
          <ul className="list-disc space-y-1 pl-5 type-small">
            {props.sources.review.map((r) => (
              <li key={r}>{r}</li>
            ))}
            <li>Evidence: {props.exp.evidence.note}</li>
            <li>Original studies: {props.sources.refs.join("; ")}</li>
            <li>Textbook references: {props.sources.bookRefs.length ? props.sources.bookRefs.join("; ") : "not yet added."}</li>
          </ul>
        </Fold>
      )}

      {practical ? <PracticalFlow {...props} practical={practical} /> : <ClassicFlow {...props} />}
    </PageFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Shared: the row of stages                                           */
/* ------------------------------------------------------------------ */

function StageNav<T extends string>({ stages, current, reached, onGo }: { stages: readonly { id: T; label: string }[]; current: T | null; reached: number; onGo: (id: T) => void }) {
  const at = stages.findIndex((s) => s.id === current);
  const listRef = React.useRef<HTMLOListElement>(null);
  // Keep the current stage in view in the row (it scrolls sideways on phones). Only the row moves, never the page.
  React.useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (list && tab) list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
  }, [current]);
  return (
    <nav aria-label="Stages" className="flex min-w-0 flex-col gap-1">
      {at >= 0 ? (
        <p className="type-caption type-num text-muted-foreground">
          Stage {at + 1} of {stages.length}
        </p>
      ) : null}
      <ol ref={listRef} className="relative -mx-1 flex min-w-0 gap-1 overflow-x-auto border-b border-[var(--ds-hairline)] px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stages.map((s, k) => {
          const open = k <= reached;
          const on = s.id === current;
          return (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                disabled={!open}
                aria-current={on ? "step" : undefined}
                onClick={() => onGo(s.id)}
                className={cn(
                  "ds-press relative inline-flex h-12 cursor-pointer items-center gap-2 rounded-md px-2 type-small font-semibold outline-hidden transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                  "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full",
                  on ? "text-foreground after:bg-foreground" : open ? "text-foreground hover:bg-[var(--ds-tint)]" : "text-muted-foreground",
                )}
              >
                <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full type-caption type-num", on ? "bg-foreground text-background" : open ? "border-[1.5px] border-foreground" : "border-[1.5px] border-[var(--ds-card-line)]")}>
                  {k < reached && !on ? <Check className="size-3.5" /> : k + 1}
                </span>
                {s.label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Move focus and the page to the top of the new stage. */
function useStageFocus() {
  const topRef = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const land = React.useCallback(
    () => {
      window.setTimeout(() => {
        topRef.current?.focus({ preventScroll: true });
        topRef.current?.scrollIntoView({ block: "start", behavior: reduce === false ? "smooth" : "auto" });
      }, 0);
    },
    [reduce],
  );
  return { topRef, land, reduce };
}

/* ------------------------------------------------------------------ */
/* Practicals: six stages                                              */
/* ------------------------------------------------------------------ */

type PracticalStage = StageId | "check" | "done";

function PracticalFlow({ exp, moduleTitles, serverState, recheck, practical }: Props & { practical: Practical }) {
  const st = useLearnState(serverState ?? EMPTY);
  const record = st.lab[exp.id];
  const saved = record?.practical;
  const summary = (saved ?? null) as RunSummary | null;
  // Stages open one at a time. A run with too few clean trials stops at "Your data".
  const reached = !summary ? 0 : summary.usable ? Math.min(saved?.stage ?? 1, STAGES.length - 1) : Math.min(saved?.stage ?? 1, 2);
  const [stage, setStage] = React.useState<PracticalStage>(recheck && record ? "check" : saved ? STAGES[Math.max(1, reached)].id : "participant");
  const [moved, setMoved] = React.useState(false);
  /** undefined: not asked yet. null: no class totals (too few students, or no table yet). */
  const [totals, setTotals] = React.useState<ClassTotals | null | undefined>(undefined);
  const { topRef, land, reduce } = useStageFocus();

  function go(s: PracticalStage) {
    setMoved(true);
    setStage(s);
    land();
  }

  function change(fn: (s: LearnState) => LearnState) {
    setLearnState(fn(getLearnState() ?? st));
  }

  function ran(run: PracticalRun) {
    const today = istToday();
    change((s) => recordLabPractical(recordLabRun(s, exp.id, practical.headline(run.summary), today, { paid: run.mode !== "sample" }), exp.id, { ...run.summary, input: run.input, device: run.device, runId: run.id, stage: 1 }));
    setTotals(undefined);
    // Kept with the run's trials once the lab_runs table exists; until then the summary above is the record.
    void saveLabRun(run).catch(() => undefined);
    go("design");
  }

  function progress(patch: Parameters<typeof recordLabPractical>[2], extra?: unknown) {
    change((s) => recordLabPractical(s, exp.id, patch));
    const { stage: _stage, ...scores } = patch;
    void _stage;
    if (saved?.runId && (Object.keys(scores).length || extra)) void saveLabProgress(saved.runId, { ...scores, ...(extra as object) }).catch(() => undefined);
  }

  React.useEffect(() => {
    if (stage !== "class" || totals !== undefined) return;
    let live = true;
    loadLabClass(exp.id)
      .then((r) => live && setTotals(r?.totals ?? null))
      .catch(() => live && setTotals(null));
    return () => {
      live = false;
    };
  }, [stage, totals, exp.id]);

  const plan = React.useMemo(() => (summary ? practical.stats(summary) : null), [practical, summary]);

  return (
    <>
      <StageNav stages={STAGES} current={stage === "check" || stage === "done" ? null : stage} reached={reached} onGo={go} />

      <div ref={topRef} tabIndex={-1} className="scroll-mt-shell outline-none">
        <motion.div key={stage} initial={moved && reduce === false ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {stage === "participant" && <TrialStage practical={practical} last={summary} today={istToday()} onDone={ran} />}

          {stage === "design" && summary && (
            <DesignStage
              spec={practical.design}
              onDone={(score) => {
                progress({ design: score, stage: 2 });
                go("data");
              }}
            />
          )}

          {stage === "data" && summary && (
            <DataStage
              view={practical.data(summary)}
              summary={summary}
              onRerun={() => go("participant")}
              onNext={() => {
                progress({ stage: 3 });
                go("class");
              }}
            />
          )}

          {stage === "class" && summary && (
            <ClassStage
              spec={practical.classSpec}
              summary={summary}
              view={totals === undefined ? null : classView(practical.classSpec, totals)}
              onNext={() => {
                progress({ stage: 4 });
                go("stats");
              }}
            />
          )}

          {stage === "stats" && summary && plan && (
            <StatsStage
              plan={plan}
              onDone={(score) => {
                progress({ stats: score, stage: 5 });
                go("report");
              }}
            />
          )}

          {stage === "report" && summary && (
            <ReportStage
              title={exp.title}
              practical={practical}
              summary={summary}
              onChecked={(grade, text) => {
                progress({ report: { met: grade.met, total: grade.total }, stage: 6 }, { report: { met: grade.met, total: grade.total, text } });
                // Points for the report only when the check found at least one real part in it.
                if (grade.met > 0) change((s) => recordLabReflection(s, exp.id, istToday()));
              }}
            >
              <div className="flex min-w-0 flex-col gap-4">
                <h2 className="type-h3">Background</h2>
                <div>
                  <Fold title="What usually happens">
                    <p className="max-w-[65ch] type-body">{exp.finding}</p>
                  </Fold>
                  <Fold title="Why it happens">
                    <div className="max-w-[65ch] space-y-3 type-body">
                      {exp.theory.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </Fold>
                  <Fold title="In the clinic">
                    <ul className="max-w-[65ch] list-disc space-y-2 pl-5 type-body">
                      {exp.clinic.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                    <p className="mt-3 type-small text-muted-foreground">How sure are we? {exp.evidence.status}.</p>
                  </Fold>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" className={primaryButton} onClick={() => go("check")}>
                    Check yourself <ArrowRight className="size-4" aria-hidden />
                  </button>
                  <Link href="/games/lab" className={quietButton}>
                    Back to the Lab
                  </Link>
                </div>
              </div>
            </ReportStage>
          )}

          {stage === "check" && (
            <CheckStage
              exp={exp}
              recheck={recheck}
              onDone={(right) => {
                change((s) => recordLabCheck(s, exp.id, right, exp.checks.length, istToday()));
                go("done");
              }}
            />
          )}

          {stage === "done" && <DonePanel exp={exp} moduleTitles={moduleTitles} title="Practical done" />}
        </motion.div>
      </div>
    </>
  );
}

function DonePanel({ exp, moduleTitles, title }: { exp: LabExperiment; moduleTitles: Record<string, string>; title: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-5">
      <h2 className="type-h2">{title}</h2>
      <p className="type-body text-muted-foreground">The questions come back in a few days.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/games/lab" className={primaryButton}>
          <FlaskConical className="size-4" aria-hidden /> Back to the Lab
        </Link>
        {exp.related[0] && (
          <Link href={`/study/${exp.related[0]}`} className={quietButton}>
            <BookOpen className="size-4" aria-hidden /> Read: {moduleTitles[exp.related[0]]}
          </Link>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Experiments and method exercises: the older five steps              */
/* ------------------------------------------------------------------ */

function ClassicFlow({ exp, moduleTitles, serverState, recheck }: Props) {
  const st = useLearnState(serverState ?? EMPTY);
  const record = st.lab[exp.id];
  const [stage, setStage] = React.useState<ClassicStage>(recheck && record ? "check" : "run");
  const [result, setResult] = React.useState<LabResult | null>(null);
  const [runKey, setRunKey] = React.useState(0);
  // Animate stage changes only, never the first paint (keeps server and client HTML identical).
  const [moved, setMoved] = React.useState(false);
  const { topRef, land, reduce } = useStageFocus();
  const Runner = RUNNERS[exp.id];

  function go(s: ClassicStage) {
    setMoved(true);
    setStage(s);
    land();
  }

  function done(r: LabResult) {
    setResult(r);
    const cur = getLearnState() ?? st;
    setLearnState(recordLabRun(cur, exp.id, r.numbers, istToday()));
    go("result");
  }

  const stageIndex = CLASSIC_STAGES.findIndex((s) => s.id === stage);

  return (
    <>
      <StageNav stages={CLASSIC_STAGES} current={stage === "done" ? null : stage} reached={stage === "done" || record ? CLASSIC_STAGES.length - 1 : stageIndex} onGo={go} />

      <div ref={topRef} tabIndex={-1} className="scroll-mt-shell max-w-3xl outline-none">
        <motion.div key={stage + runKey} initial={moved && reduce === false ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {stage === "run" && (
            <div className="space-y-4">
              <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
                {exp.steps.map((s, k) => (
                  <li key={s} className="flex gap-2 border-t border-[var(--ds-hairline)] pt-2 type-small">
                    <span className="font-bold type-num text-link">{k + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              {Runner ? <Runner key={runKey} onDone={done} /> : null}
              {record && (
                <p className="type-small text-muted-foreground">
                  You have done this {record.runs} time{record.runs === 1 ? "" : "s"}.{" "}
                  <button type="button" className="font-bold text-link underline" onClick={() => go("why")}>
                    Skip to the explanation
                  </button>
                </p>
              )}
            </div>
          )}

          {stage === "result" && (
            <div className="space-y-4">
              {result ? (
                <Panel className="space-y-4">
                  <h2 className="type-h2">Your data</h2>
                  {result.view}
                  <p className="type-body font-semibold">{result.verdict}</p>
                </Panel>
              ) : (
                <Panel>
                  <p>Your last result: {Object.entries(record?.result ?? {}).map(([k, v]) => `${k} ${v}`).join(" · ") || "none yet"}.</p>
                </Panel>
              )}
              <RoughNote />
              <div className="space-y-1">
                <p className="type-caption text-muted-foreground">What usually happens</p>
                <p className="type-body">{exp.finding}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <LabButton onClick={() => go("why")}>
                  Why does this happen? <ArrowRight className="size-4" aria-hidden />
                </LabButton>
                <LabButton
                  tone="plain"
                  onClick={() => {
                    setRunKey((k) => k + 1);
                    go("run");
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden /> Run again
                </LabButton>
              </div>
            </div>
          )}

          {stage === "why" && <WhyStage exp={exp} moduleTitles={moduleTitles} onNext={() => go("check")} />}

          {stage === "check" && (
            <CheckStage
              exp={exp}
              recheck={recheck}
              onDone={(right) => {
                const cur = getLearnState() ?? st;
                setLearnState(recordLabCheck(cur, exp.id, right, exp.checks.length, istToday()));
                go("reflect");
              }}
            />
          )}

          {stage === "reflect" && (
            <ReflectStage
              exp={exp}
              onDone={(wrote) => {
                const cur = getLearnState() ?? st;
                if (wrote) setLearnState(recordLabReflection(cur, exp.id, istToday()));
                go("done");
              }}
            />
          )}

          {stage === "done" && <DonePanel exp={exp} moduleTitles={moduleTitles} title={labKind(exp.id) === "exercise" ? "Exercise done" : "Experiment done"} />}
        </motion.div>
      </div>
    </>
  );
}

function WhyStage({ exp, moduleTitles, onNext }: { exp: LabExperiment; moduleTitles: Record<string, string>; onNext: () => void }) {
  const tone = exp.evidence.status === "Well established" ? "bg-primary text-primary-foreground" : exp.evidence.status === "Debated" ? "bg-foreground text-background" : "bg-card";
  return (
    <div className="space-y-4">
      <Panel className="space-y-3">
        <h2 className="text-h2">Why it happens</h2>
        {exp.theory.map((p) => (
          <p key={p} className="leading-relaxed">
            {p}
          </p>
        ))}
      </Panel>
      <Panel className="space-y-3">
        <h2 className="text-h2">In the clinic</h2>
        <ul className="space-y-2">
          {exp.clinic.map((p) => (
            <li key={p} className="flex gap-2 leading-relaxed">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-primary ring-2 ring-foreground" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </Panel>
      <p className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold">How sure are we?</span>
        <span className={cn("rounded-full border-2 border-foreground px-3 py-0.5 text-xs font-bold", tone)}>{exp.evidence.status}</span>
      </p>
      {exp.related.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Connects to:</span>
          {exp.related.map((m) => (
            <Link key={m} href={`/study/${m}`} className="rounded-full border-2 border-foreground bg-card px-3 py-1 font-semibold hover:-translate-y-0.5">
              {moduleTitles[m] ?? m}
            </Link>
          ))}
        </div>
      )}
      <LabButton onClick={onNext}>
        Check yourself <ArrowRight className="size-4" aria-hidden />
      </LabButton>
    </div>
  );
}

function CheckStage({ exp, recheck, onDone }: { exp: LabExperiment; recheck: boolean; onDone: (right: number) => void }) {
  const [i, setI] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [right, setRight] = React.useState(0);
  const c = exp.checks[i];
  const last = i + 1 >= exp.checks.length;
  return (
    <div className="flex max-w-[65ch] flex-col gap-4">
      <p className="type-small font-semibold type-num text-muted-foreground">
        {recheck ? "Re-check · " : ""}Question {i + 1} of {exp.checks.length}
      </p>
      <h2 className="type-h3">{c.q}</h2>
      <MobileChoiceList
        key={i}
        mix={`${exp.id}:${i}`}
        label="Answers"
        options={c.options}
        correct={[c.answer]}
        picked={picked === null ? [] : [picked]}
        revealed={picked !== null}
        onPick={(k) => {
          setPicked(k);
          if (k === c.answer) setRight((n) => n + 1);
        }}
      />
      {picked !== null && (
        <div className="flex flex-col items-start gap-3" role="status">
          <p className="type-body">
            <b>{picked === c.answer ? "Right." : "Not quite."}</b> {c.why}
          </p>
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              if (last) return onDone(right);
              setI(i + 1);
              setPicked(null);
            }}
          >
            {last ? `Done · ${right} of ${exp.checks.length}` : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}

function ReflectStage({ exp, onDone }: { exp: LabExperiment; onDone: (wrote: boolean) => void }) {
  // Only reached after the student acts, so this never runs during server render.
  const [text, setText] = React.useState(() => {
    try {
      return typeof window === "undefined" ? "" : (window.localStorage.getItem(REFLECT_KEY(exp.id)) ?? "");
    } catch {
      return "";
    }
  });
  function keep(v: string) {
    setText(v);
    try {
      window.localStorage.setItem(REFLECT_KEY(exp.id), v);
    } catch {
      /* storage blocked */
    }
  }
  return (
    <Panel className="space-y-4">
      <h2 className="text-h2">Reflect</h2>
      <label htmlFor="reflect" className="block text-lg">
        {exp.reflect}
      </label>
      <textarea id="reflect" rows={5} value={text} onChange={(e) => keep(e.target.value)} className="w-full rounded-md border-2 border-foreground bg-background p-3" />
      <p className="text-xs text-muted-foreground">Private. Saved on this device only.</p>
      <div className="flex flex-wrap gap-2">
        <LabButton onClick={() => onDone(true)} disabled={text.trim().length < 10}>
          Save and finish
        </LabButton>
        <LabButton tone="plain" onClick={() => onDone(false)}>
          Skip
        </LabButton>
      </div>
    </Panel>
  );
}
