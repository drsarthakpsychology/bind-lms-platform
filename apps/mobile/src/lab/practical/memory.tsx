import * as React from "react";
import { AccessibilityInfo, AppState, Platform, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { Button, Field, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, presets } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import { PlayShell } from "../shell";
import { changePause, changeRow, freshDigits, freshSquares, spanNext, spanPause, spanRow } from "./engine";
import type { Planned, PracticalSpec, TrialRow } from "./types";

/**
 * Stage 1 for digit span and change detection, the website's
 * src/components/lab/practical/memory-tasks.tsx: the same plan from the
 * server, the same timing, the same rows. Leaving the app while digits or
 * squares are showing starts that try again with new items.
 */

type Finish = (rows: TrialRow[], via: Record<string, number>) => void;

/** iPhone VoiceOver does not read live regions, so the untimed item is announced there too; Android keeps the live region. */
function useAnnounce(text: string) {
  React.useEffect(() => {
    if (text && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}
type Pause = { title: string; body: string; go: string };
const AWAY: Pause = { title: "Paused", body: "You left the app, so the run stopped. This one starts again with new items, and nothing was counted against you.", go: "Carry on" };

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

function PauseBody({ pause }: { pause: Pause }) {
  return (
    <View style={{ gap: space[3], paddingTop: space[4] }}>
      <T v="h2" accessibilityRole="header">
        {pause.title}
      </T>
      <T>{pause.body}</T>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Digit span                                                          */
/* ------------------------------------------------------------------ */

/** One digit arriving on the card. Pops in; simply there with Reduce Motion. */
function Digit({ k, d }: { k: string; d: number | null }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  return (
    <View style={{ height: 200, borderRadius: layout.radiusLg, backgroundColor: c.paper, alignItems: "center", justifyContent: "center" }}>
      {d === null ? null : (
        <Animated.View key={k} entering={reduce ? undefined : presets.pop(0)}>
          <T num maxFontSizeMultiplier={1.1} accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.big, fontSize: 96, lineHeight: 100, color: c.onPaper }}>
            {String(d)}
          </T>
        </Animated.View>
      )}
    </View>
  );
}

export function SpanTask({ spec, plan, untimed, onFinish, onClose }: { spec: PracticalSpec; plan: Planned[]; untimed: boolean; onFinish: Finish; onClose: () => void }) {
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
  const half = (dir: string) => plan.filter((t) => t.c === dir).length;
  const progress = backward ? half("forward") + plan.slice(0, i).filter((t) => t.c === "backward").length : i;

  const begin = React.useCallback(() => {
    setTyped("");
    setDi(-1);
    setOn(false);
    setPhase("show");
  }, []);

  React.useEffect(() => {
    if (phase !== "show" || untimed) return;
    const wait = di < 0 ? base.fore : on ? stim.onMs : stim.offMs;
    const id = setTimeout(() => {
      if (di < 0) {
        setDi(0);
        return setOn(true);
      }
      if (on) return setOn(false);
      if (di + 1 >= digits.length) return setPhase("answer");
      setDi(di + 1);
      setOn(true);
    }, wait);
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
    const row = spanRow(trial, typed);
    haptic.select();
    setRows([...rows, row]);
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

  useAnnounce(untimed && phase === "show" && di >= 0 ? `${digits[di] ?? ""}, digit ${di + 1} of ${digits.length}` : "");

  const nextDigit = () => (di < 0 ? setDi(0) : di + 1 >= digits.length ? setPhase("answer") : setDi(di + 1));
  const footer = pause ? (
    <Button
      label={pause.go}
      testID="lab-p-go"
      onPress={() => {
        setAway(false);
        begin();
      }}
    />
  ) : phase === "show" && untimed ? (
    <Button label={di < 0 ? "Show the first digit" : di + 1 >= digits.length ? "That was the last digit" : "Next digit"} testID="lab-p-digit" onPress={nextDigit} />
  ) : phase === "answer" ? (
    <Button label="Check" testID="lab-p-check" disabled={!typed.replace(/\D/g, "")} onPress={submit} />
  ) : undefined;

  return (
    <PlayShell testID="lab-p-run" title={spec.title} done={progress} total={plan.length} onClose={onClose} footer={footer}>
      <T v="small" tone="muted" num>
        {`${backward ? "Part 2: backwards" : "Part 1: forwards"} · ${base.p ? "practice" : `${base.b} digits`}`}
      </T>
      {pause ? <PauseBody pause={pause} /> : null}
      {phase === "show" ? <Digit k={`${i}-${di}`} d={di >= 0 && (on || untimed) ? (digits[di] ?? null) : null} /> : null}
      {phase === "answer" || phase === "feedback" ? (
        <View style={{ gap: space[3] }}>
          <Field label={backward ? "Type the digits in reverse order" : "Type the digits in the same order"} value={typed} onChangeText={setTyped} autoFocus editable={phase === "answer"} keyboardType="number-pad" returnKeyType="done" onSubmitEditing={submit} autoCorrect={false} testID="lab-p-digits" />
          {phase === "feedback" && last ? (
            <T v="bodyStrong" accessibilityLiveRegion="polite">
              {last.ok ? "Right." : `Not quite. It was ${(backward ? [...digits].reverse() : digits).join(" ")}.`}
            </T>
          ) : null}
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
/* Change detection                                                    */
/* ------------------------------------------------------------------ */

type CdPhase = "pause" | "fix" | "study" | "blank" | "test" | "gap";

/** The squares in their 6 by 4 grid, on a light grey card in both themes (the colours are tuned for it). */
function Squares({ cells, colours, label, cross }: { cells: readonly number[]; colours: readonly string[] | null; label: string; cross: boolean }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} testID={`lab-squares-${label === "The first display" ? "study" : label === "The second display" ? "test" : "off"}`} style={{ aspectRatio: 3 / 2, width: "100%", borderRadius: layout.radiusLg, backgroundColor: "#e5e5e5", padding: space[3], flexDirection: "row", flexWrap: "wrap" }}>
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
          <T style={{ fontFamily: fonts.big, fontSize: 36, lineHeight: 40, color: "#737373" }}>+</T>
        </View>
      ) : null}
    </View>
  );
}

export function ChangeTask({ spec, plan, untimed, onFinish, onClose }: { spec: PracticalSpec; plan: Planned[]; untimed: boolean; onFinish: Finish; onClose: () => void }) {
  const c = useTheme();
  const [i, setI] = React.useState(0);
  const [phase, setPhase] = React.useState<CdPhase>("pause");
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
  const scoredTotal = plan.filter((t) => !t.p).length;
  const scoredDone = rows.filter((r) => !r.p).length;
  const last = rows[rows.length - 1];

  React.useEffect(() => {
    if (!stim) return;
    let wait = 0;
    let to: CdPhase | null = null;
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
    haptic.select();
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

  // Before the early return: hooks run on every render.
  const toSay = !stim || !untimed ? "" : phase === "study" ? `${stim.cells.length} squares: ${stim.names.join(", ")}.` : phase === "test" && stim.probe ? `Square ${stim.changeAt + 1} in that list: ${stim.changed ? stim.newName : stim.names[stim.changeAt]}.` : phase === "test" ? `Now: ${stim.names.map((n, k) => (stim.changed && k === stim.changeAt ? stim.newName : n)).join(", ")}.` : "";
  useAnnounce(toSay);

  if (!stim) return null;
  const atTest = phase === "test" || (phase === "gap" && base.p);
  // One square comes back, in its old place (an older server sends no probe: then all of them do).
  const one = stim.probe === true;
  const testColours = stim.colours.map((col, k) => (stim.changed && k === stim.changeAt ? stim.newColour : col));
  const showing = phase === "study" ? stim.colours : atTest ? (one ? [testColours[stim.changeAt]!] : testColours) : null;
  const label = phase === "study" ? "The first display" : phase === "test" ? "The second display" : phase === "blank" ? "Blank" : "Get ready";
  const said = phase === "gap" && base.p && last ? (last.ok ? "Right." : stim.changed ? "Not that one. The colour changed." : one ? "Not that one. It was the same colour." : "Not that one. Nothing changed.") : "";
  const spoken = toSay;

  const footer = pause ? (
    <Button
      label={pause.go}
      testID="lab-p-go"
      onPress={() => {
        setAway(false);
        setPhase("fix");
      }}
    />
  ) : untimed && phase === "study" ? (
    <Button label="I am ready" testID="lab-p-ready" onPress={() => setPhase("blank")} />
  ) : undefined;

  return (
    <PlayShell testID="lab-p-run" title={spec.title} done={scoredDone} total={scoredTotal} onClose={onClose} footer={footer} scroll={false}>
      <T v="small" tone="muted" num>
        {base.p ? "Practice" : `Display ${Math.min(scoredDone + 1, scoredTotal)} of ${scoredTotal}`}
      </T>
      {pause ? (
        <PauseBody pause={pause} />
      ) : (
        <>
          <Squares cells={one && atTest ? [stim.cells[stim.changeAt]!] : stim.cells} colours={showing} label={label} cross={phase === "fix"} />
          <T v="bodyStrong" accessibilityLiveRegion="polite" style={{ minHeight: 24 }}>
            {`${said} ${spoken}`.trim()}
          </T>
          {untimed && phase === "study" ? null : (
            <View accessibilityLabel="Answers" style={{ flexDirection: "row", gap: space[2] }}>
              {(["same", "changed"] as const).map((id) => (
                <Press
                  key={id}
                  testID={`lab-pad-${id}`}
                  accessibilityRole="button"
                  accessibilityLabel={id === "same" ? "Same" : "Changed"}
                  accessibilityState={{ disabled: phase !== "test" }}
                  disabled={phase !== "test"}
                  onPressIn={() => answer(id)}
                  scale={0.95}
                  style={{ flex: 1 }}
                  innerStyle={{ minHeight: 64, borderRadius: layout.radius, backgroundColor: c.card, alignItems: "center", justifyContent: "center", opacity: phase === "test" ? 1 : 0.5 }}
                >
                  <T v="button">{id === "same" ? "Same" : "Changed"}</T>
                </Press>
              ))}
            </View>
          )}
        </>
      )}
      {untimed ? (
        <T v="small" tone="muted">
          Untimed version. This run is yours to learn from and is not added to class totals.
        </T>
      ) : null}
    </PlayShell>
  );
}
