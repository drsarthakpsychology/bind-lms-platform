import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";
import { View, type ScrollView } from "react-native";

import type { CheckpointResult, LearnStateResult, ModuleTestResult, QuestionReview, TestQuestion } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { keys, qo, useCheckpoint, useLearnState, useMe, useModule } from "@/api/queries";
import { api } from "@/auth";
import { changed } from "@/next/connections";
import { Blocks, Burst, Button, Choices, Confirm, Empty, ErrorBox, goBack, Group, Huge, Press, Icon, Quiet, say, Screen, Skeleton, Soch, T, useBack, Card } from "@/next/kit";
import { currentRun, currentTry, useKeeper, useKeptTest, withOpen } from "@/study/kept-test";
import { plainText } from "@/study/inline";
import { optionsPrint, resumeOn, type OpenTest } from "@/study/open-test";
import { optionOrder, testSitting } from "@/study/option-order";
import { saveLearn } from "@/study/state";
import { Verdict } from "./answers";
import { AskHere } from "./ask-here";
import { Read } from "./reading";
import { enc } from "./words";

/**
 * Quick checks and the subject test. One question at a time, answers below each other in a mixed order. The server
 * marks them, so right and wrong are only told at the end. A test left halfway opens on the same question
 * (src/study/kept-test.ts, as before).
 */
type Result = { right: number; total: number; review: QuestionReview[]; best?: number };
type Start = { n: number; r: number; resume: { items: TestQuestion[]; picks: Record<string, number>; i: number } | null };

function Runner({ title, back, sitting, start, asked, onKeep, submit, more }: { title: string; back: string; sitting: string; start: Start; asked: TestQuestion[]; onKeep: (open: OpenTest, questions: TestQuestion[]) => void; submit: (picks: Record<string, number>) => Promise<Result>; /** What comes after the result. */ more: { word: string; go: () => void } }) {
  // Held from the first look: a refresh behind the page never changes the questions.
  const [questions] = React.useState(start.resume?.items ?? asked);
  const [order] = React.useState(sitting);
  const [i, setI] = React.useState(start.resume?.i ?? 0);
  const [picks, setPicks] = React.useState<Record<string, number>>(start.resume?.picks ?? {});
  const [again, setAgain] = React.useState(!!start.resume);
  const run = React.useRef(start.r);
  const [result, setResult] = React.useState<Result | null>(null);
  const [leaving, setLeaving] = React.useState(false);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const top = () => scroll.current?.scrollTo({ y: 0, animated: false });
  const keep = (at: number, now: Record<string, number>) => onKeep({ n: start.n, r: run.current, at: Date.now(), q: questions.map((x) => x.key), p: questions.map((x) => now[x.key] ?? -1), h: questions.map((x) => optionsPrint(x.options)), i: at }, questions);
  const q = questions[i];
  const shown = q ? optionOrder(q.options, order, q.key) : [];
  const pick = q ? picks[q.key] : undefined;
  const begun = Object.keys(picks).length > 0 && !result;
  useBack(begun, () => setLeaving(true));
  // iPhone: the swipe back would leave without asking.
  const navigation = useNavigation();
  React.useEffect(() => navigation.setOptions({ gestureEnabled: !begun }), [navigation, begun]);
  const last = i >= questions.length - 1;
  const step = async () => {
    if (!last) {
      setI(i + 1);
      keep(i + 1, picks);
      top();
      return undefined;
    }
    try {
      setResult(await submit(picks));
      top();
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const side = (
    <Press onPress={() => (begun ? setLeaving(true) : goBack(back))} label="Close" testID="test-close" style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
      <Icon name="cross" size="large" />
    </Press>
  );
  if (result) return <Outcome title={title} questions={questions} result={result} order={order} back={back} more={more} />;
  if (!q)
    return (
      <Screen title={title} back={back} still>
        <Empty title="Everything here is right already" button="Back to the subject" onPress={() => router.replace(back)} pose="win">
          New questions come when you read on.
        </Empty>
      </Screen>
    );
  return (
    <Screen
      still
      title={title}
      side={side}
      scrollRef={scroll}
      testID="test"
      dock={
        <Button icon={last ? "check" : "next"} onPress={last ? step : () => void step()} needsNet={last} off={pick === undefined ? "Choose an answer" : false} testID="test-next">
          {last ? "See how it went" : "Next"}
        </Button>
      }
    >
      <View style={{ gap: 6 }}>
        {questions.length <= 30 ? <Blocks kind="points" of={questions.length} done={i} label={`Question ${i + 1} of ${questions.length}`} /> : null}
        <T v="small">{`Question ${i + 1} of ${questions.length}`}</T>
      </View>
      {again ? (
        <Card gap={10}>
          <T>You are back where you stopped. Your answers are kept.</T>
          <Quiet
            icon="refresh"
            onPress={() => {
              run.current += 1;
              setAgain(false);
              setPicks({});
              setI(0);
              keep(0, {});
            }}
          >
            Start again
          </Quiet>
        </Card>
      ) : null}
      <Read text={q.q} v="h3" />
      <Choices
        testID="option"
        items={shown.map((o) => plainText(q.options[o] ?? ""))}
        on={pick === undefined ? null : shown.indexOf(pick)}
        onChange={(at) => {
          const now = { ...picks, [q.key]: shown[at] ?? at };
          setPicks(now);
          keep(i, now);
        }}
      />
      {i > 0 ? (
        <Quiet icon="back" onPress={() => { setI(i - 1); keep(i - 1, picks); top(); }}>
          The question before
        </Quiet>
      ) : null}
      <Confirm open={leaving} onClose={() => setLeaving(false)} title="Leave for now?" yes="Leave" no="Go on" onYes={() => { setLeaving(false); goBack(back); }}>
        Your answers are kept. You carry on from this question.
      </Confirm>
    </Screen>
  );
}

/** The result: one number, and first the questions to learn from. */
function Outcome({ title, questions, result, order, back, more }: { title: string; questions: TestQuestion[]; result: Result; order: string; back: string; more: { word: string; go: () => void } }) {
  const all = result.total > 0 && result.right === result.total;
  const good = result.right / Math.max(1, result.total) >= 0.7;
  const rows = questions.map((q, n) => ({ q, n, r: result.review.find((x) => x.key === q.key) }));
  const wrong = rows.filter((x) => x.r && !x.r.correct);
  const right = rows.filter((x) => x.r?.correct);
  return (
    <Screen
      still
      title={all ? "Every one right" : good ? "Well done" : "Read it once more"}
      under={title}
      testID="test-result"
      dock={
        <Button icon="next" onPress={more.go} testID="test-done">
          {more.word}
        </Button>
      }
    >
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12, marginVertical: 8 }}>
        <View style={{ flex: 1 }} accessible accessibilityLabel={`${result.right} of ${result.total} right`}>
          <Huge tone="word">{`${result.right}/${result.total}`}</Huge>
          {result.best !== undefined && result.best > result.right ? <T v="small">{`Your best is ${result.best} of ${result.total}`}</T> : null}
        </View>
        {good ? <Soch pose="win" width={110} /> : null}
        {all ? <Burst fire={1} /> : null}
      </View>
      {wrong.length ? (
        <Group title="Learn from these" gap={18}>
          {wrong.map((x) => (
            <Looked key={x.q.key} {...x} r={x.r!} order={order} path={back} />
          ))}
        </Group>
      ) : null}
      {right.length ? (
        <Group title="These you know" gap={0}>
          {right.map((x) => (
            <View key={x.q.key} style={{ flexDirection: "row", gap: 12, paddingVertical: 10 }}>
              <Icon name="check" tone="good" label="Right" />
              <Read text={x.q.q} v="body" flex />
            </View>
          ))}
        </Group>
      ) : null}
      <Quiet icon="book" onPress={() => router.replace(back)}>
        Back to the subject
      </Quiet>
    </Screen>
  );
}
function Looked({ q, r, order, path }: { q: TestQuestion; r: QuestionReview; order: string; path: string }) {
  const shown = optionOrder(q.options, order, q.key);
  return (
    <Card gap={12}>
      <Read text={q.q} v="bold" />
      <Choices items={shown.map((o) => plainText(q.options[o] ?? ""))} on={r.picked === null ? null : shown.indexOf(r.picked)} right={shown.indexOf(r.answer)} />
      {r.why ? <Verdict right={false} title="Why" why={r.why} /> : null}
      <AskHere place={{ at: "quiz", page: "Study test", path, q: { key: q.key, text: plainText(q.q), right: q.options[r.answer] === undefined ? undefined : plainText(q.options[r.answer]!), pick: r.picked === null ? undefined : plainText(q.options[r.picked] ?? "") } }} />
    </Card>
  );
}

/** Waiting for the questions, or the plain words when they could not load. */
function Wait({ title, back, error, onRetry }: { title: string; back: string; error: unknown; onRetry: () => void }) {
  return (
    <Screen title={title} back={back} still testID="test-wait">
      {error ? <ErrorBox what="the questions" onRetry={onRetry} error={error} /> : <Skeleton kind="text" n={5} />}
    </Screen>
  );
}

const WAIT_MS = 2500;
/** The phone's kept try and the account's record are here (or the internet is too slow to wait for). Stays true, so a later refresh never closes a running test. */
function useReady(kept: ReturnType<typeof useKeptTest>): { ready: boolean; opened: () => void } {
  const learn = useLearnState();
  const me = useMe();
  const [open, setOpen] = React.useState(false);
  const [waited, setWaited] = React.useState(false);
  React.useEffect(() => {
    const id = setTimeout(() => setWaited(true), WAIT_MS);
    return () => clearTimeout(id);
  }, []);
  const opened = React.useCallback(() => setOpen(true), []);
  const first = learn.isLoading && learn.fetchStatus !== "paused";
  const reading = learn.fetchStatus === "fetching" && !waited;
  return { ready: open || (!me.isLoading && !first && !reading && (kept !== undefined || !me.data)), opened };
}

function Kept({ where, testKey, title, back, questions, kept, whole, submit, onOpen, more }: { where: string; testKey: string; title: string; back: string; questions: TestQuestion[]; kept: ReturnType<typeof useKeptTest>; whole: boolean; submit: (picks: Record<string, number>) => Promise<Result>; onOpen: () => void; more: { word: string; go: () => void } }) {
  const qc = useQueryClient();
  const learn = useLearnState();
  const me = useMe();
  const keeper = useKeeper(qc, me.data?.id, where);
  const state = learn.data?.state;
  React.useEffect(() => onOpen(), [onOpen]);
  // Decided once, on the first look.
  const [start] = React.useState<Start>(() => {
    const open = currentTry(kept ?? null, state, testKey);
    return { ...currentRun(kept ?? null, state, testKey), resume: open ? resumeOn(open, questions, (q) => q.key, whole) : null };
  });
  return (
    <Runner
      title={title}
      back={back}
      sitting={testSitting(me.data?.id, start.n)}
      start={start}
      asked={questions}
      more={more}
      onKeep={(open, asked) => keeper.keep({ key: testKey, title, open, questions: asked })}
      submit={async (picks) => {
        const r = await submit(picks);
        keeper.done();
        changed("session.answer");
        return r;
      }}
    />
  );
}

export function QuickCheck() {
  const qc = useQueryClient();
  const p = useLocalSearchParams<{ moduleId: string; n: string }>();
  const id = String(p.moduleId ?? "");
  const n = Number(p.n ?? 1);
  const back = `/study/${enc(id)}`;
  const q = useCheckpoint(id, n);
  const mod = useModule(id);
  const learn = useLearnState();
  const me = useMe();
  // Once sent, this round is used up: the next one is fresh.
  const sent = React.useRef(false);
  React.useEffect(
    () => () => {
      if (sent.current) qc.removeQueries({ queryKey: keys.checkpoint(id, n), exact: true });
    },
    [qc, id, n],
  );
  const kept = useKeptTest(me.data?.id, `${id}/${n}`);
  // No internet: the questions this phone kept with the answers are enough to go on.
  const paper = q.data ?? (kept && (q.isError || q.fetchStatus === "paused") ? kept : null);
  const gate = useReady(kept);
  // Begun on another device: tell the server where the student is and ask once more, so its questions are the ones shown.
  const theirs = q.data ? currentTry(kept ?? null, learn.data?.state, q.data.key) : null;
  const have = new Set((q.data?.questions ?? []).map((x) => x.key));
  const [asked, setAsked] = React.useState(false);
  const lacking = gate.ready && !asked && !!theirs?.q.some((k) => !have.has(k)) && q.fetchStatus !== "paused";
  const askAgain = React.useEffectEvent(async () => {
    const key = q.data?.key;
    try {
      if (theirs && key) await saveLearn(qc, (s) => withOpen(s, key, theirs));
      await q.refetch();
    } finally {
      setAsked(true);
    }
  });
  React.useEffect(() => {
    if (lacking) void askAgain();
  }, [lacking]);
  if (!paper || !gate.ready || lacking) return <Wait title="Quick check" back={back} error={q.isError && kept !== undefined ? q.error : null} onRetry={() => void q.refetch()} />;
  // After it: the first section that was not part of it and is not read.
  const cp = mod.data?.checkpoints.find((c) => c.n === n);
  const secs = mod.data?.sections ?? [];
  const lastAt = cp ? secs.findIndex((s) => s.id === cp.sectionIds[cp.sectionIds.length - 1]) : -1;
  const next = lastAt >= 0 ? secs[lastAt + 1] : undefined;
  return (
    <Kept
      where={`${id}/${n}`}
      testKey={paper.key}
      title="Quick check"
      back={back}
      questions={paper.questions}
      kept={kept}
      whole={false}
      onOpen={gate.opened}
      more={next ? { word: next.isTest ? "To the subject test" : "Read on", go: () => router.replace(next.isTest ? `${back}/test` : `${back}/${enc(next.id)}`) } : { word: "Back to the subject", go: () => router.replace(back) }}
      submit={async (picks) => {
        const r = await api.post<CheckpointResult>(`/study/modules/${enc(id)}/checkpoints/${n}/answers`, { picks });
        sent.current = true;
        qc.setQueryData<LearnStateResult>(keys.learn, (o) => (o ? { ...o, state: r.state } : o));
        void qc.invalidateQueries({ queryKey: keys.module(id) });
        return { right: r.right, total: r.asked, review: r.review };
      }}
    />
  );
}

export function SubjectTest() {
  const qc = useQueryClient();
  const p = useLocalSearchParams<{ moduleId: string }>();
  const id = String(p.moduleId ?? "");
  const back = `/study/${enc(id)}`;
  const mod = useModule(id);
  const me = useMe();
  const testId = mod.data?.sections.find((s) => s.isTest)?.id ?? null;
  const q = useQuery({ ...qo.section(id, testId ?? ""), enabled: !!testId });
  const kept = useKeptTest(me.data?.id, id);
  const gate = useReady(kept);
  const title = mod.data ? `Test: ${mod.data.title}` : "Subject test";
  if (!q.data?.test || !gate.ready) {
    const none = (q.data && !q.data.test) || (mod.data && !testId);
    return <Wait title={title} back={back} error={q.isError ? q.error : mod.isError && !mod.data ? mod.error : none ? new Error("no test") : null} onRetry={() => void (testId ? q.refetch() : mod.refetch())} />;
  }
  return (
    <Kept
      where={id}
      testKey={id}
      title={title}
      back={back}
      questions={q.data.test.questions}
      kept={kept}
      whole
      onOpen={gate.opened}
      more={{ word: "Done", go: () => router.replace(back) }}
      submit={async (picks) => {
        const r = await api.post<ModuleTestResult>(`/study/modules/${enc(id)}/test`, { picks });
        qc.setQueryData<LearnStateResult>(keys.learn, (o) => (o ? { ...o, state: r.state } : o));
        for (const queryKey of [keys.module(id), keys.study, keys.achievements]) void qc.invalidateQueries({ queryKey });
        return { right: r.right, total: r.total, review: r.review, best: r.best };
      }}
    />
  );
}
