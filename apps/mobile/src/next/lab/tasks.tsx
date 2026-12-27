import * as React from "react";
import { View } from "react-native";

import { changePause, changeRow, freshDigits, freshSquares, pauseBefore, positionsToText, RUN_START, runStep, spanNext, spanPause, spanRow, type RunEvent, type RunState } from "@/lab/practical/engine";
import { MullerFigure, ShapeMark, stimWords } from "@/lab/practical/figures";
import type { Pad as PadSpec, Planned, PracticalSpec, TrialRow } from "@/lab/practical/types";
import { freshList, parseRecall, recalledPositions } from "@/lab/scoring";
import { Beside, Button, Field, Quiet, Slider, Stack, T, useLook } from "@/next/kit";
import { radius } from "@/next/kit/tokens";
import { Task } from "./run";
import { Big, Cross, Pad, Paper, PAPER_INK, StimPaper, tick, useAway, useSay } from "./stage";

/**
 * Taking part. The rules and the timing are the website's (src/lab/practical/engine.ts); only the look is new.
 * The clock starts two frames after the picture is laid out, an answer counts when the finger comes down, and
 * leaving the app in the middle never counts against the student.
 */
export type Finish = (rows: TrialRow[], via: Record<string, number>) => void;
type Pause = { title: string; body: string; go: string };
type TaskProps = { spec: Pick<PracticalSpec, "title" | "kind" | "pads" | "cutoffs" | "flashMs" | "timing">; plan: Planned[]; untimed: boolean; onFinish: Finish; onClose: () => void };
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const AWAY: Pause = { title: "Paused", body: "You left the app, so the run stopped. This one starts again and nothing was counted against you.", go: "Go on" };

const Untimed = ({ on }: { on: boolean }) => (on ? <T v="small">Untimed. This run is yours to learn from and is not added to the class.</T> : null);
const Said = ({ children }: { children: string }) => (
  <T v="bold" accessibilityLiveRegion="polite" style={{ minHeight: 24 }}>
    {children}
  </T>
);
function PauseWords({ pause }: { pause: Pause }) {
  return (
    <Stack gap={10} style={{ paddingTop: 12 }}>
      <T v="h1">{pause.title}</T>
      <T v="read">{pause.body}</T>
    </Stack>
  );
}

/* ---------------------------------------------- press as fast as you can */
export function TimedTask({ spec, plan, untimed, onFinish, onClose }: TaskProps) {
  const { c } = useLook();
  const [state, dispatch] = React.useReducer((s: RunState, ev: RunEvent) => runStep(s, plan, ev), RUN_START, (s) => runStep(s, plan, { type: "begin" }));
  const [passed, setPassed] = React.useState(-1);
  const [early, setEarly] = React.useState(0);
  const [covered, setCovered] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const finished = React.useRef(false);
  const timers = React.useRef<{ raf: number; out: ReturnType<typeof setTimeout> | null; flash: ReturnType<typeof setTimeout> | null; drawn: number }>({ raf: 0, out: null, flash: null, drawn: -1 });
  const trial = plan[Math.min(state.at, plan.length - 1)]!;
  const pause = state.phase !== "wait" ? null : away ? AWAY : passed !== state.at ? pauseBefore(plan, state.at) : null;
  const waiting = state.phase === "wait" && !pause;
  const flash = !untimed && spec.kind === "detect" ? (spec.flashMs ?? 150) : 0;
  const limit = untimed ? 0 : (spec.cutoffs?.timeoutMs ?? 0);
  const clear = React.useCallback(() => {
    const t = timers.current;
    cancelAnimationFrame(t.raf);
    if (t.out) clearTimeout(t.out);
    if (t.flash) clearTimeout(t.flash);
    t.out = null;
    t.flash = null;
  }, []);
  React.useEffect(() => clear, [clear]);
  // The wait before the picture. Pressing too early starts it again.
  React.useEffect(() => {
    if (!waiting) return;
    const id = setTimeout(() => {
      setCovered(false);
      dispatch({ type: "present" });
    }, trial.fore);
    return () => clearTimeout(id);
  }, [waiting, state.at, early, trial.fore]);
  useAway(!untimed, () => {
    clear();
    timers.current.drawn = -1;
    dispatch({ type: "reset" });
    setAway(true);
  });
  const onDrawn = React.useCallback(() => {
    const t = timers.current;
    if (t.drawn === state.at) return;
    t.drawn = state.at;
    t.raf = requestAnimationFrame(() => {
      t.raf = requestAnimationFrame(() => {
        dispatch({ type: "shown", t: now() });
        if (limit) t.out = setTimeout(() => dispatch({ type: "timeout" }), limit);
        if (flash) t.flash = setTimeout(() => setCovered(true), flash);
      });
    });
  }, [state.at, limit, flash]);
  React.useEffect(() => {
    if (state.phase !== "gap") return;
    clear();
    const id = setTimeout(() => dispatch({ type: "next" }), trial.p ? 700 : 300);
    return () => clearTimeout(id);
  }, [state.phase, state.at, trial.p, clear]);
  React.useEffect(() => {
    if (state.phase !== "done" || finished.current) return;
    finished.current = true;
    onFinish(state.rows, state.via);
  }, [state.phase, state.rows, state.via, onFinish]);
  const answer = (pad: string) => {
    const t = now();
    if (state.phase === "wait") {
      if (!waiting) return;
      setEarly((n) => n + 1);
    }
    dispatch({ type: "answer", pad, t, via: "touch" });
  };
  const of = plan.filter((t) => !t.p).length;
  const done = state.rows.filter((r) => !r.p).length;
  const lamp = trial.stim.t === "lamp" ? trial.stim : null;
  const pads = trial.pads.map((id) => spec.pads[id]).filter((p): p is PadSpec => !!p);
  const said = waiting && early > 0 ? "Too early. Wait for it." : state.phase === "gap" && trial.p ? (state.last ? "Right." : state.rows[state.rows.length - 1]?.miss ? "Too slow. Try to answer sooner." : "Not that one.") : "";
  if (state.phase === "done")
    return (
      <Task title={spec.title} onLeave={onClose} testID="lab-task">
        <T v="h2" accessibilityLiveRegion="polite">
          Done. Working out your results.
        </T>
      </Task>
    );
  if (pause)
    return (
      <Task
        title={spec.title}
        done={done}
        of={of}
        onLeave={onClose}
        testID="lab-task"
        dock={
          <Button onPress={() => (away ? setAway(false) : setPassed(state.at))} testID="lab-go">
            {pause.go}
          </Button>
        }
      >
        <PauseWords pause={pause} />
      </Task>
    );
  const stim = trial.stim;
  return (
    <Task title={spec.title} done={done} of={of} onLeave={onClose} testID="lab-task">
      <T v="small">{trial.p ? "Practice" : `${Math.min(done + 1, of)} of ${of}`}</T>
      {lamp ? (
        <View style={{ minHeight: 220, justifyContent: "center" }}>
          <View key={`${state.at}-${state.phase === "stim" ? "on" : "off"}`} testID={state.phase === "stim" ? "lab-stim" : undefined} onLayout={state.phase === "stim" ? onDrawn : undefined} style={{ flexDirection: "row", gap: 14, justifyContent: "center" }}>
            {pads.map((p, i) => {
              const lit = state.phase === "stim" && lamp.lit === i;
              return (
                <View key={p.id} style={{ flex: 1, maxWidth: pads.length === 1 ? 150 : 96 }}>
                  <Pad round lit={lit} label={untimed && lit ? `${p.label}, lit` : p.label} onDown={() => answer(p.id)} testID={`pad-${p.id}`} />
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <StimPaper stim={stim} visible={state.phase === "stim"} covered={covered} drawKey={String(state.at)} onDrawn={onDrawn} />
      )}
      <Said>{untimed && state.phase === "stim" ? `${said} ${stimWords(stim)}`.trim() : said}</Said>
      {lamp ? null : (
        <Beside min={8} gap={10}>
          {pads.map((p) => (
            <Pad key={p.id} label={p.label} onDown={() => answer(p.id)} testID={`pad-${p.id}`}>
              {p.swatch ? <View style={{ width: 26, height: 26, borderRadius: 6, borderWidth: 1.5, borderColor: c.ink, backgroundColor: p.swatch }} /> : null}
              {p.shape ? <ShapeMark shape={p.shape} size={30} color={c.ink} strokeWidth={9} /> : null}
              <T v="bold">{cap(p.label)}</T>
            </Pad>
          ))}
        </Beside>
      )}
      <Untimed on={untimed} />
    </Task>
  );
}

/* ------------------------------------------------------------ word lists */
const SUMS = 6;
export function RecallTask({ spec, plan, untimed, onFinish, onClose }: TaskProps) {
  const { delayMs, wordMs, wordGapMs } = spec.timing;
  const [li, setLi] = React.useState(0);
  const [phase, setPhase] = React.useState<"ready" | "show" | "sums" | "recall" | "between">("ready");
  const [wi, setWi] = React.useState(0);
  const [on, setOn] = React.useState(true);
  const [sum, setSum] = React.useState(0);
  const [left, setLeft] = React.useState(delayMs / 1000);
  const [text, setText] = React.useState("");
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const trial = plan[li]!;
  const stim = trial.stim.t === "list" ? trial.stim : { t: "list" as const, words: [] as string[], delayed: false, sums: [] as { text: string; right: boolean }[] };
  // A list that starts again shows new words, never the ones already seen.
  const [fresh, setFresh] = React.useState<string[] | null>(null);
  const seen = React.useRef<Set<string> | null>(null);
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });
  const words = fresh ?? stim.words;
  const lists = plan.filter((t) => !t.p).length;
  const after = React.useCallback(() => {
    setSum(0);
    setLeft(delayMs / 1000);
    setPhase(stim.delayed ? "sums" : "recall");
  }, [stim.delayed, delayMs]);
  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const id = setTimeout(
      () => {
        if (on) return setOn(false);
        if (wi + 1 >= words.length) return after();
        setWi(wi + 1);
        setOn(true);
      },
      on ? wordMs : wordGapMs,
    );
    return () => clearTimeout(id);
  }, [phase, untimed, on, wi, words.length, after, wordMs, wordGapMs]);
  React.useEffect(() => {
    if (phase !== "sums" || untimed) return;
    const id = setTimeout(() => (left <= 1 ? setPhase("recall") : setLeft(left - 1)), 1000);
    return () => clearTimeout(id);
  }, [phase, untimed, left]);
  const own = stim.words;
  useAway(!untimed, () => {
    if (phaseNow.current !== "show" && phaseNow.current !== "sums") return;
    seen.current ??= new Set(plan.flatMap((t) => (t.stim.t === "list" ? t.stim.words : [])));
    const next = freshList(own, seen.current);
    next.forEach((w) => seen.current!.add(w));
    setFresh(next);
    setPhase("ready");
  });
  const show = () => {
    setText("");
    setWi(0);
    setOn(true);
    setPhase("show");
  };
  const answer = () => {
    tick();
    if (untimed && sum + 1 >= SUMS) return setPhase("recall");
    setSum(sum + 1);
  };
  const submit = () => {
    const hit = recalledPositions(words, parseRecall(text));
    const row: TrialRow = { c: trial.c, b: trial.b, v: hit.filter(Boolean).length, s: positionsToText(hit) };
    if (trial.p) row.p = true;
    setRows([...rows, row]);
    setPhase("between");
  };
  const next = () => {
    if (li + 1 >= plan.length) return onFinish(rows, { touch: 1 });
    setLi(li + 1);
    setFresh(null);
    setPhase("ready");
  };
  const last = rows[rows.length - 1];
  const more = plan[li + 1];
  const dock =
    phase === "ready" ? (
      <Button onPress={show} testID="lab-go">
        Show the words
      </Button>
    ) : phase === "show" && untimed ? (
      <Button onPress={() => (wi + 1 >= words.length ? after() : setWi(wi + 1))} testID="lab-word">
        {wi + 1 >= words.length ? "That was the last word" : "Next word"}
      </Button>
    ) : phase === "recall" ? (
      <Button onPress={submit} testID="lab-submit">
        That is all I remember
      </Button>
    ) : phase === "between" ? (
      <Button onPress={next} testID="lab-next">
        {!more ? "See your results" : trial.p ? "Start the lists that count" : "Next list"}
      </Button>
    ) : undefined;
  return (
    <Task title={spec.title} done={rows.filter((r) => !r.p).length} of={lists} onLeave={onClose} dock={dock} testID="lab-task">
      <T v="small">{trial.p ? "Practice list" : `List ${plan.slice(0, li + 1).filter((t) => !t.p).length} of ${lists}`}</T>
      {phase === "ready" ? <PauseWords pause={{ go: "", title: trial.p ? "A short practice list" : stim.delayed ? "Sums first, then recall" : "Recall straight away", body: stim.delayed ? "After the last word you check sums for 20 seconds. Then type the words." : "After the last word, type every word you remember, in any order." }} /> : null}
      {phase === "show" ? <Paper>{on || untimed ? <Big size={46} live>{words[wi] ?? ""}</Big> : null}</Paper> : null}
      {phase === "sums" ? (
        <Stack gap={16}>
          <T v="bold">{untimed ? `Is this sum right? ${sum + 1} of ${SUMS}` : `Is this sum right? ${left} seconds left`}</T>
          <Paper h={150}>
            <Big size={42} live>
              {stim.sums[sum % Math.max(1, stim.sums.length)]?.text ?? ""}
            </Big>
          </Paper>
          <Beside min={7}>
            <Quiet icon="check" onPress={answer} testID="sum-right">
              Right
            </Quiet>
            <Quiet icon="cross" onPress={answer} testID="sum-wrong">
              Wrong
            </Quiet>
          </Beside>
        </Stack>
      ) : null}
      {phase === "recall" ? <Field label="Every word you remember, in any order" help="One in each line, or with commas between." value={text} onChange={setText} lines={6} auto testID="lab-recall" /> : null}
      {phase === "between" && last ? (
        <T v="h2" accessibilityLiveRegion="polite">
          {`You recalled ${last.v ?? 0} of ${words.length}.`}
        </T>
      ) : null}
    </Task>
  );
}

/* ----------------------------------------------- make two lines look equal */
export function AdjustTask({ spec, plan, onFinish, onClose }: Omit<TaskProps, "untimed">) {
  const { mlMin, mlMax } = spec.timing;
  const startOf = (p: Planned | undefined) => (p?.stim.t === "adjust" ? p.stim.start : 100);
  const [i, setI] = React.useState(0);
  const [val, setVal] = React.useState(() => startOf(plan[0]));
  const [moved, setMoved] = React.useState(false);
  const [blank, setBlank] = React.useState(false);
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const trial = plan[i]!;
  const stim = trial.stim.t === "adjust" ? trial.stim : { t: "adjust" as const, standard: 160, start: 100, dir: "asc" as const };
  const of = plan.filter((t) => !t.p).length;
  const done = rows.filter((r) => !r.p).length;
  // A short blank between two, so the last one is not simply copied.
  React.useEffect(() => {
    if (!blank) return;
    const id = setTimeout(() => setBlank(false), 500);
    return () => clearTimeout(id);
  }, [blank]);
  const change = (to: number) => {
    setVal(Math.max(mlMin, Math.min(mlMax, Math.round(to))));
    setMoved(true);
  };
  const lock = () => {
    const row: TrialRow = { c: trial.c, b: trial.b, v: val, s: String(stim.start) };
    if (trial.p) row.p = true;
    const all = [...rows, row];
    if (i + 1 >= plan.length) return onFinish(all, { touch: 1 });
    setRows(all);
    setI(i + 1);
    setVal(startOf(plan[i + 1]));
    setMoved(false);
    setBlank(true);
  };
  return (
    <Task
      title={spec.title}
      done={done}
      of={of}
      onLeave={onClose}
      testID="lab-task"
      dock={
        <Button off={(!moved || blank) && "Change the bottom line"} onPress={lock} testID="lab-submit">
          They look equal
        </Button>
      }
    >
      <T v="h2">Make the bottom line as long as the top one</T>
      <Paper h={176}>{blank ? null : <MullerFigure standard={stim.standard} value={val} color={PAPER_INK} />}</Paper>
      <Slider label="The bottom line" bare min={mlMin} max={mlMax} value={val} onChange={change} words={(v) => `${v} units`} ends={["shorter", "longer"]} testID="lab-slider" />
      <Beside min={4} gap={8}>
        {(
          [
            [-5, "Much shorter"],
            [-1, "A little shorter"],
            [1, "A little longer"],
            [5, "Much longer"],
          ] as const
        ).map(([d, say]) => (
          <Quiet key={d} label={say} onPress={() => change(val + d)}>
            {d < 0 ? `Less ${-d}` : `More ${d}`}
          </Quiet>
        ))}
      </Beside>
      <T v="small">{`${trial.p ? "Practice. " : `${Math.min(done + 1, of)} of ${of}. `}Judge the straight part only, not the ends.`}</T>
    </Task>
  );
}

/* ------------------------------------------------------------- digit span */
export function SpanTask({ spec, plan, untimed, onFinish, onClose }: TaskProps) {
  const [i, setI] = React.useState(0);
  const [phase, setPhase] = React.useState<"pause" | "show" | "answer" | "feedback">("pause");
  const [away, setAway] = React.useState(false);
  const [di, setDi] = React.useState(-1);
  const [on, setOn] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const [fresh, setFresh] = React.useState<number[] | null>(null);
  const finished = React.useRef(false);
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });
  const base = plan[i]!;
  const stim = base.stim.t === "digits" ? base.stim : { t: "digits" as const, digits: [] as number[], backward: false, onMs: 750, offMs: 250 };
  const digits = fresh ?? stim.digits;
  const trial: Planned = fresh ? { ...base, stim: { ...stim, digits: fresh } } : base;
  const backward = base.c === "backward";
  const pause = phase !== "pause" ? null : away ? AWAY : spanPause(plan, i);
  const last = rows[rows.length - 1];
  const half = plan.filter((t) => t.c === "forward").length;
  const begin = React.useCallback(() => {
    setTyped("");
    setDi(-1);
    setOn(false);
    setPhase("show");
  }, []);
  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const id = setTimeout(
      () => {
        if (di < 0) {
          setDi(0);
          return setOn(true);
        }
        if (on) return setOn(false);
        if (di + 1 >= digits.length) return setPhase("answer");
        setDi(di + 1);
        setOn(true);
      },
      di < 0 ? base.fore : on ? stim.onMs : stim.offMs,
    );
    return () => clearTimeout(id);
  }, [phase, untimed, di, on, digits.length, base.fore, stim.onMs, stim.offMs]);
  useAway(!untimed, () => {
    if (phaseNow.current !== "show") return;
    setFresh(freshDigits(stim.digits.length));
    setAway(true);
    setPhase("pause");
  });
  const submit = () => {
    if (phase !== "answer" || !typed.replace(/\D/g, "")) return;
    tick();
    setRows([...rows, spanRow(trial, typed)]);
    setPhase("feedback");
  };
  React.useEffect(() => {
    if (phase !== "feedback") return;
    const id = setTimeout(() => {
      const next = spanNext(plan, rows, i);
      if (next >= plan.length) {
        if (finished.current) return;
        finished.current = true;
        return onFinish(rows, { touch: 1 });
      }
      setI(next);
      setFresh(null);
      if (spanPause(plan, next)) setPhase("pause");
      else begin();
    }, 1100);
    return () => clearTimeout(id);
  }, [phase, plan, rows, i, onFinish, begin]);
  useSay(untimed && phase === "show" && di >= 0 ? `${digits[di] ?? ""}, digit ${di + 1} of ${digits.length}` : "");
  const step = () => (di < 0 ? setDi(0) : di + 1 >= digits.length ? setPhase("answer") : setDi(di + 1));
  const dock = pause ? (
    <Button onPress={() => (setAway(false), begin())} testID="lab-go">
      {pause.go}
    </Button>
  ) : phase === "show" && untimed ? (
    <Button onPress={step} testID="lab-digit">
      {di < 0 ? "Show the first digit" : di + 1 >= digits.length ? "That was the last digit" : "Next digit"}
    </Button>
  ) : phase === "answer" ? (
    <Button off={!typed.replace(/\D/g, "") && "Type the digits"} onPress={submit} testID="lab-submit">
      Check
    </Button>
  ) : undefined;
  const digit = phase === "show" && di >= 0 && (on || untimed) ? digits[di] : undefined;
  return (
    <Task title={spec.title} done={backward ? half + plan.slice(0, i).filter((t) => t.c === "backward").length : i} of={plan.length} onLeave={onClose} dock={dock} testID="lab-task">
      {pause ? <PauseWords pause={pause} /> : <T v="small">{`${backward ? "Backwards" : "Forwards"}, ${base.p ? "practice" : `${base.b} digits`}`}</T>}
      {phase === "show" ? <Paper h={220}>{digit === undefined ? di < 0 ? <Cross /> : null : <Big live>{String(digit)}</Big>}</Paper> : null}
      {phase === "answer" || phase === "feedback" ? (
        <Stack gap={16}>
          <Field label={backward ? "Type them backwards, the last digit first" : "Type them in the same order"} value={typed} onChange={(t) => phase === "answer" && setTyped(t)} type="number" onDone={submit} max={12} auto testID="lab-digits" />
          {phase === "feedback" && last ? (
            <T v="h2" tone={last.ok ? "good" : "ink"} accessibilityLiveRegion="polite">
              {last.ok ? "Right." : `Not quite. It was ${(backward ? [...digits].reverse() : digits).join(" ")}.`}
            </T>
          ) : null}
        </Stack>
      ) : null}
      <Untimed on={untimed} />
    </Task>
  );
}

/* -------------------------------------------------------- spot the change */
function Squares({ cells, colours, label, cross }: { cells: readonly number[]; colours: readonly string[] | null; label: string; cross: boolean }) {
  return (
    // The same light grey by day and night: the colours are tuned for it.
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ aspectRatio: 3 / 2, width: "100%", borderRadius: radius, backgroundColor: "#e5e5e5", padding: 12, flexDirection: "row", flexWrap: "wrap" }}>
      {Array.from({ length: 24 }, (_, cell) => {
        const at = cells.indexOf(cell);
        return (
          <View key={cell} style={{ width: `${100 / 6}%`, height: "25%", padding: 4 }}>
            {at >= 0 && colours ? <View style={{ flex: 1, borderRadius: 4, backgroundColor: colours[at] }} /> : null}
          </View>
        );
      })}
      {cross ? (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
          <Cross />
        </View>
      ) : null}
    </View>
  );
}
type Cd = "pause" | "fix" | "study" | "blank" | "test" | "gap";
export function ChangeTask({ spec, plan, untimed, onFinish, onClose }: TaskProps) {
  const [i, setI] = React.useState(0);
  const [phase, setPhase] = React.useState<Cd>("pause");
  const [away, setAway] = React.useState(false);
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const [fresh, setFresh] = React.useState<Planned["stim"] | null>(null);
  const finished = React.useRef(false);
  const phaseNow = React.useRef(phase);
  React.useEffect(() => {
    phaseNow.current = phase;
  });
  const base = plan[i]!;
  const trial: Planned = fresh ? { ...base, stim: fresh } : base;
  const stim = trial.stim.t === "squares" ? trial.stim : null;
  const pause = phase !== "pause" ? null : away ? AWAY : changePause(plan, i);
  const of = plan.filter((t) => !t.p).length;
  const done = rows.filter((r) => !r.p).length;
  const last = rows[rows.length - 1];
  React.useEffect(() => {
    if (!stim) return;
    let wait = 0;
    let to: Cd | null = null;
    if (phase === "fix") [wait, to] = [trial.fore, "study"];
    else if (phase === "study" && !untimed) [wait, to] = [stim.studyMs, "blank"];
    else if (phase === "blank") [wait, to] = [stim.blankMs, "test"];
    if (!to) return;
    const next = to;
    const id = setTimeout(() => setPhase(next), wait);
    return () => clearTimeout(id);
  }, [phase, untimed, stim, trial.fore]);
  useAway(!untimed, () => {
    const p = phaseNow.current;
    if (p !== "fix" && p !== "study" && p !== "blank") return;
    setFresh(freshSquares(plan[i]!.stim));
    setAway(true);
    setPhase("pause");
  });
  const answer = (said: "same" | "changed") => {
    if (phaseNow.current !== "test") return;
    phaseNow.current = "gap";
    tick();
    setRows((r) => [...r, changeRow(trial, said)]);
    setPhase("gap");
  };
  React.useEffect(() => {
    if (phase !== "gap") return;
    const id = setTimeout(
      () => {
        if (i + 1 >= plan.length) {
          if (finished.current) return;
          finished.current = true;
          return onFinish(rows, { touch: 1 });
        }
        setI(i + 1);
        setFresh(null);
        setPhase(changePause(plan, i + 1) ? "pause" : "fix");
      },
      base.p ? 900 : 300,
    );
    return () => clearTimeout(id);
  }, [phase, i, plan, rows, onFinish, base.p]);
  const toSay = !stim || !untimed ? "" : phase === "study" ? `${stim.cells.length} squares: ${stim.names.join(", ")}.` : phase === "test" && stim.probe ? `Square ${stim.changeAt + 1} in that list: ${stim.changed ? stim.newName : stim.names[stim.changeAt]}.` : phase === "test" ? `Now: ${stim.names.map((n, k) => (stim.changed && k === stim.changeAt ? stim.newName : n)).join(", ")}.` : "";
  useSay(toSay);
  if (!stim) return null;
  const atTest = phase === "test" || (phase === "gap" && base.p);
  const one = stim.probe === true;
  const now2 = stim.colours.map((col, k) => (stim.changed && k === stim.changeAt ? stim.newColour : col));
  const showing = phase === "study" ? stim.colours : atTest ? (one ? [now2[stim.changeAt]!] : now2) : null;
  const said = phase === "gap" && base.p && last ? (last.ok ? "Right." : stim.changed ? "Not that one. The colour changed." : one ? "Not that one. It was the same colour." : "Not that one. Nothing changed.") : "";
  const dock = pause ? (
    <Button onPress={() => (setAway(false), setPhase("fix"))} testID="lab-go">
      {pause.go}
    </Button>
  ) : untimed && phase === "study" ? (
    <Button onPress={() => setPhase("blank")} testID="lab-ready">
      I am ready
    </Button>
  ) : undefined;
  return (
    <Task title={spec.title} done={done} of={of} onLeave={onClose} dock={dock} testID="lab-task">
      {pause ? (
        <PauseWords pause={pause} />
      ) : (
        <Stack gap={16}>
          <T v="small">{base.p ? "Practice" : `${Math.min(done + 1, of)} of ${of}`}</T>
          <Squares cells={one && atTest ? [stim.cells[stim.changeAt]!] : stim.cells} colours={showing} label={phase === "study" ? "The first picture" : phase === "test" ? "The second picture" : "Wait"} cross={phase === "fix"} />
          <Said>{`${said} ${toSay}`.trim()}</Said>
          {untimed && phase === "study" ? null : (
            <Beside min={7} gap={10}>
              <Pad label="Same" off={phase !== "test"} onDown={() => answer("same")} testID="pad-same">
                <T v="bold">Same</T>
              </Pad>
              <Pad label="Changed" off={phase !== "test"} onDown={() => answer("changed")} testID="pad-changed">
                <T v="bold">Changed</T>
              </Pad>
            </Beside>
          )}
        </Stack>
      )}
      <Untimed on={untimed} />
    </Task>
  );
}
