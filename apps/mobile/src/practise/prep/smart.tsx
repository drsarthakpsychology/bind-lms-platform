import { useQueryClient } from "@tanstack/react-query";
import { AskHere } from "@/screens/doubts/ask-here";
import { router, useLocalSearchParams } from "expo-router";
import { BookOpenCheck, GraduationCap, ListChecks, Route } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { SmartCoach, SmartCoachStep, SmartPayout, SmartPlay, SmartQuizzes, SmartReviseItem } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { go } from "@/api/prefetch";
import { Button, Chips, Field, Label, ProgressLine, QuietEmpty, Row, RowList, RowsSkeleton, Screen, Stone, T } from "@/ds";
import { Loaded, openWebsite } from "@/ds/query";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { Enter, Swap } from "@/motion";
import { Rich } from "@/study/rich";
import { space, useTheme } from "@/theme";
import { useMove } from "../api";
import { EndPanel, EndThumb, FrameError, FrameLoading, GameFrame, HudLine, MoveError, StepStrip } from "../frame";
import { AnswerRow, Tile } from "../parts";
import { VerdictSheet } from "../player/parts";
import { useReactions } from "../reactions";
import { answerOf, EMPTY_DRAFT, SmartItemView, type Draft } from "./smart-items";
import { coachHref, goalName, playHref, reviseHref, smartCalls, smartKeys, useSmartCoach, useSmartMore, useSmartPlay, useSmartQuizzes, useSmartRevise, withAgain, withRetry } from "./smart-api";

/**
 * Smart practice parts in the app, the same as the website's
 * /prep/smart/{coach,quizzes,play,revise}: words you mix up (the coach), the
 * quiz path, a lesson or the review of missed questions, and what to revise
 * today. Every answer is checked on the server.
 */

/* ------------------------------------------------------------ rows on Exam prep */

/** The Smart practice rows on Exam prep. Nothing shows until the server answers, and nothing at all on an older server. */
export function SmartRows() {
  const c = useTheme();
  const q = useSmartMore();
  const d = q.data;
  if (!d) return null;
  return (
    <Enter i={2} style={{ gap: space[2] }} testID="smart-rows">
      <Label>Smart practice</Label>
      <RowList>
        <Row testID="smart-revise" title="Revise today" meta={d.revise ? "Picked from what you missed and what is due" : "Nothing due today"} icon={<ListChecks size={20} color={c.muted} />} onPress={() => go("/prep/smart/revise")} />
        <Row testID="smart-coach" title="Words you mix up" meta="Terms taught, then asked, until they stick" icon={<GraduationCap size={20} color={c.muted} />} onPress={() => go(coachHref())} />
        <Row testID="smart-quizzes" title="Quiz path" meta={d.nextLesson ? `Next: ${d.nextLesson.title}` : "Every lesson has a star"} icon={<Route size={20} color={c.muted} />} onPress={() => go("/prep/smart/quizzes")} />
      </RowList>
    </Enter>
  );
}

/* ------------------------------------------------------------ the end of a round */

const stars = (n: number) => `${"★".repeat(n)}${"☆".repeat(Math.max(0, 3 - n))}`;

function PayoutPanel({ p, title, right, total, lesson, children }: { p: SmartPayout; title: string; right: number; total: number; lesson: boolean; children?: React.ReactNode }) {
  return (
    <EndPanel
      kicker={`${title} done`}
      score={lesson ? `${p.stars}` : `${right}`}
      scoreOf={lesson ? "of 3 stars" : `of ${total}`}
      right={right}
      total={total}
      line={p.goalHit ? "Daily goal done. Come back tomorrow to keep your streak." : undefined}
      stats={[
        { label: "XP", value: `+${p.xp}` },
        { label: "Streak", value: `${p.streak.count} ${p.streak.count === 1 ? "day" : "days"}` },
        { label: "Level", value: String(p.level.level) },
      ]}
    >
      <View style={{ gap: space[3] }} testID="smart-payout">
        {lesson ? (
          <T v="h2" accessibilityLabel={`${p.stars} of 3 stars`}>
            {stars(p.stars)}
          </T>
        ) : null}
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

/* ------------------------------------------------------------ lesson and review */

const HOW_PLAY = ["Answer, then press **Check**.", "A question you miss comes back once at the end."];

/** /prep/smart/play?lesson=… or ?mode=review */
export function SmartPlayScreen() {
  const p = useLocalSearchParams<{ lesson?: string; mode?: string }>();
  const id = p.mode === "review" ? "review" : typeof p.lesson === "string" ? p.lesson : "";
  const [run, setRun] = React.useState(0);
  return <PlayRun key={`${id}:${run}`} id={id} run={run} again={() => setRun((n) => n + 1)} />;
}

type Verdict = { correct: boolean; answer: string; why: string; clinician: string; groups?: Record<string, 0 | 1> };

function PlayRun({ id, run, again }: { id: string; run: number; again: () => void }) {
  const q = useSmartPlay(id, run);
  const qc = useQueryClient();
  const mv = useMove();
  const react = useReactions();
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
  const title = d?.title ?? (id === "review" ? "Review" : "Quiz");
  if (q.error && !d) return <FrameError title={title} web={id === "review" ? "/prep/smart/play?mode=review" : `/prep/smart/play?lesson=${encodeURIComponent(id)}`} error={q.error} onRetry={() => void q.refetch()} />;
  if (!d || !queue) return <FrameLoading title={title} />;

  if (!queue.length) {
    return (
      <GameFrame testID="smart-play" title={title}>
        <QuietEmpty sketch="tick" title={d.mode === "review" ? "Nothing to review right now" : "This lesson has no questions yet"} body={d.mode === "review" ? "Questions you miss come back here on the right day." : undefined} testID="smart-play-empty" />
      </GameFrame>
    );
  }

  if (result) {
    const firstMarks = marks.slice(0, total);
    return (
      <GameFrame testID="smart-play" title={title} thumb={<EndThumb again={again} againLabel="Practise again" />}>
        <PayoutPanel p={result.payout} title={title} right={firstMarks.filter((m) => m === "ok").length} total={total} lesson={d.mode === "lesson"} />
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
    react.answer(r.correct);
    if (r.correct) haptic.success();
    else haptic.warn();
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
    void qc.invalidateQueries({ queryKey: smartKeys.more });
    void qc.invalidateQueries({ queryKey: smartKeys.revise });
    setResult({ payout: r.payout, right: marks.filter((m) => m === "ok").length });
  };
  const nextLabel = last ? "Finish" : "Continue";
  const hud = (
    <View style={{ gap: space[2] }}>
      <StepStrip at={Math.min(i, total - 1)} total={total} marks={marks} />
      <HudLine left={isRetry ? "One more go at this" : d.mode === "review" ? `Review, ${Math.min(i + 1, total)} of ${total}` : `${Math.min(i + 1, total)} of ${total}`} />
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

/* ------------------------------------------------------------ quiz path */

/** /prep/smart/quizzes: every unit's lessons with their stars, badges, and the daily goal. */
export function SmartQuizzesScreen() {
  const c = useTheme();
  const q = useSmartQuizzes();
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  const setGoal = async (g: number) => {
    const before = qc.getQueryData<SmartQuizzes>(smartKeys.quizzes);
    if (!before || before.dailyGoal === g || busy) return;
    qc.setQueryData<SmartQuizzes>(smartKeys.quizzes, { ...before, dailyGoal: g });
    setBusy(true);
    try {
      qc.setQueryData(smartKeys.quizzes, await smartCalls.setGoal(g));
    } catch (e) {
      qc.setQueryData(smartKeys.quizzes, before);
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen testID="smart-quizzes" area="practise" title="Quiz path" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon="/prep/smart/quizzes" what="the quiz path" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => (
          <View style={{ gap: space[6] }}>
            {d.units.map((u, ui) => (
              <Enter key={u.id} i={Math.min(ui, 7)} style={{ gap: space[2] }}>
                <Label action={<T v="small" tone="muted" num accessibilityLabel={`${u.stars} of ${u.max} stars`}>{`★ ${u.stars}/${u.max}`}</T>}>{u.title}</Label>
                <RowList>
                  {u.lessons.map((l, li) => (
                    <Row
                      key={l.id}
                      testID={`smart-lesson-${l.id}`}
                      title={l.title}
                      meta={d.next === l.id ? "Up next" : `Lesson ${li + 1}`}
                      current={d.next === l.id}
                      icon={<BookOpenCheck size={20} color={d.next === l.id ? c.ink : c.muted} />}
                      trailing={<T v="bodyStrong" accessibilityLabel={`${l.stars} of 3 stars`}>{stars(l.stars)}</T>}
                      onPress={() => go(playHref(l.id))}
                    />
                  ))}
                </RowList>
              </Enter>
            ))}
            <View style={{ gap: space[2] }}>
              <Label>Daily goal</Label>
              <Chips label="Daily goal" value={String(d.dailyGoal)} onChange={(v) => void setGoal(Number(v))} options={d.goals.map((g) => ({ id: String(g), name: goalName(g) }))} />
            </View>
            <View style={{ gap: space[2] }}>
              <Label>Badges</Label>
              <RowList>
                {d.badges.map((b) => (
                  <Row key={b.id} testID={`smart-badge-${b.id}`} title={b.has ? `${b.icon} ${b.title}` : b.title} meta={b.text} trailing={b.has ? "Earned" : undefined} chevron={false} />
                ))}
              </RowList>
            </View>
          </View>
        )}
      </Loaded>
    </Screen>
  );
}

/* ------------------------------------------------------------ revise */

const DAY_LETTER = ["S", "M", "T", "W", "T", "F", "S"];

function openRevise(it: SmartReviseItem) {
  const href = reviseHref(it);
  if (href) go(href);
  else if (it.open.screen === "target") openWebsite(it.open.target.web);
}

/** /prep/smart/revise: what to revisit today, top one first, and what comes later this week. */
export function SmartReviseScreen() {
  const c = useTheme();
  const q = useSmartRevise();
  const d = q.data;
  const title = !d ? "Revise" : d.status === "ready" ? "Revise today" : d.status === "clear" ? "All caught up" : "Your revision list";
  return (
    <Screen testID="smart-revise" area="practise" title={title} lead={d?.status === "ready" ? `About ${d.minutes} minutes. Top one first.` : undefined} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon="/prep/smart/revise" what="your revision list" skeleton={<RowsSkeleton rows={5} />}>
        {(r) => (
          <View style={{ gap: space[6] }}>
            {r.status !== "new" ? (
              <View style={{ gap: space[2] }}>
                <View style={{ flexDirection: "row", gap: space[2] }} accessible accessibilityLabel={`Active ${r.week.days.filter((x) => x.active).length} of the last 7 days`}>
                  {r.week.days.map((x) => (
                    <View key={x.day} style={{ alignItems: "center", gap: 2 }}>
                      <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: x.active ? c.lime : c.card, borderWidth: 1.5, borderColor: c.ink }} />
                      <T v="caption" tone="muted">
                        {DAY_LETTER[new Date(`${x.day}T00:00:00Z`).getUTCDay()]}
                      </T>
                    </View>
                  ))}
                </View>
                <T v="small" tone="muted">{`${r.week.modules} ${r.week.modules === 1 ? "module" : "modules"} studied this week`}</T>
              </View>
            ) : null}
            {r.status === "ready" ? (
              <RowList>
                {r.today.map((it, k) => (
                  <Row key={it.id} testID={`revise-${it.id}`} title={it.title} meta={`${it.why} · ${it.minutes} min`} current={k === 0} onPress={() => openRevise(it)} />
                ))}
              </RowList>
            ) : r.status === "clear" ? (
              <QuietEmpty sketch="tick" title="Nothing due today" body="New things to revise show up here on the right day." action={{ label: "Play a game", onPress: () => go("/practise") }} testID="revise-clear" />
            ) : (
              <QuietEmpty sketch="book" title="Nothing to revise yet" body="Read a module in Notes first. Revise picks it up from there." action={{ label: "Open Notes", onPress: () => go("/study") }} testID="revise-new" />
            )}
            {r.later.length ? (
              <View style={{ gap: space[2] }}>
                <Label>Later this week</Label>
                <RowList>
                  {r.later.map((it) => (
                    <Row key={it.id} title={it.title} meta={`${it.when} · ${it.minutes} min`} onPress={() => openRevise(it)} />
                  ))}
                </RowList>
              </View>
            ) : null}
          </View>
        )}
      </Loaded>
    </Screen>
  );
}

/* ------------------------------------------------------------ coach */

/** /prep/smart/coach?domain=…: read a card, then answer; mix-ups come back later. */
export function SmartCoachScreen() {
  const p = useLocalSearchParams<{ domain?: string }>();
  const domain = typeof p.domain === "string" && p.domain ? p.domain : "all";
  const [run, setRun] = React.useState(0);
  return <CoachRun key={`${domain}:${run}`} domain={domain} run={run} again={() => setRun((n) => n + 1)} />;
}

const HOW_COACH = ["Read the card, then answer.", "Mix-ups come back later."];

type CoachVerdict = { correct: boolean; term: string; meaning: string; clinician: string; level: number; picked: { term: string; meaning: string } | null };

function CoachRun({ domain, run, again }: { domain: string; run: number; again: () => void }) {
  const q = useSmartCoach(domain, run);
  const qc = useQueryClient();
  const mv = useMove();
  const react = useReactions();
  const [started, setStarted] = React.useState(run > 0);
  const [steps, setSteps] = React.useState<SmartCoachStep[] | null>(null);
  const [i, setI] = React.useState(0);
  const [pick, setPick] = React.useState<string | null>(null);
  const [typed, setTyped] = React.useState("");
  const [verdict, setVerdict] = React.useState<CoachVerdict | null>(null);
  const [open, setOpen] = React.useState(false);
  const [combo, setCombo] = React.useState(0);
  const [firsts, setFirsts] = React.useState(0);
  const [rights, setRights] = React.useState(0);
  const receipts = React.useRef<string[]>([]);
  const [result, setResult] = React.useState<{ payout: SmartPayout; changed: { term: string; before: number; after: number }[] } | null>(null);
  const d = q.data;
  if (d && !steps) setSteps(d.steps);
  const title = d?.title ?? "Coach";
  if (q.error && !d) return <FrameError title="Coach" web="/prep/smart/coach" error={q.error} onRetry={() => void q.refetch()} />;
  if (!d || !steps) return <FrameLoading title="Coach" />;

  if (!started) return <CoachIntro d={d} onStart={() => setStarted(true)} />;

  if (!steps.length) {
    return (
      <GameFrame testID="smart-coach" title={title}>
        <QuietEmpty sketch="tick" title="Nothing to coach here yet" body="Try another area." testID="coach-empty" />
      </GameFrame>
    );
  }

  if (result) {
    return (
      <GameFrame testID="smart-coach" title={title} thumb={<EndThumb again={again} againLabel="Another session" />}>
        <PayoutPanel p={result.payout} title={title} right={rights} total={firsts} lesson={false}>
          <View style={{ gap: space[2] }}>
            <Label>What changed</Label>
            <RowList>
              {result.changed.map((x) => (
                <Row key={x.term} title={x.term} trailing={`${x.before} to ${x.after} of 5`} chevron={false} />
              ))}
            </RowList>
          </View>
        </PayoutPanel>
      </GameFrame>
    );
  }

  const step = steps[i]!;
  const finish = async () => {
    const r = await mv.run(() => smartCalls.coachFinish(d.domain, d.run, receipts.current));
    if (!r) return;
    void qc.invalidateQueries({ queryKey: smartKeys.more });
    void qc.invalidateQueries({ queryKey: smartKeys.revise });
    setResult(r);
  };
  const next = () => {
    setOpen(false);
    if (i + 1 < steps.length) {
      setVerdict(null);
      setPick(null);
      setTyped("");
      setI(i + 1);
      return;
    }
    void finish();
  };
  const ready = step.kind === "ask" && (step.format === "type" ? typed.trim().length > 0 : pick !== null);
  const check = async (forced?: string) => {
    if (step.kind !== "ask" || verdict) return;
    const chosen = forced ?? pick;
    if (step.format !== "type" && chosen === null) return;
    if (forced) setPick(forced);
    const r = await mv.run(() => smartCalls.coachCheck(step.ticket, step.format === "type" ? null : chosen, step.format === "type" ? typed : null));
    if (!r) return;
    receipts.current.push(r.receipt);
    react.answer(r.correct);
    if (r.correct) haptic.success();
    else haptic.warn();
    // The first answer to each term counts for the score; a second chance only teaches.
    if (!step.reason.startsWith("Second chance")) {
      setFirsts((n) => n + 1);
      if (r.correct) setRights((n) => n + 1);
    }
    setCombo((c) => (r.correct ? c + 1 : 0));
    if (r.again.length) setSteps(withAgain(steps, i, r.again));
    setVerdict({ correct: r.correct, term: r.term, meaning: r.meaning, clinician: r.clinician, level: r.level, picked: r.picked });
    setOpen(true);
  };
  const thumb =
    step.kind === "teach" ? (
      <Button label="Got it, ask me" onPress={next} testID="coach-got-it" />
    ) : verdict ? (
      open ? null : <Button label={i + 1 < steps.length ? "Continue" : "Finish"} busy={mv.pending} onPress={next} testID="coach-next" />
    ) : step.format === "tf" ? null : (
      <Button label="Check" disabled={!ready} busy={mv.pending} onPress={() => check()} testID="coach-check" />
    );
  return (
    <GameFrame
      testID="smart-coach"
      title={title}
      howTo={HOW_COACH}
      score={combo >= 3 ? `${combo}` : undefined}
      scoreLabel="In a row"
      hud={
        <View style={{ gap: space[2] }}>
          <ProgressLine value={(i / steps.length) * 100} height={4} label={`${Math.round((i / steps.length) * 100)} percent through`} />
          <HudLine left={step.reason} />
        </View>
      }
      confirmLeave={i > 0}
      scrollKey={`${step.kind}-${i}`}
      thumb={thumb}
      over={
        verdict ? (
          <VerdictSheet
            open={open}
            tone={verdict.correct ? "right" : "wrong"}
            title={verdict.correct ? (combo >= 3 ? `${combo} in a row` : "Got it") : "Not quite. Here it is"}
            why={`${verdict.term}: ${verdict.meaning}${verdict.correct ? `\n\nLevel ${verdict.level} of 5` : ""}`}
            action={{ label: i + 1 < steps.length ? "Continue" : "Finish", onPress: next, testID: "coach-next" }}
            secondary={verdict.picked ? { label: "Side by side", onPress: () => setOpen(false), testID: "coach-why" } : null}
          />
        ) : null
      }
    >
      <Swap k={`${step.kind}-${i}`} style={{ gap: space[4] }}>
        {step.kind === "teach" ? (
          <TeachCard step={step} />
        ) : (
          <View style={{ gap: space[4] }}>
            <T v="label" tone="muted">
              {step.prompt}
            </T>
            <T v="h3" testID="coach-question">
              {step.question}
            </T>
            {step.format === "pick-term" || step.format === "pick-meaning" ? (
              <View style={{ gap: space[2] }} accessibilityRole="radiogroup">
                {step.options.map((o, k) => {
                  const mine = pick === o.id;
                  const right = !!verdict && (verdict.correct ? mine : o.text === (step.format === "pick-term" ? verdict.term : verdict.meaning));
                  const state = verdict ? (right ? "right" : mine ? "wrong" : "idle") : mine ? "picked" : "idle";
                  return <AnswerRow key={o.id} index={k} text={o.text} state={state} disabled={!!verdict || mv.pending} onPress={() => setPick(o.id)} testID={`coach-option-${k}`} />;
                })}
              </View>
            ) : step.format === "tf" ? (
              <View style={{ flexDirection: "row", gap: space[3] }}>
                {(["true", "false"] as const).map((v) => (
                  <View key={v} style={{ flex: 1 }}>
                    <Tile text={v === "true" ? "True" : "False"} state={pick === v ? (verdict ? (verdict.correct ? "right" : "wrong") : "on") : verdict ? "dim" : "idle"} disabled={!!verdict || mv.pending} onPress={() => void check(v)} testID={`coach-tf-${v}`} />
                  </View>
                ))}
              </View>
            ) : (
              <Field label="Your answer" value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} editable={!verdict} maxLength={120} onSubmitEditing={() => void check()} testID="coach-typed" />
            )}
            {verdict && !verdict.correct && verdict.picked ? (
              <View style={{ gap: space[2] }} testID="coach-side">
                <Stone style={{ gap: 2 }}>
                  <T v="label" tone="muted">
                    Right answer
                  </T>
                  <T v="bodyStrong">{verdict.term}</T>
                  <T v="small">{verdict.meaning}</T>
                </Stone>
                <Stone style={{ gap: 2 }}>
                  <T v="label" tone="muted">
                    You picked
                  </T>
                  <T v="bodyStrong">{verdict.picked.term}</T>
                  <T v="small">{verdict.picked.meaning}</T>
                </Stone>
                <T v="caption" tone="muted">
                  These two come back in your next sessions until the difference sticks.
                </T>
              </View>
            ) : null}
            {verdict ? (
              <T v="small" tone="muted">
                {verdict.clinician}
              </T>
            ) : null}
          </View>
        )}
        <MoveError text={mv.error} />
      </Swap>
    </GameFrame>
  );
}

function TeachCard({ step }: { step: Extract<SmartCoachStep, { kind: "teach" }> }) {
  return (
    <View style={{ gap: space[4] }} testID="coach-teach">
      <T v="small" tone="muted">
        {step.mixed ? "This one tripped you up. Look again." : "New one. Read it, then you will be asked."}
      </T>
      <Stone style={{ gap: space[2] }}>
        {step.domain ? (
          <T v="label" tone="muted">
            {step.domain}
          </T>
        ) : null}
        <T v="h2">{step.term}</T>
        <T v="body">{step.meaning}</T>
        {step.hook ? (
          <T v="small" style={{ fontWeight: "600" }}>
            {step.hook}
          </T>
        ) : null}
      </Stone>
      {step.near.length ? (
        <View style={{ gap: space[2] }}>
          <Label>{step.mixed ? "You mixed it up with" : "Do not confuse it with"}</Label>
          {step.near.map((n) => (
            <T key={n.term} v="small">
              <T v="small" style={{ fontWeight: "700" }}>
                {n.term}
              </T>
              {`: ${n.meaning}`}
            </T>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function CoachIntro({ d, onStart }: { d: SmartCoach; onStart: () => void }) {
  return (
    <GameFrame testID="smart-coach" title={d.title} howTo={HOW_COACH} thumb={<Button label="Start a session" onPress={onStart} testID="coach-start" />}>
      <View style={{ gap: space[5] }}>
        <View style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T v="bodyStrong">How well you know it</T>
            <T v="bodyStrong" num>{`${d.mastery.pct}%`}</T>
          </View>
          <ProgressLine value={d.mastery.pct} label={`${d.mastery.pct} percent known`} />
          <T v="caption" tone="muted">{`${d.mastery.seen} of ${d.mastery.total} started, ${d.mastery.mastered} mastered`}</T>
        </View>
        {d.mixups.length ? (
          <Stone style={{ gap: space[2] }} testID="coach-mixups">
            <T v="label" tone="muted">
              You often mix up
            </T>
            {d.mixups.map((m) => (
              <T key={`${m.a}|${m.b}`} v="bodyStrong">{`${m.a} and ${m.b}`}</T>
            ))}
            <T v="caption" tone="muted">
              These come up today, side by side.
            </T>
          </Stone>
        ) : null}
        <View style={{ gap: space[2] }}>
          <Label>Area</Label>
          <Chips scroll label="Area" value={d.domain} onChange={(v) => router.setParams({ domain: v === "all" ? "" : v })} options={[{ id: "all", name: "Mixed" }, ...d.domains.map((x) => ({ id: x.id, name: x.title }))]} />
        </View>
      </View>
    </GameFrame>
  );
}
