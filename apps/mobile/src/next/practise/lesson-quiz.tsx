import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { SmartAnswer, SmartItem, SmartPayout, SmartPlay } from "@/api/contract";
import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { useMove } from "@/practise/api";
import { smartCalls, useSmartPlay, withRetry } from "@/practise/prep/smart-api";
import { say } from "@/practise/say";
import { Blocks, Button, Card, Choices, Empty, Facts, Picker, Row, Screen, Segmented, Stack, T } from "./kit";
import { Rich } from "./rich";
import { Big, Coming, comesBack, End, Fault, Play, Say, Stage } from "./stage";
import { AskAbout } from "./ways";

type Draft = { option?: number; value?: boolean; pairs?: Record<string, number>; order?: number[]; placed?: Record<string, 0 | 1> };
type Told = { correct: boolean; answer: string; why: string; clinician: string; groups?: Record<string, 0 | 1> };
const askOf = (x: SmartItem) => (x.kind === "tf" ? x.statement : x.prompt);
/** The answer to send, or null while something is missing. */
function answerOf(x: SmartItem, d: Draft): SmartAnswer | null {
  if (x.kind === "mcq") return d.option === undefined ? null : { kind: "mcq", option: d.option };
  if (x.kind === "tf") return d.value === undefined ? null : { kind: "tf", value: d.value };
  if (x.kind === "match") return x.left.every((l) => d.pairs?.[String(l.id)] !== undefined) ? { kind: "match", pairs: d.pairs! } : null;
  if (x.kind === "order") return d.order?.length === x.steps.length ? { kind: "order", order: d.order } : null;
  return x.items.every((i) => d.placed?.[String(i.id)] !== undefined) ? { kind: "sort", placed: d.placed! } : null;
}

/** The quiz of one lesson: pick, true or false, pairs, an order, two groups. What is missed comes once more at the end. */
export function LessonQuiz() {
  const p = useLocalSearchParams<{ lesson?: string }>();
  const id = typeof p.lesson === "string" ? p.lesson : "";
  const [run, setRun] = React.useState(0);
  if (!id) return <Screen title="Quiz" back="/subjects"><Empty title="Choose a lesson first">Its quiz opens from there.</Empty></Screen>;
  return <Run key={`${id}:${run}`} id={id} run={run} again={() => setRun((n) => n + 1)} />;
}
function Run({ id, run, again }: { id: string; run: number; again: () => void }) {
  const q = useSmartPlay(id, run);
  const mv = useMove();
  const [queue, setQueue] = React.useState<SmartPlay["items"] | null>(null);
  const [total, setTotal] = React.useState(0);
  const [retried, setRetried] = React.useState<string[]>([]);
  const [i, setI] = React.useState(0);
  const [draft, setDraft] = React.useState<Draft>({});
  const [told, setTold] = React.useState<Told | null>(null);
  const [marks, setMarks] = React.useState<boolean[]>([]);
  const [missed, setMissed] = React.useState<{ ask: string; answer: string }[]>([]);
  const [paid, setPaid] = React.useState<SmartPayout | null>(null);
  const receipts = React.useRef<string[]>([]);
  React.useEffect(() => () => changed("practise.round"), []);
  const d = q.data;
  if (d && !queue) {
    setQueue(d.items);
    setTotal(d.items.length);
  }
  if (!d || !queue) return <Coming title={d?.title ?? "Quiz"} error={q.error} onRetry={() => void q.refetch()} />;
  if (!queue.length) return <Screen title={d.title} back="/subjects"><Empty title="No questions here yet">They come with the lesson.</Empty></Screen>;
  if (paid)
    return (
      <End title={d.title} right={marks.filter(Boolean).length} of={total} onAgain={again} look={missed}>
        <Facts items={[paid.streak.count > 1 ? { icon: "fire", text: `${paid.streak.count} days in a row` } : null, ...paid.newBadges.map((b) => ({ icon: "star" as const, text: `New badge: ${b.title}` }))]} />
      </End>
    );
  const item = queue[i]!;
  const more = i >= total;
  const last = i + 1 >= queue.length;
  const ans = answerOf(item, draft);
  const check = async () => {
    if (!ans || told) return;
    const r = await mv.run(() => smartCalls.check(id, d.run, item.id, ans));
    if (!r) return false;
    receipts.current.push(r.receipt);
    if (r.correct) haptic.success();
    else haptic.wrong();
    say(r.correct ? "Right" : `Not this time. ${r.answer}`);
    if (!more) setMarks((m) => [...m, r.correct]);
    if (!r.correct && !more) {
      const nx = withRetry(queue, item, retried);
      setQueue(nx.queue);
      setRetried(nx.retried);
      setMissed((m) => [...m, { ask: askOf(item), answer: r.answer }]);
    }
    setTold({ correct: r.correct, answer: r.answer, why: r.student, clinician: r.clinician, groups: r.groups });
  };
  const next = async () => {
    if (!last) {
      setTold(null);
      setDraft({});
      setI(i + 1);
      return;
    }
    const r = await mv.run(() => smartCalls.finish(id, d.run, receipts.current));
    if (!r) return false;
    setPaid(r.payout);
  };
  return (
    <Play
      testID="lesson-quiz"
      at={`${item.id}-${i}`}
      told={!!told}
      dock={
        told ? (
          <Button icon="next" onPress={next} testID="next">
            {last ? "See how you did" : "Next"}
          </Button>
        ) : (
          <Button off={ans ? false : "Answer first"} onPress={check} testID="check">
            Check answer
          </Button>
        )
      }
      stage={
        <Stage
          title={d.title}
          count={more ? "Once more" : `${i + 1} of ${total}`}
          top={
            <View style={{ flexDirection: "row", marginTop: 4 }}>
              <Blocks kind="points" of={total} done={marks.length} />
            </View>
          }
        >
          <Big testID="question">{askOf(item)}</Big>
        </Stage>
      }
    >
      {item.kind === "mcq" ? <Say title="Read this" text={item.vignette} /> : null}
      <Fault text={mv.error} />
      <Answer item={item} d={draft} set={setDraft} told={told} />
      {told ? (
        <Card tone={told.correct ? "good" : undefined} testID="why">
          <Facts items={[{ icon: told.correct ? "check" : "info", text: told.correct ? "Right" : "Not this time", tone: told.correct ? "good" : undefined }]} />
          {told.correct ? null : <Rich text={told.answer} v="bold" />}
          <Rich text={told.why} v="read" />
          <T v="label">In the clinic</T>
          <Rich text={told.clinician} />
          {told.correct || more ? null : <Facts items={comesBack} />}
        </Card>
      ) : null}
      {told ? <AskAbout place={{ at: "quiz", page: d.title, path: "/prep", q: { key: item.id, text: askOf(item), right: told.answer } }} /> : null}
    </Play>
  );
}

function Answer({ item, d, set, told }: { item: SmartItem; d: Draft; set: (d: Draft) => void; told: Told | null }) {
  const off = !!told;
  switch (item.kind) {
    case "mcq":
      return <Choices items={item.options.map((o) => o.text)} on={d.option === undefined ? null : item.options.findIndex((o) => o.id === d.option)} onChange={(k) => set({ option: item.options[k]!.id })} right={told ? item.options.findIndex((o) => o.text === told.answer) : null} testID="answer" />;
    case "tf":
      return <Choices items={["True", "False"]} on={d.value === undefined ? null : d.value ? 0 : 1} onChange={(k) => set({ value: k === 0 })} right={told ? (told.answer === "True" ? 0 : 1) : null} testID="answer" />;
    case "match": {
      const pairs = d.pairs ?? {};
      return (
        <Stack gap={10}>
          {item.left.map((l) => (
            <Picker
              key={l.id}
              label={l.text}
              off={off}
              value={pairs[String(l.id)] === undefined ? null : String(pairs[String(l.id)])}
              options={item.right.map((r) => ({ id: String(r.id), title: r.text }))}
              onChange={(v) => {
                // One meaning belongs to one word: taken from the other when it is used again.
                const next = Object.fromEntries(Object.entries(pairs).filter(([, r]) => r !== Number(v)));
                set({ pairs: { ...next, [String(l.id)]: Number(v) } });
              }}
              testID={`pair-${l.id}`}
            />
          ))}
        </Stack>
      );
    }
    case "order": {
      const order = d.order ?? [];
      const rest = item.steps.filter((s) => !order.includes(s.id));
      return (
        <Stack gap={8}>
          {order.map((id, k) => (
            <Row key={id} lead={<T v="num" tone="word">{String(k + 1)}</T>} title={item.steps.find((s) => s.id === id)?.text ?? ""} sub={off ? undefined : "Tap to take it back"} onPress={off ? undefined : () => set({ order: order.filter((x) => x !== id) })} testID={`placed-${k}`} />
          ))}
          {rest.length && !off ? <T tone="soft">{order.length ? "What comes next?" : "What comes first?"}</T> : null}
          {off ? null : rest.map((s) => <Row key={s.id} icon="plus" title={s.text} onPress={() => (haptic.select(), set({ order: [...order, s.id] }))} testID={`step-${s.id}`} />)}
        </Stack>
      );
    }
    case "sort":
      return (
        <Stack gap={8}>
          {item.items.map((x) => {
            const mine = d.placed?.[String(x.id)];
            const right = told?.groups?.[String(x.id)];
            return (
              <Card key={x.id}>
                <T v="bold">{x.text}</T>
                <View pointerEvents={off ? "none" : "auto"}>
                  <Segmented items={item.buckets} on={right ?? mine ?? -1} onChange={(k) => set({ placed: { ...d.placed, [String(x.id)]: k as 0 | 1 } })} label={x.text} testID={`sort-${x.id}`} />
                </View>
                {right === undefined ? null : <Facts items={[{ icon: right === mine ? "check" : "cross", text: right === mine ? "Right" : `It belongs to ${item.buckets[right]}`, tone: right === mine ? "good" : "problem" }]} />}
              </Card>
            );
          })}
        </Stack>
      );
  }
}
