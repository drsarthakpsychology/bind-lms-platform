"use client";

import * as React from "react";
import { Fold, primaryButton, ProgressLine, quietButton, Choices } from "@/components/ds";
import type { DeviceType, Pad, Planned, Practical, PracticalRun, RunMode, RunSummary, TrialRow } from "@/lib/lab/practical";
import { capTrials, inputType, RUN_START, runStep, type RunEvent, type RunState } from "@/lib/lab/trials";
import { cn } from "@/lib/utils";
import { ChangeTask, SpanTask } from "./practical/memory-tasks";
import { AdjustTask, RecallTask } from "./practical/tasks";
import { ShapeMark, StimPanel, stimWords } from "./practical/stimuli";

/**
 * Stage 1 of a practical: the student is the participant.
 *
 * Timing (the old Stroop started its clock before the word was painted):
 *  - the stimulus is put in the page, then the clock starts inside
 *    requestAnimationFrame, two frames on, so the word is on screen first;
 *  - times come from performance.now();
 *  - answers are taken on pointerdown, not click, so the time a finger rests
 *    on the glass is not added. The keyboard works too.
 */

function deviceType(): DeviceType {
  const w = window.innerWidth;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  return w < 600 ? "phone" : coarse && w < 1100 ? "tablet" : "desktop";
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Props = {
  practical: Practical;
  /** The last run's summary, if there is one (offers "run again" wording). */
  last: RunSummary | null;
  today: string;
  onDone: (run: PracticalRun) => void;
};

export function TrialStage({ practical, last, today, onDone }: Props) {
  const [variant, setVariant] = React.useState<string | undefined>(practical.variants?.[0]?.id);
  const [live, setLive] = React.useState<{ seed: number; mode: RunMode; plan: Planned[] } | null>(null);

  const taskRef = React.useRef<HTMLElement>(null);
  const running = live !== null;
  // When the task starts, bring it to the top so the answer buttons sit on screen, clear of the header.
  React.useEffect(() => {
    if (running) taskRef.current?.scrollIntoView?.({ block: "start" });
  }, [running]);

  function finish(mode: RunMode, seed: number, rows: TrialRow[], via: Record<string, number>) {
    const trials = capTrials(rows);
    onDone({ v: 1, id: newId(), exp: practical.id, seed, mode, variant, input: mode === "sample" ? "none" : inputType(via), device: deviceType(), at: today, trials, summary: practical.summarise(trials, mode, variant) });
  }

  function start(mode: RunMode) {
    const seed = Math.floor(Math.random() * 1_000_000_000);
    if (mode === "sample") return finish("sample", seed, practical.sampleRows(seed), {});
    setLive({ seed, mode, plan: practical.plan(seed, variant) });
  }

  if (live) {
    const done = (rows: TrialRow[], via: Record<string, number>) => finish(live.mode, live.seed, rows, via);
    return (
      <section ref={taskRef} aria-label="The task" className="scroll-mt-shell flex min-w-0 flex-col gap-4">
        {live.mode === "untimed" ? <p className="type-small font-semibold text-muted-foreground">Untimed version. This run is yours to learn from and is not added to class totals.</p> : null}
        {practical.kind === "recall" ? (
          <RecallTask plan={live.plan} untimed={live.mode === "untimed"} onFinish={done} />
        ) : practical.kind === "adjust" ? (
          <AdjustTask plan={live.plan} onFinish={done} />
        ) : practical.kind === "span" ? (
          <SpanTask plan={live.plan} untimed={live.mode === "untimed"} onFinish={done} />
        ) : practical.kind === "change" ? (
          <ChangeTask plan={live.plan} untimed={live.mode === "untimed"} onFinish={done} />
        ) : (
          <TimedTrials practical={practical} plan={live.plan} mode={live.mode} onFinish={done} />
        )}
        <button type="button" className={cn(quietButton, "self-start")} onClick={() => setLive(null)}>
          Stop and go back
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="participant-h" className="flex min-w-0 flex-col gap-6">
      <div className="space-y-3">
        <h2 id="participant-h" className="type-h2">
          You are the participant
        </h2>
        <ol className="max-w-[65ch] list-decimal space-y-2 pl-5 type-body">
          {practical.intro.task.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <p className="type-small text-muted-foreground">{practical.intro.size}</p>
      </div>

      {practical.variants ? (
        <div className="space-y-1">
          <p className="type-small font-semibold">Version</p>
          <Choices label="Version" options={practical.variants.map((v) => ({ id: v.id, label: v.label }))} value={variant ?? practical.variants[0].id} onChange={(id) => setVariant(id)} />
          <p className="type-small text-muted-foreground">{practical.variants.find((v) => v.id === variant)?.note}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryButton} onClick={() => start("timed")}>
          {last ? "Run it again" : "Start with practice"}
        </button>
      </div>

      <Fold title="Other ways to do this">
        <div className="flex max-w-[65ch] flex-col gap-4">
          {practical.kind !== "adjust" ? (
            <div className="space-y-2">
              <p className="type-small">
                <b>Untimed.</b> {practical.intro.untimed} Screen readers hear each item. Your data is kept for you but stays out of class totals.
              </p>
              <button type="button" className={quietButton} onClick={() => start("untimed")}>
                Start the untimed version
              </button>
            </div>
          ) : null}
          <div className="space-y-2">
            <p className="type-small">
              <b>Sample data.</b> If you cannot do this task, work with a sample data set. Every later stage works the same way. It is labelled as sample data and stays out of class totals.
            </p>
            <button type="button" className={quietButton} onClick={() => start("sample")}>
              Use a sample data set
            </button>
          </div>
        </div>
      </Fold>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Timed choice and detection trials                                   */
/* ------------------------------------------------------------------ */

/** A stop between parts of the run: before a new block, and when practice ends. */
function pauseBefore(plan: readonly Planned[], i: number): { title: string; body: string; go: string } | null {
  const t = plan[i];
  if (!t) return null;
  const prev = plan[i - 1];
  const lamps = t.stim.t === "lamp" ? t.stim.of : 0;
  if (lamps && (!prev || prev.b !== t.b)) return { title: lamps === 1 ? "One lamp" : `${lamps} lamps`, body: lamps === 1 ? "Press the lamp the moment it lights. A few practice presses come first." : "Press the lamp that lights, as fast as you can. A few practice presses come first.", go: "Start this block" };
  if (prev && prev.p && !t.p) return { title: "Practice over", body: "The next trials count. Fast, but right.", go: "Go on" };
  return null;
}

const AWAY = { title: "Paused", body: "You left this page, so the run stopped. The trial you were on will be shown again and nothing was counted against you.", go: "Carry on" };

function TimedTrials({ practical, plan, mode, onFinish }: { practical: Practical; plan: Planned[]; mode: RunMode; onFinish: (rows: TrialRow[], via: Record<string, number>) => void }) {
  const [state, dispatch] = React.useReducer((s: RunState, ev: RunEvent) => runStep(s, plan, ev), RUN_START, (s) => runStep(s, plan, { type: "begin" }));
  /** The trial whose pause screen has been passed. */
  const [passed, setPassed] = React.useState(-1);
  /** Counts early presses, to restart the wait. */
  const [early, setEarly] = React.useState(0);
  const [covered, setCovered] = React.useState(false);
  const finished = React.useRef(false);

  const trial = plan[Math.min(state.at, plan.length - 1)];
  /** The page was hidden mid-run: wait for the student before showing the next trial. */
  const [away, setAway] = React.useState(false);
  const pause = state.phase !== "wait" ? null : away ? AWAY : passed !== state.at ? pauseBefore(plan, state.at) : null;
  const waiting = state.phase === "wait" && !pause;
  const untimed = mode === "untimed";
  const flash = !untimed && practical.kind === "detect" ? (practical.flashMs ?? 150) : 0;
  const limit = untimed ? 0 : (practical.cutoffs?.timeoutMs ?? 0);
  const fore = trial.fore;

  // The wait before the stimulus. An early press restarts it.
  React.useEffect(() => {
    if (!waiting) return;
    const id = window.setTimeout(() => {
      setCovered(false);
      dispatch({ type: "present" });
    }, fore);
    return () => window.clearTimeout(id);
  }, [waiting, state.at, early, fore]);

  // Leaving the page (another tab, a call, the screen locking) must not turn into slow answers or
  // misses. The trial in progress is dropped unrecorded and shown afresh when the student comes back.
  React.useEffect(() => {
    if (untimed) return;
    function onHide() {
      if (!document.hidden) return;
      dispatch({ type: "reset" });
      setAway(true);
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [untimed]);

  // The stimulus is in the page. Start the clock two frames on, when it has been painted.
  // The time limit also runs from that moment, not from when the stimulus was put in the page.
  React.useLayoutEffect(() => {
    if (state.phase !== "stim") return;
    let out = 0;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const t0 = performance.now();
        dispatch({ type: "shown", t: t0 });
        if (limit) out = window.setTimeout(() => dispatch({ type: "timeout" }), limit);
        if (!flash) return;
        const tick = () => {
          if (performance.now() - t0 >= flash) setCovered(true);
          else raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      if (out) window.clearTimeout(out);
    };
  }, [state.phase, state.at, flash, limit]);

  // A short pause after each answer (longer in practice, where right or wrong is shown).
  const practice = trial.p;
  React.useEffect(() => {
    if (state.phase !== "gap") return;
    const id = window.setTimeout(() => dispatch({ type: "next" }), practice ? 700 : 300);
    return () => window.clearTimeout(id);
  }, [state.phase, state.at, practice]);

  React.useEffect(() => {
    if (state.phase !== "done" || finished.current) return;
    finished.current = true;
    onFinish(state.rows, state.via);
  }, [state.phase, state.rows, state.via, onFinish]);

  const answer = React.useCallback(
    (pad: string, via: string) => {
      const t = performance.now();
      if (state.phase === "wait") {
        if (!waiting) return;
        setEarly((n) => n + 1);
      }
      dispatch({ type: "answer", pad, t, via });
    },
    [state.phase, waiting],
  );

  React.useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (state.phase !== "wait" && state.phase !== "stim") return;
      if (!waiting && state.phase === "wait") return;
      const key = ev.key.toLowerCase();
      const pad = trial.pads.map((id) => practical.pads[id]).find((p) => p.key === key);
      if (!pad) return;
      ev.preventDefault();
      answer(pad.id, "keyboard");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, practical.pads, trial.pads, state.phase, waiting]);

  const scoredTotal = plan.filter((t) => !t.p).length;
  const scoredDone = state.rows.filter((r) => !r.p).length;

  if (state.phase === "done") return <p className="type-body font-semibold" role="status">Done. Working out your results.</p>;

  if (pause)
    return (
      <div className="flex min-h-64 flex-col items-start justify-center gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-5">
        <h3 className="type-h3">{pause.title}</h3>
        <p className="type-body">{pause.body}</p>
        <button type="button" autoFocus className={primaryButton} onClick={() => (away ? setAway(false) : setPassed(state.at))}>
          {pause.go}
        </button>
      </div>
    );

  const stim = trial.stim;
  const visible = state.phase === "stim" || (state.phase === "gap" && stim.t === "lamp");
  const pads = trial.pads.map((id) => practical.pads[id]);
  const lamp = stim.t === "lamp" ? stim : null;
  const tooEarly = waiting && early > 0;

  return (
    <div className="flex min-w-0 flex-col gap-4 select-none">
      <div className="space-y-1.5">
        <p className="type-small font-semibold type-num text-muted-foreground">{trial.p ? "Practice" : `Trial ${Math.min(scoredDone + 1, scoredTotal)} of ${scoredTotal}`}</p>
        <ProgressLine pct={(scoredDone / scoredTotal) * 100} label="Trials done" />
      </div>

      {lamp ? (
        <div className="grid min-h-44 place-items-center rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-2 py-6">
          <div className="flex w-full max-w-md items-center justify-center gap-3 sm:gap-5">
            {pads.map((p, i) => (
              <PadButton key={p.id} pad={p} onAnswer={answer} className={cn("aspect-square w-1/4 max-w-24 min-w-14 rounded-full border-2 border-foreground p-0", state.phase === "stim" && lamp.lit === i ? "bg-primary" : "bg-transparent")}>
                <span className="sr-only">{p.label}</span>
                <kbd aria-hidden className="hidden type-caption text-muted-foreground md:inline">
                  {p.key === " " ? "Space" : p.key.toUpperCase()}
                </kbd>
              </PadButton>
            ))}
          </div>
        </div>
      ) : (
        <StimPanel stim={stim} visible={visible} covered={covered} white={stim.t === "word"} />
      )}

      <p className="min-h-6 type-small font-semibold" role="status">
        {tooEarly ? "Too early. Wait for it." : state.phase === "gap" && trial.p ? (state.last ? "Right." : state.rows[state.rows.length - 1]?.miss ? "Too slow. Try to answer sooner." : "Not that one.") : ""}
        {untimed && state.phase === "stim" ? <span className="sr-only">{stimWords(stim)}</span> : null}
      </p>

      {!lamp ? (
        <div className={cn("grid gap-3", pads.length > 2 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")} role="group" aria-label="Answers">
          {pads.map((p) => (
            <PadButton key={p.id} pad={p} onAnswer={answer} className="min-h-16 justify-start gap-2 rounded-[var(--ds-radius)] border-[1.5px] border-foreground bg-card px-3 type-body font-bold">
              {p.swatch ? <span className="size-6 shrink-0 rounded-md border border-foreground" style={{ background: p.swatch }} aria-hidden /> : null}
              {p.shape ? <ShapeMark shape={p.shape} className="size-7 shrink-0" strokeWidth={9} /> : null}
              <span className="min-w-0">{cap(p.label)}</span>
              <kbd aria-hidden className="ml-auto hidden type-caption text-muted-foreground md:inline">
                {p.key.toUpperCase()}
              </kbd>
            </PadButton>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** An answer button that fires on pointerdown. A keyboard press on the button itself (Enter or Space) arrives as a click with no pointer. */
function PadButton({ pad, onAnswer, className, children }: { pad: Pad; onAnswer: (pad: string, via: string) => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button > 0) return;
        onAnswer(pad.id, e.pointerType || "mouse");
      }}
      onClick={(e) => {
        if (e.detail === 0) onAnswer(pad.id, "keyboard");
      }}
      className={cn("inline-flex cursor-pointer touch-manipulation items-center justify-center outline-hidden transition-transform duration-[var(--ds-press)] focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px", className)}
    >
      {children}
    </button>
  );
}
