import { useQueryClient } from "@tanstack/react-query";
import { AskHere } from "@/screens/doubts/ask-here";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { SmartPayout, SmartPlay } from "@/api/contract";
import { Button, Label, QuietEmpty, Row, RowList, Stone, T } from "@/ds";
import { Swap } from "@/motion";
import { Rich } from "@/study/rich";
import { space } from "@/theme";
import { aboutOf } from "@/soch/places";
import { useMove } from "../api";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, MoveError, StepStrip } from "../frame";
import { VerdictSheet } from "../player/parts";
import { useReactions } from "../reactions";
import { answerOf, EMPTY_DRAFT, SmartItemView, type Draft } from "./smart-items";
import { smartCalls, smartKeys, useSmartPlay, withRetry } from "./smart-api";

/**
 * One Study lesson's quiz (/prep/smart/play?lesson=…), the same as the
 * website's. Every answer is checked on the server.
 */

/* ------------------------------------------------------------ the end of a round */

const stars = (n: number) => `${"★".repeat(n)}${"☆".repeat(Math.max(0, 3 - n))}`;

function PayoutPanel({ p, title, right, total, about, children }: { /** What the round was about: Soch may close it. */ about?: string; p: SmartPayout; title: string; right: number; total: number; children?: React.ReactNode }) {
  return (
    <EndPanel
      soch={{ round: "lesson", about }}
      kicker={`${title} done`}
      score={`${p.stars}`}
      scoreOf="of 3 stars"
      right={right}
      total={total}
      line={p.goalHit ? "Daily goal done. Well done." : undefined}
      stats={[
        { label: "XP", value: `+${p.xp}` },
        { label: "Streak", value: `${p.streak.count} ${p.streak.count === 1 ? "day" : "days"}` },
        { label: "Level", value: String(p.level.level) },
      ]}
    >
      <View style={{ gap: space[3] }} testID="smart-payout">
        <T v="h2" accessibilityLabel={`${p.stars} of 3 stars`}>
          {stars(p.stars)}
        </T>
        <RowList>
          {p.lines.map((l) => (
            <Row key={l.label} title={l.label} trailing={`+${l.xp}`} chevron={false} />
          ))}
        </RowList>
        {p.levelUp ? (
          <Stone>
            <T v="label" tone="muted">
              Level up
            </T>
            <T v="h3">{`Level ${p.levelUp.to}: ${p.levelUp.title}`}</T>
          </Stone>
        ) : null}
        {p.newBadges.length ? (
          <View style={{ gap: space[2] }}>
            <Label>{p.newBadges.length > 1 ? "New badges" : "New badge"}</Label>
            {p.newBadges.map((b) => (
              <Row key={b.id} title={`${b.icon} ${b.title}`} chevron={false} />
            ))}
          </View>
        ) : null}
        <T v="small" tone="muted">
          {`Level ${p.level.level}, ${p.level.title}${p.level.nextTitle && p.level.toNext ? `. ${p.level.toNext} XP to ${p.level.nextTitle}` : ""}${p.streak.usedFreeze ? ". A streak freeze was used." : ""}`}
        </T>
        {children}
      </View>
    </EndPanel>
  );
}

/* ------------------------------------------------------------ the lesson */

const HOW_PLAY = ["Answer, then press **Check**.", "A question you miss comes back once at the end."];

/** /prep/smart/play?lesson=… */
export function SmartPlayScreen() {
  const p = useLocalSearchParams<{ lesson?: string }>();
  const id = typeof p.lesson === "string" ? p.lesson : "";
  const [run, setRun] = React.useState(0);
  return <PlayRun key={`${id}:${run}`} id={id} run={run} again={() => setRun((n) => n + 1)} />;
}

type Verdict = { correct: boolean; answer: string; why: string; clinician: string; groups?: Record<string, 0 | 1> };

function PlayRun({ id, run, again }: { id: string; run: number; again: () => void }) {
  const q = useSmartPlay(id, run);
  const qc = useQueryClient();
  const mv = useMove();
  const react = useReactions("lesson");
  const [queue, setQueue] = React.useState<SmartPlay["items"] | null>(null);
  const [total, setTotal] = React.useState(0);
  const [retried, setRetried] = React.useState<string[]>([]);
  const [i, setI] = React.useState(0);
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT);
  const [verdict, setVerdict] = React.useState<Verdict | null>(null);
  const [open, setOpen] = React.useState(false);
  const [marks, setMarks] = React.useState<("ok" | "miss" | null)[]>([]);
  const [combo, setCombo] = React.useState(0);
  const receipts = React.useRef<string[]>([]);
  const [result, setResult] = React.useState<{ payout: SmartPayout; right: number } | null>(null);
  const d = q.data;
  if (d && !queue) {
    setQueue(d.items);
    setTotal(d.items.length);
  }
  const title = d?.title ?? "Quiz";
  if (q.error && !d) return <FrameError title={title} web={`/prep/smart/play?lesson=${encodeURIComponent(id)}`} error={q.error} onRetry={() => void q.refetch()} />;
  if (!d || !queue) return <FrameLoading title={title} />;

  if (!queue.length) {
    return (
      <GameFrame testID="smart-play" title={title}>
        <QuietEmpty sketch="tick" title="This lesson has no questions yet" testID="smart-play-empty" />
      </GameFrame>
    );
  }

  if (result) {
    const firstMarks = marks.slice(0, total);
    return (
      <GameFrame testID="smart-play" title={title} thumb={<EndThumb again={again} againLabel="Practise again" />}>
        <PayoutPanel p={result.payout} title={title} right={firstMarks.filter((m) => m === "ok").length} total={total} about={aboutOf(title, queue)} />
      </GameFrame>
    );
  }

  const item = queue[i]!;
  const isRetry = i >= total;
  const last = i + 1 >= queue.length;
  const ans = answerOf(item, draft);

  const check = async () => {
    if (!ans || verdict) return;
    const r = await mv.run(() => smartCalls.check(id, d.run, item.id, ans));
    if (!r) return;
    receipts.current.push(r.receipt);
    react.answer(r.correct, { about: aboutOf(id, item) });
    setCombo((c) => (r.correct ? c + 1 : 0));
    if (!isRetry) setMarks((m) => [...m, r.correct ? "ok" : "miss"]);
    if (!r.correct && !isRetry) {
      const nx = withRetry(queue, item, retried);
      setQueue(nx.queue);
      setRetried(nx.retried);
    }
    setVerdict({ correct: r.correct, answer: r.answer, why: r.student, clinician: r.clinician, groups: r.groups });
    setOpen(true);
  };
  const next = async () => {
    setOpen(false);
    if (i + 1 < queue.length) {
      setVerdict(null);
      setDraft(EMPTY_DRAFT);
      setI(i + 1);
      return;
    }
    const r = await mv.run(() => smartCalls.finish(id, d.run, receipts.current));
    if (!r) return;
    void qc.invalidateQueries({ queryKey: smartKeys.quizzes });
    setResult({ payout: r.payout, right: marks.filter((m) => m === "ok").length });
  };
  const nextLabel = last ? "Finish" : "Continue";
  const hud = (
    <View style={{ gap: space[2] }}>
      <StepStrip at={Math.min(i, total - 1)} total={total} marks={marks} />
      <HudLine left={isRetry ? "One more go at this" : `${Math.min(i + 1, total)} of ${total}`} />
    </View>
  );
  return (
    <GameFrame
      testID="smart-play"
      title={title}
      howTo={HOW_PLAY}
      score={combo >= 3 ? `${combo}` : undefined}
      scoreLabel="In a row"
      hud={hud}
      confirmLeave={i > 0 || !!verdict}
      scrollKey={`${item.id}-${i}`}
      thumb={verdict ? (open ? null : <Button label={nextLabel} busy={mv.pending} onPress={() => next()} testID="smart-next" />) : <Button label="Check" disabled={!ans} busy={mv.pending} onPress={() => check()} testID="smart-check" />}
      over={
        verdict ? (
          <VerdictSheet
            open={open}
            tone={verdict.correct ? "right" : "wrong"}
            title={verdict.correct ? (combo >= 3 && combo % 3 === 0 ? "On a roll" : "Spot on") : "Not quite"}
            why={verdict.correct ? verdict.why : `Answer: ${verdict.answer}\n\n${verdict.why}`}
            action={{ label: nextLabel, onPress: () => void next(), testID: "smart-next" }}
            secondary={{ label: "See it again", onPress: () => setOpen(false), testID: "smart-why" }}
          />
        ) : null
      }
    >
      <Swap k={`${item.id}-${i}`} style={{ gap: space[4] }}>
        <SmartItemView item={item} draft={draft} onDraft={setDraft} locked={!!verdict || mv.pending} verdict={verdict ? { correct: verdict.correct, answer: verdict.answer, groups: verdict.groups } : null} />
        {verdict ? (
          <Stone style={{ gap: space[2] }} testID="smart-feedback">
            {!verdict.correct ? <Rich text={`**Answer:** ${verdict.answer}`} v="small" /> : null}
            <Rich text={verdict.why} v="small" />
            <T v="caption" tone="muted">
              In clinic
            </T>
            <Rich text={verdict.clinician} v="small" tone="muted" />
          </Stone>
        ) : null}
        {verdict ? <AskHere key={item.id} place={{ at: "quiz", page: title, path: "/prep", q: { key: item.id, text: item.kind === "tf" ? item.statement : item.prompt, right: verdict.answer } }} /> : null}
        <MoveError text={mv.error} />
      </Swap>
    </GameFrame>
  );
}
