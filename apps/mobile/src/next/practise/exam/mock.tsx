import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { AppState, View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { useSession } from "@/auth";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { useQuietFeel } from "@/lib/quiet";
import { changed } from "@/next/connections";
import { moveError, play, readQuery, useRead } from "@/practise/api";
import type { PrepMockResult, PrepMocks } from "@/practise/contract";
import { say } from "@/practise/say";
import { type Ticker, useTick, useTicker } from "@/practise/ticker";
import type { MockMeta, MockPaper, MockResult, MockReviewRow, MockSpec } from "@/practise/types";
import { optionOrder } from "@/study/option-order";
import { Beside, Blocks, BlueCard, Burst, Button, Card, Choices, Confirm, Empty, type Fact, Facts, font, goBack, Group, Huge, Icon, KeyValue, leaveTo, Link, Load, Notice, open, Panel, Press, Quiet, radius, Row, Screen, Soch, Stack, T, Tabs, useBack, useLook } from "../kit";
import { mmss } from "../clock";
import { hasBody, QuestionBody } from "../quiz";
import { Rich } from "../rich";
import { Big, Coming, Fault, Play, Stage } from "../stage";
import { AskAbout, openWeb } from "../ways";

const enc = encodeURIComponent;
const WARN_MS = 5 * 60_000;
const specsOf = (d: PrepMocks | undefined) => ((d?.specs ?? []) as unknown as MockSpec[]).map((s) => ({ ...s, sections: Array.isArray(s.sections) ? s.sections : [] }));
const marks = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, "")} ${Math.abs(n) === 1 ? "mark" : "marks"}`;
const dayWord = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }) : "");
const rules = (s: MockSpec): Fact[] => [
  { icon: "check", text: `${marks(s.marksPerRight)} for a right answer` },
  { icon: "info", text: s.marksPerWrong ? `${marks(-s.marksPerWrong)} off for a wrong one. Empty takes nothing` : "Nothing off for a wrong one, so answer all" },
];

/* ----------------------------------------------------------------- choose */

export function Mocks() {
  const q = useRead<PrepMocks>("/prep/mock");
  return (
    <Screen title="Mock tests" back="/prep" testID="mocks" onRefresh={q.refetch}>
      <Load q={q} what="the mock tests" skeleton="blue" isEmpty={(d) => !d.specs.length} empty={<Empty title="No test yet">New papers are on their way.</Empty>}>
        {(d) => {
          const [full, ...parts] = specsOf(d);
          const past = (d.history as unknown as MockMeta[]).filter((h) => h.submittedAt);
          const name = (id: string) => specsOf(d).find((s) => s.id === id)?.title ?? "Mock test";
          return (
            <Stack>
              {full ? (
                <BlueCard icon="clock" kind="The whole paper" lead={full.title} big={`${full.minutes} min`} facts={rules(full)} testID="full">
                  <Button icon="play" onPress={() => open(`/prep/mock/${enc(full.id)}`)} testID="open-full">
                    See the paper
                  </Button>
                </BlueCard>
              ) : null}
              {parts.length ? (
                <Group title="Shorter ones">
                  {parts.map((s) => (
                    <Row key={s.id} icon="clock" title={s.title} sub={`${s.minutes} minutes`} to={`/prep/mock/${enc(s.id)}`} testID={`mock-${s.id}`} />
                  ))}
                </Group>
              ) : null}
              {past.length ? (
                <Group title="Your results">
                  {past.map((h) => (
                    <Row key={h.id} icon="check" title={name(h.specId)} sub={`${dayWord(h.submittedAt)}. ${h.score ?? 0} of ${h.max ?? 0}`} to={`/prep/mock/result/${enc(h.id)}`} testID={`past-${h.id}`} />
                  ))}
                </Group>
              ) : null}
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}

/* --------------------------------------------------------------- the paper */

type Kept = { paper: MockPaper; skew: number; answers: Record<string, number | null>; flags: Record<string, boolean>; seen: Record<string, boolean>; times: Record<string, number>; at: number };
const whole = (k: Partial<Kept> | null): k is Kept => !!k?.paper && Array.isArray(k.paper.sections) && typeof k.paper.deadline === "number" && !!k.answers && typeof k.at === "number";

/**
 * How long a paper that was never handed in waits on the phone. It opens, and goes in by itself, marked late. It was
 * thrown away ten minutes after its time: a student without internet lost the whole test.
 */
const LATE_KEPT_MS = 7 * 24 * 3_600_000;
export const stillHere = (k: { paper: { deadline: number }; skew?: number }, now: number): boolean => k.paper.deadline - (now + (k.skew ?? 0)) > -LATE_KEPT_MS;

export function MockTest() {
  const { spec: id = "" } = useLocalSearchParams<{ spec: string }>();
  const list = useRead<PrepMocks>("/prep/mock");
  const user = useSession((s) => s.me?.id ?? "me");
  const spec = specsOf(list.data).find((s) => s.id === id) ?? null;
  const name = `${user}:mock:${id}`;
  const [kept, setKept] = React.useState<Kept | null | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<MockResult | null>(null);
  // A paper that was left (a call, a closed app) goes on. One whose time ran out without internet is still handed in.
  React.useEffect(() => {
    let live = true;
    void loadDraft<Kept>(name).then((k) => live && setKept(whole(k) && stillHere(k, Date.now()) ? k : null));
    return () => {
      live = false;
    };
  }, [name]);
  if (result) return <ResultPage r={result} fresh onDone={() => leaveTo("/prep/mock")} />;
  if (!list.data || kept === undefined) return <Coming title="Mock test" error={list.isError ? list.error : undefined} onRetry={() => void list.refetch()} onBack={() => goBack("/prep/mock")} />;
  if (!spec) return <Screen title="Mock test" back="/prep/mock"><Empty title="This test is not there any more" button="All mock tests" onPress={() => leaveTo("/prep/mock")} /></Screen>;
  if (kept)
    return (
      <Paper
        start={kept}
        name={name}
        onResult={(r) => {
          void clearDraft(name);
          setResult(r);
        }}
      />
    );
  const start = async () => {
    setError(null);
    try {
      const r = await play<MockPaper | { error: string }>("prep", "mockStart", spec.id);
      if ("error" in r) {
        setError(r.error);
        return false;
      }
      const first = r.sections.flatMap((s) => s.questions)[0];
      setKept({ paper: r, skew: r.serverNow - Date.now(), answers: {}, flags: {}, seen: first ? { [first.id]: true } : {}, times: {}, at: 0 });
    } catch (e) {
      setError(moveError(e));
      return false;
    }
  };
  return (
    <Play
      testID="mock-intro"
      dock={
        <Button icon="play" onPress={start} needsNet testID="start">
          Start the clock
        </Button>
      }
      stage={
        <Stage title="Mock test" onBack={() => goBack("/prep/mock")}>
          <Huge>{`${spec.minutes} min`}</Huge>
          <Big much={0.18}>{spec.title}</Big>
        </Stage>
      }
    >
      <Fault text={error} />
      <Card>
        <Facts items={[...rules(spec), { icon: "send", text: "It is handed in by itself when the time is over" }, { icon: "refresh", text: "If you must close the app, you can go on. The clock does not wait" }]} />
      </Card>
      {spec.sections.length > 1 ? <T tone="soft">{spec.sections.map((s) => s.title).join(", ")}</T> : null}
    </Play>
  );
}

type Cell = "answered" | "seen" | "new";
function Paper({ start, name, onResult }: { start: Kept; name: string; onResult: (r: MockResult) => void }) {
  const { paper, skew } = start;
  // The clock is running: no buzzing.
  useQuietFeel(true);
  const [answers, setAnswers] = React.useState(start.answers);
  const [flags, setFlags] = React.useState(start.flags);
  const [seen, setSeen] = React.useState(start.seen);
  const [at, setAt] = React.useState(start.at);
  const [all, setAll] = React.useState(false);
  const [hand, setHand] = React.useState(false);
  const [leave, setLeave] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [begun] = React.useState(() => Date.now());
  const ticker = useTicker(begun);
  const times = React.useRef<Record<string, number>>({ ...start.times });
  const since = React.useRef(0);
  const flat = React.useMemo(() => paper.sections.flatMap((s) => s.questions.map((q) => ({ q, part: s.title }))), [paper]);
  const cur = flat[at];
  const q = cur?.q;
  const done = flat.filter((x) => answers[x.q.id] != null).length;
  const flagged = flat.filter((x) => flags[x.q.id]).length;
  const over = useTick(ticker, (t) => paper.deadline - (t + skew) <= 0);
  useBack(!all && !hand && !leave, () => setLeave(true));

  /** Adds the time on the open question to its sum. */
  const count = React.useCallback(() => {
    const id = flat[at]?.q.id;
    const t = Date.now();
    if (id && since.current) times.current[id] = (times.current[id] ?? 0) + (t - since.current);
    since.current = t;
  }, [flat, at]);
  React.useEffect(() => {
    since.current = Date.now();
  }, []);
  React.useEffect(() => {
    void saveDraft(name, { paper, skew, answers, flags, seen, times: times.current, at });
  }, [name, paper, skew, answers, flags, seen, at]);

  const go = (i: number) => {
    const x = flat[i];
    if (!x) return;
    count();
    setAt(i);
    setSeen((v) => ({ ...v, [x.q.id]: true }));
    setAll(false);
  };
  const submit = React.useCallback(async () => {
    if (sending) return false;
    count();
    setSending(true);
    setError(null);
    try {
      const r = await play<MockResult | { error: string }>("prep", "mockSubmit", {
        specId: paper.specId,
        attemptId: paper.attemptId,
        sections: paper.sections.map((s) => ({ title: s.title, ids: s.questions.map((x) => x.id) })),
        answers,
        marked: Object.keys(flags).filter((k) => flags[k]),
        times: Object.fromEntries(Object.entries(times.current).map(([k, v]) => [k, Math.round(v)])),
      });
      if ("error" in r) setError(r.error);
      else return void onResult(r);
    } catch (e) {
      setError(e instanceof ApiFailure && e.code === "network" ? "No internet. Your answers are safe here. Hand in when it is back." : "This did not go through. Your answers are safe here.");
    } finally {
      setSending(false);
    }
    return false;
  }, [sending, count, paper, answers, flags, onResult]);

  const auto = React.useRef(submit);
  React.useEffect(() => {
    auto.current = submit;
  });
  const fired = React.useRef(false);
  const warned = React.useRef(99);
  React.useEffect(() => {
    const tick = () => {
      const t = Date.now();
      ticker.set(t);
      const left = paper.deadline - (t + skew);
      for (const m of [5, 1]) {
        if (left > 0 && left <= m * 60_000 && warned.current > m) {
          warned.current = m;
          haptic.warn();
          say(m === 5 ? "5 minutes left" : "1 minute left");
          break;
        }
      }
      if (left <= 0 && !fired.current) {
        fired.current = true;
        setHand(true);
        void auto.current();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    const sub = AppState.addEventListener("change", (s) => s === "active" && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [paper, skew, ticker]);

  if (!q || !cur) return null;
  const mix = optionOrder(q.options, paper.attemptId ?? "", q.id);
  const mine = answers[q.id];
  const last = at + 1 >= flat.length;
  const flag = !!flags[q.id];
  // The time is over and it did not go through: the paper waits on the phone, so he may leave.
  const late = over && !!error && !sending;
  return (
    <Play
      testID="mock-paper"
      at={at}
      dock={
        <Button icon="next" onPress={() => (last ? setAll(true) : go(at + 1))} testID="next">
          {last ? "Look over the paper" : "Next question"}
        </Button>
      }
      stage={
        <Stage
          title={`${at + 1} of ${flat.length}`}
          onBack={() => setLeave(true)}
          more={{ icon: "list", label: `All questions. ${done} answered`, onPress: () => setAll(true) }}
          top={
            <View style={{ gap: 9, marginTop: 2 }}>
              <Blocks kind="points" of={flat.length} done={done} label={`${done} of ${flat.length} answered`} />
              <Left ticker={ticker} deadline={paper.deadline} skew={skew} />
            </View>
          }
        >
          {paper.sections.length > 1 ? <T v="lead">{cur.part}</T> : null}
          <Big testID="question">{q.stem}</Big>
        </Stage>
      }
    >
      {hasBody(q) ? <QuestionBody q={q} /> : null}
      <Choices items={mix.map((k) => q.options[k]!)} on={mine == null ? null : mix.indexOf(mine)} onChange={(k) => setAnswers((a) => ({ ...a, [q.id]: mix[k]! }))} testID="answer" />
      <Beside min={7}>
        <Quiet icon="back" off={at === 0} onPress={() => go(at - 1)} testID="before">
          Before
        </Quiet>
        <Quiet icon={flag ? "check" : "star"} onPress={() => (haptic.select(), setFlags((f) => ({ ...f, [q.id]: !flag })))} testID="flag">
          {flag ? "Marked" : "Look again"}
        </Quiet>
      </Beside>
      {mine != null ? (
        <Link onPress={() => setAnswers((a) => ({ ...a, [q.id]: null }))} testID="empty">
          Leave it empty
        </Link>
      ) : null}
      <Panel open={all} onClose={() => setAll(false)} title="The whole paper" foot={<Button icon="send" onPress={() => (setAll(false), setHand(true))} testID="hand-in-open">Hand in</Button>}>
        <T>{[`${done} answered`, `${flat.length - done} empty`, flagged ? `${flagged} to look at again` : null].filter(Boolean).join(", ")}</T>
        {paper.sections.map((s, si) => {
          const from = paper.sections.slice(0, si).reduce((n, x) => n + x.questions.length, 0);
          return (
            <Stack key={`${s.title}-${si}`} gap={8}>
              {paper.sections.length > 1 ? <T v="label">{s.title}</T> : null}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {s.questions.map((x, k) => (
                  <Cell_ key={x.id} n={from + k + 1} state={answers[x.id] != null ? "answered" : seen[x.id] ? "seen" : "new"} flag={!!flags[x.id]} here={from + k === at} onPress={() => go(from + k)} />
                ))}
              </View>
            </Stack>
          );
        })}
      </Panel>
      <Panel
        open={hand}
        onClose={() => (over ? late && goBack("/prep/mock") : !sending && setHand(false))}
        title={over ? "The time is over" : "Hand in the paper?"}
        foot={
          <Button icon="send" onPress={submit} busy={sending} testID="hand-in">
            {error ? "Try again" : "Hand in"}
          </Button>
        }
      >
        {over && !error ? <T>Your paper is being handed in.</T> : null}
        {!over ? <KeyValue items={[["Answered", String(done)], ["Empty", String(flat.length - done)], ["To look at again", String(flagged)]]} /> : null}
        <Fault text={error} />
        {over ? null : <Quiet onPress={() => setHand(false)}>Go on with the paper</Quiet>}
        {late ? (
          <Quiet icon="clock" onPress={() => goBack("/prep/mock")} testID="hand-in-later">
            Hand in later
          </Quiet>
        ) : null}
      </Panel>
      <Confirm open={leave} onClose={() => setLeave(false)} title="Leave the test?" yes="Leave" onYes={() => goBack("/prep/mock")}>
        Your answers stay on this phone and you can go on. The clock does not wait.
      </Confirm>
    </Play>
  );
}

function Left({ ticker, deadline, skew }: { ticker: Ticker; deadline: number; skew: number }) {
  const secs = useTick(ticker, (t) => Math.max(0, Math.ceil((deadline - (t + skew)) / 1000)));
  const low = secs * 1000 <= WARN_MS;
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={`Time left ${mmss(secs * 1000)}`} style={{ flexDirection: "row", alignItems: "center", gap: 8 }} testID="time-left">
      <Icon name={low ? "warn" : "clock"} />
      <T v="num">{mmss(secs * 1000)}</T>
      <T v="lead">{low ? (secs <= 60 ? "Last minute" : "Last five minutes") : "left"}</T>
    </View>
  );
}

const SAID: Record<Cell, string> = { answered: "answered", seen: "empty", new: "not seen yet" };
function Cell_({ n, state, flag, here, onPress }: { n: number; state: Cell; flag: boolean; here: boolean; onPress: () => void }) {
  const { c } = useLook();
  const on = state === "answered";
  return (
    <Press onPress={onPress} label={`Question ${n}, ${SAID[state]}${flag ? ", to look at again" : ""}${here ? ", open now" : ""}`} testID={`q-${n}`} style={{ width: 48, height: 48, borderRadius: radius, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.blue : c.rest, borderWidth: here ? 3 : 0, borderColor: here ? (on ? c.lime : c.word) : undefined }}>
      <T style={{ fontFamily: font.bold, fontSize: 17, lineHeight: 21, color: on ? "#ffffff" : state === "new" ? c.soft : c.ink }}>{String(n)}</T>
      {flag ? (
        <View style={{ position: "absolute", top: -5, right: -5, width: 20, height: 20, borderRadius: 5, backgroundColor: c.lime, alignItems: "center", justifyContent: "center" }}>
          <T style={{ fontFamily: font.bold, fontSize: 14, lineHeight: 17, color: c.onLime }}>?</T>
        </View>
      ) : null}
    </Press>
  );
}

/* -------------------------------------------------------------- the result */

type Show = "all" | "wrong" | "blank" | "marked";
function ResultPage({ r, fresh, onDone }: { r: MockResult; fresh?: boolean; onDone: () => void }) {
  const { fit } = useLook();
  const qc = useQueryClient();
  const [show, setShow] = React.useState<Show>("all");
  const [at, setAt] = React.useState<number | null>(null);
  const [fire, setFire] = React.useState(0);
  const share = r.max ? Math.max(0, r.score) / r.max : 0;
  React.useEffect(() => {
    if (!fresh) return;
    void qc.invalidateQueries({ queryKey: readQuery("/prep/mock").queryKey });
    changed("practise.round");
    if (share < 0.6) return;
    const t = setTimeout(() => setFire(1), 420);
    return () => clearTimeout(t);
  }, [fresh, share, qc]);
  const rows = r.rows.map((row, i) => ({ row, i })).filter(({ row }) => (show === "wrong" ? row.chosen !== null && !row.correct : show === "blank" ? row.chosen === null : show === "marked" ? row.marked : true));
  const flagged = r.rows.filter((x) => x.marked).length;
  const pos = at === null ? -1 : rows.findIndex((x) => x.i === at);
  const shown = at === null ? null : r.rows[at]!;
  // Never a last place: only somebody in the upper half reads how they stand among the others.
  const ahead = r.saved && r.standing && r.standing.percentile !== null && r.standing.percentile >= 50 ? `Better than ${r.standing.percentile} of 100 who took it` : null;
  const each = r.rows.length ? Math.round(r.totalMs / 1000 / r.rows.length) : 0;
  const number = shortNum(r.score);
  return (
    <Play
      testID="mock-result"
      at={fresh ? "result" : "saved"}
      dock={
        <Button onPress={onDone} testID="done">
          All mock tests
        </Button>
      }
      stage={
        <Stage title={fresh ? (share >= 0.6 ? "Well done" : "Handed in") : "Your result"} onBack={onDone}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Huge testID="score">{number}</Huge>
              <Burst fire={fire} n={30} />
            </View>
            {fit === "tight" ? null : <Soch pose={share >= 0.6 ? "win" : "think"} width={128} />}
          </View>
          <T v="h2">{`of ${shortNum(r.max)} marks`}</T>
          <T v="lead">{r.title}</T>
        </Stage>
      }
    >
      <Card>
        <KeyValue items={[["Right", String(r.right)], ["Wrong", String(r.wrong)], ["Empty", String(r.blank)], ...(r.totalMs ? [["Time", `${mmss(r.totalMs)}${each ? `, about ${each} ${each === 1 ? "second" : "seconds"} each` : ""}`] as [string, string]] : [])]} />
        <Facts items={[ahead ? { icon: "trophy", text: ahead } : null, r.late ? { icon: "late", text: "Handed in after the time was over" } : null, r.saved ? null : { icon: "info", text: "This try was not saved" }]} />
      </Card>
      {r.sections.length > 1 ? <Bars title="The parts" items={r.sections.map((s) => ({ name: s.title, got: s.score, of: s.max }))} /> : null}
      {r.subjects.length > 1 ? <Bars title="The subjects" items={r.subjects.map((s) => ({ name: s.title, got: s.score, of: s.max, onPress: s.learnHref ? () => openWeb(s.learnHref) : undefined }))} /> : null}
      <Group title="Every question">
        <Tabs items={[{ id: "all", title: "All" }, { id: "wrong", title: "Wrong", count: r.wrong }, { id: "blank", title: "Empty", count: r.blank }, ...(flagged ? [{ id: "marked", title: "Marked", count: flagged }] : [])]} on={show} onChange={(x) => setShow(x as Show)} testID="show" />
        {rows.length ? (
          rows.map(({ row, i }) => (
            <Row key={row.q.id} icon={row.chosen === null ? "minus" : row.correct ? "check" : "cross"} tone={row.correct ? "good" : row.chosen === null ? "soft" : "problem"} title={`${i + 1}. ${(row.q.stem.split("\n")[0] ?? "").replace(/\*\*|`/g, "")}`} sub={`${row.chosen === null ? "Empty" : row.correct ? "Right" : "Wrong"}${row.ms ? `, ${Math.round(row.ms / 1000)} seconds` : ""}`} onPress={() => setAt(i)} testID={`row-${i + 1}`} />
          ))
        ) : (
          <T tone="soft">Nothing here. Good.</T>
        )}
      </Group>
      <Panel
        open={!!shown}
        onClose={() => setAt(null)}
        title={at === null ? "" : `Question ${at + 1}`}
        foot={
          <Beside min={6} tight>
            <Quiet icon="back" off={pos <= 0} onPress={() => setAt(rows[pos - 1]!.i)} testID="review-before">Before</Quiet>
            <Quiet end="next" off={pos + 1 >= rows.length} onPress={() => setAt(rows[pos + 1]!.i)} testID="review-next">Next</Quiet>
          </Beside>
        }
      >
        {shown ? <Review row={shown} sitting={r.attemptId ?? ""} /> : null}
      </Panel>
    </Play>
  );
}
const shortNum = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function Bars({ title, items }: { title: string; items: { name: string; got: number; of: number; onPress?: () => void }[] }) {
  return (
    <Card gap={12}>
      <T v="h3">{title}</T>
      {items.map((x) => (
        <Stack key={x.name} gap={5}>
          <View style={{ flexDirection: "row", gap: 10, justifyContent: "space-between" }}>
            <T v="bold" flex>
              {x.name}
            </T>
            <T>{`${shortNum(x.got)} of ${shortNum(x.of)}`}</T>
          </View>
          <Blocks kind="points" of={10} done={Math.round((Math.max(0, x.got) / Math.max(1, x.of)) * 10)} label={`${x.got} of ${x.of}`} />
          {x.onPress ? <Link onPress={x.onPress}>Learn this</Link> : null}
        </Stack>
      ))}
    </Card>
  );
}

function Review({ row, sitting }: { row: MockReviewRow; sitting: string }) {
  const mix = optionOrder(row.q.options, sitting, row.q.id);
  return (
    <Stack>
      <QuestionBody q={row.q} />
      <Rich text={row.q.stem} v="bold" />
      {row.chosen === null ? <Notice>You left this one empty.</Notice> : null}
      <Choices items={mix.map((k) => row.q.options[k]!)} on={row.chosen === null ? null : mix.indexOf(row.chosen)} right={mix.indexOf(row.answer)} testID="review" />
      <Card>
        <T v="h3">Why</T>
        <Rich text={row.explanation} v="read" />
        {row.learnHref ? <Link onPress={() => openWeb(row.learnHref)}>Learn this</Link> : null}
      </Card>
      <AskAbout place={{ at: "quiz", page: "Mock test", path: "/prep", q: { key: row.q.id, text: row.q.stem, right: row.q.options[row.answer], pick: row.chosen === null ? undefined : row.q.options[row.chosen] } }} />
    </Stack>
  );
}

/** A result of an earlier day. */
export function MockPast() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useRead<PrepMockResult>(`/prep/mock/result/${enc(id)}`);
  if (!q.data) return <Coming title="Your result" error={q.isError ? q.error : undefined} onRetry={() => void q.refetch()} onBack={() => goBack("/prep/mock")} />;
  if (!q.data.result) return <Screen title={q.data.title} back="/prep/mock"><Empty title="This one was not handed in" button="All mock tests" onPress={() => leaveTo("/prep/mock")}>Start a new paper when you have the time.</Empty></Screen>;
  return <ResultPage r={q.data.result as unknown as MockResult} onDone={() => goBack("/prep/mock")} />;
}
