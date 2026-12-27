import * as React from "react";

import { shortFault, WORDS_QUESTIONS, wordsWhole, type StudentWordsAdmin, type StudentWordsItem, type StudentWordsState, type WordsQuestion, type WordsUse } from "@/api/contract-site";
import { messageOf } from "@/api/errors";
import { decideWords, setAsking, useStudentWords } from "@/next/api/website";
import { Button, Card, Empty, Field, Group, Load, Notice, Panel, Quiet, Row, say, Screen, Stack, T, Toggle } from "@/next/kit";
import { NeedsNet } from "./parts";

const PARTS: { state: StudentWordsState; title: string }[] = [
  { state: "new", title: "Waiting for your yes" },
  { state: "refused", title: "Said no to the shorter text" },
  { state: "asked", title: "Waiting for the student's yes" },
  { state: "shown", title: "On the website" },
  { state: "hidden", title: "Not shown" },
  { state: "private", title: "Only for the team" },
];
const send = async (work: Promise<unknown>, word: string): Promise<boolean> => {
  try {
    await work;
    say(word);
    return true;
  } catch (e) {
    say(messageOf(e));
    return false;
  }
};

/** Students' own words: read them, then say what the website shows. Nothing is shown without both yeses. */
export function StudentWords() {
  const q = useStudentWords();
  const [busy, setBusy] = React.useState(false);
  const [edit, setEdit] = React.useState<StudentWordsItem | null>(null);
  const ask = async (d: StudentWordsAdmin) => {
    if (busy) return;
    setBusy(true);
    await send(setAsking({ asking: !d.asking, rev: d.askingRev }), d.asking ? "Nobody is asked any more" : "Students are asked from now on");
    setBusy(false);
  };
  return (
    <Screen title="Students' own words" back="/admin/website" testID="page-student-words" onRefresh={q.refetch}>
      <NeedsNet />
      <Load q={q} what="the words">
        {(d) =>
          d.ready ? (
            <>
              <Row title="Ask students" sub="Once each, after a case is accepted or when the batch has ended" end={<Toggle on={d.asking} off={!d.canWrite || busy} onChange={() => void ask(d)} label="Ask students" testID="words-asking" />} />
              {d.items.length ? null : <Empty title="Nobody has written yet">{d.asking ? "Their words come here." : "Students are not asked."}</Empty>}
              {PARTS.map(({ state, title }) => {
                const list = d.items.filter((i) => i.state === state);
                return list.length ? (
                  <Group key={state} title={title}>
                    {list.map((i) => (
                      <One key={i.id} item={i} write={d.canWrite} onEdit={() => setEdit(i)} />
                    ))}
                  </Group>
                ) : null;
              })}
            </>
          ) : (
            <Empty title="Not switched on yet">Storage and keys says what is missing.</Empty>
          )
        }
      </Load>
      {edit ? <Choose key={`${edit.id}-${edit.rev}`} item={edit} onClose={() => setEdit(null)} /> : null}
    </Screen>
  );
}

function One({ item, write, onEdit }: { item: StudentWordsItem; write: boolean; onEdit: () => void }) {
  return (
    <Card testID={`words-${item.id}`} gap={10}>
      <Stack gap={0}>
        <T v="h3">{item.who}</T>
        <T v="small">{item.state === "private" ? "Said no to the website" : `${item.showAs ? `Shown as: ${item.showAs}` : "Shown without a name"}. ${item.adult ? "Said: I am 18 or older" : "Did not say 18 or older"}`}</T>
      </Stack>
      {WORDS_QUESTIONS.map((x) => {
        const t = item.answers[x.id];
        const used = item.use?.[x.id];
        return t ? (
          <Stack key={x.id} gap={2}>
            <T v="small">{x.text}</T>
            <T v="read">{t}</T>
            {(item.state === "shown" || item.state === "asked") && used !== t ? <T v="small">{used ? `${item.state === "asked" ? "Shorter text" : "Visitors read"}: ${used}` : "Not on the website"}</T> : null}
          </Stack>
        ) : null;
      })}
      {write && item.state !== "private" ? (
        <Stack gap={6}>
          <Quiet icon="eye" onPress={onEdit} testID={`words-choose-${item.id}`}>
            {item.state === "shown" || item.state === "asked" ? "Change what is shown" : "Choose what to show"}
          </Quiet>
          {item.state === "hidden" ? null : (
            <Quiet icon="cross" needsNet onPress={() => void send(decideWords(item.id, { rev: item.rev, use: null }), "The website does not show it")} testID={`words-hide-${item.id}`}>
              {item.state === "shown" ? "Take off the website" : "Do not show"}
            </Quiet>
          )}
        </Stack>
      ) : null}
    </Card>
  );
}

function Choose({ item, onClose }: { item: StudentWordsItem; onClose: () => void }) {
  const said = WORDS_QUESTIONS.filter((x) => item.answers[x.id]);
  const start = <V,>(f: (id: WordsQuestion) => V) => ({ afraid: f("afraid"), can: f("can"), tell: f("tell") });
  const [text, setText] = React.useState(() => start((id) => item.use?.[id] ?? item.answers[id]));
  const [on, setOn] = React.useState(() => start((id) => (item.use ? !!item.use[id] : !!item.answers[id])));
  const faultOf = (id: WordsQuestion) => (on[id] ? shortFault(item.answers[id], text[id]) : null);
  const [fault, setFault] = React.useState<string | null>(null);
  const none = !said.some((x) => on[x.id]);
  const use: WordsUse = start((id) => (on[id] ? text[id] : null));
  const whole = wordsWhole(item.answers, use);
  const show = async (): Promise<boolean> => {
    try {
      await decideWords(item.id, { rev: item.rev, use });
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
    onClose();
    say(whole ? "It is on the website now" : "The student is asked. It is shown after their yes");
    return true;
  };
  return (
    <Panel
      open
      onClose={onClose}
      title={item.who}
      gap={14}
      testID="words-panel"
      foot={
        <Button needsNet off={none ? "Choose an answer" : said.some((x) => faultOf(x.id)) ? "Put the words right first" : false} onPress={show} testID="words-show">
          {whole ? "Show on the website" : "Ask the student"}
        </Button>
      }
    >
      <T tone="soft">You can leave words out. Put ... where they stood. The student reads the shorter text and has to say yes before it is shown.</T>
      {said.map((x) => (
        <Stack key={x.id} gap={8}>
          <Row title={x.text} end={<Toggle on={on[x.id]} onChange={() => setOn({ ...on, [x.id]: !on[x.id] })} label={`Show: ${x.text}`} testID={`words-on-${x.id}`} />} />
          {on[x.id] ? <Field bare label={x.text} value={text[x.id]} onChange={(t) => setText({ ...text, [x.id]: t })} lines={4} max={1100} error={faultOf(x.id)} testID={`words-text-${x.id}`} /> : null}
          {on[x.id] && text[x.id] !== item.answers[x.id] ? (
            <Quiet icon="undo" onPress={() => setText({ ...text, [x.id]: item.answers[x.id] })}>
              Whole answer again
            </Quiet>
          ) : null}
        </Stack>
      ))}
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
    </Panel>
  );
}
