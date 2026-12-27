import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { AppTarget } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { play, useMove } from "@/practise/api";
import { say } from "@/practise/say";
import type { PrepQView, QuizAnswer, QuizDeal, QuizEnd, QuizReveal, QuizView, StudyChoice } from "@/practise/types";
import { questionKey } from "@/screens/doubts/place";
import { Beside, Blocks, Burst, Button, Card, Choices, Empty, Facts, goBack, Group, Lines, Link, open, Panel, Quiet, Row, Search, Stack, T } from "./kit";
import { Rich } from "./rich";
import { Big, Coming, comesBack, End, Fault, Play, PRACTISE, Say, Stage } from "./stage";
import { AskAbout, FirstWays, openWay, openWeb, useWays } from "./ways";

type Also = { title: string; why: string; target: AppTarget };
type Mode = "quiz" | "revise";
type Round = { token: string; total: number; topic: string; q: QuizView };
const TITLE: Record<Mode, string> = { quiz: "Quick quiz", revise: "Wrong answers again" };
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export function Quiz() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  return <Quick mode="quiz" from={typeof topic === "string" && topic ? topic : "all"} />;
}
export const Revise = () => <Quick mode="revise" from="all" />;

export const hasBody = (q: PrepQView): boolean => !!(q.passage || q.statements?.length || q.lists);
/** Everything of an exam question but its last line: a passage, statements, two lists. */
export function QuestionBody({ q }: { q: PrepQView }) {
  if (!hasBody(q)) return null;
  return (
    <Stack gap={12}>
      {q.passage ? <Say title="Read this" text={q.passage} /> : null}
      {q.statements?.length ? (
        <Card>
          {q.statements.map((s, k) => (
            <View key={k} style={{ flexDirection: "row", gap: 10 }}>
              <T v="bold" tone="word" style={{ minWidth: 26 }}>{`${ROMAN[k] ?? k + 1}.`}</T>
              <View style={{ flex: 1 }}>
                <Rich text={s} />
              </View>
            </View>
          ))}
        </Card>
      ) : null}
      {q.lists ? (
        <Beside min={9}>
          {(["left", "right"] as const).map((side) => (
            <Card key={side} style={{ flexGrow: 1 }}>
              <T v="label">{side === "left" ? "List I" : "List II"}</T>
              <Lines items={q.lists![side].map((x, k) => `${side === "left" ? String.fromCharCode(65 + k) : ROMAN[k]}. ${x}`)} />
            </Card>
          ))}
        </Beside>
      ) : null}
    </Stack>
  );
}

/**
 * Ten questions, quick: one tap answers, the reason stands under it, the next one is already here.
 * Also "Wrong answers again": the same round, made of what the student missed. Nothing is graded on the phone.
 */
function Quick({ mode, from }: { mode: Mode; from: string }) {
  const mv = useMove();
  const { run } = mv;
  const [round, setRound] = React.useState<Round | null>(null);
  const [empty, setEmpty] = React.useState(false);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [study, setStudy] = React.useState<StudyChoice[]>([]);
  const [topic, setTopic] = React.useState(from);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<QuizReveal | null>(null);
  const [ahead, setAhead] = React.useState<{ token: string; q: QuizView | null; end?: QuizEnd } | null>(null);
  const [end, setEnd] = React.useState<QuizEnd | null>(null);
  const [marks, setMarks] = React.useState<boolean[]>([]);
  const [find, setFind] = React.useState(false);
  /** The next round, asked for as soon as this one ends. */
  const waiting = React.useRef<Promise<QuizDeal | null> | null>(null);
  const also = useAlso(mode === "revise");
  const [tries, setTries] = React.useState(0);

  const ask = React.useCallback((t: string, more?: boolean) => play<QuizDeal>(mode, "deal", { mode, topic: t, ...(more ? { more: true } : {}) }), [mode]);
  const show = React.useCallback((d: QuizDeal) => {
    setFailed(null);
    setPicked(null);
    setReveal(null);
    setAhead(null);
    setEnd(null);
    setMarks([]);
    setEmpty("empty" in d);
    setRound("empty" in d ? null : { token: d.token, total: d.total, topic: d.topic, q: d.question });
    if (d.study) setStudy(d.study);
  }, []);
  const start = async (t: string, o: { more?: boolean; ready?: boolean } = {}) => {
    const d = await run(async () => (o.ready && (await waiting.current)) || ask(t, o.more));
    waiting.current = null;
    if (!d) return;
    setTopic(t);
    show(d);
  };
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
  React.useEffect(() => () => changed("practise.round"), []);
  const ways = useWays({ game: "quiz", at: topic, onTopic: (t) => void start(t) });

  const choose = async (k: number) => {
    if (!round || picked !== null || mv.pending) return;
    setPicked(k);
    const r = await run(() =>
      play<QuizAnswer>(mode, "answer", { token: round.token, n: round.q.n, pick: k, mode }).catch((e: unknown) => {
        if (e instanceof ApiFailure && e.details?.ended === true) setRound(null);
        throw e;
      }),
    );
    if (!r) return setPicked(null);
    const v = r.reveal;
    if (v.correct) haptic.success();
    else haptic.wrong();
    setPicked(v.picked);
    setReveal(v);
    setAhead({ token: r.token, q: r.next, end: r.end });
    setMarks((m) => [...m, v.correct]);
    say(v.correct ? `Right. ${v.why}` : `Not quite. The answer is ${round.q.options[v.answer]}. ${v.whyNot ?? ""} ${v.why}`);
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
  const alsoRows = also.length ? (
    <Group title="Also back">
      {also.map((x) => (
        <Row key={x.title} icon="people" title={x.title} sub={x.why} onPress={() => openWay(x.target)} />
      ))}
    </Group>
  ) : null;

  if (end)
    return (
      <End
        title={title}
        right={end.right}
        of={end.total}
        line={mode === "revise" ? (end.right === end.total ? "All of them stayed this time." : `${end.right} ${end.right === 1 ? "mistake" : "mistakes"} fixed. The others come back.`) : undefined}
        againWord={mode === "revise" ? "Next ones" : "Next round"}
        onAgain={() => start(topic, { ready: true })}
        busy={mv.pending}
        error={mv.error}
        look={end.missed.map((m) => ({ ask: m.prompt, answer: m.answer }))}
        rest={alsoRows}
      />
    );
  if (!round) {
    if (failed) return <Coming title={title} error={failed} onRetry={() => (setFailed(null), setTries((n) => n + 1))} />;
    if (!empty && !mv.error) return <Coming title={title} />;
    return (
      <Play
        testID={mode}
        stage={<Stage title={title} low><Big much={0.2}>{empty ? "Nothing is back today" : "New round?"}</Big></Stage>}
        dock={
          <Button icon="play" onPress={() => start(topic, { more: empty })} testID="more">
            {empty ? "Practise what I find hard" : "New round"}
          </Button>
        }
      >
        {empty ? <Empty title="Well remembered">Questions you miss come back here when it is time.</Empty> : null}
        {alsoRows}
        <Fault text={mv.error} />
        <Quiet onPress={() => goBack(PRACTISE)}>Done</Quiet>
      </Play>
    );
  }

  const q = round.q;
  const last = !!ahead && !ahead.q;
  const stem = q.exam?.stem ?? q.prompt;
  // One of the two is large: the patient when there is one, else the question itself.
  const big = q.case ?? stem;
  const note = study.find((x) => x.id === topic)?.note;
  const more = mode === "quiz" ? ways.button : study.length ? { icon: "filter" as const, label: "One topic", dot: topic !== "all", onPress: () => setFind(true) } : undefined;
  return (
    <Play
      testID={mode}
      at={q.n}
      told={!!reveal}
      dock={
        reveal ? (
          <Button icon="next" onPress={next} testID="next">
            {last ? "See how you did" : "Next"}
          </Button>
        ) : undefined
      }
      stage={
        <Stage
          title={title}
          count={`${q.n + 1} of ${round.total}`}
          more={more}
          top={
            <View style={{ marginTop: 4, flexDirection: "row" }}>
              <Blocks kind="points" of={round.total} done={marks.length} label={`${marks.length} answered, ${marks.filter(Boolean).length} right`} />
            </View>
          }
        >
          <T v="lead">{`${q.topic}${q.again ? ". You missed this before" : ""}`}</T>
          <Big testID="question">{big}</Big>
          <Burst fire={reveal?.correct ? q.n + 1 : 0} n={14} />
        </Stage>
      }
    >
      {q.lines?.length ? <Say title="Prescription" icon="pill">{q.lines.map((x) => <T key={x} v="bold">{x}</T>)}</Say> : null}
      {q.exam && hasBody(q.exam) ? <QuestionBody q={q.exam} /> : null}
      {q.case ? <T v="h3">{q.prompt}</T> : null}
      <Fault text={mv.error} />
      <Choices items={q.options} on={picked} onChange={(k) => void choose(k)} right={reveal ? reveal.answer : null} testID="answer" />
      {reveal ? (
        <Card tone={reveal.correct ? "good" : undefined} testID="why">
          <Facts items={[{ icon: reveal.correct ? "check" : "info", text: reveal.correct ? "Right" : "Not this time", tone: reveal.correct ? "good" : undefined }]} />
          {!reveal.correct && reveal.whyNot ? <Rich text={reveal.whyNot} /> : null}
          <Rich text={reveal.why} v="read" />
          {reveal.correct ? null : <Facts items={comesBack} />}
          {reveal.learn ? <Link onPress={() => openWeb(reveal.learn!.href)}>{reveal.learn.label}</Link> : null}
        </Card>
      ) : null}
      {reveal ? <AskAbout place={{ at: "quiz", page: title, part: q.topic, path: mode === "quiz" ? "/games/quiz" : "/practise", q: { key: questionKey("quiz", `${q.case ?? ""} ${q.prompt}`), text: [q.case, q.prompt].filter(Boolean).join(" "), right: q.options[reveal.answer], pick: q.options[reveal.picked] } }} /> : null}
      {note && !reveal ? <Row icon="book" title="The one page summary" sub="Read it first, if you like" onPress={() => open(`/notes/${encodeURIComponent(note)}`)} /> : null}
      {mode === "quiz" && !marks.length && !reveal ? <FirstWays title="Other ways to play" ways={ways.more} /> : null}
      {mode === "quiz" ? ways.panel : <OneTopic open={find} onClose={() => setFind(false)} choices={study} at={topic} onPick={(t) => void start(t)} />}
    </Play>
  );
}

/** The night before a test: only one subject, what was missed first. */
function OneTopic({ open: on, onClose, choices, at, onPick }: { open: boolean; onClose: () => void; choices: readonly StudyChoice[]; at: string; onPick: (id: string) => void }) {
  const [q, setQ] = React.useState("");
  const want = q.trim().toLowerCase();
  const list = [{ id: "all", label: "Everything that is back" }, ...choices].filter((x) => x.label.toLowerCase().includes(want));
  return (
    <Panel open={on} onClose={onClose} title="One topic">
      <Search value={q} onChange={setQ} hint="Topic" />
      {list.map((t) => (
        <Row key={t.id} title={t.label} picked={t.id === at} onPress={() => (onClose(), setQ(""), onPick(t.id))} testID={`topic-${t.id}`} />
      ))}
      {list.length ? null : <T tone="soft">{`Nothing is called ${q}`}</T>}
    </Panel>
  );
}

const NONE: Also[] = [];
function useAlso(on: boolean): Also[] {
  const [rows, setRows] = React.useState<Also[]>(NONE);
  React.useEffect(() => {
    if (!on) return;
    let live = true;
    // Quiet when it does not load: the questions are what this page is for.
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
