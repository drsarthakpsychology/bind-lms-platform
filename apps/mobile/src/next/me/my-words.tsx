import * as React from "react";

import { WORDS_QUESTIONS, type MyWordsPage, type WordsAnswers, type WordsName } from "@/api/contract-site";
import { messageOf } from "@/api/errors";
import { answerMyWords, saveMyWords, takeBackMyWords, useMyWords, wordsAsked } from "@/next/api/website";
import { Button, Card, Choices, Confirm, Empty, Field, forgetField, goBack, Group, Load, Notice, Quiet, Row, say, Screen, Stack, T, Tick } from "@/next/kit";

/** The one time a student is asked. Opening the page is the answer to it: it never comes back by itself. */
export function WordsAsk() {
  const q = useMyWords();
  if (q.data?.mine?.pending) return <Row icon="message" title="Your words are shorter now" sub="Read the new text and say yes or no" to="/my-words" testID="words-pending" />;
  return q.data?.ask ? <Row icon="message" title="Three questions about your time here" sub="Your own words. You can also say no" to="/my-words" testID="words-ask" /> : null;
}

/** My words about VIBHA: three questions, who may read them, and the way to take them back. */
export function MyWordsScreen() {
  const q = useMyWords();
  const [change, setChange] = React.useState(false);
  const ask = q.data?.ask;
  React.useEffect(() => {
    // Without internet the question simply comes once more later.
    if (ask) void wordsAsked().catch(() => undefined);
  }, [ask]);
  const d = q.data;
  if (d && (d.ask || d.open) && (!d.mine || change)) return <Write key={d.mine?.sentAt ?? "new"} d={d} done={() => setChange(false)} />;
  return (
    <Screen title="My words about VIBHA" back="/me" testID="my-words" onRefresh={q.refetch}>
      <Load q={q} skeleton="text" what="your words">
        {(x) => (x.mine ? <Mine d={x} onChange={() => setChange(true)} /> : <Empty title="Nothing here yet">These questions come after your first case is accepted.</Empty>)}
      </Load>
    </Screen>
  );
}

function Mine({ d, onChange }: { d: MyWordsPage; onChange: () => void }) {
  const m = d.mine!;
  const [sure, setSure] = React.useState(false);
  const answer = async (yes: boolean): Promise<boolean> => {
    try {
      await answerMyWords({ rev: m.rev, yes });
      say(yes ? "It is on the website now" : "It is not shown");
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  return (
    <>
      {m.pending ? (
        <Card gap={10} testID="words-shorter">
          <T v="h2">May the website show this shorter text?</T>
          <T tone="soft">{`${m.pending.name ? `With the name ${m.pending.name}.` : "Without your name."} Without your yes it is not shown.`}</T>
          {WORDS_QUESTIONS.map((x) =>
            m.pending!.use[x.id] ? (
              <Stack key={x.id} gap={2}>
                <T v="small">{x.text}</T>
                <T v="read">{m.pending!.use[x.id]}</T>
              </Stack>
            ) : null,
          )}
          <Button needsNet onPress={() => answer(true)} testID="words-yes">
            Yes, show this
          </Button>
          <Quiet needsNet onPress={() => void answer(false)} testID="words-refuse">
            No
          </Quiet>
        </Card>
      ) : null}
      <Notice tone={m.shown ? "good" : "word"}>{m.shown ? `On the website now, ${m.shown.name ? `as ${m.shown.name}` : "without your name"}` : m.website ? "The VIBHA team reads it first. It is not on the website now" : "Only the VIBHA team can read this"}</Notice>
      {WORDS_QUESTIONS.map((x) =>
        m.answers[x.id] ? (
          <Card key={x.id} gap={6}>
            <T v="bold">{x.text}</T>
            <T v="read">{m.answers[x.id]}</T>
            {m.shown ? <T v="small">{m.shown.use[x.id] ? (m.shown.use[x.id] === m.answers[x.id] ? "Visitors read all of it" : `Visitors read: ${m.shown.use[x.id]}`) : "Not on the website"}</T> : null}
          </Card>
        ) : null,
      )}
      <Quiet icon="pen" onPress={onChange} testID="words-change">
        Change it
      </Quiet>
      <Quiet icon="trash" tone="problem" onPress={() => setSure(true)} testID="words-back">
        Take it back
      </Quiet>
      <Confirm
        open={sure}
        onClose={() => setSure(false)}
        title="Take your words back?"
        yes="Take them back"
        no="Keep them"
        tone="problem"
        onYes={async () => {
          try {
            await takeBackMyWords();
            say("Your words are deleted");
            return true;
          } catch (e) {
            say(messageOf(e));
            return false;
          }
        }}
      >
        They leave the website and are deleted here.
      </Confirm>
    </>
  );
}

const NAMES: WordsName[] = ["full", "first", "none"];
function Write({ d, done }: { d: MyWordsPage; done: () => void }) {
  const was = d.mine;
  const [a, setA] = React.useState<WordsAnswers>(was?.answers ?? { afraid: "", can: "", tell: "" });
  // Nothing is chosen for them: a yes to the website is their own press.
  const [site, setSite] = React.useState<boolean | null>(was ? was.website : null);
  const [name, setName] = React.useState<WordsName | null>(was?.website ? was.name : null);
  const [adult, setAdult] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const empty = !WORDS_QUESTIONS.some((x) => a[x.id].trim());
  const off = empty ? "Answer one question" : site === null ? "Choose who may read it" : site && !name ? "Choose your name" : site && !adult ? "Only for people of 18 or older" : false;
  const send = async (): Promise<boolean> => {
    setFault(null);
    try {
      await saveMyWords({ answers: a, name: (site && name) || "none", website: !!site, adult: !!site && adult });
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
    WORDS_QUESTIONS.forEach((x) => forgetField(`words.${x.id}`));
    say("Thank you. The VIBHA team reads it first");
    done();
    return true;
  };
  return (
    <Screen
      title="Three questions about your time here"
      back="/me"
      gap={18}
      testID="my-words-write"
      dock={
        <Button icon="send" needsNet off={off} onPress={send} testID="words-send">
          Send
        </Button>
      }
    >
      <T tone="soft">Answer one or all. Please write nothing about a patient.</T>
      {WORDS_QUESTIONS.map((x) => (
        <Field key={x.id} label={x.text} value={a[x.id]} onChange={(t) => setA((o) => ({ ...o, [x.id]: t }))} lines={4} max={1000} keep={was ? undefined : `words.${x.id}`} testID={`words-${x.id}`} />
      ))}
      <Group title="Who may read it?">
        <Choices label="Who may read it?" items={["Only the VIBHA team", "Also visitors of the website"]} on={site === null ? null : site ? 1 : 0} onChange={(i) => setSite(i === 1)} testID="words-who" />
      </Group>
      {site ? (
        <Stack gap={12}>
          <Group title="Which name stands beside it?">
            <Choices label="Which name stands beside it?" items={[d.fullName ?? "My full name", d.firstName ? `Only ${d.firstName}` : "Only my first name", "No name"]} on={name ? NAMES.indexOf(name) : null} onChange={(i) => setName(NAMES[i as number]!)} testID="words-name" />
          </Group>
          <Tick on={adult} title="I am 18 or older" onPress={() => setAdult(!adult)} testID="words-adult" />
          <T tone="soft">The VIBHA team reads it first. When they leave words out, you read the shorter text and say yes or no before anybody sees it. You can take it back here at any time.</T>
        </Stack>
      ) : null}
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      <Quiet onPress={() => (was ? done() : goBack("/me"))} testID="words-no">
        {was ? "Leave it as it was" : "No, thank you"}
      </Quiet>
    </Screen>
  );
}
