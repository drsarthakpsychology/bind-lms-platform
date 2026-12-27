import * as React from "react";
import { View } from "react-native";

import { api } from "@/auth";
import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { moveError, useTool } from "@/practise/api";
import { diagnosisName } from "@/practise/data";
import { latestOnly } from "@/practise/games/latest";
import { type Ticker, useTicker } from "@/practise/ticker";
import { shuffled } from "@/practise/tools/engine";
import { Beside, Button, Choices, Facts, Huge, Lines, Notice, Row, Stack, T, useLook, Soch } from "./kit";
import { RunningBar, TimeBar } from "./clock";
import { Ask, Big, Coming, End, Fault, Play, Say, Stage } from "./stage";

const TITLE = "Duel";
const ROUND_MS = 20_000;
const ROUNDS = 5;
type Side = { dx: string | null; feature: string | null; points: number; ms: number | null; dxOk: boolean; featureOk: boolean };
type Closed = { round: number; topic: string; correctDx: string; correctFeature: string; why: string; you: Side; opp: Side };
type View_ = {
  matchId: string;
  bot: boolean;
  serverNow: number;
  phase: "countdown" | "round" | "reveal" | "over";
  until: number | null;
  round: number;
  totalRounds: number;
  question: null | { vignette: string; options: string[]; features: string[] };
  youAnswered: boolean;
  closed: Closed[];
  score: { you: number; opp: number };
  opp: { name: string; rating: number | null };
  result: null | { outcome: "win" | "loss" | "draw"; reason: string; delta: number | null; rating: number | null };
};
type Item = { id: string; topic: string; vignette: string; options: string[]; features: string[]; why: string };
type Profile = { available: boolean; games: number };
type Reply = { kind: "match"; view: View_ | null; error?: string | null } | { kind: "queued" } | { kind: "left" };
type Round = { n: number; vignette: string; options: string[]; features: string[] };
type Reveal = { dxOk: boolean; featureOk: boolean; points: number; dx: number; feature: number; why: string; opp: number };

/** Two patients who look alike: name it, then say what tells it apart. On the server when it can, else on the phone. */
export function Duel() {
  const tool = useTool("duel");
  React.useEffect(() => () => changed("practise.round"), []);
  if (!tool.data) return <Coming title={TITLE} error={tool.isError ? tool.error : undefined} onRetry={() => void tool.refetch()} />;
  const d = tool.data.data as { profile: Profile; offlineItems: Item[] | null };
  return d.profile.available || !d.offlineItems ? <Live /> : <Local items={d.offlineItems} />;
}

function Start({ onStart, error }: { onStart: () => unknown; error?: string | null }) {
  const { fit } = useLook();
  return (
    <Play
      testID="duel-start"
      dock={
        <Button icon="play" onPress={onStart} testID="start">
          Start the duel
        </Button>
      }
      stage={
        <Stage title={TITLE}>
          {fit === "tight" ? null : <Soch pose="hello" width={130} />}
          <Big much={0.2}>You against Dr Bot</Big>
          <T v="lead">Five patients, 20 seconds each</T>
        </Stage>
      }
    >
      <Fault text={error ?? null} />
      <Say title="How it goes">
        <Lines items={["Name it: 100 points.", "Then say what tells it apart: 50 more.", "The same points? The faster one wins."]} />
      </Say>
    </Play>
  );
}

function Score({ you, opp, name }: { you: number; opp: number; name: string }) {
  return (
    <View accessible accessibilityLabel={`You ${you}, ${name} ${opp}`} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
      <T v="bold">{`You ${you}`}</T>
      <T v="bold">{`${name} ${opp}`}</T>
    </View>
  );
}

function Table({ round, total, score, opp, left, reveal, waiting, error, down, onAnswer, onNext, last }: { round: Round; total: number; score: { you: number; opp: number }; opp: string; left: number | Ticker; reveal: Reveal | null; waiting: boolean; error: string | null; down?: boolean; onAnswer: (dx: number, f: number) => void; onNext?: () => void; last: boolean }) {
  const [dx, setDx] = React.useState<number | null>(null);
  const [feat, setFeat] = React.useState<number | null>(null);
  const step2 = dx !== null || !!reveal;
  return (
    <Play
      testID="duel"
      at={`${round.n}-${reveal ? "told" : step2 ? "why" : "what"}`}
      dock={
        reveal && onNext ? (
          <Button icon="next" onPress={onNext} testID="next">
            {last ? "See who won" : "Next patient"}
          </Button>
        ) : undefined
      }
      stage={
        <Stage
          title={reveal ? (reveal.dxOk ? `+${reveal.points}` : "Not this time") : TITLE}
          count={`${round.n + 1} of ${total}`}
          calm={!!reveal && !reveal.dxOk}
          top={
            <Stack gap={0}>
              {reveal ? null : typeof left === "number" ? <TimeBar share={left / ROUND_MS} label={`${Math.ceil(left / 1000)} seconds left`} /> : <RunningBar left={left} of={ROUND_MS} />}
              <Score you={score.you} opp={score.opp} name={opp} />
            </Stack>
          }
        >
          {reveal ? <Big much={0.2}>{round.options[reveal.dx] ?? ""}</Big> : <Big testID="question">{round.vignette}</Big>}
        </Stage>
      }
    >
      <Fault text={error} />
      {down && !reveal ? <Notice tone="careful">No answer from the server. Trying again.</Notice> : null}
      {reveal ? (
        <>
          {!reveal.dxOk ? <Row icon="cross" title={dx === null || dx < 0 ? "No answer in time" : `You chose ${round.options[dx] ?? ""}`} /> : null}
          <Say title="What tells it apart" text={round.features[reveal.feature]} />
          <Say title="Why" text={reveal.why} testID="why" />
          <Facts items={[{ icon: "people", text: `${opp} got ${reveal.opp}` }]} />
          {onNext ? null : <T tone="soft">The next patient comes in a moment.</T>}
        </>
      ) : waiting ? (
        <Facts items={[{ icon: "clock", text: `Your answer is in. ${opp} is still thinking.` }]} />
      ) : !step2 ? (
        <Stack gap={8}>
          <Ask>What is it?</Ask>
          <Choices items={round.options} on={null} onChange={setDx} testID="answer" />
        </Stack>
      ) : (
        <Stack gap={8}>
          <Row icon="check" title={dx !== null ? (round.options[dx] ?? "") : ""} sub="Your answer. Tap to change" onPress={() => setDx(null)} testID="change" />
          <Ask>What tells it apart?</Ask>
          <Choices
            items={round.features}
            on={feat}
            onChange={(i) => {
              if (dx === null) return;
              setFeat(i);
              onAnswer(dx, i);
            }}
            testID="feature"
          />
        </Stack>
      )}
    </Play>
  );
}

function Over({ you, opp, name, right, total, again, delta }: { you: number; opp: number; name: string; right: number; total: number; again: () => unknown; delta?: number | null }) {
  const won = you > opp;
  return (
    <End title={you === opp ? "A draw" : won ? "You won" : `${name} won this time`} score={String(you)} right={won ? 1 : 0} of={1} line={`${name} has ${opp}. You named ${right} of ${total}.`} againWord="Another duel" onAgain={again} testID="duel-end">
      <Beside min={8}>
        <Say title="You"><Huge>{String(you)}</Huge></Say>
        <Say title={name}><Huge>{String(opp)}</Huge></Say>
      </Beside>
      {delta ? <Facts items={[{ icon: delta > 0 ? "up" : "down", text: `Your level ${delta > 0 ? "went up" : "went down"} by ${Math.abs(delta)}` }]} /> : null}
    </End>
  );
}

function Live() {
  const [view, setView] = React.useState<View_ | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [now, setNow] = React.useState(0);
  const [down, setDown] = React.useState(false);
  const skew = React.useRef(0);
  const seen = React.useRef(-1);
  const [order] = React.useState(latestOnly);
  const post = React.useCallback(
    async (body: Record<string, unknown>) => {
      const n = order.next();
      const r = await api.post<Reply>("/practise/duel", body);
      // An older answer that comes late never puts the match back.
      if (r.kind === "match" && r.view && order.take(n)) {
        skew.current = r.view.serverNow - Date.now();
        setView(r.view);
      }
      return r;
    },
    [order],
  );
  const start = async () => {
    setError(null);
    seen.current = -1;
    try {
      await post({ op: "bot" });
    } catch (e) {
      setError(moveError(e));
      return false;
    }
  };
  const matchId = view?.matchId;
  const over = view?.phase === "over";
  React.useEffect(() => {
    if (!matchId || over) return;
    let busy = false;
    let misses = 0;
    const id = setInterval(() => {
      setNow(Date.now() + skew.current);
      if (busy) return;
      busy = true;
      void post({ op: "poll", matchId })
        .then(() => {
          misses = 0;
          setDown(false);
        })
        .catch(() => {
          misses += 1;
          if (misses >= 3) setDown(true);
        })
        .finally(() => {
          busy = false;
        });
    }, 900);
    return () => clearInterval(id);
  }, [matchId, over, post]);
  const last = view?.closed[view.closed.length - 1];
  React.useEffect(() => {
    if (last && last.round > seen.current) {
      seen.current = last.round;
      if (last.you.dxOk) haptic.success();
      else haptic.wrong();
    }
  }, [last]);
  if (!view) return <Start onStart={start} error={error} />;
  if (over) return <Over you={view.score.you} opp={view.score.opp} name={view.opp.name} right={view.closed.filter((r) => r.you.dxOk).length} total={view.totalRounds} delta={view.result?.delta} again={() => setView(null)} />;
  if (!view.question) return <Coming title={TITLE} />;
  const closed = view.phase === "reveal" ? view.closed.find((r) => r.round === view.round) : undefined;
  const q = view.question;
  const reveal: Reveal | null = closed ? { dxOk: closed.you.dxOk, featureOk: closed.you.featureOk, points: closed.you.points, dx: Math.max(0, q.options.indexOf(closed.correctDx)), feature: Math.max(0, q.features.indexOf(closed.correctFeature)), why: closed.why, opp: closed.opp.points } : null;
  const left = view.phase === "round" && view.until ? Math.max(0, view.until - (now || view.serverNow)) : ROUND_MS;
  return <Table key={view.round} round={{ n: view.round, vignette: q.vignette, options: q.options, features: q.features }} total={view.totalRounds} score={view.score} opp={view.opp.name} left={left} reveal={reveal} waiting={view.youAnswered && !reveal} error={error} down={down} last={false} onAnswer={(dx, feature) => void post({ op: "answer", matchId: view.matchId, round: view.round, dx, feature }).then(() => setError(null), (e: unknown) => setError(moveError(e)))} />;
}

/** Usually right, not always. */
function bot(seed: string): { dxOk: boolean; featureOk: boolean } {
  const h = [...seed].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return { dxOk: h % 10 < 7, featureOk: h % 7 < 4 };
}
function Local({ items }: { items: Item[] }) {
  const [game, setGame] = React.useState<{ seed: string; rounds: (Round & { dx: number; feature: number; why: string })[] } | null>(null);
  const [at, setAt] = React.useState(0);
  const [reveal, setReveal] = React.useState<Reveal | null>(null);
  const [score, setScore] = React.useState({ you: 0, opp: 0 });
  const [right, setRight] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const left = useTicker(ROUND_MS);
  const until = React.useRef(0);
  const start = () => {
    const seed = String(Math.floor(Math.random() * 1e9));
    const rounds = shuffled(items, seed)
      .slice(0, ROUNDS)
      .map((it, n) => {
        const opts = shuffled(it.options, `${seed}:d${n}`);
        const feats = shuffled(it.features, `${seed}:f${n}`);
        return { n, vignette: it.vignette, options: opts.map(diagnosisName), features: feats, dx: opts.indexOf(it.options[0]!), feature: feats.indexOf(it.features[0]!), why: it.why };
      });
    setGame({ seed, rounds });
    setAt(0);
    setReveal(null);
    setScore({ you: 0, opp: 0 });
    setRight(0);
    setDone(false);
    until.current = Date.now() + ROUND_MS;
    left.set(ROUND_MS);
  };
  const round = game?.rounds[at];
  const answer = React.useCallback(
    (dx: number, f: number) => {
      if (!game || !round || reveal) return;
      const dxOk = dx === round.dx;
      const featureOk = dxOk && f === round.feature;
      const points = (dxOk ? 100 : 0) + (featureOk ? 50 : 0);
      const b = bot(`${game.seed}:${at}`);
      const opp = (b.dxOk ? 100 : 0) + (b.dxOk && b.featureOk ? 50 : 0);
      setReveal({ dxOk, featureOk, points, dx: round.dx, feature: round.feature, why: round.why, opp });
      setScore((s) => ({ you: s.you + points, opp: s.opp + opp }));
      if (dxOk) setRight((n) => n + 1);
      if (dxOk) haptic.success();
      else haptic.wrong();
    },
    [game, round, reveal, at],
  );
  React.useEffect(() => {
    if (!round || reveal || done) return;
    const id = setInterval(() => {
      const l = Math.max(0, until.current - Date.now());
      left.set(l);
      if (l <= 0) {
        clearInterval(id);
        answer(-1, -1);
      }
    }, 250);
    return () => clearInterval(id);
  }, [round, reveal, answer, left, done]);
  if (!game) return <Start onStart={start} />;
  if (done || !round) return <Over you={score.you} opp={score.opp} name="Dr Bot" right={right} total={game.rounds.length} again={start} />;
  const last = at + 1 >= game.rounds.length;
  return (
    <Table
      key={at}
      round={round}
      total={game.rounds.length}
      score={score}
      opp="Dr Bot"
      left={left}
      reveal={reveal}
      waiting={false}
      error={null}
      last={last}
      onAnswer={answer}
      onNext={() => {
        if (last) return setDone(true);
        setAt(at + 1);
        setReveal(null);
        until.current = Date.now() + ROUND_MS;
        left.set(ROUND_MS);
      }}
    />
  );
}
