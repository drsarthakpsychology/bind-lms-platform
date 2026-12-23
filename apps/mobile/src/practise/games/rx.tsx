
import * as React from "react";
import { pushOnce } from "@/api/prefetch";
import { View } from "react-native";

import { Button, Row, RowList, Section, T } from "@/ds";
import { Swap } from "@/motion";
import { space } from "@/theme";
import { play, useMove } from "../api";
import { EndPanel, EndThumb, GameFrame, HudLine, Lives, MoveError, StartScreen, StepStrip, Verdict } from "../frame";
import { Story, AnswerRow } from "../parts";
import { useReactions } from "../reactions";
import { RX_LIVES, RX_STEPS, rxPoints, type RxAnswered, type RxCase, type RxDeal, type RxMode, type RxPick } from "../types";

const HOW = ["Each case is one medicine: name the chain, find what explains a side effect, spot a risky mix, or check a prescription.", "A chain has four steps: class, how it works, a known side effect, what to check.", "A case that is mostly wrong costs a life. Three lives.", "Every answer card links to the medicine's page, with **How it works** at the end."];
const MODES: { id: RxMode; name: string; line: string }[] = [
  { id: "mixed", name: "Mixed", line: "All four kinds of case" },
  { id: "chain", name: "Chains", line: "Class, mechanism, side effect, check" },
  { id: "mystery", name: "Side effect mysteries", line: "Which action explains it?" },
  { id: "puzzle", name: "Risky mixes", line: "Two medicines together" },
  { id: "review", name: "Check the prescription", line: "Spot what to raise with the psychiatrist" },
];

const howItWorks = (id: string) => pushOnce(`/medicine/${encodeURIComponent(id)}?section=how-it-works`);

/** Rx Detective: medicines, receptors and risky mixes. Each pick is checked on the server. */
export function RxGame() {
  const mv = useMove();
  const react = useReactions();
  const [mode, setMode] = React.useState<RxMode>("mixed");
  const [run, setRun] = React.useState<{ token: string; cases: RxCase[] } | null>(null);
  const [i, setI] = React.useState(0);
  const [stepMarks, setStepMarks] = React.useState<{ chosen: string; right: boolean; correct: string }[]>([]);
  const [answered, setAnswered] = React.useState<RxAnswered | null>(null);
  const [chosenId, setChosenId] = React.useState<string | null>(null);
  const [lives, setLives] = React.useState(RX_LIVES);
  const [score, setScore] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [log, setLog] = React.useState<{ title: string; ok: boolean; page: { id: string; name: string } | null }[]>([]);
  const [over, setOver] = React.useState<{ xp: number | null } | null>(null);

  const start = async () => {
    mv.reset();
    react.reset();
    const r = await mv.run(() => play<RxDeal>("rx", "deal", mode));
    if (!r) return;
    setRun({ token: r.token, cases: r.cases });
    setI(0);
    setStepMarks([]);
    setAnswered(null);
    setLives(RX_LIVES);
    setScore(0);
    setStreak(0);
    setLog([]);
    setOver(null);
  };
  const finish = async (token: string) => {
    const r = await mv.run(() => play<{ ok: true; xp: number }>("rx", "finish", token));
    // No reply (the line dropped): the round still ends, without claiming an XP number nobody sent.
    setOver({ xp: r ? r.xp : null });
  };

  if (!run) return <StartScreen testID="rx-start" title="Rx Detective" line="Medicines, receptors and risky mixes. Three lives." howTo={HOW} choiceLabel="Cases" choices={MODES} choice={mode} onChoice={setMode} onPlay={() => void start()} busy={mv.pending} error={mv.error} />;

  const cs = run.cases[i];
  if (over || !cs) {
    const right = log.filter((l) => l.ok).length;
    return (
      <GameFrame testID="game-rx" title="Rx Detective" thumb={<EndThumb again={() => void start()} />}>
        <EndPanel score={String(score)} line={lives > 0 ? "Every case done." : "Out of lives."} right={right} total={Math.max(1, log.length)} stats={[{ label: "Right", value: `${right}/${log.length}` }, ...(typeof over?.xp === "number" ? [{ label: "XP", value: `+${over.xp}` }] : [])]}>
          {over && over.xp === null ? (
            <View style={{ gap: space[2] }}>
              <T v="small" tone="muted" testID="rx-unsaved">
                This round has not reached the server yet. Check your internet.
              </T>
              <Button kind="quiet" label="Send it again" busy={mv.pending} onPress={() => finish(run.token)} testID="rx-resend" />
            </View>
          ) : null}
          <Section title="Look again">
            <RowList>
              {log.map((l, k) => (
                <Row key={k} title={l.title} meta={l.ok ? "Right" : l.page ? `Missed · How ${l.page.name} works` : "Missed"} onPress={l.page ? () => howItWorks(l.page!.id) : undefined} />
              ))}
            </RowList>
          </Section>
        </EndPanel>
      </GameFrame>
    );
  }

  const pick = async (value: string) => {
    if (answered || mv.pending) return;
    const r = await mv.run(() => play<RxPick>("rx", "pick", { token: run.token, value }));
    if (!r) return;
    setRun({ ...run, token: r.token });
    if (r.step) {
      setStepMarks((m) => [...m, { chosen: value, right: r.step!.right, correct: r.step!.correct }]);
      react.answer(r.step.right);
      return;
    }
    if (!r.answered) return;
    const a = r.answered;
    const s = a.graded.score;
    setAnswered(a);
    setChosenId(value);
    setScore((x) => x + rxPoints(s, streak));
    setStreak((x) => (s >= 0.999 ? x + 1 : 0));
    react.answer(s >= 0.999, { partial: s > 0 && s < 0.999 });
    if (cs.kind === "chain") setStepMarks((m) => [...m, { chosen: value, right: a.graded.parts.at(-1)?.ok ?? false, correct: a.graded.parts.at(-1)?.correct ?? "" }]);
    if (s < 0.5) setLives((l) => l - 1);
    setLog((l) => [...l, { title: cs.title === "Name the chain" && cs.kind === "chain" ? cs.name : cs.title, ok: s >= 0.5, page: a.pages[0] ?? null }]);
  };
  const next = () => {
    if (lives <= 0 || i + 1 >= run.cases.length) {
      void finish(run.token);
      return;
    }
    setI(i + 1);
    setStepMarks([]);
    setAnswered(null);
  };

  // The chain's current step: the answer to the last step is shown before the next one opens.
  const chainAt = cs.kind === "chain" ? stepMarks.length : 0;
  const options: { id: string; label: string }[] = cs.kind === "chain" ? (cs.steps[Math.min(chainAt, cs.steps.length - 1)] ?? []).map((o) => ({ id: o, label: o })) : cs.options;
  const stateOf = (id: string): "idle" | "right" | "wrong" | "dim" => {
    if (cs.kind === "chain") return "idle";
    if (!answered) return "idle";
    // Option ids, never labels: `answer` is the right option's id, `chosenId` the one sent.
    return id === answered.answer ? "right" : id === chosenId ? "wrong" : "dim";
  };
  const hud = (
    <View style={{ gap: space[2] }}>
      <StepStrip at={i} total={run.cases.length} marks={log.map((l) => (l.ok ? "ok" : "miss"))} />
      <HudLine left={`Case ${i + 1} of ${run.cases.length}`} right={<Lives left={lives} total={RX_LIVES} />} />
    </View>
  );
  const page = answered?.pages[0];
  return (
    <GameFrame testID="game-rx" title="Rx Detective" howTo={HOW} score={String(score)} hud={hud} confirmLeave scrollKey={i} thumb={answered ? <Button label={lives <= 0 || i + 1 >= run.cases.length ? "See my score" : "Next case"} onPress={next} testID="rx-next" /> : undefined}>
      <Swap k={i} style={{ gap: space[4] }}>
        <T v="label" tone="muted">
          {cs.title}
        </T>
        {cs.kind === "chain" ? (
          <View style={{ gap: space[1] }}>
            <T v="h1">{cs.name}</T>
            {cs.brands.length ? (
              <T v="small" tone="muted">
                Brands: {cs.brands.join(", ")}
              </T>
            ) : null}
          </View>
        ) : cs.kind === "mystery" ? (
          <Story kicker={cs.who}>
            <T v="reading">{cs.story}</T>
            <T v="bodyStrong">
              Medicine: {cs.drug}
              {cs.brand ? ` (${cs.brand})` : ""}
            </T>
            {cs.clues.map((cl, k) => (
              <T key={k} v="small" tone="muted">
                · {cl}
              </T>
            ))}
          </Story>
        ) : cs.kind === "puzzle" ? (
          <Story kicker={`${cs.a} + ${cs.b}`}>
            <T v="reading">{cs.story}</T>
          </Story>
        ) : (
          <Story kicker={cs.who}>
            <T v="reading">{cs.story}</T>
            <View style={{ gap: 2, marginTop: space[2] }}>
              {cs.rx.map((x, k) => (
                <T key={k} v="bodyStrong">
                  Rx {x}
                </T>
              ))}
            </View>
          </Story>
        )}
        {cs.kind === "chain" ? (
          <View style={{ gap: space[3] }}>
            <StepStrip at={chainAt} total={RX_STEPS.length} marks={stepMarks.map((m) => (m.right ? "ok" : "miss"))} />
            {stepMarks.map((m, k) => (
              <View key={k} style={{ gap: 2 }}>
                <T v="label" tone="muted">
                  {RX_STEPS[k]!.label}
                </T>
                <T v="bodyStrong" tone={m.right ? "ink" : "danger"}>
                  {m.right ? `${m.correct}. Right.` : `${m.chosen}: no. It is ${m.correct}.`}
                </T>
              </View>
            ))}
            {!answered ? <T v="h3">{RX_STEPS[Math.min(chainAt, 3)]!.ask}</T> : null}
          </View>
        ) : (
          <T v="h3">{cs.kind === "mystery" ? "Which action explains it?" : cs.kind === "puzzle" ? "What is going on?" : "What would you raise with the psychiatrist?"}</T>
        )}
        {cs.kind !== "chain" || !answered ? (
          <View style={{ gap: space[3] }}>
            {options.map((o, j) => (
              <AnswerRow key={`${chainAt}-${o.id}`} index={j} text={o.label} testID={`rx-option-${j}`} disabled={!!answered || mv.pending} sending={mv.pending} state={stateOf(o.id)} onPress={() => void pick(o.id)} />
            ))}
          </View>
        ) : null}
        <MoveError text={mv.error} />
        {answered ? (
          <Verdict
            right={answered.graded.score >= 0.5}
            partial={answered.graded.score > 0 && answered.graded.score < 1}
            title={answered.graded.score >= 0.999 ? undefined : answered.graded.score >= 0.5 ? "Partly right." : undefined}
            why={revealLine(answered)}
            seed={i}
            learn={page ? { label: answered.graded.score < 0.999 ? `See how ${page.name} works` : `Open ${page.name}`, onPress: () => howItWorks(page.id) } : null}
          />
        ) : null}
      </Swap>
    </GameFrame>
  );
}

function revealLine(a: RxAnswered): string {
  const r = a.reveal;
  switch (r.kind) {
    case "chain":
      return `${r.line} Dose: ${r.dose}.${r.level ? ` Blood level: ${r.level}.` : ""}`;
    case "mystery":
      return `**${r.label}.** ${r.why}${r.not ? ` ${r.not}` : ""}`;
    case "puzzle":
      return `**${r.label}.** ${r.why}${r.not ? ` ${r.not}` : ""}`;
    case "review":
      return `**${r.answer}.** ${r.why} ${r.not}`;
  }
}
