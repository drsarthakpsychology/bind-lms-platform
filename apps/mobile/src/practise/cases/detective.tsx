import { questionKey } from "@/screens/doubts/place";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { Button, Label, Stone, T } from "@/ds";
import { presets } from "@/motion";
import { space } from "@/theme";
import { play, saveCase, useMove } from "../api";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, MoveError, StepStrip, Verdict } from "../frame";
import { AnswerRow, Story, Tag } from "../parts";
import { useReactions } from "../reactions";
import { ChangeTopic, usePlace } from "../topics";
import { DET_CLUES, DET_HINT_COST, DET_POINTS, DET_WRONG, type DetClinic, type DetDeal, type DetFamily, type DetGuess, type ProgressSnapshot } from "../types";
import { CaseFileCase } from "./casefile";

const TITLE = "Guess from clues";
const HOW = ["Read the clue and pick your answer. You can guess at any time.", "A right answer on clue one is 40 points, then 30, 20, 10.", "A wrong answer costs 5 points and opens the next clue.", "Up to 3 hints: the first is free, the next two cost 5 points each.", "Cases you have never done come first."];

type Solved = { gained: number; correct: boolean; answer: string; clinic?: DetClinic; why?: string; whyNot?: string };
type Done = { id: string; correct: boolean; name?: string };
/** A run left half way, in the shape the website saves it (src/components/learn/detective.tsx), so it goes on from either. */
type SavedRun = { family: DetFamily; game: DetDeal; r: number; opened: string[]; wrong: string[]; solved: Solved | null; score: number; answers: Done[]; tips?: string[] };
const RUN = "run";
const usable = (s: unknown): s is SavedRun => {
  const x = s as Partial<SavedRun> | null;
  return !!x && !!x.game && typeof x.game.token === "string" && Array.isArray(x.game.rounds) && Number.isInteger(x.r) && !!x.game.rounds[x.r!] && Array.isArray(x.opened) && x.opened.length > 0;
};
const freshRun = (family: DetFamily, game: DetDeal): SavedRun => ({ family, game, r: 0, opened: [game.rounds[0]!.clue], wrong: [], solved: null, score: 0, answers: [], tips: [] });
const lossOf = (tips: number) => DET_HINT_COST.slice(0, tips).reduce<number>((a, b) => a + b, 0);

/**
 * Guess from clues: a patient, a disorder or a medicine, one clue at a time.
 * It opens on a case: the run left half way, or a new one. The answer and the
 * clues not opened yet stay on the server.
 */
export function DetectiveCase() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const asked = (["patient", "disorder", "drug"] as const).find((f) => f === topic) ?? "all";
  const reduce = useReducedMotion();
  const mv = useMove();
  const { run: move } = mv;
  const react = useReactions();
  const place = usePlace("clues");
  const [files, setFiles] = React.useState(false);
  const [run, setRun] = React.useState<SavedRun | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  const [all, setAll] = React.useState<string[] | null>(null);
  const [over, setOver] = React.useState(false);
  /** The answer that was tapped and is on its way: it turns ink at once, before the server replies. */
  const [sent, setSent] = React.useState<string | null>(null);
  /** What the last wrong guess is, so it is clear why it does not fit. */
  const [whyNot, setWhyNot] = React.useState<string | null>(null);

  // The first case, as soon as the screen opens: carry on, or a new run.
  React.useEffect(() => {
    let live = true;
    void (async () => {
      const deal = play<DetDeal>("detective", "deal", asked, []);
      deal.catch(() => undefined);
      const saved = asked === "all" ? await play<ProgressSnapshot>("cases", "progress", "detective").then((p) => p.rows.find((x) => x.item === RUN)?.state, () => null) : null;
      try {
        const next = usable(saved) ? saved : freshRun(asked, await deal);
        if (live) setRun(next);
      } catch (e) {
        if (live) setFailed(e);
      }
    })();
    return () => {
      live = false;
    };
  }, [asked, tries]);

  // Keep the run's place once something is done in it.
  const begun = !!run && (run.r > 0 || run.opened.length > 1 || run.wrong.length > 0 || !!run.solved);
  React.useEffect(() => {
    if (run && begun && !over) saveCase("detective", RUN, run);
  }, [run, begun, over]);

  const start = async (family: DetFamily) => {
    react.reset();
    const d = await move(() => play<DetDeal>("detective", "deal", family, []));
    if (!d) return;
    setRun(freshRun(family, d));
    setAll(null);
    setOver(false);
    setWhyNot(null);
  };
  if (files) return <CaseFileCase onExit={() => setFiles(false)} />;
  if (!run) return failed ? <FrameError title={TITLE} web="/practice/detective" error={failed} onRetry={() => (setFailed(null), setTries((n) => n + 1))} /> : <FrameLoading title={TITLE} />;

  const { game, r, opened, wrong, solved, score } = run;
  const tips = run.tips ?? [];
  const round = game.rounds[r]!;
  if (over) {
    const right = run.answers.filter((a) => a.correct).length;
    const missed = run.answers.flatMap((a, i) => (a.correct ? [] : [{ clue: game.rounds[i]?.clue ?? "", name: a.name ?? a.id }]));
    return (
      <GameFrame testID="case-detective" title={TITLE} thumb={<EndThumb again={() => void start(run.family)} againLabel="New cases" />}>
        <EndPanel score={String(right)} scoreOf={`of ${run.answers.length}`} line="Named on the first guess" right={right} total={Math.max(1, run.answers.length)} stats={[{ label: "Points", value: String(score) }]}>
          {missed.length ? (
            <View style={{ gap: space[2] }}>
              <Label>Look at these again</Label>
              {missed.map((m, i) => (
                <Stone key={i}>
                  <View style={{ gap: space[1] }}>
                    <T v="small" tone="muted">
                      {m.clue}
                    </T>
                    <T v="bodyStrong">{m.name}</T>
                  </View>
                </Stone>
              ))}
            </View>
          ) : null}
        </EndPanel>
        <MoveError text={mv.error} />
      </GameFrame>
    );
  }

  const set = (change: Partial<SavedRun>) => setRun((x) => (x ? { ...x, ...change } : x));
  const name = (o: string) => round.names?.[round.options.indexOf(o)] ?? o;
  const loss = lossOf(tips.length);
  const worth = Math.max(0, DET_POINTS[opened.length - 1]! - wrong.length * DET_WRONG - loss);
  const guess = async (g: string) => {
    if (solved || mv.pending) return;
    const final = opened.length >= DET_CLUES;
    setSent(g);
    const res = await move(() => play<DetGuess>("detective", "guess", game.token, r, g, final));
    setSent(null);
    if (!res) return;
    setWhyNot(res.whyNot ?? null);
    react.answer(res.right, { partial: res.right && (wrong.length > 0 || tips.length >= 2) });
    if (res.answer !== null && (res.right || final)) {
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
    set({ wrong: [...wrong, g] });
    // A wrong guess opens the next clue. Clues are numbered from 1.
    const n = await move(() => play<{ ok: true; clue: string }>("detective", "clue", game.token, r, opened.length + 1));
    if (n) set({ wrong: [...wrong, g], opened: [...opened, n.clue] });
  };
  const moreClue = async () => {
    const n = await move(() => play<{ ok: true; clue: string }>("detective", "clue", game.token, r, opened.length + 1));
    if (n) set({ opened: [...opened, n.clue] });
  };
  const takeHint = async () => {
    const res = await move(() => play<{ ok: true; hint: string }>("detective", "hint", game.token, r, tips.length + 1));
    if (res) set({ tips: [...tips, res.hint] });
  };
  const showAll = async () => {
    const res = await move(() => play<{ ok: true; clues: string[] }>("detective", "clues", game.token, r));
    if (res) setAll(res.clues);
  };
  const next = () => {
    setAll(null);
    setWhyNot(null);
    if (r + 1 >= game.rounds.length) {
      saveCase("detective", RUN, null);
      setOver(true);
      return;
    }
    set({ r: r + 1, opened: [game.rounds[r + 1]!.clue], wrong: [], solved: null, tips: [] });
  };

  const mark = game.marks?.[r];
  const canHint = !solved && !round.noHints && tips.length < DET_HINT_COST.length;
  // A lost line after a wrong guess: the clue it earned is one tap away.
  const owed = !solved && opened.length < DET_CLUES && wrong.length >= opened.length;
  const hud = (
    <View style={{ gap: space[1] }}>
      <StepStrip at={r} total={game.rounds.length} marks={run.answers.map((a) => (a.correct ? "ok" : "miss"))} />
      <HudLine left={solved ? `Case ${r + 1} of ${game.rounds.length}` : `Clue ${opened.length} of ${DET_CLUES} · ${worth} to win`} right={<ChangeTopic place={place} at={run.family} onPick={(f) => void start(f as DetFamily)} extra={[{ id: "file", label: "A full case file", line: "Open the documents you choose, then name it.", onPress: () => setFiles(true) }]} />} />
    </View>
  );
  const why = solved ? [solved.why, !solved.correct && solved.whyNot ? `**Why not ${name(wrong[wrong.length - 1] ?? "")}?** ${solved.whyNot}` : null, solved.clinic ? `**What to think of, in order:** ${solved.clinic.list.join(", then ")}.` : null, solved.clinic ? `**What to ask next:** ${solved.clinic.next}` : null].filter(Boolean).join("\n\n") : null;
  return (
    <GameFrame testID="case-detective" title={TITLE} howTo={HOW} score={String(score)} scoreLabel="Points" hud={hud} scrollKey={r} thumb={solved ? <Button label={r + 1 >= game.rounds.length ? "See how you did" : "Next case"} onPress={next} testID="detective-next" /> : undefined}>
      {mark === "new" || mark === "week" ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
          <Tag tag={mark} />
          <T v="caption" tone="muted">
            {mark === "new" ? "New case" : "This week"}
          </T>
        </View>
      ) : null}
      {round.picture ? (
        <Story kicker="The patient">
          <T v="reading" testID="detective-picture">
            {round.picture}
          </T>
        </Story>
      ) : null}
      <View style={{ gap: space[3] }}>
        {(all ?? opened).map((cl, k) => (
          <Animated.View key={`${r}-${k}`} entering={reduce || k === 0 ? undefined : presets.rise()} style={{ flexDirection: "row", gap: space[3], opacity: all && k >= opened.length ? 0.6 : 1 }}>
            <T v="score" style={{ width: 20 }} num>
              {k + 1}
            </T>
            <T v="reading" style={{ flex: 1 }}>
              {cl}
            </T>
          </Animated.View>
        ))}
      </View>
      {!solved && wrong.length && whyNot ? (
        <T v="small" tone="muted" testID="detective-whynot" accessibilityLiveRegion="polite">
          {`Not ${name(wrong[wrong.length - 1]!)}. ${whyNot}`}
        </T>
      ) : null}
      <View style={{ gap: space[3] }}>
        {round.options.map((o, j) => (
          <AnswerRow key={`${r}-${o}`} index={j} text={name(o)} testID={`detective-option-${j}`} disabled={!!solved || wrong.includes(o) || mv.pending} state={solved ? (o === solved.answer ? "right" : wrong.includes(o) ? "wrong" : "dim") : wrong.includes(o) ? "wrong" : sent === o ? "picked" : "idle"} onPress={() => void guess(o)} />
        ))}
      </View>
      {tips.length ? (
        <Story kicker="Hints">
          <View style={{ gap: space[2] }}>
            {tips.map((h, k) => (
              <T key={k} testID={`detective-hint-${k + 1}`}>{`${k + 1}. ${h}`}</T>
            ))}
          </View>
        </Story>
      ) : null}
      {owed && !mv.pending ? <Button kind="text" label="Open the next clue" onPress={() => void moreClue()} testID="detective-clue" /> : null}
      {canHint ? <Button kind="text" label={tips.length ? `Another hint: minus ${DET_HINT_COST[tips.length]}` : "Show a hint"} onPress={() => void takeHint()} disabled={mv.pending} testID="detective-hint" /> : null}
      <MoveError text={mv.error} />
      {solved ? <Verdict right={solved.correct} title={solved.correct ? `Right, +${solved.gained}` : `Not this time. It is ${name(solved.answer)}`} why={why} seed={r} ask={{ at: "case", page: "Guess from clues", path: "/practice/detective", q: { key: questionKey("detective", round.clue), text: opened.join(" "), right: name(solved.answer), pick: solved.correct ? name(solved.answer) : wrong.length ? name(wrong[wrong.length - 1]!) : undefined } }} /> : null}
      {solved && !all && opened.length < DET_CLUES ? <Button kind="text" label="Show the other clues" onPress={() => void showAll()} testID="detective-all" /> : null}
    </GameFrame>
  );
}
