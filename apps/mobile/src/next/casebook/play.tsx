import * as React from "react";
import { View, type ScrollView } from "react-native";

import { caseSteps, orderRight } from "@/casebook/steps";
import type { CaseFormat } from "@/casebook/types";
import { haptic } from "@/lib/haptics";
import type { Case } from "@/lab/data";
import { seeded, shuffle } from "@/lab/scoring";
import { Button, Card, Choices, Icon, Press, Quiet, Stack, T, useLook } from "@/next/kit";
import { font, radius } from "@/next/kit/tokens";
import { AskHere } from "@/next/learn/ask-here";
import { caseDone, setPlace, type Place } from "@/next/lab/data";
import { Questions, Score, Takeaway, Task, Verdict } from "@/next/lab/run";
import { optionOrder } from "@/study/option-order";

export const FORMAT_WORD: Record<CaseFormat, string> = { spotter: "Name it", differential: "Diagnose", triage: "How urgent?", sort: "Sort it", matching: "Match", skill: "What to say", branching: "Case path", timeline: "Put in order" };

const Ask = ({ c }: { c: Case }) => <AskHere word="Ask about this case" place={{ at: "case", page: c.title, path: `/games/lab/cases/${c.id}` }} />;

/** One case, step by step. Leaving keeps the place; the end takes it away. */
export function PlayCase({ c, from, onLeave, onAgain }: { c: Case; from: Place; onLeave: () => void; onAgain: () => void }) {
  if (c.format === "branching") return <PathCase c={c} from={from} onLeave={onLeave} onAgain={onAgain} />;
  if (c.format === "timeline") return <OrderCase c={c} from={from} onLeave={onLeave} onAgain={onAgain} />;
  return <AskCase c={c} from={from} onLeave={onLeave} onAgain={onAgain} />;
}

type Props<F extends CaseFormat = CaseFormat> = { c: Extract<Case, { format: F }>; from: Place; onLeave: () => void; onAgain: () => void };

function AskCase({ c, from, onLeave, onAgain }: { c: Case; from: Place; onLeave: () => void; onAgain: () => void }) {
  const steps = React.useMemo(() => caseSteps(c, from.seed), [c, from.seed]);
  const skill = c.format === "skill";
  return (
    <Questions
      title={c.title}
      steps={steps}
      seed={from.seed}
      start={{ at: from.at, done: from.done }}
      onStep={(at, done) => setPlace(c.id, { ...from, at, of: steps.length, done, when: Date.now() })}
      onDone={(r) => {
        setPlace(c.id, null);
        caseDone(c.id, r.filter((x) => x.right).length, r.length);
      }}
      onLeave={onLeave}
      onAgain={onAgain}
      endWord="Back to the case"
      takeaway={c.debrief}
      rightTitle={skill ? "The best reply" : "Yes, that fits"}
      wrongTitle={skill ? "There is a better reply" : "Not quite"}
      after={<Ask c={c} />}
    />
  );
}

/** One patient, several decisions: each moves the story on. */
function PathCase({ c, from, onLeave, onAgain }: Props<"branching">) {
  const [node, setNode] = React.useState<string | null>(from.node ?? c.start);
  const [path, setPath] = React.useState(from.path ?? []);
  const [place, setPick] = React.useState<number | null>(null);
  const [seen, setSeen] = React.useState(false);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const n = c.nodes.find((x) => x.id === node);
  const order = React.useMemo(() => (n ? optionOrder(n.choices.map((x) => x.text), String(from.seed), n.id) : []), [n, from.seed]);
  if (!n) {
    const good = path.filter((p) => p.good).length;
    return (
      <Task
        title={c.title}
        onLeave={onLeave}
        testID="result"
        dock={
          <Button icon="check" onPress={onLeave} testID="done">
            Back to the case
          </Button>
        }
      >
        <Score got={good} of={path.length} words={good === path.length ? "Every decision held up." : `${good} of ${path.length} decisions held up.`} />
        {c.debrief ? <Takeaway>{c.debrief}</Takeaway> : null}
        <Stack gap={8} style={{ paddingTop: 16 }}>
          <T v="h2">Your path</T>
          {path.map((p, i) => (
            <Card key={i} gap={6}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                <Icon name={p.good ? "check" : "warn"} tone={p.good ? "good" : "careful"} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="small">{`Decision ${i + 1}. ${p.good ? "Held up" : "Carried a risk"}`}</T>
                  <T v="bold">{p.choice}</T>
                  <T>{p.feedback}</T>
                </View>
              </View>
            </Card>
          ))}
        </Stack>
        <Ask c={c} />
        <Quiet icon="refresh" onPress={onAgain} testID="again">
          Try another path
        </Quiet>
      </Task>
    );
  }
  const choice = place === null ? undefined : n.choices[order[place]!];
  const best = order.findIndex((i) => n.choices[i]!.good);
  const decide = () => {
    if (!choice) return;
    setSeen(true);
    if (choice.good) haptic.success();
    else haptic.warn();
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 90);
  };
  const go = () => {
    if (!choice) return;
    const all = [...path, { choice: choice.text, good: choice.good, feedback: choice.feedback }];
    const more = !!choice.next && c.nodes.some((x) => x.id === choice.next);
    setPath(all);
    setSeen(false);
    setPick(null);
    setNode(choice.next);
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (more) setPlace(c.id, { ...from, at: all.length, of: c.nodes.length, node: choice.next!, path: all, when: Date.now() });
    else {
      setPlace(c.id, null);
      caseDone(c.id, all.filter((p) => p.good).length, all.length);
    }
  };
  return (
    <Task
      title={c.title}
      done={path.length}
      of={Math.max(c.nodes.length, path.length + 1)}
      onLeave={onLeave}
      scrollRef={scroll}
      testID="question"
      dock={
        seen ? (
          <Button icon="next" onPress={go} testID="next">
            {choice?.next ? "What happens next" : "See how it went"}
          </Button>
        ) : (
          <Button off={place === null && "Choose what you do"} onPress={decide} testID="check">
            Decide
          </Button>
        )
      }
    >
      <Stack key={n.id} gap={16}>
        <Card gap={6}>
          <T v="label">{path.length ? "What happens next" : "The case"}</T>
          <T v="read">{n.text}</T>
        </Card>
        <T v="h2">What do you do?</T>
        <Choices items={order.map((i) => n.choices[i]!.text)} on={place} onChange={setPick} right={seen ? (choice?.good ? place : best >= 0 ? best : null) : null} label="What do you do?" testID="answer" />
        {seen && choice ? (
          <Verdict right={choice.good} title={choice.good ? "That holds up" : "That carries a risk"}>
            <T>{choice.feedback}</T>
          </Verdict>
        ) : null}
      </Stack>
    </Task>
  );
}

/** Asked when an order is changed, never while drawing. */
const clockNow = (): number => Date.now();
/** Events to put in the order they happen: tap them one after another, tap a placed one to take it back. */
function OrderCase({ c, from, onLeave, onAgain }: Props<"timeline">) {
  const l = useLook();
  const pool = React.useMemo(() => shuffle(c.events, seeded(from.seed)), [c.events, from.seed]);
  const [order, setOrder] = React.useState<string[]>(from.order ?? []);
  const [seen, setSeen] = React.useState(false);
  const right = orderRight(
    c.events.map((e) => e.id),
    order,
  );
  const of = c.events.length;
  const change = (next: string[]) => {
    haptic.select();
    setOrder(next);
    setPlace(c.id, next.length ? { ...from, at: next.length, of, order: next, when: clockNow() } : null);
  };
  const row = (id: string, i: number | null, onPress: () => void) => {
    const e = c.events.find((x) => x.id === id)!;
    const mine = i !== null;
    return (
      <Press key={id} onPress={onPress} label={mine ? `${i + 1}. ${e.text}. Press to take it back` : e.text} testID={`event-${id}`} style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 56, padding: 8, borderRadius: radius, backgroundColor: mine ? l.c.tint : l.c.card, ...(mine ? null : { boxShadow: l.c.shadow }) }}>
        <View style={{ width: 38, height: 38, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: mine ? l.c.blue : l.c.rest }}>{mine ? <T style={{ fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: "#ffffff" }}>{String(i + 1)}</T> : <Icon name="plus" tone="soft" size="small" />}</View>
        <T v="bold" flex>
          {e.text}
        </T>
      </Press>
    );
  };
  if (seen)
    return (
      <Task
        title={c.title}
        onLeave={onLeave}
        testID="result"
        dock={
          <Button icon="check" onPress={onLeave} testID="done">
            Back to the case
          </Button>
        }
      >
        <Score got={right} of={of} words={right === of ? "Yes, that is the order." : `${right} of ${of} in the right place.`} />
        <Stack gap={0} style={{ paddingTop: 16 }}>
          <T v="h2" style={{ marginBottom: 12 }}>
            The order it happens in
          </T>
          {c.events.map((e, i) => {
            const ok = order[i] === e.id;
            const end = i === of - 1;
            return (
              <View key={e.id} style={{ flexDirection: "row", gap: 14 }} accessible accessibilityLabel={`${i + 1}. ${e.when}. ${e.text}. ${ok ? "You had this right" : "You had this in another place"}`}>
                <View style={{ alignItems: "center", width: 34 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: ok ? l.c.leaf : l.c.amberbg, alignItems: "center", justifyContent: "center" }}>
                    <Icon name={ok ? "check" : "cross"} size="small" colour={ok ? (l.dark ? "#10131f" : "#ffffff") : l.c.amber} />
                  </View>
                  {end ? null : <View style={{ flex: 1, width: 4, backgroundColor: l.c.rest }} />}
                </View>
                <View style={{ flex: 1, gap: 2, paddingBottom: end ? 0 : 18 }}>
                  <T v="bold" tone="word">
                    {e.when}
                  </T>
                  <T>{e.text}</T>
                  {!ok && e.why ? <T v="small">{e.why}</T> : null}
                </View>
              </View>
            );
          })}
        </Stack>
        {c.debrief ? <Takeaway>{c.debrief}</Takeaway> : null}
        <Ask c={c} />
        <Quiet icon="refresh" onPress={onAgain} testID="again">
          Go again
        </Quiet>
      </Task>
    );
  const left = pool.filter((e) => !order.includes(e.id));
  return (
    <Task
      title={c.title}
      done={order.length}
      of={of}
      onLeave={onLeave}
      testID="question"
      dock={
        <Button
          off={left.length > 0 && `${left.length} left to place`}
          onPress={() => {
            setSeen(true);
            setPlace(c.id, null);
            caseDone(c.id, right, of);
            if (right === of) haptic.success();
          }}
          testID="check"
        >
          Check the order
        </Button>
      }
    >
      <T v="h2">{order.length ? (left.length ? "What comes next?" : "Is this the order?") : "What happens first?"}</T>
      {order.length ? (
        <Stack gap={6}>
          {order.map((id, i) =>
            row(id, i, () => change(order.filter((x) => x !== id))),
          )}
        </Stack>
      ) : null}
      {left.length ? <Stack gap={8}>{left.map((e) => row(e.id, null, () => change([...order, e.id])))}</Stack> : null}
      {order.length ? <T v="small">Press a placed one to take it back.</T> : null}
    </Task>
  );
}
