"use client";

import * as React from "react";
import { fieldClass, primaryButton, ProgressLine, quietButton } from "@/components/ds";
import type { Planned, TrialRow } from "@/lib/lab/practical";
import { ML_MAX, ML_MIN } from "@/lib/lab/practicals/muller";
import { DELAY_MS, positionsToText, WORD_GAP_MS, WORD_MS } from "@/lib/lab/practicals/serial";
import { freshList, parseRecall, recalledPositions } from "@/lib/lab/scoring";
import { cn } from "@/lib/utils";
import { MullerFigure } from "./stimuli";

type Finish = (rows: TrialRow[], via: Record<string, number>) => void;

/* ------------------------------------------------------------------ */
/* Free recall of word lists (serial position)                         */
/* ------------------------------------------------------------------ */

const UNTIMED_SUMS = 6;

export function RecallTask({ plan, untimed, onFinish }: { plan: Planned[]; untimed: boolean; onFinish: Finish }) {
  const [li, setLi] = React.useState(0);
  const [phase, setPhase] = React.useState<"ready" | "show" | "sums" | "recall" | "between">("ready");
  const [wi, setWi] = React.useState(0);
  const [on, setOn] = React.useState(true);
  const [sum, setSum] = React.useState(0);
  const [left, setLeft] = React.useState(DELAY_MS / 1000);
  const [text, setText] = React.useState("");
  const [rows, setRows] = React.useState<TrialRow[]>([]);

  const trial = plan[li];
  const stim = trial.stim.t === "list" ? trial.stim : { t: "list" as const, words: [], delayed: false, sums: [] };
  // A list that had to start again shows new words, never the ones already seen.
  const [fresh, setFresh] = React.useState<string[] | null>(null);
  const seenWords = React.useRef<Set<string> | null>(null);
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });
  const words = fresh ?? stim.words;
  const scoredLists = plan.filter((t) => !t.p).length;
  const scoredAt = plan.slice(0, li + 1).filter((t) => !t.p).length;

  const afterList = React.useCallback(() => {
    setSum(0);
    setLeft(DELAY_MS / 1000);
    setPhase(stim.delayed ? "sums" : "recall");
  }, [stim.delayed]);

  // Timed: each word is up for a second, then a short blank.
  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const id = window.setTimeout(
      () => {
        if (on) return setOn(false);
        if (wi + 1 >= words.length) return afterList();
        setWi(wi + 1);
        setOn(true);
      },
      on ? WORD_MS : WORD_GAP_MS,
    );
    return () => window.clearTimeout(id);
  }, [phase, untimed, on, wi, words.length, afterList]);

  // Timed: the sums last 20 seconds.
  React.useEffect(() => {
    if (phase !== "sums" || untimed) return;
    const id = window.setTimeout(() => {
      if (left <= 1) setPhase("recall");
      else setLeft(left - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, untimed, left]);

  // If the page is hidden while words or sums are showing, the list would be missed. Start it again with new words.
  const stimWords = stim.words;
  React.useEffect(() => {
    if (untimed) return;
    function onHide() {
      if (!document.hidden || (phaseNow.current !== "show" && phaseNow.current !== "sums")) return;
      if (!seenWords.current) seenWords.current = new Set(plan.flatMap((t) => (t.stim.t === "list" ? t.stim.words : [])));
      const next = freshList(stimWords, seenWords.current);
      next.forEach((w) => seenWords.current!.add(w));
      setFresh(next);
      setPhase("ready");
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [untimed, plan, stimWords]);

  function show() {
    setText("");
    setWi(0);
    setOn(true);
    setPhase("show");
  }

  function nextWord() {
    if (wi + 1 >= words.length) afterList();
    else setWi(wi + 1);
  }

  function answerSum() {
    if (untimed && sum + 1 >= UNTIMED_SUMS) return setPhase("recall");
    setSum(sum + 1);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const hit = recalledPositions(words, parseRecall(text));
    const row: TrialRow = { c: trial.c, b: trial.b, v: hit.filter(Boolean).length, s: positionsToText(hit) };
    if (trial.p) row.p = true;
    setRows([...rows, row]);
    setPhase("between");
  }

  function next() {
    if (li + 1 >= plan.length) return onFinish(rows, {});
    setLi(li + 1);
    setFresh(null);
    setPhase("ready");
  }

  const lastRow = rows[rows.length - 1];
  const upNext = plan[li + 1];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="space-y-1.5">
        <p className="type-small font-semibold type-num text-muted-foreground">{trial.p ? "Practice list" : `List ${scoredAt} of ${scoredLists}`}</p>
        <ProgressLine pct={(rows.filter((r) => !r.p).length / scoredLists) * 100} label="Lists done" />
      </div>

      {phase === "ready" && (
        <div className="flex min-h-56 flex-col items-start justify-center gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-5">
          <h3 className="type-h3">{trial.p ? "A short practice list" : stim.delayed ? "This list: sums first, then recall" : "This list: recall straight away"}</h3>
          <p className="type-body">{stim.delayed ? "After the last word you check sums for 20 seconds. Then type the words." : "After the last word, type every word you remember, in any order."}</p>
          <button type="button" autoFocus className={primaryButton} onClick={show}>
            Show the words
          </button>
        </div>
      )}

      {phase === "show" && (
        <div className="flex flex-col gap-3">
          <div className="grid h-44 place-items-center rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card" aria-live="assertive" aria-atomic>
            <span className="text-4xl font-bold sm:text-5xl">{on || untimed ? words[wi] : ""}</span>
          </div>
          {untimed ? (
            <button type="button" autoFocus className={cn(primaryButton, "self-start")} onClick={nextWord}>
              {wi + 1 >= words.length ? "That was the last word" : "Next word"}
            </button>
          ) : null}
        </div>
      )}

      {phase === "sums" && (
        <div className="flex flex-col gap-4">
          <p className="type-small font-semibold text-muted-foreground" role="timer">
            {untimed ? `Sum ${sum + 1} of ${UNTIMED_SUMS}` : `Is each sum right? ${left} seconds left`}
          </p>
          <div className="grid h-32 place-items-center rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card" aria-live="polite" aria-atomic>
            <span className="text-4xl font-bold type-num">{stim.sums[sum % Math.max(1, stim.sums.length)]?.text}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className={cn(quietButton, "min-h-14")} onClick={answerSum}>
              Right
            </button>
            <button type="button" className={cn(quietButton, "min-h-14")} onClick={answerSum}>
              Wrong
            </button>
          </div>
        </div>
      )}

      {phase === "recall" && (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor="lab-recall" className="type-body font-semibold">
            Type every word you remember, in any order
          </label>
          <textarea id="lab-recall" autoFocus rows={5} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} className={cn(fieldClass, "min-h-32")} placeholder="One per line, or with commas between" />
          <button type="submit" className={cn(primaryButton, "self-start")}>
            Done
          </button>
        </form>
      )}

      {phase === "between" && lastRow && (
        <div className="flex min-h-40 flex-col items-start justify-center gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-5">
          <p className="type-body font-semibold" role="status">
            You recalled {lastRow.v} of {words.length}.
          </p>
          <button type="button" autoFocus className={primaryButton} onClick={next}>
            {!upNext ? "See your results" : trial.p ? "Start the lists that count" : "Next list"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Method of adjustment (Müller-Lyer)                                  */
/* ------------------------------------------------------------------ */

const clamp = (v: number) => Math.max(ML_MIN, Math.min(ML_MAX, v));

export function AdjustTask({ plan, onFinish }: { plan: Planned[]; onFinish: Finish }) {
  const first = plan[0].stim;
  const [i, setI] = React.useState(0);
  const [val, setVal] = React.useState(first.t === "adjust" ? first.start : 100);
  const [moved, setMoved] = React.useState(false);
  const [blank, setBlank] = React.useState(false);
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const via = React.useRef<Record<string, number>>({});

  const trial = plan[i];
  const stim = trial.stim.t === "adjust" ? trial.stim : { t: "adjust" as const, standard: 160, start: 100, dir: "asc" as const };
  const scoredRuns = plan.filter((t) => !t.p).length;
  const scoredDone = rows.filter((r) => !r.p).length;

  // A short blank between runs, so the last setting is not simply copied.
  React.useEffect(() => {
    if (!blank) return;
    const id = window.setTimeout(() => setBlank(false), 500);
    return () => window.clearTimeout(id);
  }, [blank]);

  const note = (kind: string) => {
    via.current[kind] = (via.current[kind] ?? 0) + 1;
  };

  function change(to: number) {
    setVal(clamp(to));
    setMoved(true);
  }

  function lock() {
    const row: TrialRow = { c: trial.c, b: trial.b, v: val, s: String(stim.start) };
    if (trial.p) row.p = true;
    const all = [...rows, row];
    if (i + 1 >= plan.length) return onFinish(all, via.current);
    const next = plan[i + 1].stim;
    setRows(all);
    setI(i + 1);
    setVal(next.t === "adjust" ? next.start : 100);
    setMoved(false);
    setBlank(true);
  }

  const step = "min-h-12 min-w-12 flex-1";
  return (
    <div className="flex min-w-0 flex-col gap-4" onPointerDown={(e) => note(e.pointerType || "mouse")} onKeyDown={() => note("keyboard")}>
      <div className="space-y-1.5">
        <p className="type-small font-semibold type-num text-muted-foreground">{trial.p ? "Practice run" : `Run ${Math.min(scoredDone + 1, scoredRuns)} of ${scoredRuns}`}</p>
        <ProgressLine pct={(scoredDone / scoredRuns) * 100} label="Runs done" />
      </div>
      <div className="grid min-h-32 place-items-center rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-2">{blank ? null : <MullerFigure standard={stim.standard} value={val} />}</div>
      <label className="flex flex-col gap-1">
        <span className="type-small font-semibold">Length of the bottom line</span>
        <input type="range" min={ML_MIN} max={ML_MAX} step={1} value={val} onChange={(e) => change(Number(e.target.value))} aria-valuetext={`${val} units`} className="h-11 w-full cursor-pointer accent-[var(--link)]" />
      </label>
      <div className="flex gap-2" role="group" aria-label="Fine steps">
        <button type="button" className={cn(quietButton, step)} onClick={() => change(val - 5)} aria-label="Much shorter">
          - 5
        </button>
        <button type="button" className={cn(quietButton, step)} onClick={() => change(val - 1)} aria-label="A little shorter">
          - 1
        </button>
        <button type="button" className={cn(quietButton, step)} onClick={() => change(val + 1)} aria-label="A little longer">
          + 1
        </button>
        <button type="button" className={cn(quietButton, step)} onClick={() => change(val + 5)} aria-label="Much longer">
          + 5
        </button>
      </div>
      <button type="button" className={cn(primaryButton, "self-start")} disabled={!moved || blank} onClick={lock}>
        They look equal
      </button>
    </div>
  );
}
