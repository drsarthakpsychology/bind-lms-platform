import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { saveCase, toolQuery, useMove, useTool } from "@/practise/api";
import { answerStep, dealRound, isEnded, resumeRound, ROUND_SLOT, savedRound, type WwydAsk, type WwydChoice, type WwydDeal, type WwydReveal, type WwydSaved } from "@/practise/tools/wwyd-round";
import { questionKey } from "@/screens/doubts/place";
import { Badge, Button, Card, Choices, Facts, Group, KeyValue, Row, Stack, T } from "./kit";
import { Rich } from "./rich";
import { Ask, Big, Coming, comesBack, End, Fault, Known, Play, Say, Stage } from "./stage";
import { AskAbout, FirstWays, useWays } from "./ways";

const TITLE = "Patient decisions";
type Answer = { id: string; correct: boolean };
type Open = { deal: WwydDeal; si: number; bi: number; answers: Answer[]; xp: number };
const refused = (e: unknown) => e instanceof ApiFailure && e.code !== "network" && e.code !== "server_error" && e.code !== "unavailable" && e.code !== "rate_limited";
const fresh = async (ask: WwydAsk): Promise<Open> => {
  const deal = await dealRound(ask);
  return { deal, si: deal.at, bi: 0, answers: [], xp: 0 };
};
/** Carry on a saved round; one the server refuses is forgotten and new patients come instead. */
const carryOn = async (s: WwydSaved): Promise<Open> => {
  try {
    const deal = await resumeRound(s);
    return { deal, si: deal.at, bi: s.bi < (deal.deck[deal.at]?.beats.length ?? 0) ? s.bi : 0, answers: s.answers, xp: s.xp ?? 0 };
  } catch (e) {
    if (!refused(e)) throw e;
    saveCase("wwyd", ROUND_SLOT, null);
    return fresh({});
  }
};

export function Decisions() {
  const p = useLocalSearchParams<{ topic?: string; item?: string; note?: string; noteId?: string }>();
  const tool = useTool("wwyd");
  // The saved round is read fresh each time the page opens.
  React.useEffect(() => () => (void queryClient.invalidateQueries({ queryKey: toolQuery("wwyd").queryKey }), changed("practise.round")), []);
  if (!tool.data) return <Coming title={TITLE} error={tool.isError ? tool.error : undefined} onRetry={() => void tool.refetch()} />;
  const ask: WwydAsk = { ...(p.topic ? { topic: p.topic } : {}), ...(p.item ? { item: p.item } : {}), ...(p.noteId ?? p.note ? { noteId: p.noteId ?? p.note } : {}) };
  return <Round saved={savedRound(tool.data.cases)} ask={ask} />;
}

/** A person says something, you choose what to say or do, and the story goes on from there. Graded on the server, the first answer counts. */
function Round({ saved, ask }: { saved: WwydSaved | null; ask: WwydAsk }) {
  const mv = useMove();
  const [topic, setTopic] = React.useState(ask.topic ?? "all");
  const [run, setRun] = React.useState<(Open & { n: number }) | null>(null);
  const [result, setResult] = React.useState<{ right: number; total: number } | null>(null);
  const [failed, setFailed] = React.useState<unknown>(null);
  const [tries, setTries] = React.useState(0);
  const first = React.useRef({ saved, ask });
  const show = React.useCallback((o: Open) => {
    setResult(null);
    setRun((r) => ({ ...o, n: (r?.n ?? 0) + 1 }));
  }, []);
  React.useEffect(() => {
    let live = true;
    const { saved: s, ask: a } = first.current;
    const wanted = a.item || a.noteId || (a.topic && a.topic !== "all");
    (s && !wanted ? carryOn(s) : fresh(a)).then(
      (o) => live && show(o),
      (e: unknown) => live && setFailed(e),
    );
    return () => {
      live = false;
    };
  }, [show, tries]);
  const again = async (t = topic) => {
    const o = await mv.run(() => fresh({ topic: t }));
    if (!o) return;
    setTopic(t);
    show(o);
  };
  const ways = useWays({ game: "decisions", at: topic, onTopic: (t) => void again(t) });
  if (result) return <End title={TITLE} right={result.right} of={result.total} line={result.right === result.total ? "The best choice at every step." : "Steps with the best choice. The others come back."} againWord="New patients" onAgain={() => again()} busy={mv.pending} error={mv.error} rest={<FirstWays title="Longer cases" ways={ways.more} />} />;
  if (!run) return <Coming title={TITLE} error={failed} onRetry={() => (setFailed(null), setTries((n) => n + 1))} />;
  return <Patient key={run.n} run={run} ways={ways} onNew={() => again()} newError={mv.error} onFinish={setResult} />;
}

const WORD = { best: "The best choice", ok: "Good, not the best", harm: "This could harm" } as const;
const toneOf = (c: WwydChoice) => (c.outcome === "best" ? "best" : c.outcome === "ok" || (c.grade && c.grade !== "harmful") ? "ok" : "harm");

function Patient({ run, ways, onNew, newError, onFinish }: { run: Open; ways: ReturnType<typeof useWays>; onNew: () => Promise<void>; newError: string | null; onFinish: (r: { right: number; total: number }) => void }) {
  const mv = useMove();
  const { deck } = run.deal;
  const [token, setToken] = React.useState(run.deal.token);
  const [si, setSi] = React.useState(run.si);
  const [bi, setBi] = React.useState(run.bi);
  const [answers, setAnswers] = React.useState<Answer[]>(run.answers);
  const [xp, setXp] = React.useState(run.xp);
  const [ended, setEnded] = React.useState(false);
  const [pick, setPick] = React.useState<number | null>(null);
  const [hints, setHints] = React.useState(0);
  const [told, setTold] = React.useState<WwydReveal | null>(null);
  const live = React.useRef(true);
  const sc = deck[si];
  const beat = sc?.beats[bi];
  React.useEffect(() => {
    if (!live.current || ended) return;
    saveCase("wwyd", ROUND_SLOT, { deck: deck.map((x) => x.id), si, bi, answers, recycled: run.deal.recycled, token, xp } satisfies WwydSaved);
  }, [deck, run.deal.recycled, si, bi, answers, token, xp, ended]);
  if (!sc || !beat) return null;
  const lastStep = bi + 1 >= sc.beats.length;
  const lastCase = si + 1 >= deck.length;
  const count = `${si + 1} of ${deck.length}`;

  const check = async () => {
    if (pick === null) return;
    const r = await mv.run(() =>
      answerStep({ token, si, bi, pick, hints }).catch((e: unknown) => {
        if (isEnded(e)) {
          live.current = false;
          setEnded(true);
          saveCase("wwyd", ROUND_SLOT, null);
        }
        throw e;
      }),
    );
    if (!r) return false;
    if (r.reveal.mark === 2) haptic.success();
    else haptic.wrong();
    setToken(r.token);
    setTold(r.reveal);
    const id = `${sc.id}-${bi}`;
    setAnswers((a) => (a.some((x) => x.id === id) ? a : [...a, { id, correct: r.reveal.mark === 2 }]));
    if (r.reveal.done && r.reveal.done.xp > 0) setXp((x) => x + r.reveal.done!.xp);
  };
  const next = () => {
    setTold(null);
    setPick(null);
    setHints(0);
    mv.setError(null);
    if (!lastStep) return setBi(bi + 1);
    if (!lastCase) {
      setSi(si + 1);
      return setBi(0);
    }
    live.current = false;
    saveCase("wwyd", ROUND_SLOT, null);
    onFinish({ right: answers.filter((a) => a.correct).length, total: deck.reduce((n, x) => n + x.beats.length, 0) });
  };

  if (told) {
    const mine = told.choices[told.pick];
    const best = told.choices.find((c) => c.outcome === "best");
    const right = told.mark === 2;
    const kind = mine ? toneOf(mine) : "ok";
    return (
      <Play
        testID="decisions"
        at={`${si}-${bi}-told`}
        dock={
          <Button icon="next" onPress={next} testID="next">
            {!lastStep ? "What happens next" : !lastCase ? "Next patient" : "See how you did"}
          </Button>
        }
        stage={
          <Stage title={right ? WORD.best : kind === "harm" ? WORD.harm : WORD.ok} count={count} calm={!right} testID={right ? "told-right" : "told-wrong"}>
            <T v="lead">{sc.who.split(",")[0]}</T>
            <Big much={0.24}>{mine?.result ?? mine?.consequence ?? ""}</Big>
          </Stage>
        }
      >
        {mine && told.pick !== pick ? <Facts items={[{ icon: "info", text: "Your first answer to this step counts" }]} /> : null}
        {right || !best ? null : <Say title="Better" icon="star"><T v="bold">{best.text}</T><Rich text={best.result ?? best.consequence} v="read" /></Say>}
        {mine?.why || best?.why ? <Say title="Why" text={(right ? mine?.why : best?.why) ?? mine?.why} testID="why" /> : null}
        {right || !mine?.why || mine.why === best?.why ? null : <Say title="What you chose" text={mine.why} />}
        <Group title="The other ways">
          {told.choices.filter((c) => c !== mine && c !== best).map((c, i) => <Row key={i} icon={toneOf(c) === "harm" ? "warn" : "info"} title={c.text} sub={c.consequence} />)}
        </Group>
        {told.learn ? (
          <Say title={told.learn.concept} text={told.learn.point}>
            {told.learn.errors.length ? <Known items={told.learn.errors} /> : null}
            {told.learn.debrief ? <Rich text={told.learn.debrief} /> : null}
          </Say>
        ) : null}
        {right ? null : <Facts items={comesBack} />}
        <AskAbout place={{ at: "case", page: TITLE, part: sc.who, path: "/practice/scenarios", q: { key: questionKey("wwyd", beat.says), text: beat.says, right: best?.text, pick: mine?.text } }} />
      </Play>
    );
  }

  const facts = sc.facts ?? [];
  const opening = sc.opening;
  const context = beat.context && !(bi === 0 && opening?.lines.includes(beat.context)) ? beat.context : null;
  const help = beat.hints ?? [];
  return (
    <Play
      testID="decisions"
      at={`${si}-${bi}`}
      dock={
        ended ? (
          <Button icon="people" onPress={onNew} testID="new-patients">
            New patients
          </Button>
        ) : (
          <Button off={pick === null ? "Choose an answer" : false} onPress={check} testID="check">
            Check answer
          </Button>
        )
      }
      stage={
        <Stage title={TITLE} count={count} more={ways.button}>
          <T v="lead">{sc.who}</T>
          <Big testID="says">{beat.says}</Big>
        </Stage>
      }
    >
      {run.deal.recycled && si === 0 && bi === 0 ? <Facts items={[{ icon: "refresh", text: "You have met them all. They come round again, the oldest first." }]} /> : null}
      <Fault text={ended ? (newError ?? mv.error) : mv.error} />
      {facts.length && bi === 0 ? (
        <Card testID="the-person">
          <KeyValue items={facts.map((f, i) => [FACT[f.kind] ?? "", <Rich key={i} text={f.text} />])} />
        </Card>
      ) : opening && bi === 0 ? (
        <Say title={opening.setting} icon="map" text={opening.lines.join("\n\n")} />
      ) : null}
      {context ? <Say title={bi ? "Now" : undefined} text={context} /> : null}
      <Stack gap={8}>
        <Ask>What do you do?</Ask>
        <Choices items={beat.choices.map((c) => c.text)} on={pick} onChange={setPick} testID="answer" />
      </Stack>
      {hints ? <Say title={hints > 1 ? "Your hints" : "Your hint"}>{help.slice(0, hints).map((h, i) => <Rich key={i} text={h} />)}</Say> : null}
      {hints < help.length ? <Row icon="info" title={hints ? "One more hint" : "A hint"} sub={hints ? "After two, it counts a little less" : "Free"} onPress={() => setHints(hints + 1)} testID="hint" /> : null}
      <Badge tone="plain" icon="book">{sc.topic}</Badge>
      {si === 0 && bi === 0 && !answers.length ? <FirstWays title="Longer cases" ways={ways.more} /> : null}
      {ways.panel}
    </Play>
  );
}
const FACT: Record<string, string> = { setting: "Where you are", demographics: "The person", presenting: "Why they came", history: "The story so far", "family-social": "Family and home", observation: "What you see", investigation: "Tests", collateral: "From the family", present: "Who is here", culture: "Culture and beliefs", dialogue: "In the room" };
