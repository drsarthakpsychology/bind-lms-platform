import * as React from "react";

import { sessionCalls, useMistakes, type QuestionPage } from "@/next/api/teaching";
import { Avatar, Button, Card, Field, forgetField, Panel, Quiet, Row, Stack, T } from "@/next/kit";
import { attempt, quietly } from "./shared";
import { firstName, plural } from "./words";

/** The one question after a session. It only shows Kavya what was understood: no right or wrong, no points. */
export function QuestionCard({ page, over, may, onOpen }: { page: QuestionPage | null; over: boolean; may: boolean; onOpen: () => void }) {
  const [all, setAll] = React.useState(false);
  if (!page) return null;
  if (!page.question)
    return may && (!over || page.askNow) ? <Row icon="help" title={over ? "Ask them one question?" : "A question for after it"} sub={over ? "One short thing shows you what was understood" : "It goes out by itself when you end the session"} onPress={onOpen} testID="question-row" /> : null;
  if (!over) return <Row icon="help" title="The question for after it" sub={page.question} onPress={may ? onOpen : undefined} testID="question-row" />;
  const list = all ? page.answers : page.answers.slice(0, 3);
  return (
    <Card>
      <T v="h3">{page.answers.length ? `${page.answers.length} of ${page.present} answered` : "Sent. No answers yet"}</T>
      <T v="bold">{page.question}</T>
      {page.skipped ? <T v="small">{`${plural(page.skipped, "student")} did not want to answer.`}</T> : null}
      {list.map((a) => (
        <Row key={a.userId} flat lead={<Avatar name={a.name} size={34} />} title={firstName(a.name)} sub={<T>{a.answer}</T>} to={`/admin/student/${a.userId}`} testID={`answer-${a.userId}`} />
      ))}
      {page.answers.length > 3 ? (
        <Quiet icon={all ? "up" : "down"} onPress={() => setAll(!all)} testID="answers-all">
          {all ? "Show fewer" : `Read all ${page.answers.length}`}
        </Quiet>
      ) : null}
      {may && page.canChange ? (
        <Quiet icon="pen" onPress={onOpen}>
          Change the question
        </Quiet>
      ) : null}
    </Card>
  );
}

/** Ready ones come from what many mix up, or he writes his own. */
export function QuestionPanel({ id, cohort, page, over, open, onClose }: { id: string; cohort: string | null; page: QuestionPage | null; over: boolean; open: boolean; onClose: () => void }) {
  return (
    <Panel open={open} onClose={onClose} title={over ? "Ask one question" : "The question for after it"}>
      {open && page ? <Inside id={id} cohort={cohort} page={page} over={over} onClose={onClose} /> : null}
    </Panel>
  );
}
function Inside({ id, cohort, page, over, onClose }: { id: string; cohort: string | null; page: QuestionPage; over: boolean; onClose: () => void }) {
  const [text, setText] = React.useState(page.question ?? "");
  const ready = (useMistakes(cohort).data?.items ?? []).slice(0, 3).map((m) => m.ask);
  if (!page.canChange) return <T>Somebody answered already, so the words stay as they are.</T>;
  const save = () =>
    attempt(() => sessionCalls.saveQuestion(id, text.trim()), "session.answer", over ? "They are asked now" : "It goes out when you end the session").then(() => {
      forgetField(`question:${id}`);
      onClose();
    });
  return (
    <Stack>
      <T tone="soft">They answer in a line or two, until noon of the next day. Only you read it.</T>
      {ready.map((r) => (
        <Row key={r} title={r} sub="Many mix this up" picked={text === r} onPress={() => setText(r)} testID="ready-question" />
      ))}
      <Field label={ready.length ? "Or in your own words" : "The question"} value={ready.includes(text) ? "" : text} onChange={setText} lines={3} max={300} keep={`question:${id}`} testID="question-text" />
      <Button icon={over ? "send" : "check"} needsNet off={!text.trim() ? "Choose or write one" : text.trim() === page.question ? "This one is set" : false} onPress={save} testID="question-save">
        {over ? "Ask them" : "Use this one"}
      </Button>
      {page.question || over ? (
        <Quiet
          icon="cross"
          onPress={() => {
            quietly(() => sessionCalls.saveQuestion(id, null), "session.answer", "No question for this one");
            onClose();
          }}
          testID="question-none"
        >
          No question this time
        </Quiet>
      ) : null}
    </Stack>
  );
}
