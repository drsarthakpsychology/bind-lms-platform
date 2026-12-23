import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AskHere } from "@/screens/doubts/ask-here";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Check, ChevronDown, RotateCcw, X } from "lucide-react-native";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { CheckpointResult, LearnStateResult, ModuleTestResult, QuestionReview, TestQuestion } from "@/api/contract";
import { messageOf, reasonOf } from "@/api/errors";
import { keys, qo, useCheckpoint, useLearnState, useMe, useModule } from "@/api/queries";
import { api } from "@/auth";
import { BlueField, Button, FieldProgress, HintText, Jyo, Label, Layer, OptionList, QuietEmpty, RoundButton, Sheet, Skeleton, StillTrying, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { streakMoment } from "@/moments/host";
import { beats, ClosingRule, Confetti, Enter, Press, ProgressRing, RollingNumber, StaggerList, StampMark, Swap } from "@/motion";
import { useHardwareBack } from "@/nav/back";
import { Pill } from "@/screens/learn/parts";
import { currentRun, currentTry, useKeeper, useKeptTest, withOpen } from "@/study/kept-test";
import { saveLearn } from "@/study/state";
import { optionsPrint, resumeOn, type OpenTest } from "@/study/open-test";
import { moodForScore } from "@/lib/reactions/stickers";
import { SochSpot, useSochHere } from "@/soch";
import { aboutOf, sochLines, sochMayClose, sochPlaceFor } from "@/soch/places";
import { optionOrder, testSitting } from "@/study/option-order";
import { plainText, Rich } from "@/study/rich";
import { fonts, layout, space, useLightStatusBar, useTheme } from "@/theme";

/**
 * Checkpoints and module tests (the question screen of docs/DESIGN.md). On
 * the field: close and how far through. On the layer: one question, its
 * answers as stone pills (the picked one turns ink), and the one lime button
 * pinned low. The server grades (answers are never sent to the phone), so
 * nothing is marked right or wrong until the end. The result is a score on
 * the field, with a ring, and every question with the right answer and why.
 */

type Result = { right: number; total: number; review: QuestionReview[]; best?: number };

/** One reviewed question: a tick or a cross with the word, the question, and on tap every answer and why. */
function ReviewItem({ n, q, r, order, start }: { n: number; q: TestQuestion; r: QuestionReview | undefined; /** The options as they were shown. */ order: number[]; /** Open from the first look (the first wrong one). */ start: boolean }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(start);
  const ok = !!r?.correct;
  return (
    <View style={{ gap: space[1] }}>
    <Press testID={`review-${n}`} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`Question ${n + 1}, ${ok ? "right" : "not right"}. ${plainText(q.q)}`} onPress={() => setOpen((x) => !x)} scale={0.99} innerStyle={{ backgroundColor: c.card, borderRadius: 12, padding: space[3] + 2, gap: space[3] }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space[3] }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: ok ? c.ink : c.missBg, alignItems: "center", justifyContent: "center" }}>{ok ? <Check size={15} color={c.bg} strokeWidth={3} /> : <X size={15} color={c.ink} strokeWidth={3} />}</View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T v="caption" tone="muted" num>
            Question {n + 1} · {ok ? "Right" : "Not right"}
          </T>
          <Rich text={q.q} v="bodyStrong" />
        </View>
        <ChevronDown size={18} color={c.faint} style={{ marginTop: 4, transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
      </View>
      {open && r ? (
        <Enter>
          <View style={{ gap: space[2] }} pointerEvents="none">
            <OptionList testID={`review-${n}-options`} options={order.map((o) => plainText(q.options[o] ?? ""))} picked={r.picked === null ? null : order.indexOf(r.picked)} checked answer={order.indexOf(r.answer)} onPick={() => undefined} />
            {r.why ? <HintText testID={`review-${n}-why`}>{plainText(r.why)}</HintText> : null}
          </View>
        </Enter>
      ) : null}
    </Press>
      {open && r ? <AskHere testID={`review-${n}-ask`} place={{ at: "quiz", page: "Study test", path: `/study/${q.key.split(/[:@]/)[0]}`, q: { key: q.key, text: plainText(q.q), right: q.options[r.answer] === undefined ? undefined : plainText(q.options[r.answer]!), pick: r.picked === null || r.picked === undefined ? undefined : plainText(q.options[r.picked] ?? "") } }} /> : null}
    </View>
  );
}

/** A try left halfway, laid over the questions: opens on the same question with the same answers. */
export type Resume = { items: TestQuestion[]; picks: Record<string, number>; i: number };

export function QuizRunner({ sitting: given, n = 0, r = 0, resume, onKeep, title, questions: asked, submit, onDone, doneLabel }: { /** The attempt (testSitting): the same order after reopening and on the website. */ sitting: string; /** How many times this test was finished before this try. */ n?: number; /** Which "Start again" of it this is. */ r?: number; resume?: Resume | null; /** Told after every answer and move, to keep the try. */ onKeep?: (open: OpenTest, questions: TestQuestion[]) => void; title: string; questions: TestQuestion[]; submit: (picks: Record<string, number>) => Promise<Result>; onDone: () => void; doneLabel: string }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  useLightStatusBar();
  // Held from the first look: a refresh behind the screen never changes the questions under the student.
  const [questions] = React.useState(resume?.items ?? asked);
  const [i, setI] = React.useState(resume?.i ?? 0);
  const [resumed, setResumed] = React.useState(!!resume);
  const run = React.useRef(r);
  // Forward questions come in from the right, Previous from the left.
  const [dir, setDir] = React.useState<1 | -1>(1);
  const [picks, setPicks] = React.useState<Record<string, number>>(resume?.picks ?? {});
  const keep = (at: number, now: Record<string, number>) => {
    onKeep?.({ n, r: run.current, at: Date.now(), q: questions.map((x) => x.key), p: questions.map((x) => now[x.key] ?? -1), h: questions.map((x) => optionsPrint(x.options)), i: at }, questions);
  };
  const choose = (key: string, option: number) => {
    const now = { ...picks, [key]: option };
    setPicks(now);
    keep(i, now);
  };
  const restart = () => {
    run.current += 1;
    setResumed(false);
    setPicks({});
    setDir(-1);
    setI(0);
    keep(0, {});
  };
  const [result, setResult] = React.useState<Result | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [leave, setLeave] = React.useState(false);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const q = questions[i];
  // Options are shown in a new order each attempt; the pick kept and sent is always the original place.
  // Held from the first look: saving the result moves the attempt on, the review must not.
  const [sitting] = React.useState(given);
  const orderOf = (x: TestQuestion) => optionOrder(x.options, sitting, x.key);
  const shownOrder = q ? orderOf(q) : [];
  const picked = q ? picks[q.key] : undefined;
  const dirty = Object.keys(picks).length > 0 && !result;

  const exit = React.useCallback(() => {
    if (dirty) setLeave(true);
    else if (router.canGoBack()) router.back();
    else onDone();
  }, [dirty, onDone]);

  useHardwareBack(() => {
    exit();
    return true;
  });

  const next = async () => {
    if (!q || picked === undefined) return;
    if (i < questions.length - 1) {
      setDir(1);
      setI(i + 1);
      keep(i + 1, picks);
      scroll.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    setBusy(true);
    try {
      const r = await submit(picks);
      if (r.right === r.total) haptic.success();
      setResult(r);
      streakMoment.done();
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const closeLeave = React.useCallback(() => setLeave(false), []);
  const pct = result ? Math.round((result.right / Math.max(1, result.total)) * 100) : 0;
  const good = pct >= 70;
  // Soch closes the test, but never over a heavy topic or beside a patient's story (soch/places).
  const here = useSochHere();
  const soch = here && result && sochMayClose(aboutOf(title, questions), aboutOf(questions)) ? sochPlaceFor(moodForScore(result.right, result.total), true) : null;
  const perfect = !!result && result.total > 0 && result.right === result.total;
  const answered = Object.keys(picks).length;
  // The review opens on the ones to learn from: wrong answers first.
  const reviewed = result ? questions.map((qq, n) => ({ qq, n, r: result.review.find((x) => x.key === qq.key) })).sort((x, y) => Number(!!x.r?.correct) - Number(!!y.r?.correct) || x.n - y.n) : [];

  return (
    <View testID="quiz" style={{ flex: 1, backgroundColor: c.field }}>
      <BlueField style={{ gap: space[4] }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <RoundButton onField label={result ? "Close" : "Leave the test"} onPress={result ? onDone : exit} testID="quiz-close">
            <X size={20} color={c.onField} />
          </RoundButton>
          <View style={{ flex: 1 }}>{result ? <T v="small" tone="onFieldMuted" numberOfLines={1}>{title}</T> : <FieldProgress done={answered} total={Math.max(1, questions.length)} label={`${Math.min(i + 1, questions.length)} of ${questions.length}`} />}</View>
        </View>
        {result ? (
          <Enter testID="quiz-result" style={{ gap: space[3] }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
              <ProgressRing pct={pct} size={84} stroke={8} delay={250} color={c.lime} track={c.fieldTint} label={`${pct}%`}>
                <T v="bodyStrong" tone="onField" num>
                  {pct}%
                </T>
              </ProgressRing>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <View accessible accessibilityLabel={`${result.right} of ${result.total} right`} style={{ flexDirection: "row", alignItems: "baseline" }}>
                  <RollingNumber value={result.right} tone="onField" style={{ fontFamily: fonts.big, fontSize: 46, lineHeight: 48, letterSpacing: -1 }} />
                  <T tone="onFieldMuted" num maxFontSizeMultiplier={1.2} style={{ fontFamily: fonts.big, fontSize: 24, lineHeight: 30 }}>
                    {` of ${result.total}`}
                  </T>
                </View>
                <T v="h3" tone="onField">
                  {perfect ? "Every one right" : good ? "A good result" : "Worth another read"}
                </T>
                {result.best !== undefined ? <Pill tone="field">{`Your best: ${result.best} of ${result.total}`}</Pill> : null}
                {/* Full marks: the stamp is pressed on as the success haptic lands. The words above already say it. */}
                {perfect ? (
                  <View style={{ paddingTop: space[2] }}>
                    <StampMark label="Full marks" tone="field" decorative delay={beats.haptic} testID="quiz-stamp" />
                  </View>
                ) : null}
              </View>
            </View>
            {/* The test is closed: the rule draws itself and ends in the lime square. */}
            <ClosingRule tone="field" delay={beats.sticker} testID="quiz-rule" />
          </Enter>
        ) : (
          <T v="small" tone="onFieldMuted" numberOfLines={1}>
            {title}
          </T>
        )}
      </BlueField>
      <Layer style={{ paddingHorizontal: 0, paddingTop: 0, gap: 0 }}>
        <ScrollView keyboardShouldPersistTaps="handled" ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: layout.gutter, paddingTop: space[5], gap: space[4], width: "100%", maxWidth: layout.readingWidth + layout.gutter * 2, alignSelf: "center" }}>
          {result ? (
            <>
              {perfect || soch ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
                  {soch ? <SochSpot place={soch} size={88} /> : <Jyo pose="wellDone" size={56} />}
                  <T style={{ flex: 1 }}>{perfect ? "Nothing to fix here. Come back for the re-test when it is due." : soch ? sochLines(soch)[0] : null}</T>
                </View>
              ) : null}
              <Label>{perfect ? "Your answers" : "Tap a question to see the right answer and why"}</Label>
              <StaggerList style={{ gap: space[2] }}>
                {reviewed.map(({ qq, n, r }, at) => (
                  <ReviewItem key={qq.key} n={n} q={qq} r={r} order={orderOf(qq)} start={at === 0 && !!r && !r.correct} />
                ))}
              </StaggerList>
            </>
          ) : q ? (
            <>
            {resumed ? (
              <View testID="quiz-back-again" style={{ backgroundColor: c.card, borderRadius: layout.radius, paddingHorizontal: space[4], paddingTop: space[3], gap: space[1] }}>
                <T v="small">You are back where you stopped. Your answers are kept.</T>
                <Button kind="text" label="Start again" icon={<RotateCcw size={18} color={c.link} />} onPress={restart} testID="quiz-restart" />
              </View>
            ) : null}
            <Swap k={q.key} dir={dir} style={{ gap: space[4] }} testID={`question-${i}`}>
              <Rich text={q.q} v="h2" accessibilityRole="header" />
              <OptionList testID="option" options={shownOrder.map((o) => plainText(q.options[o] ?? ""))} picked={picked === undefined ? null : shownOrder.indexOf(picked)} onPick={(j) => choose(q.key, shownOrder[j] ?? j)} />
            </Swap>
            </>
          ) : (
            <QuietEmpty sketch="tick" title="No questions right now" body="Every question here is already right." />
          )}
        </ScrollView>
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: space[2], paddingBottom: insets.bottom + space[3], gap: space[1], backgroundColor: c.bg }}>
          {result ? (
            <Button label={doneLabel} onPress={onDone} testID="quiz-done" />
          ) : (
            <>
              <Button label={i < questions.length - 1 ? "Next" : "Check my answers"} disabled={picked === undefined} busy={busy} needsServer={i >= questions.length - 1} onPress={() => void next()} testID="quiz-next" />
              {/* The row is always there (hidden on the first question) so Next never moves under the thumb. */}
              <View style={{ opacity: i > 0 ? 1 : 0 }} pointerEvents={i > 0 ? "auto" : "none"} accessibilityElementsHidden={i === 0} importantForAccessibility={i > 0 ? "auto" : "no-hide-descendants"}>
                <Button kind="text" full label="Previous question" icon={<ArrowLeft size={18} color={c.link} />} disabled={i === 0} onPress={() => { setDir(-1); setI(i - 1); keep(i - 1, picks); }} testID="quiz-prev" />
              </View>
            </>
          )}
        </View>
      </Layer>
      {perfect ? <Confetti fire={1} /> : null}
      <Sheet open={leave} onClose={closeLeave} title="Leave the test?">
        <View style={{ gap: space[3] }}>
          <T tone="muted">{onKeep ? "Your answers are kept. You can carry on from here later." : "Your answers so far are not saved."}</T>
          <Button kind="ink" label="Keep going" onPress={closeLeave} />
          <Button
            kind="quiet"
            label="Leave"
            onPress={() => {
              setLeave(false);
              if (router.canGoBack()) router.back();
              else onDone();
            }}
            testID="quiz-leave"
          />
        </View>
      </Sheet>
    </View>
  );
}

/** Waiting for the questions, or the calm line when they could not load: the same field and layer, with a way out. */
function QuizWait({ what, failed, error, onRetry, onClose }: { what: string; failed: boolean; error: unknown; onRetry: () => void; onClose: () => void }) {
  const c = useTheme();
  useLightStatusBar();
  return (
    <View testID={error ? "quiz-error" : "quiz-skeleton"} style={{ flex: 1, backgroundColor: c.field }}>
      <BlueField>
        <RoundButton onField label="Close" onPress={onClose} testID="quiz-close">
          <X size={20} color={c.onField} />
        </RoundButton>
      </BlueField>
      <Layer>
        {error ? (
          <QuietEmpty testID="load-error" title={`Could not load ${what}`} body={reasonOf(error)} action={{ label: "Try again", onPress: onRetry }} />
        ) : (
          <View style={{ gap: space[3] }}>
            <Skeleton w="90%" h={26} />
            <Skeleton w="60%" h={26} />
            {[0, 1, 2, 3].map((k) => (
              <Skeleton key={k} h={52} r={layout.radius} />
            ))}
            <StillTrying failed={failed} />
          </View>
        )}
      </Layer>
    </View>
  );
}

/**
 * Opens on the student's unfinished try when there is one. While the account's
 * own record is being read again it waits, so a try already finished on another
 * device is never opened as if it were still going.
 */
function KeptQuiz({ where, testKey, title, questions, kept, whole, onDone, submit, onOpen }: { where: string; testKey: string; title: string; questions: TestQuestion[]; kept: ReturnType<typeof useKeptTest>; /** The test asks every question (a module test), not a picked round. */ whole: boolean; onDone: () => void; submit: (picks: Record<string, number>) => Promise<Result>; /** The test is on screen. */ onOpen: () => void }) {
  const qc = useQueryClient();
  const learn = useLearnState();
  const me = useMe();
  const keeper = useKeeper(qc, me.data?.id, where);
  const state = learn.data?.state;
  React.useEffect(() => onOpen(), [onOpen]);
  // Decided once, on the first look.
  const [start] = React.useState(() => {
    const open = currentTry(kept ?? null, state, testKey);
    const back = open ? resumeOn(open, questions, (q) => q.key, whole) : null;
    return { ...currentRun(kept ?? null, state, testKey), resume: back };
  });
  return (
    <QuizRunner
      sitting={testSitting(me.data?.id, start.n)}
      n={start.n}
      r={start.r}
      resume={start.resume}
      onKeep={(open, asked) => keeper.keep({ key: testKey, title, open, questions: asked })}
      title={title}
      questions={questions}
      doneLabel="Back to the module"
      onDone={onDone}
      submit={async (picks) => {
        const r = await submit(picks);
        keeper.done();
        return r;
      }}
    />
  );
}

/** How long a test waits for the account's newest record before it opens with the phone's copy. */
const WAIT_MS = 2500;

/** True once the phone's kept try and the account's record are in hand (or the network is too slow to wait for). Stays true, so a later refresh never closes a running test. */
function useReadyToOpen(kept: ReturnType<typeof useKeptTest>): { ready: boolean; opened: () => void } {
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

export function CheckpointScreen() {
  const qc = useQueryClient();
  const p = useLocalSearchParams<{ moduleId: string; n: string }>();
  const moduleId = String(p.moduleId ?? "");
  const n = Number(p.n ?? 1);
  const q = useCheckpoint(moduleId, n);
  const learn = useLearnState();
  const me = useMe();
  // Once answers are sent this sitting is used up: drop its questions when the screen closes, so the next one is fresh.
  const sent = React.useRef(false);
  React.useEffect(
    () => () => {
      if (sent.current) qc.removeQueries({ queryKey: keys.checkpoint(moduleId, n), exact: true });
    },
    [qc, moduleId, n],
  );
  const done = () => router.replace(`/study/${encodeURIComponent(moduleId)}`);
  const close = () => (router.canGoBack() ? router.back() : done());
  // The attempt number comes with the learn state: wait for it, unless it cannot be had.
  const kept = useKeptTest(me.data?.id, `${moduleId}/${n}`);
  // No internet: the questions this phone kept with the answers are enough to go on.
  const paper = q.data ?? (kept && (q.isError || q.fetchStatus === "paused") ? kept : null);
  const gate = useReadyToOpen(kept);
  // The server's round is not this try's (started on another device, or not sent from here yet): tell the
  // server where the student is and ask once more. Its questions are the ones shown, never the phone's old copy.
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
  if (!paper || !gate.ready || lacking) return <QuizWait what="this checkpoint" failed={q.failureCount > 0} error={q.isError && kept !== undefined ? q.error : null} onRetry={() => void q.refetch()} onClose={close} />;
  return (
    <KeptQuiz
      where={`${moduleId}/${n}`}
      testKey={paper.key}
      title={paper.title}
      questions={paper.questions}
      kept={kept}
      whole={false}
      onOpen={gate.opened}
      onDone={done}
      submit={async (picks) => {
        const r = await api.post<CheckpointResult>(`/study/modules/${encodeURIComponent(moduleId)}/checkpoints/${n}/answers`, { picks });
        sent.current = true;
        qc.setQueryData<LearnStateResult>(keys.learn, (old) => (old ? { ...old, state: r.state } : old));
        void qc.invalidateQueries({ queryKey: keys.module(moduleId) });
        return { right: r.right, total: r.asked, review: r.review };
      }}
    />
  );
}

export function ModuleTestScreen() {
  const qc = useQueryClient();
  const p = useLocalSearchParams<{ moduleId: string }>();
  const moduleId = String(p.moduleId ?? "");
  const mod = useModule(moduleId);
  const learn = useLearnState();
  const me = useMe();
  // The module names its test section. Ask for the test only once that is known (asking for a
  // made-up id first cost a wasted round trip and a second wait); both are usually loaded ahead.
  const testId = mod.data?.sections.find((s) => s.isTest)?.id ?? null;
  const q = useQuery({ ...qo.section(moduleId, testId ?? ""), enabled: !!testId });
  const done = () => router.replace(`/study/${encodeURIComponent(moduleId)}`);
  const close = () => (router.canGoBack() ? router.back() : done());
  const kept = useKeptTest(me.data?.id, moduleId);
  const gate = useReadyToOpen(kept);
  if (!q.data?.test) {
    const noTest = (q.data && !q.data.test) || (mod.data && !testId);
    const error = q.isError ? q.error : mod.isError && !mod.data ? mod.error : noTest ? new Error("not found") : null;
    return <QuizWait what="the module test" failed={q.failureCount > 0 || mod.failureCount > 0} error={error} onRetry={() => void (testId ? q.refetch() : mod.refetch())} onClose={close} />;
  }
  if (!gate.ready) return <QuizWait what="the module test" failed={false} error={null} onRetry={() => void learn.refetch()} onClose={close} />;
  return (
    <KeptQuiz
      where={moduleId}
      testKey={moduleId}
      title={`Module ${q.data.moduleNum} test`}
      questions={q.data.test.questions}
      kept={kept}
      whole
      onOpen={gate.opened}
      onDone={done}
      submit={async (picks) => {
        const r = await api.post<ModuleTestResult>(`/study/modules/${encodeURIComponent(moduleId)}/test`, { picks });
        qc.setQueryData<LearnStateResult>(keys.learn, (old) => (old ? { ...old, state: r.state } : old));
        void qc.invalidateQueries({ queryKey: keys.module(moduleId) });
        void qc.invalidateQueries({ queryKey: keys.study });
        void qc.invalidateQueries({ queryKey: keys.achievements });
        return { right: r.right, total: r.total, review: r.review, best: r.best };
      }}
    />
  );
}
