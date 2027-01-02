import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";

import type { LessonTaskKind, LessonTaskQuestion, LessonTaskSetup, TaskDefaultSetup } from "@/admin/contract";
import { addOption, blankQuestion, drafts, formatDueIST, fromIst, istParts, MAX_OPTIONS, PART_LABELS, pickDefaultKind, pickKind, removeOption, RESUBMIT_LABELS, RESUBMIT_RULES, sameSetup, takesWords, TASK_PARTS, taskCalls, taskProblem, togglePart, useLessonTask, useTaskDefault } from "@/admin/task-editor";
import { Beside, Button, Card, confirmed, Counter, DateField, Field, goBack, Group, Load, Notice, Picker, Quiet, Row, Screen, Segmented, Skeleton, Stack, T, Tick, TimeField, Toggle, todayIn } from "@/next/kit";
import { useMay } from "./shared";
import { isConflict } from "@/next/undo";
import { useOneLecture } from "./lecture";
import { plural } from "./words";

const KINDS: { id: LessonTaskKind | "none"; title: string; sub: string }[] = [
  { id: "none", title: "Nothing", sub: "They only watch" },
  { id: "quiz", title: "Quiz", sub: "Checked by itself" },
  { id: "text", title: "Text", sub: "They write it in the app" },
  { id: "file", title: "File", sub: "A PDF or Word file" },
  { id: "link", title: "Link", sub: "Any public link" },
  { id: "linkedin", title: "LinkedIn post", sub: "They paste the link to their post" },
  { id: "custom", title: "More than one", sub: "Text, a link and a file, as you choose" },
];
const kindName = (k: string) => KINDS.find((x) => x.id === k)?.title ?? "Task";
const dueWords = (hours: number | null) => (hours === null ? "no last day" : hours % 24 ? `${plural(hours, "hour")} to do it` : `due in ${plural(hours / 24, "day")}`);

/** T10. What students send after a lecture. The usual task for new lectures is the same page. */
export function TaskPage() {
  const id = String(useLocalSearchParams<{ id: string }>().id ?? "");
  return id === "usual" ? <Usual /> : <LectureTask id={id} />;
}

function LectureTask({ id }: { id: string }) {
  const { lecture } = useOneLecture(id);
  const q = useLessonTask(id);
  const d = q.data;
  if (!d || d === "missing")
    return (
      <Screen title="The task" back={`/admin/lecture/${id}`}>
        {d === "missing" ? <Notice tone="careful">This opens after the next update of the server.</Notice> : <Load q={q} skeleton={<Skeleton kind="rows" n={5} />} what="the task">{() => null}</Load>}
      </Screen>
    );
  return <TaskForm key={id} id={id} name={lecture?.title ?? ""} first={d.setup} locked={d.hasHandIns} open={d.lectureOpen} rev={d.rev} />;
}

function TaskForm({ id, name, first, locked, open, rev }: { id: string; name: string; first: LessonTaskSetup; locked: boolean; open: boolean; rev?: string }) {
  const qc = useQueryClient();
  const { may, line } = useMay();
  const [v, setV] = React.useState(first);
  const [more, setMore] = React.useState(false);
  const [tried, setTried] = React.useState(false);
  const [kept, setKept] = React.useState(false);
  // As it stood when he opened it. Somebody else may save meanwhile: then nothing is written over.
  const [seen, setSeen] = React.useState(rev);
  const [other, setOther] = React.useState(false);
  // What was typed and not saved comes back, also after a call or a closed app.
  React.useEffect(() => {
    let live = true;
    void drafts.read(id).then((x) => {
      if (live && x && !sameSetup(x.setup, first)) {
        setV(x.setup);
        setKept(true);
      }
    });
    return () => {
      live = false;
    };
  }, [id, first]);
  const set = (x: Partial<LessonTaskSetup>) => {
    const next = { ...v, ...x };
    setV(next);
    void drafts.write(id, { base: first, setup: next, at: Date.now() });
  };
  const fault = taskProblem(v);
  const due = v.dueMoved ? (v.dueAt ? `due ${formatDueIST(v.dueAt)}` : "no last day") : dueWords(v.dueHours);
  const title = !v.on ? "No task" : `${v.kind === "quiz" ? `Quiz, ${plural(v.quiz.length, "question")}` : kindName(v.kind)}, ${due}`;
  const save = async () => {
    setTried(true);
    if (fault) return false;
    const key = ["admin", "lesson-task", id];
    const ok = await confirmed({
      policy: "task.save",
      button: true,
      word: v.on ? "The task is saved" : "No task any more",
      note: v.on && open ? "Students see it" : undefined,
      run: async () => {
        await taskCalls.save(id, v, seen).catch((e: unknown) => (setOther(isConflict(e)), Promise.reject(e)));
        await drafts.clear(id);
      },
      changes: "lecture.change",
      then: () => void qc.invalidateQueries({ queryKey: key }),
    });
    if (ok) goBack(`/admin/lecture/${id}`);
    return ok;
  };
  const at = istParts(v.dueAt);
  return (
    <Screen
      title={title}
      over={name}
      back={`/admin/lecture/${id}`}
      testID="task"
      dock={
        may ? (
          <Button icon="check" off={sameSetup(v, first) ? "Nothing is different" : false} onPress={save} testID="task-save">
            Save task
          </Button>
        ) : undefined
      }
    >
      {line}
      {other ? <Notice tone="careful" word="Load again" onPress={() => (setV(first), setSeen(rev), setOther(false), setKept(false), void drafts.clear(id))} testID="task-again">Changed by someone else just now. Yours is not saved.</Notice> : null}
      {kept ? <Notice word="Start again" onPress={() => (setV(first), setKept(false), void drafts.clear(id))}>This is what you typed last time.</Notice> : null}
      {tried && fault ? <Notice tone="problem">{say(fault)}</Notice> : null}
      {locked ? <Notice icon="lock">The kind cannot change now. Students sent work.</Notice> : <Picker label="What they send" value={v.on ? v.kind : "none"} options={KINDS} onChange={(k) => set(pickKind(v, k as LessonTaskKind | "none"))} testID="task-kind" />}
      {v.on ? (
        <>
          {v.kind === "custom" ? <Parts parts={v.parts} onChange={(parts) => set({ parts })} /> : null}
          <Field label="What to do" value={v.instructions} onChange={(instructions) => set({ instructions })} lines={3} testID="task-instructions" />
          {v.kind === "quiz" ? <Quiz list={v.quiz} onChange={(quiz) => set({ quiz })} tried={tried} /> : null}
          <Group title="Until when">
            <Segmented label="Until when" items={["Days after it opens", "A date"]} on={v.dueMoved ? 1 : 0} onChange={(i) => set({ dueMoved: i === 1, ...(i === 1 && !v.dueAt ? { dueAt: fromIst(todayIn(), "20:00") } : {}) })} />
            {v.dueMoved ? (
              <Beside min={9}>
                <DateField label="Day" value={at.day || null} from={todayIn()} onChange={(d) => set({ dueAt: fromIst(d, at.time || "20:00") })} />
                <TimeField label="Time" value={at.time || null} onChange={(t) => set({ dueAt: fromIst(at.day || todayIn(), t) })} />
              </Beside>
            ) : (
              <Counter label="Days" sub={v.dueHours === null ? "No last day" : undefined} value={v.dueHours === null ? 0 : Math.round(v.dueHours / 24)} min={0} max={60} onChange={(n) => set({ dueHours: n ? n * 24 : null })} />
            )}
            <Row title="Late is fine" sub={v.allowLate ? "You see that it was late" : "Nobody can send after the last day"} end={<Toggle label="Late is fine" on={v.allowLate} onChange={(allowLate) => set({ allowLate })} />} />
            <Row title="Must do" sub={v.required ? "It stands on their Today" : "Free to do"} end={<Toggle label="Must do" on={v.required} onChange={(required) => set({ required })} />} />
          </Group>
          {more ? (
            <Group title="More">
              {takesWords(v.kind, v.parts) ? (
                <Beside min={9}>
                  <NumberField label="Fewest words" value={v.minWords} onChange={(minWords) => set({ minWords })} />
                  <NumberField label="Most words" value={v.maxWords} onChange={(maxWords) => set({ maxWords })} />
                </Beside>
              ) : null}
              <NumberField label="Marks, or empty" value={v.maxMarks} onChange={(maxMarks) => set({ maxMarks })} />
              <Field label="What it is for" value={v.objectives} onChange={(objectives) => set({ objectives })} lines={2} />
              <Field label="Ideas to start, one on each line" value={v.prompts.join("\n")} onChange={(t) => set({ prompts: t.split("\n") })} lines={3} />
              <Field label="Good to know" value={v.guidelines} onChange={(guidelines) => set({ guidelines })} lines={2} />
              <Field label="How you give marks" value={v.rubric} onChange={(rubric) => set({ rubric })} lines={2} />
              <Picker label="Sending again" value={v.resubmit} options={RESUBMIT_RULES.map((r) => ({ id: r, title: RESUBMIT_LABELS[r] }))} onChange={(r) => set({ resubmit: r as LessonTaskSetup["resubmit"] })} />
              <Row title="Watched only after sending" sub="The lecture counts as watched when the task is sent" end={<Toggle label="Watched only after sending" on={v.lockWatched} onChange={(lockWatched) => set({ lockWatched })} />} />
            </Group>
          ) : (
            <Quiet icon="down" onPress={() => setMore(true)} testID="task-more">
              Words, marks, sending again
            </Quiet>
          )}
        </>
      ) : (
        <T tone="soft">Students only watch. You can add a task at any time.</T>
      )}
    </Screen>
  );
}
/** The server's words, in the words of this app. */
const say = (fault: string) => fault.replace(/^Pick the right option for question (\d+)\.$/, "Question $1 has no right answer.").replace("Add instructions for the task, or choose No task.", "Say what they should do.").replace("needs 2 to 5 options", "needs 2 to 5 answers").replace("an empty option", "an empty answer");

function NumberField({ label, value, onChange }: { label: string; value: number | null; onChange: (n: number | null) => void }) {
  return <Field label={label} type="number" value={value === null ? "" : String(value)} onChange={(t) => onChange(/^\d+$/.test(t.trim()) ? Number(t) : null)} />;
}
function Parts({ parts, onChange }: { parts: LessonTaskSetup["parts"]; onChange: (p: LessonTaskSetup["parts"]) => void }) {
  return (
    <Card pad={false} gap={0}>
      {TASK_PARTS.map((p) => (
        <Tick key={p} on={parts.includes(p)} title={PART_LABELS[p]} onPress={() => onChange(togglePart(parts, p))} />
      ))}
    </Card>
  );
}

function Quiz({ list, onChange, tried }: { list: LessonTaskQuestion[]; onChange: (q: LessonTaskQuestion[]) => void; tried: boolean }) {
  const [at, setAt] = React.useState(list.length === 1 ? 0 : -1);
  const set = (i: number, q: LessonTaskQuestion) => onChange(list.map((x, k) => (k === i ? q : x)));
  return (
    <Group title="Questions">
      <T v="small">Tick the right answer. Students see the answers in a mixed order.</T>
      {list.map((q, i) =>
        at !== i ? (
          <Row key={q.id} lead={<T v="num">{String(i + 1)}</T>} title={q.q || "No words yet"} sub={q.answer === null ? "No right answer yet" : `Right: ${q.options[q.answer]}`} tone={tried && (q.answer === null || !q.q.trim()) ? "problem" : undefined} onPress={() => setAt(i)} testID={`question-${i + 1}`} />
        ) : (
          <Card key={q.id}>
            <Field label={`Question ${i + 1}`} value={q.q} onChange={(t) => set(i, { ...q, q: t })} lines={2} error={tried && !q.q.trim() ? "Write the question first." : null} />
            {q.options.map((o, k) => (
              <Stack key={k} gap={2}>
                <Tick on={q.answer === k} title={`Answer ${"ABCDE"[k]}`} onPress={() => set(i, { ...q, answer: k })} />
                <Field bare label={`Answer ${"ABCDE"[k]}`} value={o} onChange={(t) => set(i, { ...q, options: q.options.map((x, m) => (m === k ? t : x)) })} />
              </Stack>
            ))}
            {tried && q.answer === null ? <T tone="problem">{`Question ${i + 1} has no right answer.`}</T> : null}
            <Field label="Why it is right" value={q.why} onChange={(why) => set(i, { ...q, why })} hint="Students read it after they answered" />
            <Beside min={7}>
              {q.options.length < MAX_OPTIONS ? <Quiet icon="plus" onPress={() => set(i, addOption(q))}>One more answer</Quiet> : null}
              {q.options.length > 2 ? <Quiet icon="minus" onPress={() => set(i, removeOption(q, q.options.length - 1))}>One less</Quiet> : null}
              {list.length > 1 ? <Quiet icon="trash" onPress={() => (setAt(-1), onChange(list.filter((_, k) => k !== i)))}>Take it out</Quiet> : null}
              <Quiet icon="check" onPress={() => setAt(-1)}>Close</Quiet>
            </Beside>
          </Card>
        ),
      )}
      <Quiet icon="plus" onPress={() => (onChange([...list, blankQuestion()]), setAt(list.length))} testID="question-add">
        Add a question
      </Quiet>
    </Group>
  );
}

function Usual() {
  const q = useTaskDefault();
  return q.data ? <UsualForm key="usual" first={q.data.value} /> : <Screen title="Every new lecture starts with this" back="/admin/lectures">{q.data === null ? <Notice tone="careful">This opens after the next update of the server.</Notice> : <Load q={q} skeleton={<Skeleton kind="rows" n={4} />} what="the usual task">{() => null}</Load>}</Screen>;
}
function UsualForm({ first }: { first: TaskDefaultSetup }) {
  const qc = useQueryClient();
  const { may, line } = useMay();
  const [v, setV] = React.useState(first);
  const set = (x: Partial<TaskDefaultSetup>) => setV({ ...v, ...x });
  const save = async () => {
    const ok = await confirmed({ policy: "task.save", button: true, word: "The usual task is saved", run: () => taskCalls.saveDefault(v), changes: "lecture.change", then: () => void qc.invalidateQueries({ queryKey: ["admin", "task-default"] }) });
    if (ok) goBack("/admin/lectures");
    return ok;
  };
  return (
    <Screen title="Every new lecture starts with this" over="Lectures" under="You can still change it for one lecture. Lectures that are there already stay as they are." back="/admin/lectures" dock={may ? <Button icon="check" off={sameSetup(v, first) ? "Nothing is different" : v.on && v.kind === "custom" && !v.parts.length ? "Tick what they can send" : false} onPress={save}>Save</Button> : undefined} testID="task-usual">
      {line}
      <Picker label="What they send" value={v.on ? v.kind : "none"} options={KINDS.filter((k) => k.id !== "quiz")} onChange={(k) => setV(pickDefaultKind(v, k as TaskDefaultSetup["kind"] | "none"))} />
      {v.on ? (
        <>
          {v.kind === "custom" ? <Parts parts={v.parts} onChange={(parts) => set({ parts })} /> : null}
          <Field label="What to do" value={v.instructions} onChange={(instructions) => set({ instructions })} lines={4} />
          <Counter label="Days to do it" sub={v.dueHours === null ? "No last day" : "Counted from when it opens"} value={v.dueHours === null ? 0 : Math.round(v.dueHours / 24)} max={60} onChange={(n) => set({ dueHours: n ? n * 24 : null })} />
          <Row title="Late is fine" end={<Toggle label="Late is fine" on={v.allowLate} onChange={(allowLate) => set({ allowLate })} />} />
          <Row title="Must do" end={<Toggle label="Must do" on={v.required} onChange={(required) => set({ required })} />} />
        </>
      ) : null}
    </Screen>
  );
}
