import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, saveCase, useMove } from "@/practise/api";
import { DET_CLUES, DET_HINT_COST, DET_POINTS, DET_WRONG, type DetClinic, type DetDeal, type DetFamily, type DetGuess, type ProgressSnapshot } from "@/practise/types";
import { questionKey } from "@/screens/doubts/place";
import { CaseFile } from "./case-file";
import { Beside, Button, Choices, Facts, Lines, open, Quiet, Row, Stack, T } from "./kit";
import { Ask, Big, Coming, comesBack, End, Fault, Known, Play, Say, Stage, Told, Worth } from "./stage";
import { AskAbout, useWays } from "./ways";

const TITLE = "Guess from clues";
type Solved = { gained: number; correct: boolean; answer: string; clinic?: DetClinic; why?: string; whyNot?: string };
type Done = { id: string; correct: boolean; name?: string };
/** A run left half way, in the shape the website saves it, so it goes on from either. */
type SavedRun = { family: DetFamily; game: DetDeal; r: number; opened: string[]; wrong: string[]; solved: Solved | null; score: number; answers: Done[]; tips?: string[] };
const RUN = "run";
const usable = (s: unknown): s is SavedRun => {
  const x = s as Partial<SavedRun> | null;
  return !!x && !!x.game && typeof x.game.token === "string" && Array.isArray(x.game.rounds) && Number.isInteger(x.r) && !!x.game.rounds[x.r!] && Array.isArray(x.opened) && x.opened.length > 0;
};
const freshRun = (family: DetFamily, game: DetDeal): SavedRun => ({ family, game, r: 0, opened: [game.rounds[0]!.clue], wrong: [], solved: null, score: 0, answers: [], tips: [] });
const lossOf = (tips: number) => DET_HINT_COST.slice(0, tips).reduce<number>((a, b) => a + b, 0);

export function Clues() {
  const { topic, file } = useLocalSearchParams<{ topic?: string; file?: string }>();
  if (file) return <CaseFile />;
  return <Round from={(["patient", "disorder", "drug"] as const).find((f) => f === topic) ?? "all"} />;
}

/** One clue, as large as it can be. Fewer clues, more points. The answer and the closed clues stay on the server. */
function Round({ from }: { from: DetFamily }) {
  const mv = useMove();
  const { run: move } = mv;
  const [run, setRun] = React.useState<SavedRun | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  const [all, setAll] = React.useState<string[] | null>(null);
  const [over, setOver] = React.useState(false);
  const [pick, setPick] = React.useState<string | null>(null);
  const [whyNot, setWhyNot] = React.useState<string | null>(null);

  React.useEffect(() => {
    let live = true;
    void (async () => {
      const deal = play<DetDeal>("detective", "deal", from, []);
      deal.catch(() => undefined);
      const saved = from === "all" ? await play<ProgressSnapshot>("cases", "progress", "detective").then((p) => p.rows.find((x) => x.item === RUN)?.state, () => null) : null;
      try {
        const next = usable(saved) ? saved : freshRun(from, await deal);
        if (live) setRun(next);
      } catch (e) {
        if (live) setFailed(e);
      }
    })();
    return () => {
      live = false;
    };
  }, [from, tries]);
  React.useEffect(() => () => changed("practise.round"), []);

  const begun = !!run && (run.r > 0 || run.opened.length > 1 || run.wrong.length > 0 || !!run.solved);
  React.useEffect(() => {
    if (run && begun && !over) saveCase("detective", RUN, run);
  }, [run, begun, over]);

  const start = async (family: DetFamily) => {
    const d = await move(() => play<DetDeal>("detective", "deal", family, []));
    if (!d) return;
    setRun(freshRun(family, d));
    setAll(null);
    setPick(null);
    setWhyNot(null);
    setOver(false);
  };
  const ways = useWays({ game: "clues", at: run?.family ?? from, onTopic: (t) => void start(t as DetFamily), extra: [{ id: "file", title: "A full case file", sub: "Open the papers that matter, then name it", icon: "paper", onPress: () => open("/case/detective?file=1") }] });

  if (!run) return <Coming title={TITLE} error={failed} onRetry={() => (setFailed(null), setTries((n) => n + 1))} />;
  const { game, r, opened, wrong, solved, score } = run;
  const tips = run.tips ?? [];
  const round = game.rounds[r]!;
  const total = game.rounds.length;
  const nameIn = (k: number, o: string) => game.rounds[k]?.names?.[game.rounds[k]!.options.indexOf(o)] ?? o;
  const name = (o: string) => nameIn(r, o);

  if (over) {
    const right = run.answers.filter((a) => a.correct).length;
    return (
      <End
        title={TITLE}
        right={right}
        of={run.answers.length}
        line={`${score} points. ${right === run.answers.length ? "All named on the first guess." : "Named on the first guess counts."}`}
        againWord="New cases"
        onAgain={() => start(run.family)}
        busy={mv.pending}
        error={mv.error}
        look={run.answers.flatMap((a, i) => (a.correct ? [] : [{ ask: game.rounds[i]?.clue ?? "", answer: a.name ?? a.id }]))}
      />
    );
  }

  const set = (change: Partial<SavedRun>) => setRun((x) => (x ? { ...x, ...change } : x));
  const worth = Math.max(0, DET_POINTS[opened.length - 1]! - wrong.length * DET_WRONG - lossOf(tips.length));
  const guess = async () => {
    const g = pick;
    if (!g || solved) return;
    const final = opened.length >= DET_CLUES;
    const res = await move(() => play<DetGuess>("detective", "guess", game.token, r, g, final));
    if (!res) return false;
    setPick(null);
    setWhyNot(res.whyNot ?? null);
    if (res.answer !== null && (res.right || final)) {
      if (res.right) haptic.success();
      else haptic.wrong();
      const first = res.right && wrong.length === 0 && tips.length < 2;
      const gained = res.right ? worth : 0;
      set({
        wrong: res.right ? wrong : [...wrong, g],
        score: score + gained,
        solved: { gained, correct: res.right, answer: res.answer, ...(res.clinic ? { clinic: res.clinic } : {}), ...(res.why ? { why: res.why } : {}), ...(res.whyNot ? { whyNot: res.whyNot } : {}) },
        answers: [...run.answers, { id: res.item ?? res.answer, correct: first, name: name(res.answer) }],
      });
      return;
    }
    haptic.wrong();
    set({ wrong: [...wrong, g] });
    // A wrong guess opens the next clue. Clues are numbered from 1.
    const n = await move(() => play<{ ok: true; clue: string }>("detective", "clue", game.token, r, opened.length + 1));
    if (n) set({ wrong: [...wrong, g], opened: [...opened, n.clue] });
    return false;
  };
  const moreClue = async () => {
    const n = await move(() => play<{ ok: true; clue: string }>("detective", "clue", game.token, r, opened.length + 1));
    if (n) {
      haptic.select();
      set({ opened: [...opened, n.clue] });
    }
  };
  const hint = async () => {
    const res = await move(() => play<{ ok: true; hint: string }>("detective", "hint", game.token, r, tips.length + 1));
    if (res) set({ tips: [...tips, res.hint] });
  };
  const next = () => {
    setAll(null);
    setWhyNot(null);
    setPick(null);
    if (r + 1 >= total) {
      saveCase("detective", RUN, null);
      setOver(true);
      return;
    }
    set({ r: r + 1, opened: [game.rounds[r + 1]!.clue], wrong: [], solved: null, tips: [] });
  };
  const count = `${r + 1} of ${total}`;

  if (solved) {
    const answer = name(solved.answer);
    const last = wrong[wrong.length - 1];
    return (
      <Play
        testID="clues"
        at={`${r}-end`}
        dock={
          <Button icon="next" onPress={next} testID="next">
            {r + 1 >= total ? "See how you did" : "Next case"}
          </Button>
        }
        stage={<Told right={solved.correct} count={count} big={solved.gained > 0 ? `+${solved.gained}` : undefined} lead={solved.correct ? `${opened.length} ${opened.length === 1 ? "clue" : "clues"} used. It is` : "The answer is"} answer={answer} fire={r} />}
      >
        {!solved.correct && last ? <Row icon="cross" title={`You chose ${name(last)}`} sub={solved.whyNot} /> : null}
        <Say title="Why" text={solved.why ?? (solved.clinic ? solved.clinic.lesson : null)} testID="why" />
        {solved.clinic ? (
          <Say title="Think of these, in this order">
            <Known items={solved.clinic.list} />
            <Facts items={[{ icon: "message", text: `Ask next: ${solved.clinic.next}` }]} />
          </Say>
        ) : null}
        <Say title="The clues">
          <Lines items={all ?? opened} />
          {!all && opened.length < DET_CLUES ? (
            <Quiet
              onPress={() => void move(() => play<{ ok: true; clues: string[] }>("detective", "clues", game.token, r)).then((x) => x && setAll(x.clues))}
              testID="all-clues"
            >
              Show the other clues
            </Quiet>
          ) : null}
        </Say>
        {solved.correct && wrong.length === 0 ? null : <Facts items={comesBack} />}
        <AskAbout place={{ at: "case", page: TITLE, path: "/practice/detective", q: { key: questionKey("detective", round.clue), text: opened.join(" "), right: answer, pick: solved.correct ? answer : last ? name(last) : undefined } }} />
      </Play>
    );
  }

  const left = round.options.filter((o) => !wrong.includes(o));
  const can = opened.length < DET_CLUES;
  const canHint = !round.noHints && tips.length < DET_HINT_COST.length;
  return (
    <Play
      testID="clues"
      at={`${r}-${opened.length}`}
      dock={
        <Button off={pick ? false : "Choose an answer"} onPress={guess} testID="check">
          Check answer
        </Button>
      }
      stage={
        <Stage title={TITLE} count={count} more={ways.button}>
          <T v="lead">{`Clue ${opened.length} of ${DET_CLUES}`}</T>
          <Big testID="clue">{opened[opened.length - 1]!}</Big>
        </Stage>
      }
    >
      <Worth of={4} left={Math.max(worth > 0 ? 1 : 0, Math.ceil(worth / 10))} words={`${worth} points`} sub="for the right answer" />
      {round.picture && opened.length === 1 ? <Say title="The patient" text={round.picture} /> : null}
      <Known items={opened.slice(0, -1)} />
      {wrong.length ? <Row icon="cross" title={`Not ${name(wrong[wrong.length - 1]!)}`} sub={whyNot ?? "Here is one more clue."} testID="not-this" /> : null}
      {tips.length ? <Say title={tips.length > 1 ? "Your hints" : "Your hint"}>{tips.map((h, i) => <T key={i}>{h}</T>)}</Say> : null}
      <Fault text={mv.error} />
      {mv.error ? <Quiet icon="refresh" onPress={() => void start(run.family)} testID="new-round">Take new cases</Quiet> : null}
      <Beside min={8.6}>
      {can ? <Row icon="plus" title="Next clue" sub="Costs 10" onPress={() => void moreClue()} testID="next-clue" /> : null}
      {canHint ? <Row icon="info" title={tips.length ? "One more hint" : "A hint"} sub={DET_HINT_COST[tips.length] ? `Costs ${DET_HINT_COST[tips.length]}` : "Free"} onPress={() => void hint()} testID="hint" /> : null}
      </Beside>
      <Stack gap={8}>
        <Ask>What is it?</Ask>
        <Choices items={left.map(name)} on={pick ? left.indexOf(pick) : null} onChange={(i) => setPick(left[i]!)} testID="answer" />
      </Stack>
      {ways.panel}
    </Play>
  );
}
