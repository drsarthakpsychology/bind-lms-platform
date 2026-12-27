import * as React from "react";

import type * as S from "../api/students";
import { patchOne, studentsApi, useBatch, useCanWrite } from "../api/students";
import { Badge, Beside, Button, Card, DateField, dayWords, Empty, Field, Group, later, Load, Notice, open, Panel, Quiet, Round, Row, Screen, T, todayIn } from "../kit";
import { many } from "./logic";
import { ChoiceWrap } from "./list";
import { act, LookOnly, MenuPanel, useId } from "./parts";

function titleOf(b: S.BatchPage): string {
  if (b.state === "ended") return `${b.name} ended${b.ends ? ` on ${dayWords(b.ends).split(" ").slice(1).join(" ")}` : ""}`;
  if (b.state === "soon") return `${b.name} starts ${b.starts ? `on ${dayWords(b.starts).split(" ").slice(1).join(" ")}` : "soon"}`;
  if (!b.ends) return `${b.name} is running`;
  const days = Math.round((Date.parse(b.ends) - Date.parse(todayIn())) / 86_400_000);
  return days < 0 ? `${b.name} is past its last day` : days < 14 ? `${b.name} has ${many(days, "day")} left` : `${b.name} has ${Math.round(days / 7)} weeks left`;
}

/** S10. Dates, size and state of a batch. */
export default function BatchPage() {
  const id = useId();
  const q = useBatch(id);
  const may = useCanWrite();
  const [panel, setPanel] = React.useState<"dots" | "edit" | "end" | null>(null);
  const b = q.data;
  const close = () => setPanel(null);
  const hide = (hidden: boolean) => later({ word: hidden ? "Hidden from your lists" : "Back in your lists", run: () => studentsApi.hideBatch(id, hidden), undo: () => studentsApi.hideBatch(id, !hidden), changes: "batch.change" });
  const back = () => later({ word: `${b?.name ?? "The batch"} runs again`, note: "What was closed stays closed", run: () => studentsApi.reopenBatch(id), changes: "batch.end" });
  return (
    <>
      <Screen
        title={b ? titleOf(b) : "Batch"}
        back="/admin/students"
        side={b && may ? <Round icon="more" label="More" onPress={() => setPanel("dots")} testID="batch-dots" /> : undefined}
        onRefresh={q.refetch}
        dock={b && may ? b.state === "ended" ? <Button icon="undo" onPress={back}>Reopen</Button> : b.size ? <Button icon="message" onPress={() => open(`/admin/message/new?batch=${id}`)} testID="batch-message">Message the batch</Button> : <Button icon="plus" onPress={() => open(`/admin/students/add?batch=${id}`)}>Add students</Button> : undefined}
        testID="batch"
      >
        <LookOnly />
        <Load q={q} what="this batch">
          {(d) => (
            <>
              <Beside min={8.6}>
                <Card to={`/admin/students?batch=${id}`} gap={2} style={{ flexGrow: 1 }}>
                  <T v="h2">{String(d.size)}</T>
                  <T v="small">{d.size === 1 ? "student" : "students"}</T>
                </Card>
                {d.state === "running" ? (
                  <Card to={`/admin/students?batch=${id}&show=help`} gap={2} style={{ flexGrow: 1 }}>
                    <T v="h2">{String(d.needHelp)}</T>
                    <T v="small">{d.needHelp === 1 ? "needs help" : "need help"}</T>
                  </Card>
                ) : null}
              </Beside>
              <Row icon="calendar" title={d.starts || d.ends ? `${d.starts ? dayWords(d.starts, true) : "No start"} to ${d.ends ? dayWords(d.ends, true) : "no last day"}` : "No dates yet"} sub={d.course ?? "No course"} onPress={may && d.state !== "ended" ? () => setPanel("edit") : undefined} testID="batch-dates" />
              {d.notIn ? <Row icon="key" tone="careful" title={`${d.notIn} not signed in yet`} sub="Send them a new login link" to={`/admin/students?batch=${id}&show=notIn`} /> : null}
              {d.next.length ? (
                <Group title="Next">
                  {d.next.map((n) => (
                    <Row key={n.words} icon={n.kind === "opd" ? "clinic" : "people"} title={n.words} to={n.to} />
                  ))}
                </Group>
              ) : null}
              <Group title="In this batch">
                <Row icon="people" title="Students" sub={many(d.size, "student")} to={`/admin/students?batch=${id}`} />
                <Row icon="play" title="Lectures they can see" sub={many(d.lectures, "lecture")} to={`/admin/lectures?batch=${id}`} />
                {d.size ? <Row icon="lock" title="What they can open" sub="The same for all, or part by part" to={`/admin/access?batch=${id}`} /> : null}
                {d.state === "running" ? <Row icon="eye" title="This week" sub="Who came, who did not" to="/admin/week" /> : null}
              </Group>
              {d.sent.length ? (
                <Group title="Messages sent">
                  {d.sent.map((m) => (
                    <Row key={m.title} icon="mail" title={m.title} sub={m.words} />
                  ))}
                </Group>
              ) : null}
              {!d.size && d.state !== "ended" ? <Empty title="Nobody is in this batch yet">Add the students, one by one or from a spreadsheet.</Empty> : null}
              {d.hidden ? <Badge icon="eye">Hidden from your lists</Badge> : null}
            </>
          )}
        </Load>
      </Screen>
      {b ? (
        <>
          <MenuPanel
            open={panel === "dots"}
            onClose={close}
            title={b.name}
            items={[
              b.state !== "ended" ? { icon: "pen", title: "Change name and dates", run: () => setPanel("edit") } : null,
              b.state !== "ended" ? { icon: "plus", title: "Add students", run: () => open(`/admin/students/add?batch=${id}`) } : null,
              { icon: "people", title: "Make another batch", run: () => open("/admin/batches?make=1") },
              { icon: "eye", title: b.hidden ? "Show in my lists" : "Hide from my lists", sub: b.hidden ? undefined : "Only for you. Nothing changes for students", run: () => hide(!b.hidden) },
              b.state !== "ended" ? { icon: "leave", title: "End this batch", tone: "problem", run: () => setPanel("end"), testID: "batch-end" } : { icon: "trash", title: "Delete for good", tone: "problem", run: () => open(`/admin/remove?batch=${id}`) },
            ]}
          />
          {panel === "edit" ? <BatchForm was={b} onClose={close} /> : null}
          <EndBatch b={b} open={panel === "end"} onClose={close} />
        </>
      ) : null}
    </>
  );
}

/** A batch cannot end while papers wait unread. Everything else that is open is closed with it. */
function EndBatch({ b, open: on, onClose }: { b: S.BatchPage; open: boolean; onClose: () => void }) {
  const papers = b.open.find((o) => o.papers);
  const rest = b.open.filter((o) => !o.papers);
  const end = () => {
    onClose();
    let back = () => {};
    later({ word: `${b.name} ended`, note: "Reminders and notices stop", show: () => (back = patchOne<S.BatchInfo[]>("batches", (l) => l.map((x) => (x.id === b.id ? { ...x, state: "ended" } : x)))), back: () => back(), run: () => studentsApi.endBatch(b.id), changes: "batch.end" });
  };
  return (
    <Panel
      open={on}
      onClose={onClose}
      title={`End ${b.name}?`}
      foot={
        papers ? (
          <Button icon="eye" onPress={() => (onClose(), open(papers.to))} testID="end-read">
            Read the papers first
          </Button>
        ) : (
          <Button icon="leave" onPress={end} testID="batch-end-yes">
            End and keep the records
          </Button>
        )
      }
    >
      {papers ? <Notice tone="careful">{`${papers.words}. A batch can end when none is left.`}</Notice> : null}
      <T>Students keep their lectures and certificates. Reminders stop. You can reopen it.</T>
      {rest.length ? (
        <Group title="Still open. It does not stop you">
          {rest.map((o) => (
            <Row key={o.words} icon="next" title={o.words} onPress={() => (onClose(), open(o.to))} />
          ))}
        </Group>
      ) : null}
      <Quiet tone="problem" icon="trash" onPress={() => (onClose(), open(`/admin/remove?batch=${b.id}`))}>
        Delete everything for good
      </Quiet>
    </Panel>
  );
}

/** Make a batch, or change its name and dates. */
export function BatchForm({ was, onClose, onMade }: { was?: S.BatchInfo; onClose: () => void; onMade?: (id: string) => void }) {
  const [name, setName] = React.useState(was?.name ?? "");
  const [state, setState] = React.useState<"soon" | "running">(was?.state === "running" ? "running" : "soon");
  const [starts, setStarts] = React.useState<string | null>(was?.starts ?? null);
  const [ends, setEnds] = React.useState<string | null>(was?.ends ?? null);
  const wrong = starts && ends && ends <= starts ? "The end must be after the start." : null;
  const save = async () => {
    const body: S.BatchEdit = { name: name.trim(), state, starts: starts ?? "", ends: ends ?? "" };
    let id = was?.id ?? "";
    const ok = await act(
      async () => {
        if (was) await studentsApi.editBatch(was.id, body);
        else id = (await studentsApi.makeBatch(body)).id;
      },
      { done: was ? "Saved" : `${body.name} is made`, changes: "batch.change" },
    );
    if (ok) {
      onClose();
      if (!was) onMade?.(id);
    }
    return ok;
  };
  return (
    <Panel open onClose={onClose} title={was ? "Name and dates" : "Make a batch"} foot={<Button icon="check" off={!name.trim() ? "Write a name" : !starts ? "Choose the start" : (wrong ?? false)} onPress={save} testID="batch-save">{was ? "Save" : "Make it"}</Button>}>
      <Field label="Name" value={name} onChange={setName} hint="Cohort 4, evening" max={60} testID="batch-name" />
      <ChoiceWrap items={[{ id: "soon", title: "Starting soon" }, { id: "running", title: "Running" }]} on={state} onPick={(s) => setState(s as "soon" | "running")} />
      <DateField label="Starts" value={starts} onChange={setStarts} />
      <DateField label="Ends" value={ends} onChange={setEnds} from={starts ?? undefined} error={wrong} empty="Can stay empty" />
    </Panel>
  );
}
