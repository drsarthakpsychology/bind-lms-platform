import * as React from "react";
import { View, type ScrollView } from "react-native";

import { CRISIS } from "@/calm/data";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import type { RunResult, Step } from "@/lab/step";
import { Blocks, Button, Card, Choices, Huge, Icon, Lines, Pop, Quiet, Room, Round, Row, Screen, Stack, T, useLook, useRoom } from "@/next/kit";
import { optionOrder } from "@/study/option-order";

/** The top of a task: leave, and how far it is. */
export function TaskTop({ done, of, onLeave, title }: { done?: number; of?: number; onLeave: () => void; title?: string }) {
  const { width } = useLook();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 5 }}>
      <View style={{ marginLeft: -12 }}>
        <Round icon="cross" label="Leave" onPress={onLeave} testID="leave" />
      </View>
      <Room width={width - 32 - 44}>
        <View style={{ flex: 1 }}>
          {of ? (
            <Blocks kind="points" of={of} done={Math.min(of, done ?? 0)} label={`${done ?? 0} of ${of}`} />
          ) : title ? (
            <T v="h3">{title}</T>
          ) : null}
        </View>
      </Room>
    </View>
  );
}
/** A page of its own for one task: close on top, one button at the bottom. */
export function Task({ title, done, of, onLeave, dock, children, scrollRef, testID, scroll }: { title: string; done?: number; of?: number; onLeave: () => void; dock?: React.ReactNode; children?: React.ReactNode; scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>; testID?: string; scroll?: boolean }) {
  return (
    <Screen bare title={title} top={<TaskTop done={done} of={of} onLeave={onLeave} title={title} />} dock={dock} gap={16} scrollRef={scrollRef} testID={testID} scroll={scroll}>
      {children}
    </Screen>
  );
}

/** The result of an answer, and why. Clinical things stay calm: no pieces fly. */
export function Verdict({ right, title, children }: { right: boolean; title: string; children?: React.ReactNode }) {
  return (
    <Pop on={title} style={{ alignSelf: "stretch" }}>
      <Card tone={right ? "good" : "careful"} gap={8} testID="verdict">
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }} accessibilityLiveRegion="polite">
          <Icon name={right ? "check" : "info"} tone={right ? "good" : "careful"} />
          <T v="h3" flex>
            {title}
          </T>
        </View>
        {children}
      </Card>
    </Pop>
  );
}

export function HelpLine() {
  return <Row icon="phone" tone="problem" title="Need to talk to someone right now?" sub={`Call ${CRISIS.name} on ${CRISIS.number}. Free, private, day and night. In danger, call ${CRISIS.emergency}.`} label={`Call ${CRISIS.name} on ${CRISIS.number}`} onPress={() => void openLink(CRISIS.href)} testID="help-line" />;
}

export type QuestionsProps = {
  steps: Step[];
  title: string;
  onLeave: () => void;
  /** All answered. */
  onDone?: (r: RunResult[]) => void;
  /** After each answer: to keep the place. */
  onStep?: (at: number, done: RunResult[]) => void;
  start?: { at: number; done: RunResult[] };
  /** The order of the answers changes with it. */
  seed?: number;
  rightTitle?: string;
  wrongTitle?: string;
  /** False when the caller shows its own end. */
  end?: boolean;
  endWord?: string;
  onAgain?: () => void;
  takeaway?: string;
  after?: React.ReactNode;
};
/** One question at a time: read, choose, check, see why, go on. */
export function Questions({ steps, title, onLeave, onDone, onStep, start, seed = 1, rightTitle = "Yes, that fits", wrongTitle = "Not quite", end = true, endWord = "Done", onAgain, takeaway, after }: QuestionsProps) {
  const [at, setAt] = React.useState(Math.min(start?.at ?? 0, steps.length));
  const [done, setDone] = React.useState<RunResult[]>(start?.done ?? []);
  const [place, setPlace] = React.useState<number | null>(null);
  const [seen, setSeen] = React.useState(false);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const s = steps[at];
  const order = React.useMemo(() => (s ? (s.fixed ? s.options.map((_, i) => i) : optionOrder(s.options, String(seed), s.id)) : []), [s, seed]);
  if (!s) return end ? <Result {...{ title, steps, done, takeaway, onLeave, endWord, onAgain, after }} /> : null;

  const picked = place === null ? null : order[place]!;
  const right = picked !== null && (picked === s.answer || !!s.accept?.includes(picked));
  const last = at === steps.length - 1;
  const check = () => {
    if (picked === null) return;
    setSeen(true);
    if (right) haptic.success();
    else haptic.wrong();
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 90);
  };
  const next = () => {
    const all = [...done, { id: s.id, picked: picked ?? -1, right }];
    setDone(all);
    setSeen(false);
    setPlace(null);
    setAt(at + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (last) onDone?.(all);
    else onStep?.(at + 1, all);
  };
  const why = picked !== null && s.notes?.[picked] ? s.notes[picked] : s.why;
  return (
    <Task
      title={title}
      done={at + (seen ? 1 : 0)}
      of={steps.length}
      onLeave={onLeave}
      scrollRef={scroll}
      testID="question"
      dock={
        seen ? (
          <Button icon="next" onPress={next} testID="next">
            {last ? "See how it went" : "Next"}
          </Button>
        ) : (
          <Button off={picked === null && "Choose an answer"} onPress={check} testID="check">
            Check
          </Button>
        )
      }
    >
      <Stack key={at} gap={16}>
        {s.context ? (
          <Card gap={6}>
            {s.contextLabel ? <T v="label">{s.contextLabel}</T> : null}
            <T v="read">{s.context}</T>
          </Card>
        ) : null}
        {s.support ? <HelpLine /> : null}
        {s.art}
        <T v="h2">{s.prompt}</T>
        <Choices items={order.map((i) => s.options[i]!)} on={place} onChange={setPlace} right={seen ? (right ? place : order.indexOf(s.answer)) : null} label={s.prompt} testID="answer" />
        {seen ? (
          <Verdict right={right} title={right ? rightTitle : wrongTitle}>
            {why ? why.split("\n\n").map((p) => <T key={p}>{p}</T>) : null}
            {s.more ? (
              <>
                <T v="bold">{s.more.label}</T>
                <T>{s.more.text}</T>
              </>
            ) : null}
          </Verdict>
        ) : null}
      </Stack>
    </Task>
  );
}

/** How it went: the number, what to take along, and what to look at again. */
function Result({ title, steps, done, takeaway, onLeave, endWord, onAgain, after }: { title: string; steps: Step[]; done: RunResult[]; takeaway?: string; onLeave: () => void; endWord: string; onAgain?: () => void; after?: React.ReactNode }) {
  const got = done.filter((r) => r.right).length;
  const missed = steps.filter((s) => done.some((r) => r.id === s.id && !r.right));
  return (
    <Task
      title={title}
      onLeave={onLeave}
      testID="result"
      dock={
        <Button icon="check" onPress={onLeave} testID="done">
          {endWord}
        </Button>
      }
    >
      <Score got={got} of={steps.length} words={got === steps.length ? "All of them." : got >= steps.length * 0.6 ? "Most of them. Look at the ones below." : "A good one to come back to."} />
      {takeaway ? <Takeaway>{takeaway}</Takeaway> : null}
      {missed.length ? (
        <Stack gap={8} style={{ paddingTop: 16 }}>
          <T v="h2">Look at these again</T>
          {missed.map((s) => {
            const pick = done.find((r) => r.id === s.id)?.picked ?? -1;
            return (
              <Card key={s.id} gap={6}>
                <T v="bold">{s.context && s.context.length < 160 ? s.context : s.prompt}</T>
                <Lines
                  items={[
                    <Answer key="r" good word={s.options[s.answer]!} />,
                    ...(s.options[pick] ? [<Answer key="p" word={s.options[pick]!} />] : []),
                  ]}
                />
                {s.why ? <T tone="soft">{s.why}</T> : null}
              </Card>
            );
          })}
        </Stack>
      ) : null}
      {after}
      {onAgain ? (
        <Quiet icon="refresh" onPress={onAgain} testID="again">
          Go again
        </Quiet>
      ) : null}
    </Task>
  );
}
function Answer({ good, word }: { good?: boolean; word: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 10 }} accessible accessibilityLabel={`${good ? "Right" : "You chose"}: ${word}`}>
      <Icon name={good ? "check" : "cross"} tone={good ? "good" : "soft"} size="small" />
      <T flex v={good ? "bold" : "body"}>
        {good ? word : `You chose: ${word}`}
      </T>
    </View>
  );
}
export function Score({ got, of, words }: { got: number; of: number; words?: string }) {
  return (
    <View style={{ gap: 14, paddingTop: 10 }} accessible accessibilityLabel={`${got} of ${of} right. ${words ?? ""}`} testID="score">
      <Huge>{`${got} of ${of}`}</Huge>
      <Blocks kind="points" of={of} done={got} />
      {words ? <T v="lead">{words}</T> : null}
    </View>
  );
}
export function Takeaway({ children }: { children: string }) {
  const room = useRoom();
  return (
    <Stack gap={8} style={{ paddingTop: 16 }}>
      <T v="h2">Take this with you</T>
      <Room width={room}>
        <T v="read">{children}</T>
      </Room>
    </Stack>
  );
}
