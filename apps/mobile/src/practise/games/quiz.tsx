import { AskHere } from "@/screens/doubts/ask-here";
import { questionKey } from "@/screens/doubts/place";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { pushOnce } from "@/api/prefetch";
import { Button, Label, QuietEmpty, Row, RowList, Stone, T } from "@/ds";
import { Swap } from "@/motion";
import { openTarget } from "@/nav/targets";
import { Rich } from "@/study/rich";
import { layout, space, useTheme } from "@/theme";
import type { AppTarget } from "@/api/contract";
import { SochSpot } from "@/soch";
import { aboutOf } from "@/soch/places";
import { play, readQuery, useMove } from "../api";
import type { PractiseHubData } from "../contract";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, MoveError, StepStrip } from "../frame";
import { AnswerRow, Story } from "../parts";
import { QuestionBody } from "../prep/set";
import { useReactions } from "../reactions";
import { sayOnIos } from "../say";
import { ChangeTopic, OneTopic, usePlace } from "../topics";
import type { QuizAnswer, QuizDeal, QuizEnd, QuizReveal, QuizView, StudyChoice } from "../types";

/** What is due but is more than one question: a module re-test, a patient to try again. */
type Also = { title: string; why: string; target: AppTarget };
type Mode = "quiz" | "revise";
type Round = { token: string; total: number; topic: string; q: QuizView };
const TITLE: Record<Mode, string> = { quiz: "Quick quiz", revise: "Revise today" };

const roundOf = (d: QuizDeal): Round | null => ("empty" in d ? null : { token: d.token, total: d.total, topic: d.topic, q: d.question });

export function QuizGame() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  return <QuickRound mode="quiz" from={typeof topic === "string" && topic ? topic : "all"} />;
}
export function ReviseGame() {
  return <QuickRound mode="revise" from="all" />;
}

/**
 * One round of ten, for Quick quiz and Revise today. It opens on the first
 * question. A tap answers at once: the choice holds ink, then the server's
 * mark lands on it, with why under the answer it belongs to, and the next
 * question is already here. Nothing is graded on the phone.
 */
function QuickRound({ mode, from }: { mode: Mode; from: string }) {
  const c = useTheme();
  const mv = useMove();
  const { run } = mv;
  const react = useReactions("quiz");
  /** Every question of this round, so a heavy one keeps Soch away from its end too. */
  const [asked, setAsked] = React.useState("");
  const place = usePlace("quiz");
  const qc = useQueryClient();
  const [round, setRound] = React.useState<Round | null>(null);
  const [empty, setEmpty] = React.useState(false);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [study, setStudy] = React.useState<StudyChoice[]>([]);
  const [topic, setTopic] = React.useState(from);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<QuizReveal | null>(null);
  const [ahead, setAhead] = React.useState<{ token: string; q: QuizView | null; end?: QuizEnd } | null>(null);
  const [end, setEnd] = React.useState<QuizEnd | null>(null);
  const [marks, setMarks] = React.useState<("ok" | "miss")[]>([]);
  /** The next round, asked for as soon as this one ends, so "Next round" opens at once. */
  const waiting = React.useRef<Promise<QuizDeal | null> | null>(null);
  const also = useAlso(mode === "revise");

  const ask = React.useCallback((t: string, more?: boolean) => play<QuizDeal>(mode, "deal", { mode, topic: t, ...(more ? { more: true } : {}) }), [mode]);
  const show = React.useCallback((d: QuizDeal) => {
    setFailed(null);
    setPicked(null);
    setReveal(null);
    setAhead(null);
    setEnd(null);
    setMarks([]);
    setAsked("");
    setEmpty("empty" in d);
    setRound(roundOf(d));
    if (d.study) setStudy(d.study);
  }, []);
  const start = async (t: string, opts: { more?: boolean; ready?: boolean } = {}) => {
    react.reset();
    const d = await run(async () => (opts.ready && (await waiting.current)) || ask(t, opts.more));
    waiting.current = null;
    if (!d) return;
    setTopic(t);
    show(d);
  };
  // The first question, as soon as the screen opens (again after Try again).
  const [tries, setTries] = React.useState(0);
  React.useEffect(() => {
    let live = true;
    ask(from).then(
      (d) => live && show(d),
      (e: unknown) => live && setFailed(e),
    );
    return () => {
      live = false;
    };
  }, [ask, from, show, tries]);
  // Leaving: what is due and what is done today changed on the server.
  React.useEffect(() => () => void qc.invalidateQueries({ queryKey: readQuery<PractiseHubData>("/practise").queryKey }), [qc]);

  const choose = async (k: number) => {
    if (!round || picked !== null || mv.pending) return;
    setPicked(k);
    const r = await run(() =>
      play<QuizAnswer>(mode, "answer", { token: round.token, n: round.q.n, pick: k, mode }).catch((e: unknown) => {
        // This round can take no more answers: the way on is a new one.
        if (e instanceof ApiFailure && e.details?.ended === true) setRound(null);
        throw e;
      }),
    );
    if (!r) return setPicked(null);
    const v = r.reveal;
    setPicked(v.picked);
    setReveal(v);
    setAhead({ token: r.token, q: r.next, end: r.end });
    setMarks((m) => [...m, v.correct ? "ok" : "miss"]);
    setAsked((a) => aboutOf(a, round.q));
    react.answer(v.correct, { about: aboutOf(round.q) });
    sayOnIos(v.correct ? `Right. ${v.why}` : `Not quite. The answer is ${round.q.options[v.answer]}. ${v.whyNot ?? ""} ${v.why}`);
    if (r.end) waiting.current = ask(topic).catch(() => null);
  };
  const next = () => {
    if (!round || !ahead) return;
    setPicked(null);
    setReveal(null);
    setAhead(null);
    if (ahead.q) setRound({ ...round, token: ahead.token, q: ahead.q });
    else if (ahead.end) setEnd(ahead.end);
  };

  const title = TITLE[mode];
  const testID = mode === "quiz" ? "game-quiz" : "game-revise";
  const change = mode === "quiz" ? <ChangeTopic place={place} at={topic} onPick={(t) => void start(t)} extraTitle="Other ways to play" /> : <OneTopic choices={study} at={topic} onPick={(t) => void start(t)} />;
  const note = study.find((x) => x.id === topic)?.note;
  const rest = also.length ? (
    <View style={{ gap: space[2] }}>
      <Label>Also due</Label>
      <RowList>
        {also.map((x) => (
          <Row key={x.title} title={x.title} meta={x.why} onPress={() => openTarget(x.target)} />
        ))}
      </RowList>
    </View>
  ) : null;

  if (end)
    return (
      <GameFrame testID={testID} title={title} thumb={<EndThumb again={() => void start(topic, { ready: true })} againLabel={mode === "revise" ? "Next ones" : "Next round"} />}>
        <EndPanel soch={{ round: "quiz", about: aboutOf(topic, asked), beside: aboutOf(end.missed) }} score={String(end.right)} scoreOf={`of ${end.total}`} line={end.right === end.total ? "Every one right" : "right"} right={end.right} total={Math.max(1, end.total)}>
          {end.missed.length ? (
            <View style={{ gap: space[2] }} testID="quiz-missed">
              <Label>Look at these again</Label>
              {end.missed.map((m, i) => (
                <Stone key={i}>
                  <View style={{ gap: space[1] }}>
                    <Rich text={m.prompt} v="small" tone="muted" />
                    <Rich text={m.answer} v="bodyStrong" />
                  </View>
                </Stone>
              ))}
            </View>
          ) : null}
          {rest}
          <MoveError text={mv.error} />
        </EndPanel>
      </GameFrame>
    );

  if (!round) {
    if (failed) return <FrameError title={title} error={failed} web={mode === "quiz" ? "/games/quiz" : "/revise"} onRetry={() => (setFailed(null), setTries((n) => n + 1))} />;
    if (!empty && !mv.error) return <FrameLoading title={title} />;
    return (
      <GameFrame testID={testID} title={title} thumb={<Button label={empty ? "Practise my weak topics" : "New round"} busy={mv.pending} onPress={() => void start(topic, { more: empty })} testID="quiz-more" />}>
        {empty ? <QuietEmpty art={<SochSpot place="clear" size={88} />} title="Nothing is due today" body="Questions you miss come back here when it is time." testID="quiz-empty" /> : null}
        {/* The button is made for the blue header; here it stands on its own blue strip. */}
        {empty && mode === "revise" ? <View style={{ alignSelf: "flex-start", borderRadius: layout.radius, backgroundColor: c.field }}>{change}</View> : null}
        {rest}
        <MoveError text={mv.error} />
      </GameFrame>
    );
  }

  const q = round.q;
  const last = !!ahead && !ahead.q;
  const hud = (
    <View style={{ gap: space[1] }}>
      <StepStrip at={q.n} total={round.total} marks={marks} />
      <HudLine left={`${q.topic}${q.again ? " · you missed this one before" : ""}`} right={change} />
    </View>
  );
  return (
    <GameFrame testID={testID} title={title} hud={hud} scrollKey={`${topic}-${q.n}`} thumb={reveal ? <Button label={last ? "See how you did" : "Next"} onPress={next} testID="quiz-next" /> : undefined}>
      {note ? <Button kind="text" full={false} label="Open the one page summary" onPress={() => pushOnce(`/notes/${encodeURIComponent(note)}`)} testID="quiz-summary" /> : null}
      <Swap k={q.n} style={{ gap: space[4] }}>
        {q.exam ? (
          <QuestionBody q={q.exam} />
        ) : (
          <>
            {q.case ? (
              <Story>
                <Rich text={q.case} v="reading" />
              </Story>
            ) : null}
            {q.lines?.length ? (
              <Story kicker="Prescription">
                {q.lines.map((l) => (
                  <T key={l} v="bodyStrong">
                    {l}
                  </T>
                ))}
              </Story>
            ) : null}
            <Rich text={q.prompt} v="h3" />
          </>
        )}
        <View style={{ gap: space[3] }} accessibilityRole="radiogroup" accessibilityLabel="Answers">
          {q.options.map((o, k) => (
            <AnswerRow
              key={`${q.n}-${k}`}
              index={k}
              text={o}
              testID={`quiz-option-${k}`}
              disabled={picked !== null}
              state={reveal ? (k === reveal.answer ? "right" : k === picked ? "wrong" : "dim") : k === picked ? "picked" : "idle"}
              // Why sits under the answer it is about: their own choice, and the right one.
              note={!reveal ? null : k === reveal.answer ? reveal.why : k === picked ? (reveal.whyNot ?? null) : null}
              onPress={() => void choose(k)}
            />
          ))}
        </View>
        {reveal ? <AskHere key={q.n} place={{ at: "quiz", page: "Quick quiz", part: q.topic, path: mode === "quiz" ? "/games/quiz" : "/practise", q: { key: questionKey("quiz", `${q.case ?? ""} ${q.prompt}`), text: [q.case, q.prompt].filter(Boolean).join(" "), right: q.options[reveal.answer], pick: q.options[reveal.picked] } }} /> : null}
        {reveal?.learn ? <Button kind="text" label={reveal.learn.label} onPress={() => openTarget({ screen: "unknown", web: reveal.learn!.href })} testID="quiz-learn" /> : null}
        <MoveError text={mv.error} />
      </Swap>
    </GameFrame>
  );
}

const NONE: Also[] = [];
function useAlso(on: boolean): Also[] {
  const [rows, setRows] = React.useState<Also[]>(NONE);
  React.useEffect(() => {
    if (!on) return;
    let live = true;
    // Quiet when it does not load: the questions are what this screen is for.
    play<{ rows: Also[] }>("revise", "also").then(
      (d) => live && setRows(d.rows),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [on]);
  return rows;
}
