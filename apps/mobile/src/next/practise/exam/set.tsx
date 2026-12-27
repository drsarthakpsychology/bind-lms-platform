import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { dropPrepSet, play, prefetchPrepSet, prepSetPath, prepSetQuery, useMove, type PrepSetParams } from "@/practise/api";
import type { PrepChecked, PrepQView } from "@/practise/types";
import { say } from "@/practise/say";
import { optionOrder } from "@/study/option-order";
import { Blocks, Burst, Button, Card, Choices, Empty, Facts, goBack, Link, open, Panel, Quiet, Screen, Stack } from "../kit";
import { hasBody, QuestionBody } from "../quiz";
import { Rich } from "../rich";
import { Big, Coming, comesBack, End, Fault, Play, Stage } from "../stage";
import { AskAbout, openWeb } from "../ways";

const TITLE = "Questions";
/** The same order all day, on the phone and on the website; another day mixes afresh. */
const sitting = () => `${new Date(Date.now() + 19_800_000).toISOString().slice(0, 10)}:0`;

export function ExamSet() {
  const p = useLocalSearchParams<PrepSetParams>();
  const path = p.list && p.list !== "saved" ? `/prep/lists/${encodeURIComponent(p.list)}` : prepSetPath(p);
  return <Run key={path} p={p} path={path} />;
}

/** One question a page: choose, check, read why, go on. The answer is graded by the server. */
function Run({ p, path }: { p: PrepSetParams; path: string }) {
  const mv = useMove();
  const enc = encodeURIComponent;
  const q0 = useQuery(prepSetQuery(path));
  const set = q0.data ?? null;
  const [i, setI] = React.useState(0);
  const [begun, setBegun] = React.useState(false);
  const [marks, setMarks] = React.useState<boolean[]>([]);
  const [missed, setMissed] = React.useState<{ q: PrepQView; r: PrepChecked }[]>([]);
  const [saved, setSaved] = React.useState<string[] | null>(null);
  const [pick, setPick] = React.useState<number | null>(null);
  const [told, setTold] = React.useState<PrepChecked | null>(null);
  const [rest, setRest] = React.useState(false);
  const [order] = React.useState(sitting);
  const [at0, setAt0] = React.useState(() => Date.now());
  const answered = React.useRef(false);
  React.useEffect(
    () => () => {
      // A set that was played is forgotten on leaving, so the next visit asks where I am now.
      if (!answered.current) return;
      dropPrepSet(path);
      changed("practise.round");
    },
    [path],
  );
  if (set && !begun) {
    setBegun(true);
    if (set.start > 0 && set.start < set.questions.length) {
      setI(set.start);
      setMarks(set.questions.slice(0, set.start).map((x) => set.prior[x.id] === true));
    }
  }
  const nextSet = set?.sets.find((x) => x.n === set.set + 1);
  const nextPath = !p.list && nextSet ? prepSetPath({ subject: p.subject, topic: p.topic, set: String(nextSet.n) }) : null;
  const near = !!set && i >= set.questions.length - 2;
  React.useEffect(() => {
    if (near && nextPath) prefetchPrepSet(nextPath);
  }, [near, nextPath]);
  const home = p.subject ? `/prep/${enc(p.subject)}` : "/prep";
  const back = () => goBack(home);
  if (!set) return <Coming title={TITLE} error={q0.error} onRetry={() => void q0.refetch()} onBack={back} />;
  if (!set.questions.length)
    return (
      <Screen title={set.title} back={home}>
        <Empty title={p.list === "saved" ? "You have kept no question yet" : p.list ? "Nothing to do again" : "No questions here yet"} button="Exam practice" onPress={() => router.replace("/prep")}>
          {p.list ? "Questions come here as you answer and keep them." : "Take another topic for now."}
        </Empty>
      </Screen>
    );
  const q = set.questions[i] as PrepQView | undefined;
  if (!q) {
    const right = marks.filter(Boolean).length;
    return (
      <End
        title={set.title}
        right={right}
        of={set.questions.length}
        againWord={p.list ? "Another set" : nextSet ? "Next set" : "Back to the topics"}
        onDone={back}
        onAgain={() => {
          if (p.list) {
            dropPrepSet(path);
            answered.current = false;
            router.replace("/prep");
            open(`/prep/set?list=${p.list}`);
          } else if (nextSet) router.replace(`/prep/set?subject=${enc(p.subject ?? "")}&topic=${enc(p.topic ?? "")}&set=${nextSet.n}`);
          else back();
        }}
        look={missed.map(({ q: m, r }) => ({ ask: m.stem, answer: m.options[r.answer] ?? "", why: r.why?.right ?? r.explanation }))}
      />
    );
  }
  const mix = optionOrder(q.options, order, q.id);
  const kept = saved ?? set.saved;
  const isKept = kept.includes(q.id);
  const keep = async () => {
    haptic.select();
    setSaved(isKept ? kept.filter((x) => x !== q.id) : [...kept, q.id]);
    const r = await play<{ ok: boolean }>("prep", "save", { id: q.id, saved: !isKept }).catch(() => ({ ok: false }));
    if (!r.ok) setSaved(kept);
  };
  const check = async () => {
    if (pick === null) return;
    const r = await mv.run(() => play<PrepChecked>("prep", "check", { id: q.id, choice: pick, ms: Date.now() - at0 }));
    if (!r) return false;
    answered.current = true;
    if (r.correct) haptic.success();
    else haptic.wrong();
    say(r.correct ? "Right" : `Not this time. The answer is ${q.options[r.answer]}`);
    setTold(r);
    setMarks((m) => [...m, r.correct]);
    if (!r.correct) setMissed((x) => [...x, { q, r }]);
  };
  const next = () => {
    setTold(null);
    setPick(null);
    setRest(false);
    setAt0(Date.now());
    setI(i + 1);
  };
  const last = i + 1 >= set.questions.length;
  return (
    <Play
      testID="exam-set"
      at={q.id}
      told={!!told}
      dock={
        told ? (
          <Button icon="next" onPress={next} testID="next">
            {last ? "See how you did" : "Next question"}
          </Button>
        ) : (
          <Button off={pick === null ? "Choose an answer" : false} onPress={check} testID="check">
            Check answer
          </Button>
        )
      }
      stage={
        <Stage
          title={set.title}
          onBack={back}
          more={set.canSave ? { icon: "star", label: isKept ? "Kept. Tap to let it go" : "Keep this question", dot: isKept, onPress: () => void keep() } : undefined}
          top={
            <View style={{ flexDirection: "row", marginTop: 4 }}>
              <Blocks kind="points" of={set.questions.length} done={marks.length} label={`Question ${i + 1} of ${set.questions.length}`} />
            </View>
          }
        >
          <Big testID="question">{q.stem}</Big>
          <Burst fire={told?.correct ? i + 1 : 0} n={14} />
        </Stage>
      }
    >
      {hasBody(q) ? <QuestionBody q={q} /> : null}
      <Fault text={mv.error} />
      <Choices items={mix.map((k) => q.options[k]!)} on={pick === null ? null : mix.indexOf(pick)} onChange={(k) => setPick(mix[k]!)} right={told ? mix.indexOf(told.answer) : null} testID="answer" />
      {told ? (
        <Card tone={told.correct ? "good" : undefined} testID="why">
          <Facts items={[{ icon: told.correct ? "check" : "info", text: told.correct ? "Right" : "Not this time", tone: told.correct ? "good" : undefined }]} />
          {!told.correct && told.why?.picked ? <Rich text={told.why.picked} /> : null}
          <Rich text={told.why?.right ?? told.explanation} v="read" />
          {told.why?.rest ? <Link onPress={() => setRest(true)}>More about it</Link> : null}
          {told.learnHref ? <Link onPress={() => openWeb(told.learnHref)}>Learn this</Link> : null}
          {told.correct ? null : <Facts items={comesBack} />}
        </Card>
      ) : null}
      {told ? <AskAbout place={{ at: "quiz", page: set.title, path: "/prep", q: { key: q.id, text: q.stem, right: q.options[told.answer], pick: pick === null ? undefined : q.options[pick] } }} /> : null}
      <Panel open={rest} onClose={() => setRest(false)} title="More about it">
        <Stack>{told?.why?.rest ? told.why.rest.split("\n\n").map((x, k) => <Rich key={k} text={x} v="read" />) : null}<Quiet onPress={() => setRest(false)}>Close</Quiet></Stack>
      </Panel>
    </Play>
  );
}
