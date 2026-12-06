import * as React from "react";
import { AppState, View } from "react-native";

import { Button, Chips, Field, Label, Slider, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { freshList, parseRecall, recalledPositions } from "../scoring";
import { PlayShell } from "../shell";
import { pauseBefore, positionsToText, RUN_START, runStep, type RunEvent, type RunState } from "./engine";
import { MullerFigure, ShapeMark, StimPanel, stimWords } from "./stimuli";
import type { Pad, Planned, PracticalSpec, RunMode, TrialRow } from "./types";

/**
 * Stage 1: the student is the participant.
 *
 * Timing, as on the website: the stimulus is put on screen, its view reports
 * its layout, then the clock starts two frames on (requestAnimationFrame), so
 * the word is drawn first. Answers are taken on press-in, not on release, so
 * the time a finger rests on the glass is not added. A press before the
 * stimulus is drawn is never timed. If the app goes to the background the
 * trial in progress is dropped unrecorded and the run waits for the student.
 */

export type Finish = (rows: TrialRow[], via: Record<string, number>) => void;
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Calls `onAway` when the app leaves the foreground. */
function useAway(on: boolean, onAway: () => void) {
  const ref = React.useRef(onAway);
  React.useEffect(() => {
    ref.current = onAway;
  });
  React.useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") ref.current();
    });
    return () => sub.remove();
  }, [on]);
}

/* ------------------------------------------------------------------ */
/* The intro: how, which version, and the other ways to do it          */
/* ------------------------------------------------------------------ */

export function ParticipantIntro({ spec, ranBefore, onStart }: { spec: PracticalSpec; ranBefore: boolean; onStart: (mode: RunMode, variant: string | null) => void }) {
  const [variant, setVariant] = React.useState<string | null>(spec.variants?.[0]?.id ?? null);
  return (
    <View style={{ gap: space[5] }}>
      <View style={{ gap: space[3] }}>
        <T v="h2" accessibilityRole="header">
          You are the participant
        </T>
        {spec.intro.task.map((t, i) => (
          <View key={t} style={{ flexDirection: "row", gap: space[3] }}>
            <T v="bodyStrong" tone="muted" num style={{ width: 16 }}>
              {i + 1}
            </T>
            <T style={{ flex: 1 }}>{t}</T>
          </View>
        ))}
        <T v="small" tone="muted">
          {spec.intro.size}
        </T>
      </View>
      {spec.variants ? (
        <View style={{ gap: space[2] }}>
          <Label>Version</Label>
          <Chips label="Version" value={variant ?? spec.variants[0]!.id} onChange={(v) => setVariant(v)} options={spec.variants.map((v) => ({ id: v.id, name: v.label }))} />
          <T v="small" tone="muted">
            {spec.variants.find((v) => v.id === variant)?.note ?? ""}
          </T>
        </View>
      ) : null}
      <Button label={ranBefore ? "Run it again" : "Start with practice"} testID="lab-p-start" onPress={() => onStart("timed", variant)} />
      <View style={{ gap: space[2] }}>
        <Label>Other ways to do this</Label>
        {spec.kind !== "adjust" ? (
          <Stone>
            <View style={{ gap: space[2] }}>
              <T v="bodyStrong">Untimed</T>
              <T v="small">{`${spec.intro.untimed} Screen readers hear each item. Your data is kept for you but stays out of class totals.`}</T>
              <Button kind="raised" small label="Start the untimed version" testID="lab-p-untimed" onPress={() => onStart("untimed", variant)} />
            </View>
          </Stone>
        ) : null}
        <Stone>
          <View style={{ gap: space[2] }}>
            <T v="bodyStrong">Sample data</T>
            <T v="small">If you cannot do this task, work with a sample data set. Every later stage works the same way. It is labelled as sample data and stays out of class totals.</T>
            <Button kind="raised" small needsServer label="Use a sample data set" testID="lab-p-sample" onPress={() => onStart("sample", variant)} />
          </View>
        </Stone>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Timed choice and detection trials                                   */
/* ------------------------------------------------------------------ */

const AWAY = { title: "Paused", body: "You left the app, so the run stopped. The trial you were on will be shown again and nothing was counted against you.", go: "Carry on" };

export function TimedTrials({ spec, plan, mode, onFinish, onClose }: { spec: PracticalSpec; plan: Planned[]; mode: RunMode; onFinish: Finish; onClose: () => void }) {
  const c = useTheme();
  const [state, dispatch] = React.useReducer((s: RunState, ev: RunEvent) => runStep(s, plan, ev), RUN_START, (s) => runStep(s, plan, { type: "begin" }));
  const [passed, setPassed] = React.useState(-1);
  const [early, setEarly] = React.useState(0);
  const [covered, setCovered] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const finished = React.useRef(false);
  const timers = React.useRef<{ raf: number; out: ReturnType<typeof setTimeout> | null; flash: ReturnType<typeof setTimeout> | null; drawn: number }>({ raf: 0, out: null, flash: null, drawn: -1 });

  const untimed = mode === "untimed";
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

  // The wait before the stimulus. An early press restarts it.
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

  /** The stimulus has been laid out: start the clock two frames on, when it is on the glass. */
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

  // A short pause after each answer (longer in practice, where right or wrong is shown).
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

  const scoredTotal = plan.filter((t) => !t.p).length;
  const scoredDone = state.rows.filter((r) => !r.p).length;
  const stim = trial.stim;
  const lamp = stim.t === "lamp" ? stim : null;
  const pads = trial.pads.map((id) => spec.pads[id]).filter((p): p is Pad => !!p);
  const tooEarly = waiting && early > 0;
  const said = tooEarly ? "Too early. Wait for it." : state.phase === "gap" && trial.p ? (state.last ? "Right." : state.rows[state.rows.length - 1]?.miss ? "Too slow. Try to answer sooner." : "Not that one.") : "";

  if (state.phase === "done")
    return (
      <PlayShell testID="lab-p-run" title={spec.title} onClose={onClose}>
        <T v="bodyStrong" accessibilityLiveRegion="polite">
          Done. Working out your results.
        </T>
      </PlayShell>
    );

  if (pause)
    return (
      <PlayShell testID="lab-p-run" title={spec.title} done={scoredDone} total={scoredTotal} onClose={onClose} footer={<Button label={pause.go} testID="lab-p-go" onPress={() => (away ? setAway(false) : setPassed(state.at))} />}>
        <View style={{ gap: space[3], paddingTop: space[4] }}>
          <T v="h2" accessibilityRole="header">
            {pause.title}
          </T>
          <T>{pause.body}</T>
        </View>
      </PlayShell>
    );

  return (
    <PlayShell testID="lab-p-run" title={spec.title} done={scoredDone} total={scoredTotal} onClose={onClose} scroll={false}>
      <T v="small" tone="muted" num>
        {trial.p ? "Practice" : `Trial ${Math.min(scoredDone + 1, scoredTotal)} of ${scoredTotal}`}
      </T>
      {lamp ? (
        <View style={{ minHeight: 200, borderRadius: layout.radiusLg, backgroundColor: c.card, alignItems: "center", justifyContent: "center", paddingHorizontal: space[3] }}>
          <View key={`${state.at}-${state.phase === "stim" ? "on" : "off"}`} testID={state.phase === "stim" ? "lab-stim" : undefined} onLayout={state.phase === "stim" ? onDrawn : undefined} style={{ flexDirection: "row", gap: space[3], justifyContent: "center", width: "100%" }}>
            {pads.map((p, i) => {
              const lit = state.phase === "stim" && lamp.lit === i;
              return (
                <Press key={p.id} testID={`lab-pad-${p.id}`} accessibilityRole="button" accessibilityLabel={untimed && lit ? `${p.label}, lit` : p.label} onPressIn={() => answer(p.id)} scale={0.94} style={{ flex: 1, maxWidth: 92 }} innerStyle={{ aspectRatio: 1, borderRadius: 999, borderWidth: 2, borderColor: c.ink, backgroundColor: lit ? c.right : "transparent" }}>
                  <View />
                </Press>
              );
            })}
          </View>
        </View>
      ) : (
        <StimPanel stim={stim} visible={state.phase === "stim"} covered={covered} drawKey={String(state.at)} onDrawn={onDrawn} />
      )}
      <T v="bodyStrong" accessibilityLiveRegion="polite" style={{ minHeight: 24 }}>
        {untimed && state.phase === "stim" ? `${said} ${stimWords(stim)}`.trim() : said}
      </T>
      {!lamp ? (
        <View accessibilityLabel="Answers" style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          {pads.map((p) => (
            <Press key={p.id} testID={`lab-pad-${p.id}`} accessibilityRole="button" accessibilityLabel={p.label} onPressIn={() => answer(p.id)} scale={0.95} style={{ width: "48%", flexGrow: 1 }} innerStyle={{ minHeight: 64, borderRadius: layout.radius, backgroundColor: c.card, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3] }}>
              {p.swatch ? <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: c.ink, backgroundColor: p.swatch }} /> : null}
              {p.shape ? <ShapeMark shape={p.shape} size={28} color={c.ink} strokeWidth={9} /> : null}
              <T v="button">{cap(p.label)}</T>
            </Press>
          ))}
        </View>
      ) : null}
      {untimed ? (
        <T v="small" tone="muted">
          Untimed version. This run is yours to learn from and is not added to class totals.
        </T>
      ) : null}
    </PlayShell>
  );
}

/* ------------------------------------------------------------------ */
/* Free recall of word lists (serial position)                         */
/* ------------------------------------------------------------------ */

const UNTIMED_SUMS = 6;

export function RecallTask({ spec, plan, untimed, onFinish, onClose }: { spec: PracticalSpec; plan: Planned[]; untimed: boolean; onFinish: Finish; onClose: () => void }) {
  const c = useTheme();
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
    setLeft(delayMs / 1000);
    setPhase(stim.delayed ? "sums" : "recall");
  }, [stim.delayed, delayMs]);

  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const id = setTimeout(
      () => {
        if (on) return setOn(false);
        if (wi + 1 >= words.length) return afterList();
        setWi(wi + 1);
        setOn(true);
      },
      on ? wordMs : wordGapMs,
    );
    return () => clearTimeout(id);
  }, [phase, untimed, on, wi, words.length, afterList, wordMs, wordGapMs]);

  React.useEffect(() => {
    if (phase !== "sums" || untimed) return;
    const id = setTimeout(() => {
      if (left <= 1) setPhase("recall");
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [phase, untimed, left]);

  // Leaving the app while words or sums are showing would miss the list: back to its start.
  const stimWords = stim.words;
  useAway(!untimed, () => {
    if (phaseNow.current !== "show" && phaseNow.current !== "sums") return;
    if (!seenWords.current) seenWords.current = new Set(plan.flatMap((t) => (t.stim.t === "list" ? t.stim.words : [])));
    const next = freshList(stimWords, seenWords.current);
    next.forEach((w) => seenWords.current!.add(w));
    setFresh(next);
    setPhase("ready");
  });

  const show = () => {
    setText("");
    setWi(0);
    setOn(true);
    setPhase("show");
  };
  const nextWord = () => (wi + 1 >= words.length ? afterList() : setWi(wi + 1));
  const answerSum = () => {
    haptic.select();
    if (untimed && sum + 1 >= UNTIMED_SUMS) return setPhase("recall");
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
  const lastRow = rows[rows.length - 1];
  const upNext = plan[li + 1];

  const footer =
    phase === "ready" ? (
      <Button label="Show the words" testID="lab-p-show" onPress={show} />
    ) : phase === "show" && untimed ? (
      <Button label={wi + 1 >= words.length ? "That was the last word" : "Next word"} testID="lab-p-word" onPress={nextWord} />
    ) : phase === "recall" ? (
      <Button label="Done" testID="lab-p-recalled" onPress={submit} />
    ) : phase === "between" ? (
      <Button label={!upNext ? "See your results" : trial.p ? "Start the lists that count" : "Next list"} testID="lab-p-next" onPress={next} />
    ) : undefined;

  return (
    <PlayShell testID="lab-p-run" title={spec.title} done={rows.filter((r) => !r.p).length} total={scoredLists} onClose={onClose} footer={footer}>
      <T v="small" tone="muted" num>
        {trial.p ? "Practice list" : `List ${scoredAt} of ${scoredLists}`}
      </T>
      {phase === "ready" ? (
        <View style={{ gap: space[2] }}>
          <T v="h2" accessibilityRole="header">
            {trial.p ? "A short practice list" : stim.delayed ? "This list: sums first, then recall" : "This list: recall straight away"}
          </T>
          <T>{stim.delayed ? "After the last word you check sums for 20 seconds. Then type the words." : "After the last word, type every word you remember, in any order."}</T>
        </View>
      ) : null}
      {phase === "show" ? (
        <View style={{ height: 200, borderRadius: layout.radiusLg, backgroundColor: c.paper, alignItems: "center", justifyContent: "center" }}>
          <T maxFontSizeMultiplier={1.1} accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.big, fontSize: 44, lineHeight: 52, color: c.onPaper }}>
            {on || untimed ? (words[wi] ?? "") : ""}
          </T>
        </View>
      ) : null}
      {phase === "sums" ? (
        <View style={{ gap: space[3] }}>
          <T v="small" tone="muted" num>
            {untimed ? `Sum ${sum + 1} of ${UNTIMED_SUMS}` : `Is each sum right? ${left} seconds left`}
          </T>
          <View style={{ height: 140, borderRadius: layout.radiusLg, backgroundColor: c.paper, alignItems: "center", justifyContent: "center" }}>
            <T num accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.big, fontSize: 40, lineHeight: 46, color: c.onPaper }}>
              {stim.sums[sum % Math.max(1, stim.sums.length)]?.text ?? ""}
            </T>
          </View>
          <View style={{ flexDirection: "row", gap: space[2] }}>
            <View style={{ flex: 1 }}>
              <Button kind="quiet" tall label="Right" testID="lab-p-sum-right" onPress={answerSum} />
            </View>
            <View style={{ flex: 1 }}>
              <Button kind="quiet" tall label="Wrong" testID="lab-p-sum-wrong" onPress={answerSum} />
            </View>
          </View>
        </View>
      ) : null}
      {phase === "recall" ? <Field label="Type every word you remember, in any order" area value={text} onChangeText={setText} autoFocus autoCapitalize="none" autoCorrect={false} spellCheck={false} placeholder="One per line, or with commas between" testID="lab-p-recall" /> : null}
      {phase === "between" && lastRow ? (
        <T v="bodyStrong" accessibilityLiveRegion="polite">{`You recalled ${lastRow.v ?? 0} of ${words.length}.`}</T>
      ) : null}
    </PlayShell>
  );
}

/* ------------------------------------------------------------------ */
/* Method of adjustment (Müller-Lyer)                                  */
/* ------------------------------------------------------------------ */

export function AdjustTask({ spec, plan, onFinish, onClose }: { spec: PracticalSpec; plan: Planned[]; onFinish: Finish; onClose: () => void }) {
  const c = useTheme();
  const { mlMin, mlMax } = spec.timing;
  const startOf = (p: Planned | undefined) => (p?.stim.t === "adjust" ? p.stim.start : 100);
  const [i, setI] = React.useState(0);
  const [val, setVal] = React.useState(() => startOf(plan[0]));
  const [moved, setMoved] = React.useState(false);
  const [blank, setBlank] = React.useState(false);
  const [rows, setRows] = React.useState<TrialRow[]>([]);
  const trial = plan[i]!;
  const stim = trial.stim.t === "adjust" ? trial.stim : { t: "adjust" as const, standard: 160, start: 100, dir: "asc" as const };
  const scoredRuns = plan.filter((t) => !t.p).length;
  const scoredDone = rows.filter((r) => !r.p).length;

  // A short blank between runs, so the last setting is not simply copied.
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
    <PlayShell testID="lab-p-run" title={spec.title} done={scoredDone} total={scoredRuns} onClose={onClose} footer={<Button label="They look equal" testID="lab-p-lock" disabled={!moved || blank} onPress={lock} />}>
      <T v="small" tone="muted" num>
        {trial.p ? "Practice run" : `Run ${Math.min(scoredDone + 1, scoredRuns)} of ${scoredRuns}`}
      </T>
      <View style={{ height: 160, borderRadius: layout.radiusLg, backgroundColor: c.paper, padding: space[2] }}>{blank ? null : <MullerFigure standard={stim.standard} value={val} color={c.onPaper} />}</View>
      <Slider label="Length of the bottom line" min={mlMin} max={mlMax} value={val} onChange={change} format={(v) => `${v} units`} testID="lab-p-slider" />
      <View style={{ flexDirection: "row", gap: space[2] }}>
        {[
          { d: -5, l: "- 5", a: "Much shorter" },
          { d: -1, l: "- 1", a: "A little shorter" },
          { d: 1, l: "+ 1", a: "A little longer" },
          { d: 5, l: "+ 5", a: "Much longer" },
        ].map((s) => (
          <Press key={s.l} testID={`lab-p-step${s.d}`} accessibilityRole="button" accessibilityLabel={s.a} onPress={() => change(val + s.d)} feel="select" scale={0.95} style={{ flex: 1 }} innerStyle={{ minHeight: 48, borderRadius: layout.radius, backgroundColor: c.card, alignItems: "center", justifyContent: "center" }}>
            <T v="button" num>
              {s.l}
            </T>
          </Press>
        ))}
      </View>
    </PlayShell>
  );
}
