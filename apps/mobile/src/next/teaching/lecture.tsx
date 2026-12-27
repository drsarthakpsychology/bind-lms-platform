import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { AdminLessonRow } from "@/admin/contract";
import { lessonTitleProblem, useCourseCohorts, VIDEO_WORDS } from "@/admin/ops";
import { taskSummary, useLessonTask } from "@/admin/task-editor";
import { has, lectureCalls, useDeleteWarning, useLectures, useLine, useSharedWith, useWatched, type LinePage } from "@/next/api/teaching";
import { Beside, Button, Card, Counter, ErrorBox, Field, goBack, Group, later, Lines, Load, Notice, open, Options, Panel, Picker, Quiet, Round, Row, Screen, Segmented, Skeleton, Stack, T, Tick, Toggle } from "@/next/kit";
import { patchLecture, setLectureState } from "./lectures";
import { attempt, patch, quietly, useMay } from "./shared";
import { pickVideo, shareWords, startUpload, stopUpload, tryAgain, uploadStore } from "./uploads";

export function useOneLecture(id: string) {
  const q = useLectures(true);
  const course = q.data?.courses.find((c) => c.lessons.some((l) => l.id === id)) ?? null;
  return { q, course, lecture: course?.lessons.find((l) => l.id === id) ?? null };
}
const SEEN = ["unlocked", "live", "hidden"] as const;

/** T8. Everything about one lecture on one page. */
export function LecturePage() {
  const id = String(useLocalSearchParams<{ id: string }>().id ?? "");
  const { q, course, lecture: l } = useOneLecture(id);
  if (!l || !course)
    return (
      <Screen title="Lecture" back="/admin/lectures">
        {q.data ? <ErrorBox what="this lecture. It may be deleted" /> : <Load q={q} skeleton={<Skeleton kind="rows" n={6} />} what="the lecture">{() => null}</Load>}
      </Screen>
    );
  return <One key={id} l={l} courseId={course.id} published={course.published} refresh={() => q.refetch()} />;
}

function One({ l, courseId, published, refresh }: { l: AdminLessonRow; courseId: string; published: boolean; refresh: () => unknown }) {
  const { may, line } = useMay();
  const [panel, setPanel] = React.useState<null | "more" | "words" | "who" | "line" | "delete">(null);
  const watched = useWatched().data?.[l.id];
  const cohorts = useCourseCohorts(courseId);
  const batches = cohorts.data?.cohorts ?? [];
  const who = useSharedWith(l.id, batches);
  const task = useLessonTask(l.id, may);
  const about = useLine(l.id);
  const up = uploadStore.use((s) => s.list.find((u) => u.replaces === l.id) ?? null);
  const shareNames = batches.filter((b) => who.on.includes(b.id)).map((b) => b.name);
  const editor = task.data && task.data !== "missing" ? task.data : null;
  const replace = async () => {
    setPanel(null);
    const v = await pickVideo();
    if (v && "error" in v) return void quietly(() => Promise.reject(new Error(v.error)));
    if (v) startUpload(courseId, v, l.id);
  };
  const title = l.status === "unlocked" && watched ? `${watched.watched} of ${watched.of} watched ${l.title}` : l.title;
  const video = l.video ?? (l.hasVideo ? "ready" : "none");
  const line2 = about.data?.line;
  return (
    <>
      <Screen
        title={title}
        over={`Week ${l.week ?? 1}`}
        back="/admin/lectures"
        testID="lecture"
        onRefresh={refresh}
        side={<Round icon="more" label="More" onPress={() => setPanel("more")} testID="lecture-more" />}
        dock={
          may && l.status !== "unlocked" && l.hasVideo ? (
            <Button icon="eye" onPress={() => setLectureState(l, "unlocked")} testID="lecture-open">
              Open it to students
            </Button>
          ) : undefined
        }
      >
        {line}
        {!published ? <Notice tone="careful" word="See it" onPress={() => open(`/admin/course/${courseId}`)}>The course is a draft. Students see nothing of it yet.</Notice> : null}
        {may ? <Segmented label="What students see" items={["Open", "Coming soon", "Hidden"]} on={SEEN.indexOf(l.status)} onChange={(i) => setLectureState(l, SEEN[i]!)} testID="lecture-state" /> : null}
        <T tone="soft">{l.status === "unlocked" ? "Students can watch it." : l.status === "live" ? "Students see the name with a lock." : "Students do not see it."}</T>

        <Row icon="people" title="Who sees it" sub={!who.ready ? (who.failed ? "Could not load the batches" : "One moment") : shareNames.length ? shareNames.join(", ") : "No batch yet"} onPress={() => setPanel("who")} testID="lecture-who" />
        <Row icon="paper" title={l.task?.live && watched ? `${watched.sent} of ${watched.of} sent the task` : "The task"} sub={editor ? taskSummary(editor) : l.task ? "There is a task" : "No task for this lecture"} to={may ? `/admin/lecture/${l.id}/task` : undefined} testID="lecture-task" />
        {l.task ? <Row icon="check" title="Work students sent" to={`/admin/work?lecture=${l.id}`} testID="lecture-work" /> : null}

        <Group title="Video">
          {up ? (
            <Notice icon="video" tone={up.state === "failed" ? "problem" : "word"} word={up.state === "failed" ? "Try again" : "Stop"} onPress={() => (up.state === "failed" ? tryAgain(up.id) : stopUpload(up.id))}>
              {`New video: ${shareWords(up)}`}
            </Notice>
          ) : null}
          <Row icon="video" title={video === "failed" ? "The video could not be read" : video === "none" ? "No video yet" : VIDEO_WORDS[video]} sub={video === "failed" ? "Send it again as MP4" : video === "getting-ready" ? "This takes some minutes. You can go on" : undefined} tone={video === "failed" ? "problem" : undefined} end={may && !up ? <Quiet onPress={() => void replace()} testID="lecture-video">{l.hasVideo ? "Replace" : "Add"}</Quiet> : undefined} />
        </Group>

        <Group title="Words">
          <Card>
            <T v="bold">{l.title}</T>
            <T tone={l.description ? "ink" : "soft"}>{l.description || "No notes yet."}</T>
            {may ? (
              <Quiet icon="pen" onPress={() => setPanel("words")} testID="lecture-words">
                Change name, notes or week
              </Quiet>
            ) : null}
          </Card>
          {has.line ? <Row icon="link" title={line2 ? line2.text : "One line to a subject"} sub={line2 ? `Leads to ${about.data?.subjects.find((s) => s.id === line2.subjectId)?.title ?? "a subject"}` : "Shown under the lecture, for example: Read Mood first"} onPress={may ? () => setPanel("line") : undefined} testID="lecture-line" /> : null}
        </Group>
      </Screen>

      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="This lecture">
        <Options
          items={[
            { icon: "eye", title: "Watch it as a student", onPress: () => (setPanel(null), open(`/lecture/${l.id}`)) },
            { icon: "message", title: "Tell the batch about it", onPress: () => (setPanel(null), open(`/admin/message/new?text=${encodeURIComponent(`${l.title} is open. Watch it when you have time.`)}`)) },
            ...(may ? [{ icon: "trash" as const, title: "Delete it", tone: "problem" as const, onPress: () => setPanel("delete"), testID: "lecture-delete" }] : []),
          ]}
        />
      </Panel>
      <WhoPanel l={l} batches={batches} on={who.on} ready={who.ready} may={may} open={panel === "who"} onClose={() => setPanel(null)} />
      <WordsPanel l={l} open={panel === "words"} onClose={() => setPanel(null)} />
      <LinePanel id={l.id} page={about.data ?? null} open={panel === "line"} onClose={() => setPanel(null)} />
      <DeletePanel l={l} open={panel === "delete"} onClose={() => setPanel(null)} />
    </>
  );
}

function WhoPanel({ l, batches, on, ready, may, open: shown, onClose }: { l: AdminLessonRow; batches: { id: string; name: string }[]; on: string[]; ready: boolean; may: boolean; open: boolean; onClose: () => void }) {
  const flip = (b: { id: string; name: string }) => {
    const is = on.includes(b.id);
    const key = ["admin", "cohort-lectures", b.id];
    let back = () => {};
    later({
      word: is ? `${b.name} does not see it` : `${b.name} sees it`,
      show: () => {
        back = patch<{ items: { id: string; shared: boolean }[] }>(key, (d) => ({ ...d, items: d.items.map((x) => (x.id === l.id ? { ...x, shared: !is } : x)) }));
      },
      back: () => back(),
      run: () => lectureCalls.share(b.id, l.id, !is),
      undo: () => lectureCalls.share(b.id, l.id, is),
      changes: "lecture.change",
    });
  };
  return (
    <Panel open={shown} onClose={onClose} title="Who sees it?">
      {!ready ? (
        <Skeleton kind="rows" n={2} />
      ) : (
        <Card pad={false} gap={0}>
          {batches.map((b) => (
            <Tick key={b.id} on={on.includes(b.id)} title={b.name} off={!may} onPress={() => flip(b)} testID={`who-${b.id}`} />
          ))}
        </Card>
      )}
      {ready && !batches.length ? <T tone="soft">No running batch in this course.</T> : null}
      <T v="small">One student can also have it alone. That is on the page of the student.</T>
    </Panel>
  );
}

function WordsPanel({ l, open: on, onClose }: { l: AdminLessonRow; open: boolean; onClose: () => void }) {
  return (
    <Panel open={on} onClose={onClose} title="Name, notes, week">
      {on ? <WordsInside l={l} onClose={onClose} /> : null}
    </Panel>
  );
}
function WordsInside({ l, onClose }: { l: AdminLessonRow; onClose: () => void }) {
  const [title, setTitle] = React.useState(l.title);
  const [notes, setNotes] = React.useState(l.description ?? "");
  const [week, setWeek] = React.useState(l.week ?? 1);
  const [tried, setTried] = React.useState(false);
  const fault = lessonTitleProblem(title);
  const save = () => {
    setTried(true);
    if (fault) return;
    const was = { title: l.title, description: l.description ?? "", week: l.week ?? 1 };
    const now = { title: title.trim(), description: notes.trim(), week };
    let back = () => {};
    onClose();
    later({ word: "Saved", show: () => { back = patchLecture(l.id, now); }, back: () => back(), run: () => lectureCalls.saveDetails(l.id, now), undo: () => lectureCalls.saveDetails(l.id, was), changes: "lecture.change" });
  };
  return (
    <Stack>
      <Field label="Name" value={title} onChange={setTitle} max={200} error={tried ? fault : null} testID="words-title" />
      <Field label="Notes" value={notes} onChange={setNotes} lines={5} hint="What it is about, pages to read" keep={`lecture-notes:${l.id}`} testID="words-notes" />
      <Counter label="Week" value={week} min={1} max={60} onChange={setWeek} />
      <Button icon="check" onPress={save} testID="words-save">
        Save
      </Button>
    </Stack>
  );
}

function LinePanel({ id, page, open: on, onClose }: { id: string; page: LinePage | null; open: boolean; onClose: () => void }) {
  return (
    <Panel open={on} onClose={onClose} title="One line to a subject">
      {on && page ? <LineInside id={id} page={page} onClose={onClose} /> : <Skeleton kind="text" />}
    </Panel>
  );
}
function LineInside({ id, page, onClose }: { id: string; page: LinePage; onClose: () => void }) {
  const [on, setOn] = React.useState(!!page.line);
  const [subject, setSubject] = React.useState(page.line?.subjectId ?? null);
  const [text, setText] = React.useState(page.line?.text ?? "");
  const save = () => attempt(() => lectureCalls.saveLine(id, on && subject ? { subjectId: subject, text: text.trim() } : null), "lecture.change", on ? "Students see the line" : "The line is gone").then(onClose);
  return (
    <Stack>
      <Row title="Show a line" sub={on ? "Under the lecture" : "Off"} end={<Toggle label="Show a line" on={on} onChange={setOn} />} />
      {on ? (
        <>
          <Picker label="Subject" value={subject} options={page.subjects} onChange={setSubject} testID="line-subject" />
          <Field label="The line" value={text} onChange={setText} hint="Read Mood first" max={90} testID="line-text" />
        </>
      ) : null}
      <Button icon="check" needsNet off={on && (!subject || !text.trim()) ? "Choose a subject and write a line" : false} onPress={save} testID="line-save">
        Save
      </Button>
    </Stack>
  );
}

/** Deleting takes everything with it, so the numbers come first and hiding stands beside it. */
function DeletePanel({ l, open: on, onClose }: { l: AdminLessonRow; open: boolean; onClose: () => void }) {
  const w = useDeleteWarning("lessons", l.id, on);
  const [sure, setSure] = React.useState(false);
  return (
    <Panel open={on} onClose={() => (setSure(false), onClose())} title={`Delete ${l.title}?`} testID="delete-lecture">
      <T v="bold">This goes too:</T>
      <Load q={w} skeleton="text" what="what goes with it">
        {(d) => (d ? <Lines items={d.lines} /> : <T>Deleting from the phone starts after the next update of the server.</T>)}
      </Load>
      <T tone="soft">Hiding keeps everything and no student sees it.</T>
      <Card pad={false}>
        <Tick on={sure} title="Yes, delete all of it" onPress={() => setSure(!sure)} testID="delete-sure" />
      </Card>
      <Beside min={8}>
        <Quiet icon="eye" onPress={() => (onClose(), l.status === "hidden" ? undefined : setLectureState(l, "hidden"))} testID="delete-hide">
          {l.status === "hidden" ? "Keep it hidden" : "Hide it instead"}
        </Quiet>
        <Button tone="problem" icon="trash" needsNet off={!w.data ? "Counting" : sure ? false : "Tick the line first"} onPress={() => attempt(() => lectureCalls.remove("lessons", l.id, w.data!), "lecture.delete", "Deleted").then(() => (onClose(), goBack("/admin/lectures")))} testID="delete-yes">
          Delete
        </Button>
      </Beside>
    </Panel>
  );
}
