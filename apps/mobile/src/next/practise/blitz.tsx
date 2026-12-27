import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, useMove } from "@/practise/api";
import { missWhy, type Miss } from "@/practise/games/miss";
import { say } from "@/practise/say";
import { useTicker } from "@/practise/ticker";
import { BLITZ_MS, multiplier, type BlitzAnswer, type BlitzFinish, type BlitzPrompt, type BlitzStart } from "@/practise/types";
import { Badge, Button, Choices, Facts, goBack, Huge, Lines, Notice, open, Quiet, Row, T, useLook, Soch } from "./kit";
import { CountDown, RunningBar, Seconds } from "./clock";
import { Big, End, Fault, Play, Say, Stage } from "./stage";

const TITLE = "Against the clock";
const HOLD_RIGHT = 420;
const HOLD_WRONG = 1100;
/** The 3, 2, 1 after the deal: the server starts its clock this much later. */
const LEAD_MS = 2000;
/** A tap this soon after a new question was meant for the last one. */
const FRESH_MS = 300;
const now = () => Date.now();
type Phase = { t: "start" } | { t: "count"; n: number } | { t: "run" } | { t: "end"; done: BlitzFinish | null };

/** One minute of quick facts. The server holds the clock and every answer. */
export function Blitz() {
  const { calm, fit } = useLook();
  const mv = useMove();
  const [phase, setPhase] = React.useState<Phase>({ t: "start" });
  const [q, setQ] = React.useState<BlitzPrompt | null>(null);
  const [run, setRun] = React.useState({ score: 0, combo: 0, correct: 0, answered: 0, best: 0 });
  const [reveal, setReveal] = React.useState<{ picked: number; answer: number } | null>(null);
  const left = useTicker(BLITZ_MS);
  const [misses, setMisses] = React.useState<Miss[]>([]);
  const [sent, setSent] = React.useState<number | null>(null);
  const [dealt, setDealt] = React.useState(false);
  const token = React.useRef<string | null>(null);
  const endAt = React.useRef(0);
  const serverEnd = React.useRef(0);
  const freshAt = React.useRef(0);
  const finishing = React.useRef(false);
  const lastTen = React.useRef(false);
  React.useEffect(() => () => changed("practise.round"), []);

  const finish = React.useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    left.set(0);
    const t = token.current;
    const done = t ? await play<BlitzFinish>("blitz", "finish", t).catch(() => null) : null;
    setPhase({ t: "end", done });
  }, [left]);
  React.useEffect(() => {
    if (phase.t !== "run") return;
    const id = setInterval(() => {
      const l = Math.max(0, endAt.current - now());
      left.set(l);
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
  // 3, 2, 1, Go. The round is dealt while it counts; a slow one waits on "Go".
  React.useEffect(() => {
    if (phase.t !== "count") return;
    const n = phase.n;
    if (n > 0) haptic.select();
    const go = () => {
      endAt.current = Math.min(now() + BLITZ_MS, serverEnd.current);
      setPhase({ t: "run" });
    };
    if (n <= 0) {
      if (dealt) go();
      return;
    }
    const id = setTimeout(() => (n <= 1 && dealt ? go() : setPhase({ t: "count", n: n - 1 })), calm ? 300 : 650);
    return () => clearTimeout(id);
  }, [phase, calm, dealt]);

  const start = async () => {
    mv.reset();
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
      if (failed) setPhase({ t: "start" });
      return;
    }
    token.current = r.token;
    freshAt.current = 0;
    serverEnd.current = now() + LEAD_MS + r.msLeft;
    setQ(r.question);
    left.set(r.msLeft);
    setDealt(true);
  };
  const answer = async (choice: number) => {
    if (!q || reveal || phase.t !== "run" || now() - freshAt.current < FRESH_MS) return;
    const asked = q;
    setSent(choice);
    const r = await mv.run(() => play<BlitzAnswer>("blitz", "answer", token.current, asked.n, choice));
    setSent(null);
    if (!r) return;
    token.current = r.token;
    setReveal({ picked: choice, answer: r.answer });
    setRun({ ...r.state });
    if (r.right) haptic.success();
    else haptic.wrong();
    say(r.right ? "Right" : `Not right. ${asked.options[r.answer] ?? ""}`);
    if (!r.right) setMisses((m) => [...m, { prompt: asked.prompt, answer: asked.options[r.answer] ?? "", why: r.why }]);
    endAt.current = now() + r.msLeft;
    setTimeout(
      () => {
        setReveal(null);
        freshAt.current = now();
        if (r.next) setQ(r.next);
        else void finish();
      },
      r.right ? HOLD_RIGHT : HOLD_WRONG,
    );
  };

  if (phase.t === "start")
    return (
      <Play
        testID="blitz-start"
        dock={
          <Button icon="play" onPress={() => void start()} testID="start">
            Start the clock
          </Button>
        }
        stage={
          <Stage title={TITLE}>
            <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
              <View style={{ flex: 1 }}>
                <Huge>60</Huge>
              </View>
              {fit === "tight" ? null : <Soch pose="hello" width={120} />}
            </View>
            <T v="h2">seconds. How many can you get?</T>
          </Stage>
        }
      >
        <Fault text={mv.error} />
        <Say title="How it goes">
          <Lines items={["Tap the answer. The next question comes at once.", "Three right in a row count double, six triple, ten four times.", "A wrong answer takes nothing away. It only ends the row.", "The clock stands still while you see the answer."]} />
        </Say>
      </Play>
    );
  if (phase.t === "end") {
    const d = phase.done;
    const s = d?.state ?? run;
    const more = misses.map((m) => ({ ask: m.prompt, answer: m.answer, why: missWhy(m) || undefined }));
    return (
      <End title={d?.newBest ? "Your new best" : TITLE} score={String(s.score)} right={s.correct} of={Math.max(1, s.answered)} line={`${s.correct} of ${s.answered} right. ${d?.newBest ? "You were never this good." : d ? `Your best is ${d.bests.mine}.` : ""}`} onAgain={() => void start()} look={more} testID="blitz-end">
        {d ? null : <Notice tone="careful" word="Send again" onPress={() => void play<BlitzFinish>("blitz", "finish", token.current).then((x) => setPhase({ t: "end", done: x }), () => haptic.warn())}>This round has not reached us yet.</Notice>}
        {s.best > 2 ? <Facts items={[{ icon: "fire", text: `${s.best} right in a row` }]} /> : null}
        {d?.bests.cohort ? <Row icon="trophy" title={`Best this week: ${d.bests.cohort.score}`} sub={d.bests.cohort.you ? "That is you" : d.bests.cohort.name} onPress={() => open("/game/leaderboard")} /> : null}
      </End>
    );
  }
  const times = multiplier(run.combo);
  return (
    <Play
      testID="blitz"
      at={phase.t === "count" ? "count" : (q?.n ?? 0)}
      stage={
        <Stage
          title={phase.t === "count" ? "Ready?" : `${run.score} points`}
          onBack={() => goBack("/game/quiz")}
          top={
            phase.t === "run" ? (
              <View style={{ gap: 8, marginTop: 6 }}>
                <RunningBar left={left} of={BLITZ_MS} />
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 30 }}>
                  <Seconds left={left} />
                  {times > 1 ? <Badge tone="good" icon="fire">{`${times} times`}</Badge> : <T v="lead">{`${run.correct} right`}</T>}
                </View>
              </View>
            ) : undefined
          }
        >
          {phase.t === "count" ? (
            <CountDown n={phase.n} />
          ) : q ? (
            <>
              <T v="lead">{q.case ?? (q.kind === "tf" ? "True or false?" : "Pick one")}</T>
              <Big testID="question">{q.prompt}</Big>
            </>
          ) : null}
        </Stage>
      }
    >
      <Fault text={mv.error} />
      {phase.t === "run" && q ? <Choices items={q.options} on={reveal ? reveal.picked : sent} onChange={(i) => void answer(i)} right={reveal ? reveal.answer : null} testID="answer" /> : null}
      {phase.t === "count" ? <Quiet onPress={() => goBack("/game/quiz")}>Not now</Quiet> : null}
    </Play>
  );
}
