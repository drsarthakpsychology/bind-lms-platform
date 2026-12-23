
import * as React from "react";
import { pushOnce } from "@/api/prefetch";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { Button, Label, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Stamp, Swap } from "@/motion";
import { fonts, space, useTheme } from "@/theme";
import { play, useMove } from "../api";
import { EndPanel, EndThumb, GameFrame, HudBar, HudLine, MoveError, StartScreen } from "../frame";
import { Tile, AnswerRow } from "../parts";
import { useReactions } from "../reactions";
import { say } from "../say";
import { type Ticker, useTick, useTicker } from "../ticker";
import { BLITZ_MS, multiplier, type BlitzAnswer, type BlitzFinish, type BlitzPrompt, type BlitzStart } from "../types";

const HOW = ["You have **60 seconds**. The clock stops while you see the answer, and long questions bring a little more time.", "Tap the answer. The next question comes at once.", "Three right in a row doubles your points, six triples them, ten makes it four times.", "A wrong answer only resets the streak. Nothing is taken away."];
const HOLD_RIGHT = 420;
const HOLD_WRONG = 1100;
/** The 3, 2, 1 after the deal: the server starts its clock this much later. */
const LEAD_MS = 2000;
/** A tap this soon after a new question appears was meant for the last one: it is ignored. */
const FRESH_MS = 300;

/** The phone's clock, only to draw the server's time left between replies. */
const clock = () => Date.now();

type Miss = { prompt: string; answer: string; why: string };

/**
 * The line under a missed answer, or "" when it only says the prompt again.
 * "Which word fits: <definition>" with the answer "X" often comes back as
 * "X: <definition>", the same words twice in a row on the end screen.
 */
export function missWhy(m: Miss): string {
  const why = m.why.trim();
  const rest = why.startsWith(`${m.answer}:`) ? why.slice(m.answer.length + 1).trim() : why;
  if (!rest) return "";
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return norm(m.prompt).includes(norm(rest)) ? "" : why;
}
type Phase = { t: "start" } | { t: "count"; n: number } | { t: "run" } | { t: "end"; done: BlitzFinish | null };

/** Blitz: a 60-second fast-fact round. The server holds the clock and every answer. */
export function BlitzGame() {
  const c = useTheme();
  const reduce = useReducedMotion();
  const mv = useMove();
  const react = useReactions();
  const [phase, setPhase] = React.useState<Phase>({ t: "start" });
  const [q, setQ] = React.useState<BlitzPrompt | null>(null);
  const [run, setRun] = React.useState({ score: 0, combo: 0, correct: 0, answered: 0, best: 0 });
  const [reveal, setReveal] = React.useState<{ picked: number; answer: number } | null>(null);
  /** Time left. Written five times a second and read only by the HUD, so the question and options never redraw for the clock. */
  const left = useTicker(BLITZ_MS);
  const [misses, setMisses] = React.useState<Miss[]>([]);
  const token = React.useRef<string | null>(null);
  const endAt = React.useRef(0);
  const finishing = React.useRef(false);
  /** When the server's clock runs out for the first question. */
  const serverEnd = React.useRef(0);
  /** When the question on screen replaced the last one (0 for the first). */
  const freshAt = React.useRef(0);
  /** The answer that was tapped and is on its way: it turns ink at once, before the server replies. */
  const [sent, setSent] = React.useState<number | null>(null);
  const lastTen = React.useRef(false);

  const finish = React.useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    left.set(0);
    const t = token.current;
    const done = t ? await play<BlitzFinish>("blitz", "finish", t).catch(() => null) : null;
    setPhase({ t: "end", done });
  }, [left]);

  /** The round ended with the line down: try the same finish again from the end screen. */
  const [resending, setResending] = React.useState(false);
  const resend = async () => {
    const t = token.current;
    if (!t || resending) return;
    setResending(true);
    const done = await play<BlitzFinish>("blitz", "finish", t).catch(() => null);
    setResending(false);
    if (done) setPhase({ t: "end", done });
    else haptic.warn();
  };

  // The clock: shown from the server's msLeft; when it runs out the round is sent to finish.
  React.useEffect(() => {
    if (phase.t !== "run") return;
    const id = setInterval(() => {
      const l = Math.max(0, endAt.current - clock());
      left.set(l);
      // Ten seconds left: one warning bump, and it is said for a screen reader.
      if (l > 0 && l <= 10_000 && !lastTen.current) {
        lastTen.current = true;
        haptic.warn();
        say("10 seconds left");
      }
      if (l <= 0) {
        clearInterval(id);
        void finish();
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase.t, finish, left]);

  // 3, 2, 1, Go. The round is dealt while the count runs, so the wait for the server hides inside it;
  // a slow deal holds on "Go" and the round starts the moment it lands.
  const [dealt, setDealt] = React.useState(false);
  React.useEffect(() => {
    if (phase.t === "count" && phase.n > 0) haptic.select();
  }, [phase]);
  React.useEffect(() => {
    if (phase.t !== "count") return;
    const n = phase.n;
    const go = () => {
      // The server's own end, so an answer in the last seconds is never refused after a slow start.
      endAt.current = Math.min(clock() + BLITZ_MS, serverEnd.current);
      setPhase({ t: "run" });
    };
    if (n <= 0) {
      if (dealt) go();
      return;
    }
    const id = setTimeout(
      () => {
        if (n <= 1 && dealt) go();
        else setPhase({ t: "count", n: n - 1 });
      },
      reduce ? 300 : 650,
    );
    return () => clearTimeout(id);
  }, [phase, reduce, dealt]);

  const start = async () => {
    mv.reset();
    react.reset();
    finishing.current = false;
    lastTen.current = false;
    setSent(null);
    setDealt(false);
    setRun({ score: 0, combo: 0, correct: 0, answered: 0, best: 0 });
    setMisses([]);
    setReveal(null);
    setPhase({ t: "count", n: 3 });
    let failed = false;
    const r = await mv.run(() =>
      play<BlitzStart>("blitz", "start", { pictures: true, lead: LEAD_MS }).catch((e: unknown) => {
        failed = true;
        throw e;
      }),
    );
    if (!r) {
      // Not dealt (no connection): back to the start screen, where the error shows with Play.
      if (failed) setPhase({ t: "start" });
      return;
    }
    token.current = r.token;
    freshAt.current = 0;
    serverEnd.current = clock() + LEAD_MS + r.msLeft;
    setQ(r.question);
    left.set(r.msLeft);
    setDealt(true);
  };

  const answer = async (choice: number) => {
    if (!q || reveal || phase.t !== "run" || clock() - freshAt.current < FRESH_MS) return;
    const asked = q;
    setSent(choice);
    const r = await mv.run(() => play<BlitzAnswer>("blitz", "answer", token.current, asked.n, choice));
    setSent(null);
    if (!r) return;
    token.current = r.token;
    setReveal({ picked: choice, answer: r.answer });
    setRun({ ...r.state });
    react.answer(r.right, { timed: true });
    if (!r.right) {
      setMisses((m) => [...m, { prompt: asked.prompt, answer: asked.options[r.answer] ?? "", why: r.why }]);
    }
    endAt.current = clock() + r.msLeft;
    setTimeout(
      () => {
        setReveal(null);
        freshAt.current = clock();
        if (r.next) setQ(r.next);
        else void finish();
      },
      r.right ? HOLD_RIGHT : HOLD_WRONG,
    );
  };

  if (phase.t === "start") return <StartScreen testID="blitz-start" title="Against the clock" line="Fast facts against the clock. Sixty seconds, as many as you can." howTo={HOW} onPlay={() => void start()} busy={mv.pending} error={mv.error} />;

  if (phase.t === "end") {
    const d = phase.done;
    const s = d?.state ?? run;
    return (
      <GameFrame testID="game-blitz" title="Against the clock" thumb={<EndThumb again={() => void start()} extra={{ label: "This week's board", onPress: () => pushOnce("/game/leaderboard?game=blitz") }} />}>
        <EndPanel score={String(s.score)} best={!!d?.newBest} line={d?.newBest ? "A new best." : d ? `Your best before today: ${d.bests.mine}` : "Not saved yet."} right={s.correct} total={Math.max(1, s.answered)} stats={[{ label: "Right", value: `${s.correct}/${s.answered}` }, { label: "Best streak", value: String(s.best) }, ...(d ? [{ label: "XP", value: `+${d.xp}` }] : [])]}>
          {!d ? (
            <View style={{ gap: space[2] }}>
              <T v="small" tone="muted" testID="blitz-unsaved">
                This round has not reached the server. Check your internet, then send it again.
              </T>
              <Button kind="quiet" label="Send it again" busy={resending} onPress={() => resend()} testID="blitz-resend" />
            </View>
          ) : null}
          {d?.bests.cohort ? (
            <T v="small" tone="muted">
              Best in your batch this week: {d.bests.cohort.score} ({d.bests.cohort.you ? "you" : d.bests.cohort.name})
            </T>
          ) : null}
          {misses.length ? (
            <View style={{ gap: space[2] }}>
              <Label>What you missed</Label>
              {misses.map((m, i) => {
                const why = missWhy(m);
                return (
                  <Stone key={i} pad={space[4]} style={{ gap: space[1] }}>
                    <T v="small" tone="muted">
                      {m.prompt}
                    </T>
                    <T v="bodyStrong">{m.answer}</T>
                    {why ? <T v="small">{why}</T> : null}
                  </Stone>
                );
              })}
            </View>
          ) : null}
        </EndPanel>
      </GameFrame>
    );
  }

  const mult = multiplier(run.combo);
  const hud = <BlitzHud left={left} correct={run.correct} right={mult > 1 ? <Stamp fire={mult} rotate={-4}><View accessible accessibilityLabel={`Points times ${mult}`} style={{ backgroundColor: c.onField, borderRadius: 999, paddingHorizontal: space[3], paddingVertical: 2 }}><T v="small" num testID="blitz-mult" style={{ color: c.field, fontFamily: fonts.bold }}>{`x${mult}`}</T></View></Stamp> : undefined} />;
  return (
    <GameFrame testID="game-blitz" title="Against the clock" score={String(run.score)} hud={hud} hideHowTo confirmLeave>
      {phase.t === "count" ? (
        <Swap k={phase.n} style={{ alignItems: "center", paddingVertical: space[8] }}>
          <T maxFontSizeMultiplier={1.15} style={{ fontFamily: fonts.big, fontSize: 96, lineHeight: 104, letterSpacing: -3, color: c.ink }} accessibilityLiveRegion="polite">
            {phase.n || "Go"}
          </T>
        </Swap>
      ) : q ? (
        <Swap k={q.n} style={{ gap: space[5] }}>
          {typeof q.case === "string" && q.case ? (
            <T v="reading" testID="blitz-case">
              {q.case}
            </T>
          ) : null}
          <T v="label" tone="muted">
            {q.kind === "tf" ? "Is this true or false?" : "Pick one"}
          </T>
          <T v="h2" testID="blitz-prompt">
            {q.prompt}
          </T>
          {q.kind === "tf" ? (
            <View style={{ flexDirection: "row", gap: space[3] }}>
              {q.options.map((o, j) => (
                <View key={j} style={{ flex: 1 }}>
                  <Tile text={o} testID={`blitz-option-${j}`} disabled={!!reveal || mv.pending} state={!reveal ? (sent === j ? "on" : "idle") : j === reveal.answer ? "right" : j === reveal.picked ? "wrong" : "dim"} onPress={() => void answer(j)} />
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: space[3] }}>
              {q.options.map((o, j) => (
                <AnswerRow key={j} index={j} text={o} testID={`blitz-option-${j}`} disabled={!!reveal || mv.pending} state={!reveal ? (sent === j ? "picked" : "idle") : j === reveal.answer ? "right" : j === reveal.picked ? "wrong" : "dim"} onPress={() => void answer(j)} />
              ))}
            </View>
          )}
          <MoveError text={mv.error} />
        </Swap>
      ) : null}
    </GameFrame>
  );
}

/** The time bar and the line under it. Only this redraws as the clock runs. */
function BlitzHud({ left: ticker, correct, right }: { left: Ticker; correct: number; right?: React.ReactNode }) {
  const left = useTick(ticker, (l) => l);
  const secs = Math.ceil(left / 1000);
  return (
    <View>
      <HudBar value={(left / BLITZ_MS) * 100} label={`${secs} seconds left`} />
      <HudLine left={`${correct} right · ${secs}s`} right={right} />
    </View>
  );
}
