import { useQuietFeel } from "@/lib/quiet";
import { router, useLocalSearchParams } from "expo-router";
import { AskHere } from "@/screens/doubts/ask-here";
import { pushOnce } from "@/api/prefetch";
import { ArrowLeft, ArrowRight, Check, Clock, Flag, Grid3x3, History, Send, TriangleAlert, X as XMark } from "lucide-react-native";
import * as React from "react";
import { AppState, Pressable, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { day } from "@/admin/format";
import { Button, QuietEmpty, Row, RowList, RowsSkeleton, Screen, Section, Sheet, T, StillTrying, Filters, filterGroup } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Burst, presets, ProgressFill, Swap } from "@/motion";
import { PixelLoader, useSlow } from "@/moments/parts";
import { pathFromLink } from "@/nav/targets";
import { Rich } from "@/study/rich";
import { fonts, layout, space, useTheme } from "@/theme";
import { moveError, play, useRead } from "../api";
import type { PrepMockResult, PrepMocks } from "../contract";
import { EndPanel, FrameError, FrameLoading, GameFrame, MoveError, loadLine } from "../frame";
import { sayOnIos } from "../say";
import { type Ticker, useTick, useTicker } from "../ticker";
import { Stagger } from "../fx";
import { AnswerRow } from "../parts";
import { reactions } from "../reactions";
import type { MockMeta, MockPaper, MockResult, MockReviewRow, MockSpec } from "../types";
import { QuestionBody } from "./set";
import { optionOrder } from "@/study/option-order";

/**
 * Timed mock papers, as the website's /prep/mock: a fresh paper sampled on the
 * server (prep.mockStart), the clock from the server's deadline, every
 * question one tap away in the palette, Mark for review, and hand-in
 * (prep.mockSubmit) by the student or on its own at time-up. Answers stay on
 * the phone until hand-in; the server scores the stored paper.
 */

const enc = encodeURIComponent;
const WARN_MS = 5 * 60_000;

export const marksText = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, "")} ${Math.abs(n) === 1 ? "mark" : "marks"}`;
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};
const asSpecs = (d: PrepMocks | undefined) => ((d?.specs ?? []) as unknown as MockSpec[]).map((s) => ({ ...s, sections: Array.isArray(s.sections) ? s.sections : [] }));

/** The facts of one pattern, in the website's words. */
function Facts({ spec }: { spec: MockSpec }) {
  // No question or section counts (owner rule: small counts make a paper look thin).
  const lines = [
    `${spec.minutes} minutes`,
    `${marksText(spec.marksPerRight)} for a right answer`,
    spec.marksPerWrong ? `${marksText(-spec.marksPerWrong)} off for a wrong answer; a blank gets 0` : "No negative marking: never leave one blank",
  ];
  return (
    <View style={{ gap: space[2] }}>
      {lines.map((l) => (
        <View key={l} style={{ flexDirection: "row", gap: space[3] }}>
          <T v="small" tone="muted">
            •
          </T>
          <T v="small" style={{ flex: 1 }}>
            {l}
          </T>
        </View>
      ))}
      {spec.sections.length > 1 ? (
        <T v="small" tone="muted">
          {spec.sections.map((s) => s.title).join(" · ")}
        </T>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ list */

/** /prep/mock: the full paper first, the shorter sectional tests, then your past mocks. */
export function MocksScreen() {
  const c = useTheme();
  const q = useRead<PrepMocks>("/prep/mock");
  const specs = asSpecs(q.data);
  const [full, ...parts] = specs;
  const done = ((q.data?.history ?? []) as unknown as MockMeta[]).filter((h) => h.submittedAt);
  const name = (id: string) => specs.find((s) => s.id === id)?.title ?? "Mock test";
  return (
    <Screen testID="mocks" title="Mock tests" lead="Timed papers, mostly questions you have not seen." onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {(q.isError && q.data === undefined) ? (
        <QuietEmpty testID="load-error" title="That didn't load" body={loadLine(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
      ) : !q.data ? (
        <RowsSkeleton rows={5} />
      ) : !full ? (
        <QuietEmpty sketch="book" title="No mock tests yet" body="New papers are on their way." />
      ) : (
        <Stagger gap={space[6]}>
          <View style={{ gap: space[4], borderRadius: layout.radiusLg, padding: space[4], backgroundColor: c.card }}>
            <T v="label" tone="muted">
              Full paper
            </T>
            <T v="h2">{full.title}</T>
            <Facts spec={full} />
            <Button label="Open" icon={<ArrowRight size={18} color={c.onPrimary} />} onPress={() => pushOnce(`/prep/mock/${enc(full.id)}`)} testID={`mock-open-${full.id}`} />
          </View>
          {parts.length ? (
            <Section title="Shorter sectional tests">
              <T v="small" tone="muted">
                {`${parts[0]!.minutes} minutes each, one subject group.`}
              </T>
              <RowList>
                {parts.map((s) => (
                  <Row key={s.id} testID={`mock-open-${s.id}`} title={s.title} meta={`${s.minutes} minutes`} icon={<Clock size={20} color={c.muted} />} onPress={() => pushOnce(`/prep/mock/${enc(s.id)}`)} />
                ))}
              </RowList>
            </Section>
          ) : null}
          {done.length ? (
            <Section title="Your past mocks">
              <RowList>
                {done.map((h) => (
                  <Row
                    key={h.id}
                    testID={`mock-past-${h.id}`}
                    title={name(h.specId)}
                    meta={day(h.submittedAt, true) || undefined}
                    icon={<History size={20} color={c.muted} />}
                    trailing={
                      <T style={{ fontFamily: fonts.big, fontSize: 16, lineHeight: 20, color: c.ink }} num>
                        {`${h.score ?? 0}/${h.max ?? 0}`}
                      </T>
                    }
                    onPress={() => pushOnce(`/prep/mock/result/${enc(h.id)}`)}
                  />
                ))}
              </RowList>
            </Section>
          ) : null}
        </Stagger>
      )}
    </Screen>
  );
}

/* ------------------------------------------------------------------ exam */

type CellState = "answered" | "answered-marked" | "marked" | "not-answered" | "not-visited";
const CELL_LABEL: Record<CellState, string> = { answered: "Answered", "answered-marked": "Answered and marked", marked: "Marked for review", "not-answered": "Not answered", "not-visited": "Not visited" };
const cellState = (answered: boolean, marked: boolean, visited: boolean): CellState => (answered ? (marked ? "answered-marked" : "answered") : marked ? "marked" : visited ? "not-answered" : "not-visited");

/** One numbered square in the palette: filled when answered, a flag when marked, dashed when not yet seen. */
function Cell({ n, st, current, onPress }: { n: number; st: CellState; current: boolean; onPress: () => void }) {
  const c = useTheme();
  const filled = st === "answered" || st === "answered-marked";
  const marked = st === "marked" || st === "answered-marked";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Question ${n}: ${CELL_LABEL[st]}${current ? ", open now" : ""}`}
      onPress={onPress}
      testID={`palette-${n}`}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: current ? 2.5 : 1.5,
        borderStyle: st === "not-visited" ? "dashed" : "solid",
        borderColor: current ? c.accent : st === "not-visited" ? c.cardLine : c.ink,
        backgroundColor: filled ? c.ink : pressed ? c.tint : "transparent",
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      <T v="small" num style={{ fontFamily: fonts.semibold, color: filled ? c.bg : c.ink }}>
        {n}
      </T>
      {marked ? (
        <View style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: 9, backgroundColor: c.primary, borderWidth: 1.5, borderColor: c.ink, alignItems: "center", justifyContent: "center" }}>
          <Flag size={10} color={c.onPrimary} strokeWidth={3} />
        </View>
      ) : null}
    </Pressable>
  );
}

type ClockProps = { ticker: Ticker; deadline: number; skew: number };

/** The clock pill. It alone redraws each second; the question and options do not. */
function MockClock({ ticker, deadline, skew }: ClockProps) {
  const c = useTheme();
  // Whole seconds left: the pill redraws once a second, never more.
  const secs = useTick(ticker, (t) => Math.ceil((deadline - (t + skew)) / 1000));
  const left = secs * 1000;
  const warn = left <= WARN_MS;
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={`Time left ${clock(left)}`} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 40, paddingHorizontal: space[3], borderRadius: 10, backgroundColor: warn ? c.missBg : c.fieldTint }} testID="mock-clock">
      {warn ? <TriangleAlert size={16} color={c.ink} /> : <Clock size={16} color={c.onField} />}
      <T style={{ fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, color: warn ? c.ink : c.onField }} num>
        {clock(left)}
      </T>
    </View>
  );
}

/** "5 minutes left" and "1 minute left", each shown through its minute (TalkBack reads it). */
function MockWarnLine({ ticker, deadline, skew }: ClockProps) {
  const minute = useTick(ticker, (t) => {
    const left = deadline - (t + skew);
    if (left > WARN_MS) return 0;
    const m = Math.ceil(left / 60000);
    return m === 5 || m === 1 ? m : 0;
  });
  if (!minute) return null;
  return (
    <T v="small" tone="alert" accessibilityLiveRegion="polite">
      {minute === 5 ? "5 minutes left" : "1 minute left"}
    </T>
  );
}

/** /prep/mock/:spec: intro, then the paper under the clock, then the result. */
export function MockExamScreen() {
  const { spec: specId = "" } = useLocalSearchParams<{ spec: string }>();
  const c = useTheme();
  const reduce = useReducedMotion();
  const list = useRead<PrepMocks>("/prep/mock");
  const spec = asSpecs(list.data).find((s) => s.id === specId) ?? null;

  const [paper, setPaper] = React.useState<MockPaper | null>(null);
  // The clock is running: no vibration or sound.
  useQuietFeel(!!paper);
  const [starting, setStarting] = React.useState(false);
  const [startError, setStartError] = React.useState<string | null>(null);
  const [answers, setAnswers] = React.useState<Record<string, number | null>>({});
  const [marked, setMarked] = React.useState<Record<string, boolean>>({});
  const [visited, setVisited] = React.useState<Record<string, boolean>>({});
  const [at, setAt] = React.useState(0);
  const [dir, setDir] = React.useState<1 | -1>(1);
  // The time lives in a ticker, not in state: a tick redraws the clock pill only, never the question.
  const ticker = useTicker();
  const [skew, setSkew] = React.useState(0);
  const [palette, setPalette] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState<false | "you" | "auto">(false);
  // Waits over a second show the pixel loader with what is happening.
  const slowStart = useSlow(starting);
  const slowSubmit = useSlow(!!submitting);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<MockResult | null>(null);
  const times = React.useRef<Record<string, number>>({});
  const since = React.useRef<{ id: string; at: number } | null>(null);
  const autoFired = React.useRef(false);
  const submitRef = React.useRef<(auto: boolean) => void>(() => undefined);

  const flat = React.useMemo(() => (paper ? paper.sections.flatMap((s, si) => s.questions.map((q) => ({ q, si, title: s.title }))) : []), [paper]);
  const counts = React.useMemo(() => {
    const n = { answered: 0, marked: 0, notAnswered: 0, notVisited: 0 };
    for (const x of flat) {
      const st = cellState(answers[x.q.id] != null, !!marked[x.q.id], !!visited[x.q.id]);
      if (st === "answered" || st === "answered-marked") n.answered++;
      if (st === "marked" || st === "answered-marked") n.marked++;
      if (st === "not-answered") n.notAnswered++;
      if (st === "not-visited") n.notVisited++;
    }
    return n;
  }, [flat, answers, marked, visited]);

  /** Adds the time on the open question to its total (called on every move and at hand-in). */
  const stopClock = () => {
    const a = since.current;
    if (!a) return;
    const t = Date.now();
    times.current[a.id] = (times.current[a.id] ?? 0) + (t - a.at);
    since.current = { id: a.id, at: t };
  };
  const go = (i: number) => {
    if (!flat[i]) return;
    stopClock();
    setDir(i >= at ? 1 : -1);
    setAt(i);
    setVisited((v) => ({ ...v, [flat[i]!.q.id]: true }));
    since.current = { id: flat[i]!.q.id, at: Date.now() };
  };

  const start = async () => {
    if (!spec || starting) return;
    setStarting(true);
    setStartError(null);
    try {
      const r = await play<MockPaper | { error: string }>("prep", "mockStart", spec.id);
      if ("error" in r) {
        setStartError(r.error);
        return;
      }
      const t = Date.now();
      setSkew(r.serverNow - t);
      ticker.set(t);
      setPaper(r);
      const first = r.sections.flatMap((s) => s.questions)[0];
      if (first) {
        setVisited({ [first.id]: true });
        since.current = { id: first.id, at: t };
      }
      reactions.dismiss();
    } catch (e) {
      setStartError(moveError(e) || "Couldn't start the mock. Check your connection and try again.");
    } finally {
      setStarting(false);
    }
  };

  const submit = async (isAuto: boolean) => {
    if (!paper || submitting) return;
    stopClock();
    setConfirm(true);
    setSubmitting(isAuto ? "auto" : "you");
    setError(null);
    try {
      const r = await play<MockResult | { error: string }>("prep", "mockSubmit", {
        specId: paper.specId,
        attemptId: paper.attemptId,
        sections: paper.sections.map((s) => ({ title: s.title, ids: s.questions.map((q) => q.id) })),
        answers,
        marked: Object.keys(marked).filter((k) => marked[k]),
        times: Object.fromEntries(Object.entries(times.current).map(([k, v]) => [k, Math.round(v)])),
      });
      if ("error" in r) {
        setError(r.error);
        return;
      }
      setConfirm(false);
      setResult(r);
    } catch {
      setError("Couldn't submit. Your answers are still here.");
    } finally {
      setSubmitting(false);
    }
  };
  React.useEffect(() => {
    submitRef.current = (isAuto: boolean) => void submit(isAuto);
  });

  // The clock: one tick a second, from the server's deadline. Coming back
  // from the background reads the time again, so it never drifts.
  const live = !!paper && !result;
  const warned = React.useRef(99);
  React.useEffect(() => {
    if (!live || !paper) return;
    const tick = () => {
      const t = Date.now();
      ticker.set(t);
      // Five minutes and one minute left: one warning bump each, and VoiceOver hears it (TalkBack reads the live line).
      const leftNow = paper.deadline - (t + skew);
      for (const m of [5, 1] as const) {
        if (leftNow > 0 && leftNow <= m * 60_000 && warned.current > m) {
          warned.current = m;
          haptic.warn();
          sayOnIos(m === 5 ? "5 minutes left" : "1 minute left");
          break;
        }
      }
      if (paper.deadline - (t + skew) <= 0 && !autoFired.current) {
        autoFired.current = true;
        haptic.warn();
        submitRef.current(true);
      }
    };
    const id = setInterval(tick, 1000);
    const sub = AppState.addEventListener("change", (s) => s === "active" && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [live, paper, skew, ticker]);
  // One steady handler for the answer rows: a tap redraws only the rows that change.
  const curId = flat[at]?.q.id;
  const pickAt = React.useCallback(
    (j: number) => {
      if (curId) setAnswers((a) => ({ ...a, [curId]: j }));
    },
    [curId],
  );
  /** Time is up (redraws this screen once, when it flips). */
  const over = useTick(ticker, (t) => !!paper && paper.deadline - (t + skew) <= 0);

  if (list.isError && list.data === undefined) return <FrameError title="Mock test" web="/prep/mock" error={list.error} onRetry={() => void list.refetch()} />;
  if (!list.data) return <FrameLoading title="Mock test" />;
  if (!spec) {
    return (
      <GameFrame title="Mock test">
        <QuietEmpty title="That mock doesn't exist" body="Go back and pick one from the list." />
      </GameFrame>
    );
  }

  if (result) {
    return (
      <GameFrame testID="mock-result" title={spec.title} thumb={<Button label="Back to the mock tests" onPress={() => router.back()} testID="mock-done" />}>
        <MockResultBody r={result} fresh />
      </GameFrame>
    );
  }

  if (!paper) {
    return (
      <GameFrame testID="mock-intro" title="" thumb={<Button label="Start the mock" busy={starting} onPress={() => start()} testID="mock-start" />}>
        <Animated.View entering={reduce ? undefined : presets.fade()} style={{ gap: space[4], paddingTop: space[4] }}>
          <T v="display">{spec.title}</T>
          <Facts spec={spec} />
          <T v="small" tone="muted">
            The timer starts when you press Start. It submits on its own when time is up.
          </T>
          <MoveError text={startError} />
          {slowStart ? <PixelLoader label="Setting out your paper" /> : null}
        </Animated.View>
      </GameFrame>
    );
  }

  const cur = flat[at];
  const q = cur?.q;
  const isMarked = q ? !!marked[q.id] : false;
  const toggleMark = () => {
    if (!q) return;
    haptic.select();
    setMarked((m) => ({ ...m, [q.id]: !m[q.id] }));
  };
  const hud = (
    <View style={{ gap: space[2] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <MockClock ticker={ticker} deadline={paper.deadline} skew={skew} />
        <View style={{ flex: 1 }} />
        <Pressable accessibilityRole="button" accessibilityLabel="All questions" onPress={() => setPalette(true)} hitSlop={4} testID="mock-palette" style={({ pressed }) => ({ minHeight: 40, flexDirection: "row", alignItems: "center", gap: space[1], paddingHorizontal: space[3], borderRadius: 10, backgroundColor: c.fieldTint, opacity: pressed ? 0.8 : 1 })}>
          <Grid3x3 size={16} color={c.onField} />
          <T v="small" num tone="onField" style={{ fontFamily: fonts.semibold }}>{`${counts.answered}/${flat.length}`}</T>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Submit" onPress={() => setConfirm(true)} hitSlop={4} testID="mock-submit-open" style={({ pressed }) => ({ minHeight: 40, flexDirection: "row", alignItems: "center", gap: space[1], paddingHorizontal: space[3], borderRadius: 10, backgroundColor: c.ink, opacity: pressed ? 0.85 : 1 })}>
          <Send size={15} color={c.bg} />
          <T v="small" style={{ fontFamily: fonts.semibold, color: c.bg }}>
            Submit
          </T>
        </Pressable>
      </View>
      <ProgressFill pct={(counts.answered / Math.max(1, flat.length)) * 100} height={3} />
      <MockWarnLine ticker={ticker} deadline={paper.deadline} skew={skew} />
    </View>
  );

  return (
    <GameFrame
      testID="mock-exam"
      title={spec.title}
      hud={hud}
      confirmLeave
      scrollKey={at}
      thumb={
        <View style={{ flexDirection: "row", gap: space[2] }}>
          <Button kind="quiet" full={false} label="Back" icon={<ArrowLeft size={18} color={c.ink} />} disabled={at === 0} onPress={() => go(at - 1)} testID="mock-back" />
          <Button kind="quiet" full={false} label={isMarked ? "Marked" : "Mark"} icon={<Flag size={16} color={c.ink} fill={isMarked ? c.primary : "transparent"} />} onPress={toggleMark} testID="mock-mark" />
          <View style={{ flex: 1 }}>
            <Button label={at + 1 >= flat.length ? "Review" : "Next"} onPress={() => (at + 1 >= flat.length ? setPalette(true) : go(at + 1))} testID="mock-next" />
          </View>
        </View>
      }
    >
      {q && cur ? (
        <Swap k={q.id} dir={dir > 0 ? 1 : -1} style={{ gap: space[4] }}>
          <T v="caption" tone="muted" num>
            {`${paper.sections.length > 1 ? `${cur.title} · ` : ""}Question ${at + 1} of ${flat.length}`}
          </T>
          <QuestionBody q={q} />
          <View style={{ gap: space[3] }} accessibilityRole="radiogroup">
            {optionOrder(q.options, paper.attemptId ?? "", q.id).map((j, place) => (
              <AnswerRow key={j} index={place} value={j} text={q.options[j]!} testID={`mock-option-${j}`} state={answers[q.id] === j ? "picked" : "idle"} onPick={pickAt} />
            ))}
          </View>
          {answers[q.id] != null ? (
            <Button kind="text" label="Clear my answer" onPress={() => setAnswers((a) => ({ ...a, [q.id]: null }))} testID="mock-clear" />
          ) : null}
        </Swap>
      ) : null}

      <Sheet open={palette} onClose={() => setPalette(false)} title="All questions" testID="mock-palette-sheet">
        <View style={{ gap: space[4] }}>
          {paper.sections.map((s, si) => {
            const offset = paper.sections.slice(0, si).reduce((a, x) => a + x.questions.length, 0);
            return (
              <View key={`${s.title}-${si}`} style={{ gap: space[2] }}>
                {paper.sections.length > 1 ? (
                  <T v="label" tone="muted">
                    {s.title}
                  </T>
                ) : null}
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                  {s.questions.map((x, k) => (
                    <Cell
                      key={x.id}
                      n={offset + k + 1}
                      current={offset + k === at}
                      st={cellState(answers[x.id] != null, !!marked[x.id], !!visited[x.id])}
                      onPress={() => {
                        setPalette(false);
                        go(offset + k);
                      }}
                    />
                  ))}
                </View>
              </View>
            );
          })}
          <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[4], rowGap: space[1] }}>
            {[
              ["Answered", counts.answered],
              ["Marked", counts.marked],
              ["Not answered", counts.notAnswered],
              ["Not visited", counts.notVisited],
            ].map(([l, n]) => (
              <T key={String(l)} v="small" tone="muted" num>{`${l}: ${n}`}</T>
            ))}
          </View>
          <Button label="Submit the paper" kind="quiet" onPress={() => { setPalette(false); setConfirm(true); }} testID="mock-palette-submit" />
        </View>
      </Sheet>

      <Sheet open={confirm} onClose={() => !submitting && setConfirm(false)} title={submitting ? (submitting === "auto" ? "Time's up. Submitting..." : "Submitting...") : "Submit your paper?"} testID="mock-confirm">
        <View style={{ gap: space[3] }}>
          <View style={{ flexDirection: "row", gap: space[5] }}>
            {[
              ["Answered", counts.answered],
              ["Not answered", counts.notAnswered + counts.notVisited],
              ["Marked", counts.marked],
            ].map(([l, n]) => (
              <View key={String(l)} accessible accessibilityLabel={`${l}: ${n}`}>
                <T v="score" num>
                  {String(n)}
                </T>
                <T v="caption" tone="muted">
                  {l}
                </T>
              </View>
            ))}
          </View>
          {!submitting && !over ? (
            <T v="small" tone="muted">
              The clock keeps running.
            </T>
          ) : null}
          <MoveError text={error} />
          {slowSubmit ? <PixelLoader label="Marking your paper" /> : null}
          <Button label={error ? "Try again" : "Submit now"} icon={<Send size={18} color={c.onPrimary} />} busy={!!submitting} onPress={() => submit(over)} testID="mock-submit" />
          {!submitting && !over ? <Button kind="text" label="Keep going" onPress={() => setConfirm(false)} testID="mock-keep" /> : null}
        </View>
      </Sheet>
    </GameFrame>
  );
}

/* ---------------------------------------------------------------- result */

type Filter = "all" | "wrong" | "blank" | "marked";

/** The result and the full review, the same for a fresh hand-in and a saved mock. */
export function MockResultBody({ r, fresh }: { r: MockResult; fresh?: boolean }) {
  const [filter, setFilter] = React.useState<Filter>("all");
  const [open, setOpen] = React.useState<number | null>(null);
  const [burst, setBurst] = React.useState(0);
  const pct = r.max ? Math.max(0, r.score) / r.max : 0;
  React.useEffect(() => {
    if (!fresh || pct < 0.6) return;
    const id = setTimeout(() => setBurst(1), 400);
    return () => clearTimeout(id);
  }, [fresh, pct]);
  const rows = r.rows.map((row, i) => ({ row, i })).filter(({ row }) => (filter === "wrong" ? row.chosen !== null && !row.correct : filter === "blank" ? row.chosen === null : filter === "marked" ? row.marked : true));
  const standing = !r.saved ? "This attempt wasn't saved, so it has no rank." : r.standing && r.standing.of > 1 ? `#${r.standing.rank} of ${r.standing.of}${r.standing.percentile !== null ? `, ahead of ${r.standing.percentile}%` : ""}` : "You're the first VIBHA student to finish this mock. Your rank appears as others take it.";
  const perQ = r.rows.length ? Math.round(r.totalMs / 1000 / r.rows.length) : 0;
  const shown = open !== null ? r.rows[open] : null;
  // Previous and Next stay inside what is filtered (reviewing "Wrong" steps through the wrong ones only).
  const pos = open === null ? -1 : rows.findIndex((x) => x.i === open);
  const before = pos > 0 ? rows[pos - 1]!.i : null;
  const after = pos >= 0 && pos + 1 < rows.length ? rows[pos + 1]!.i : null;
  return (
    <View style={{ gap: space[6] }}>
      <View>
        <EndPanel kicker="Your score" score={String(r.score)} scoreOf={`/ ${r.max}`} right={r.right} total={Math.max(1, r.right + r.wrong + r.blank)} outcome={fresh ? (pct >= 0.6 ? "won" : pct >= 0.35 ? "mixed" : "lost") : undefined} line={r.late ? "Handed in after the time was up." : undefined} stats={[{ label: "Right", value: String(r.right) }, { label: "Wrong", value: String(r.wrong) }, { label: "Blank", value: String(r.blank) }, ...(r.accuracy !== null ? [{ label: "Accuracy", value: `${Math.round(r.accuracy * 100)}%` }] : [])]}>
          <View style={{ gap: space[1] }}>
            <T v="label" tone="muted">
              Among VIBHA students
            </T>
            <T v="bodyStrong" testID="mock-standing">
              {standing}
            </T>
            {r.totalMs ? (
              <T v="small" tone="muted" num>
                {`Time used ${clock(r.totalMs)}${perQ ? `, about ${perQ} s a question` : ""}`}
              </T>
            ) : null}
          </View>
        </EndPanel>
        <View pointerEvents="none" style={{ position: "absolute", left: 40, top: 70 }}>
          <Burst fire={burst} reach={48} />
        </View>
      </View>

      {r.sections.length > 1 ? (
        <Section title="By section">
          <View style={{ gap: space[3] }}>
            {r.sections.map((s) => (
              <View key={s.title} style={{ gap: space[1] }} accessible accessibilityLabel={`${s.title}: ${s.score} of ${s.max}`}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
                  <T v="bodyStrong" style={{ flex: 1 }}>
                    {s.title}
                  </T>
                  <T v="small" num>{`${s.score}/${s.max}`}</T>
                </View>
                <ProgressFill pct={s.max ? (Math.max(0, s.score) / s.max) * 100 : 0} height={4} />
                <T v="caption" tone="muted" num>{`${s.right} right · ${s.wrong} wrong · ${s.blank} blank`}</T>
              </View>
            ))}
          </View>
        </Section>
      ) : null}

      {r.subjects.length ? (
        <Section title="By subject">
          <RowList>
            {r.subjects.map((s) => (
              <Row key={s.subject} title={s.title} meta={`${s.right} right · ${s.wrong} wrong · ${s.blank} blank`} trailing={<T v="small" num>{`${s.score}/${s.max}`}</T>} onPress={s.learnHref ? () => pushOnce(pathFromLink(s.learnHref) as never) : undefined} testID={`mock-subject-${s.subject}`} />
            ))}
          </RowList>
        </Section>
      ) : null}

      <Section title="Every question">
        <Filters testID="mock-filter" groups={[filterGroup({ label: "Show", testID: "mock-show", value: filter, onChange: setFilter, options: [
            { id: "all", name: `All ${r.rows.length}` },
            { id: "wrong", name: `Wrong ${r.wrong}` },
            { id: "blank", name: `Blank ${r.blank}` },
            { id: "marked", name: `Marked ${r.rows.filter((x) => x.marked).length}` },
          ] })]} />
        {rows.length ? (
          <RowList still>
            {rows.map(({ row, i }) => (
              <ReviewLine key={row.q.id} n={i + 1} row={row} onPress={() => setOpen(i)} />
            ))}
          </RowList>
        ) : (
          <T tone="muted">Nothing here.</T>
        )}
      </Section>

      <Sheet open={shown !== null} onClose={() => setOpen(null)} title={open !== null ? `Question ${open + 1}${filter !== "all" && pos >= 0 ? ` · ${pos + 1} of ${rows.length} ${filter}` : ""}` : undefined} testID="mock-review-sheet">
        {shown ? <ReviewQuestion row={shown} sitting={r.attemptId ?? ""} /> : null}
        {open !== null ? (
          <View style={{ flexDirection: "row", gap: space[2], marginTop: space[4] }}>
            <Button kind="quiet" full={false} label="Previous" disabled={before === null} onPress={() => setOpen(before)} testID="mock-review-prev" />
            <View style={{ flex: 1 }}>
              <Button kind="quiet" label="Next" disabled={after === null} onPress={() => setOpen(after)} testID="mock-review-next" />
            </View>
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

function ReviewLine({ n, row, onPress }: { n: number; row: MockReviewRow; onPress: () => void }) {
  const c = useTheme();
  const word = row.chosen === null ? "Blank" : row.correct ? "Right" : "Wrong";
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Question ${n}, ${word}${row.marked ? ", marked" : ""}`} onPress={onPress} testID={`mock-review-${n}`} style={({ pressed }) => ({ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[3], backgroundColor: pressed ? c.tint : "transparent" })}>
      <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: row.chosen === null ? c.tint : row.correct ? c.successBg : c.alertBg }}>
        {row.chosen === null ? (
          <T v="caption" num>
            {n}
          </T>
        ) : row.correct ? (
          <Check size={16} color={c.successFg} strokeWidth={3} />
        ) : (
          // Wrong: a cross, as right has a tick (the number is in the row's label and the sheet's title).
          <XMark size={16} color={c.alertFg} strokeWidth={3} />
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Rich text={row.q.stem.split("\n")[0] ?? ""} v="small" numberOfLines={2} />
        <T v="caption" tone="muted">
          {`${word}${row.marked ? " · Marked" : ""}${row.ms ? ` · ${Math.round(row.ms / 1000)} s` : ""}`}
        </T>
      </View>
      {row.marked ? <Flag size={14} color={c.muted} /> : null}
    </Pressable>
  );
}

function ReviewQuestion({ row, sitting }: { row: MockReviewRow; sitting: string }) {
  return (
    <View style={{ gap: space[4] }}>
      <QuestionBody q={row.q} />
      <View style={{ gap: space[2] }}>
        {optionOrder(row.q.options, sitting, row.q.id).map((j, place) => (
          <AnswerRow key={j} index={place} text={row.q.options[j]!} disabled state={j === row.answer ? "right" : j === row.chosen ? "wrong" : "dim"} />
        ))}
      </View>
      {row.chosen === null ? <T v="small" tone="muted">You left this one blank.</T> : null}
      <View style={{ gap: space[1] }}>
        <T v="label" tone="muted" accessibilityRole="header">
          Why
        </T>
        <Rich text={row.explanation} v="reading" />
      </View>
      <AskHere place={{ at: "quiz", page: "Mock test", path: "/prep", q: { key: row.q.id, text: row.q.stem, right: row.q.options[row.answer], pick: row.chosen === null ? undefined : row.q.options[row.chosen] } }} />
      {row.learnHref ? <Button kind="text" label="Learn this" onPress={() => pushOnce(pathFromLink(row.learnHref) as never)} /> : null}
    </View>
  );
}

/** /prep/mock/result/:id: a saved mock's result and review. Your own attempts only. */
export function MockResultScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useRead<PrepMockResult>(`/prep/mock/result/${enc(id)}`);
  const d = q.data;
  return (
    <Screen testID="mock-saved" title={d?.title ?? "Mock results"} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {(q.isError && q.data === undefined) ? (
        <QuietEmpty testID="load-error" title="That didn't load" body={loadLine(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
      ) : !d ? (
        <View style={{ gap: space[3] }}>
          <RowsSkeleton rows={6} />
          <StillTrying failed={q.failureCount > 0} />
        </View>
      ) : d.result ? (
        <MockResultBody r={d.result as unknown as MockResult} />
      ) : (
        <QuietEmpty title="This mock wasn't submitted" body="Start a fresh one from the mocks page." action={{ label: "Mock tests", onPress: () => router.replace("/prep/mock") }} />
      )}
    </Screen>
  );
}

