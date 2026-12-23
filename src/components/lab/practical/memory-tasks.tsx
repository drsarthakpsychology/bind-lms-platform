"use client";

import * as React from "react";
import { fieldClass, primaryButton, ProgressLine, quietButton } from "@/components/ds";
import type { Planned, TrialRow } from "@/lib/lab/practical";
import { changeRow, makeDisplay } from "@/lib/lab/practicals/change";
import { spanNext, spanRow } from "@/lib/lab/practicals/digit";
import { digitSequence } from "@/lib/lab/scoring";
import { cn } from "@/lib/utils";
import { SquaresGrid } from "./stimuli";

type Finish = (rows: TrialRow[], via: Record<string, number>) => void;
type Pause = { title: string; body: string; go: string };

const AWAY: Pause = { title: "Paused", body: "You left this page, so the run stopped. This one starts again with new items, and nothing was counted against you.", go: "Carry on" };

/** Counts how answers were given (touch, mouse, keyboard), for the run's input type. */
function useVia() {
  const via = React.useRef<Record<string, number>>({});
  const note = React.useCallback((kind: string) => {
    via.current[kind] = (via.current[kind] ?? 0) + 1;
  }, []);
  return { via, note };
}

function PausePanel({ pause, onGo }: { pause: Pause; onGo: () => void }) {
  return (
    <div className="flex min-h-56 flex-col items-start justify-center gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-5">
      <h3 className="type-h3">{pause.title}</h3>
      <p className="type-body">{pause.body}</p>
      <button type="button" autoFocus className={primaryButton} onClick={onGo}>
        {pause.go}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Digit span                                                          */
/* ------------------------------------------------------------------ */

function spanPause(plan: readonly Planned[], i: number): Pause | null {
  const t = plan[i];
  if (!t) return null;
  const prev = plan[i - 1];
  if (!prev || prev.c !== t.c)
    return t.c === "backward"
      ? { title: "Part 2: backwards", body: "Now type the digits back in reverse order. 4 7 2 becomes 2 7 4. One practice try first.", go: "Start part 2" }
      : { title: "Part 1: forwards", body: "Type the digits back in the same order. One practice try first.", go: "Start part 1" };
  if (prev.p && !t.p) return { title: "Practice over", body: "The next tries count. Two tries at each length.", go: "Go on" };
  return null;
}

export function SpanTask({ plan, untimed, onFinish }: { plan: Planned[]; untimed: boolean; onFinish: Finish }) {
  const [i, setI] = React.useState(0);
  const [phase, setPhase] = React.useState<"pause" | "show" | "answer" | "feedback">("pause");
  const [away, setAway] = React.useState(false);
  /** -1: the short blank before the first digit. */
  const [di, setDi] = React.useState(-1);
  const [on, setOn] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  /** New digits for a try that had to start again. */
  const [fresh, setFresh] = React.useState<number[] | null>(null);
  const { via, note } = useVia();
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });

  const base = plan[i];
  const stim = base.stim.t === "digits" ? base.stim : { t: "digits" as const, digits: [] as number[], backward: false, onMs: 750, offMs: 250 };
  const digits = fresh ?? stim.digits;
  const trial: Planned = fresh ? { ...base, stim: { ...stim, digits: fresh } } : base;
  const backward = base.c === "backward";
  const pause = phase !== "pause" ? null : away ? AWAY : spanPause(plan, i);
  const last = rows[rows.length - 1];
  const scoredDone = rows.filter((r) => !r.p).length;

  const begin = React.useCallback(() => {
    setTyped("");
    setDi(-1);
    setOn(false);
    setPhase("show");
  }, []);

  // Timed: a short blank, then each digit on, then a blank, one digit a second.
  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const wait = di < 0 ? base.fore : on ? stim.onMs : stim.offMs;
    const id = window.setTimeout(() => {
      if (di < 0) {
        setDi(0);
        return setOn(true);
      }
      if (on) return setOn(false);
      if (di + 1 >= digits.length) return setPhase("answer");
      setDi(di + 1);
      setOn(true);
    }, wait);
    return () => window.clearTimeout(id);
  }, [phase, untimed, di, on, digits.length, base.fore, stim.onMs, stim.offMs]);

  // Leaving the page while digits are showing would miss them: the try starts again with new digits.
  const len = stim.digits.length;
  React.useEffect(() => {
    if (untimed) return;
    function onHide() {
      if (!document.hidden || phaseNow.current !== "show") return;
      setFresh(digitSequence(len));
      setAway(true);
      setPhase("pause");
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [untimed, len]);

  function nextDigit() {
    if (di + 1 >= digits.length) setPhase("answer");
    else setDi(di + 1);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase !== "answer" || !typed.replace(/\D/g, "")) return;
    setRows([...rows, spanRow(trial, typed)]);
    setPhase("feedback");
  }

  // The answer stays up briefly (right, or what it was), then the next try (after a pause screen when a part starts or practice ends).
  const finished = React.useRef(false);
  React.useEffect(() => {
    if (phase !== "feedback") return;
    const id = window.setTimeout(() => {
      const next = spanNext(plan, rows, i);
      if (next >= plan.length) {
        if (finished.current) return;
        finished.current = true;
        return onFinish(rows, via.current);
      }
      setI(next);
      setFresh(null);
      if (spanPause(plan, next)) setPhase("pause");
      else begin();
    }, 1100);
    return () => window.clearTimeout(id);
  }, [phase, plan, rows, i, onFinish, via, begin]);

  return (
    <div className="flex min-w-0 flex-col gap-4" onPointerDown={(e) => note(e.pointerType || "mouse")} onKeyDown={() => note("keyboard")}>
      <div className="space-y-1.5">
        <p className="type-small font-semibold type-num text-muted-foreground">
          {backward ? "Part 2: backwards" : "Part 1: forwards"} · {base.p ? "practice" : `${base.b} digits`}
        </p>
        <ProgressLine pct={backward ? 50 + (plan.slice(0, i).filter((t) => t.c === "backward").length / plan.filter((t) => t.c === "backward").length) * 50 : (i / plan.filter((t) => t.c === "forward").length) * 50} label="Tries done" />
      </div>

      {pause ? (
        <PausePanel
          pause={pause}
          onGo={() => {
            setAway(false);
            begin();
          }}
        />
      ) : null}

      {phase === "show" ? (
        <div className="flex flex-col gap-3">
          <div className="grid h-44 place-items-center rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card" aria-live="assertive" aria-atomic>
            <span className="text-7xl font-bold type-num">{di >= 0 && (on || untimed) ? digits[di] : ""}</span>
          </div>
          {untimed ? (
            <button type="button" autoFocus className={cn(primaryButton, "self-start")} onClick={di < 0 ? () => setDi(0) : nextDigit}>
              {di < 0 ? "Show the first digit" : di + 1 >= digits.length ? "That was the last digit" : "Next digit"}
            </button>
          ) : null}
        </div>
      ) : null}

      {phase === "answer" || phase === "feedback" ? (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label htmlFor="lab-span" className="type-body font-semibold">
            {backward ? "Type the digits in reverse order" : "Type the digits in the same order"}
          </label>
          <input
            id="lab-span"
            autoFocus
            inputMode="numeric"
            autoComplete="off"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={phase === "feedback"}
            className={cn(fieldClass, "text-2xl font-bold tracking-[0.3em] type-num")}
          />
          {phase === "feedback" && last ? (
            <p className="type-body font-semibold" role="status">
              {last.ok ? "Right." : `Not quite. It was ${(backward ? [...digits].reverse() : digits).join(" ")}.`}
            </p>
          ) : (
            <button type="submit" className={cn(primaryButton, "self-start")} disabled={!typed.replace(/\D/g, "")}>
              Check
            </button>
          )}
        </form>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {scoredDone ? `${scoredDone} tries done.` : ""}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Change detection                                                    */
/* ------------------------------------------------------------------ */

type CdPhase = "pause" | "fix" | "study" | "blank" | "test" | "gap";

function changePause(plan: readonly Planned[], i: number): Pause | null {
  const t = plan[i];
  if (!t) return null;
  if (i === 0) return { title: "Practice first", body: "Look at the squares. After a blank, one comes back in its old place. Same colour, or changed?", go: "Start" };
  const prev = plan[i - 1];
  if (prev?.p && !t.p) return { title: "Practice over", body: "The next displays count. Guess when you are not sure.", go: "Go on" };
  return null;
}

export function ChangeTask({ plan, untimed, onFinish }: { plan: Planned[]; untimed: boolean; onFinish: Finish }) {
  const [i, setI] = React.useState(0);
  const [phase, setPhase] = React.useState<CdPhase>("pause");
  const [away, setAway] = React.useState(false);
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  /** A new display for one that was cut off by leaving the page. */
  const [fresh, setFresh] = React.useState<Planned["stim"] | null>(null);
  const { via, note } = useVia();
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });
  const finished = React.useRef(false);

  const base = plan[i];
  const trial: Planned = React.useMemo(() => (fresh ? { ...base, stim: fresh } : base), [base, fresh]);
  const stim = trial.stim.t === "squares" ? trial.stim : null;
  const pause = phase !== "pause" ? null : away ? AWAY : changePause(plan, i);
  const scoredTotal = plan.filter((t) => !t.p).length;
  const scoredDone = rows.filter((r) => !r.p).length;
  const last = rows[rows.length - 1];

  // Timed: the cross, the display for half a second, the blank, then the test display until the answer.
  React.useEffect(() => {
    if (!stim) return;
    let wait = 0;
    let to: CdPhase | null = null;
    if (phase === "fix") [wait, to] = [trial.fore, "study"];
    else if (phase === "study" && !untimed) [wait, to] = [stim.studyMs, "blank"];
    else if (phase === "blank") [wait, to] = [stim.blankMs, "test"];
    if (!to) return;
    const next = to;
    const id = window.setTimeout(() => setPhase(next), wait);
    return () => window.clearTimeout(id);
  }, [phase, untimed, stim, trial.fore]);

  // Leaving the page before the test display: this display starts again, with new squares.
  React.useEffect(() => {
    if (untimed) return;
    function onHide() {
      const p = phaseNow.current;
      if (!document.hidden || (p !== "fix" && p !== "study" && p !== "blank")) return;
      const s = plan[i].stim;
      if (s.t === "squares") setFresh(makeDisplay(s.cells.length, s.changed, Math.random));
      setAway(true);
      setPhase("pause");
    }
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [untimed, plan, i]);

  const answer = React.useCallback(
    (said: "same" | "changed") => {
      if (phaseNow.current !== "test") return;
      phaseNow.current = "gap";
      setRows((r) => [...r, changeRow(trial, said)]);
      setPhase("gap");
    },
    [trial],
  );

  React.useEffect(() => {
    if (phase !== "gap") return;
    const id = window.setTimeout(
      () => {
        if (i + 1 >= plan.length) {
          if (finished.current) return;
          finished.current = true;
          return onFinish(rows, via.current);
        }
        setI(i + 1);
        setFresh(null);
        setPhase(changePause(plan, i + 1) ? "pause" : "fix");
      },
      base.p ? 900 : 300,
    );
    return () => window.clearTimeout(id);
  }, [phase, i, plan, rows, onFinish, via, base.p]);

  React.useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key.toLowerCase();
      if (k !== "s" && k !== "d") return;
      ev.preventDefault();
      note("keyboard");
      answer(k === "d" ? "changed" : "same");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, note]);

  if (!stim) return null;
  // At test only one square comes back, in its old place: the K formula is right only for that.
  const probe = { cells: [stim.cells[stim.changeAt]], colours: [stim.changed ? stim.newColour : stim.colours[stim.changeAt]], name: stim.changed ? stim.newName : stim.names[stim.changeAt] };
  const atTest = phase === "test" || (phase === "gap" && base.p);
  const label = phase === "study" ? "The first display" : phase === "test" ? "The square that came back" : phase === "blank" ? "Blank" : "Get ready";
  const said = phase === "gap" && base.p && last ? (last.ok ? "Right." : stim.changed ? "Not that one. The colour changed." : "Not that one. It was the same colour.") : "";

  return (
    <div className="flex min-w-0 flex-col gap-4 select-none">
      <div className="space-y-1.5">
        <p className="type-small font-semibold type-num text-muted-foreground">{base.p ? "Practice" : `Display ${Math.min(scoredDone + 1, scoredTotal)} of ${scoredTotal}`}</p>
        <ProgressLine pct={(scoredDone / scoredTotal) * 100} label="Displays done" />
      </div>

      {pause ? (
        <PausePanel
          pause={pause}
          onGo={() => {
            setAway(false);
            setPhase("fix");
          }}
        />
      ) : (
        <>
          <div className="relative">
            <SquaresGrid cells={atTest ? probe.cells : stim.cells} colours={phase === "study" ? stim.colours : atTest ? probe.colours : null} label={label} />
            {phase === "fix" ? (
              <span className="pointer-events-none absolute inset-0 grid place-items-center text-4xl font-bold text-neutral-500" aria-hidden>
                +
              </span>
            ) : null}
          </div>
          <p className="min-h-6 type-small font-semibold" role="status">
            {said}
            {untimed && phase === "study" ? <span className="sr-only">{`${stim.cells.length} squares: ${stim.names.join(", ")}.`}</span> : null}
            {untimed && phase === "test" ? <span className="sr-only">{`Square ${stim.changeAt + 1} in that list: ${probe.name}.`}</span> : null}
          </p>
          {untimed && phase === "study" ? (
            <button type="button" autoFocus className={cn(primaryButton, "self-start")} onClick={() => setPhase("blank")}>
              I am ready
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Answers">
              {(["same", "changed"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  disabled={phase !== "test"}
                  onPointerDown={(e) => {
                    if (e.button > 0) return;
                    note(e.pointerType || "mouse");
                    answer(id);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) {
                      note("keyboard");
                      answer(id);
                    }
                  }}
                  className={cn(quietButton, "min-h-16 justify-start gap-2 type-body font-bold disabled:opacity-60")}
                >
                  <span>{id === "same" ? "Same" : "Changed"}</span>
                  <kbd aria-hidden className="ml-auto hidden type-caption text-muted-foreground md:inline">
                    {id === "same" ? "S" : "D"}
                  </kbd>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
