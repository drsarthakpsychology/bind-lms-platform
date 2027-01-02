import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { AdminLessonRow } from "@/admin/contract";
import { lessonTitleProblem, useCourseCohorts, VIDEO_WORDS } from "@/admin/ops";
import { taskSummary, useLessonTask } from "@/admin/task-editor";
import { has, lectureCalls, useDeleteWarning, useLectures, useLine, useSharedWith, useWatched, type LinePage } from "@/next/api/teaching";
import { Beside, Button, Card, confirmed, Counter, DateField, ErrorBox, Field, goBack, Group, later, Lines, Load, Notice, open, Options, Panel, Picker, Quiet, Round, Row, Screen, Segmented, Skeleton, Stack, T, Tick, TimeField, todayIn, Toggle } from "@/next/kit";
import { setLectureState } from "./lectures";
import { indiaOf, opensWhenReady, opensWords } from "./opens-words";
import { attempt, patch, quietly, useMay } from "./shared";
import { isConflict } from "@/next/undo";
import { opensAtOf, opensAtProblem, pauseSending, pickVideo, shareWords, startUpload, stopUpload, tryAgain, uploadStore } from "./uploads";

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
  const [panel, setPanel] = React.useState<null | "more" | "words" | "who" | "line" | "opens" | "delete">(null);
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
    if (!v || "error" in v) return;
    const r = await startUpload(courseId, v, l.id);
    if ("error" in r) void quietly(() => Promise.reject(new Error(r.error)));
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
          may && l.status !== "unlocked" && l.hasVideo && !opensWhenReady(l) && !(l.prep?.kind === "new" && l.prep.late) ? (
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
        {l.status !== "unlocked" && l.hasVideo ? <Row icon="clock" title={opensWhenReady(l) ? "Opens when the video is ready" : l.opensAt ? `Opens ${opensWords(l.opensAt)}` : "Open it by itself"} sub={opensWhenReady(l) ? "Or choose a later day and time" : l.opensAt ? "Students can watch it from then on" : "Choose a day and time"} onPress={may ? () => setPanel("opens") : undefined} testID="lecture-opens-at" /> : null}

        <Row icon="people" title="Who sees it" sub={!who.ready ? (who.failed ? "Could not load the batches" : "One moment") : shareNames.length ? shareNames.join(", ") : "No batch yet"} onPress={() => setPanel("who")} testID="lecture-who" />
        <Row icon="paper" title={l.task?.live && watched ? `${watched.sent} of ${watched.of} sent the task` : "The task"} sub={editor ? taskSummary(editor) : l.task ? "There is a task" : "No task for this lecture"} to={may ? `/admin/lecture/${l.id}/task` : undefined} testID="lecture-task" />
        {l.task ? <Row icon="check" title="Work students sent" to={`/admin/work?lecture=${l.id}`} testID="lecture-work" /> : null}

        <Group title="Video">
          {up ? (
            <>
              <Notice icon="video" tone={up.state === "failed" ? "problem" : up.state === "sending" ? "word" : "careful"} word={up.state === "failed" ? "Try again" : up.state === "held" ? "Go on" : up.state === "lost" ? "Choose it" : "Pause"} onPress={() => (up.state === "failed" || up.state === "held" ? tryAgain(up.id) : up.state === "lost" ? void replace() : pauseSending(up.id))}>
                {`New video: ${shareWords(up)}`}
              </Notice>
              {up.note ? <T v="small">{up.note}</T> : null}
              <Quiet icon="cross" onPress={() => stopUpload(up.id)}>Keep the old video</Quiet>
            </>
          ) : null}
          {l.prep && !up ? <Prep l={l} may={may} /> : null}
          <Row icon="video" title={video === "failed" ? "The video could not be read" : video === "none" ? "No video yet" : l.prep?.late && !l.prep.ready && l.prep.kind === "new" ? "Another video file" : VIDEO_WORDS[video]} sub={video === "failed" ? "Send it again as MP4" : video === "getting-ready" && !l.prep ? "Being prepared, ready in some hours" : undefined} tone={video === "failed" ? "problem" : undefined} end={may && !up ? <Quiet onPress={() => void replace()} testID="lecture-video">{l.hasVideo ? "Replace" : "Add"}</Quiet> : undefined} />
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
      <OpensPanel l={l} open={panel === "opens"} onClose={() => setPanel(null)} />
      <DeletePanel l={l} open={panel === "delete"} onClose={() => setPanel(null)} />
    </>
  );
}

/** A video on its way, and what he can decide once it is ready, failed or takes too long. */
function Prep({ l, may }: { l: AdminLessonRow; may: boolean }) {
  const p = l.prep!;
  const next = p.kind === "next";
  const old = next ? ". Students keep the old one" : "";
  const it = next ? "The new video" : "The video";
  const go = (what: "open" | "use" | "retry" | "keep", done: string) => void attempt(() => lectureCalls.decideVideo(l.id, what), "lecture.change", done).catch(() => undefined);
  const now = next ? "Use the new video" : l.status === "unlocked" ? null : "Open anyway";
  return (
    <Card testID="lecture-prep">
      <T v="bold">{p.ready ? "The new video is ready" : p.failed ? `${it} could not be prepared${old}` : p.late ? `${it} takes longer than expected${old}` : next ? "The new video is being prepared" : "Being prepared, ready in some hours"}</T>
      <T v="small">{p.ready ? "It changes by itself soon." : p.late ? (now ? `${now}: it plays in one quality. That can be slow on weak internet, and some phones may not play it.` : "Students watch it in one quality until then.") : next ? "Ready in some hours. Until then the old one stays." : "Then it can open for students."}</T>
      {may && (p.ready || p.late) ? (
        <Beside min={9}>
          {now ? (
            <Quiet icon="eye" onPress={() => go(next ? "use" : "open", next ? "The new video is in" : `${l.title} is open`)} testID="prep-now">
              {now}
            </Quiet>
          ) : null}
          {p.late && !p.ready ? (
            <Quiet icon="clock" onPress={() => go("retry", "It is prepared again within some hours")} testID="prep-again">
              Try preparing again
            </Quiet>
          ) : null}
          {next ? (
            <Quiet icon="cross" onPress={() => go("keep", "The old video stays")} testID="prep-keep">
              Keep the old video
            </Quiet>
          ) : null}
        </Beside>
      ) : null}
    </Card>
  );
}

function OpensPanel({ l, open: on, onClose }: { l: AdminLessonRow; open: boolean; onClose: () => void }) {
  return (
    <Panel open={on} onClose={onClose} title="Open it by itself">
      {on ? <OpensInside l={l} onClose={onClose} /> : null}
    </Panel>
  );
}
function OpensInside({ l, onClose }: { l: AdminLessonRow; onClose: () => void }) {
  const was = l.opensAt && !opensWhenReady(l) ? indiaOf(l.opensAt) : null;
  const [day, setDay] = React.useState<string | null>(was?.slice(0, 10) ?? null);
  const [time, setTime] = React.useState<string | null>(was?.slice(11, 16) ?? "18:00");
  const [tried, setTried] = React.useState(false);
  const at = opensAtOf(day, time);
  const fault = opensAtProblem(at);
  const save = () => {
    setTried(true);
    if (fault || !at) return;
    onClose();
    void attempt(() => lectureCalls.setOpening(l.id, at), "lecture.change", `It opens ${opensWords(at)}`).catch(() => undefined);
  };
  return (
    <Stack>
      <DateField label="Day" value={day} from={todayIn()} onChange={setDay} testID="opens-day" />
      <TimeField label="Time" value={time} from={6} to={23} onChange={setTime} testID="opens-time" />
      {tried && fault ? <T tone="problem">{fault}</T> : null}
      <Button icon="check" onPress={save} testID="opens-save">
        Set the time
      </Button>
    </Stack>
  );
}

function WhoPanel({ l, batches, on, ready, may, open: shown, onClose }: { l: AdminLessonRow; batches: { id: string; name: string }[]; on: string[]; ready: boolean; may: boolean; open: boolean; onClose: () => void }) {
  const flip = (b: { id: string; name: string }) => {
    const is = on.includes(b.id);
    const key = ["admin", "cohort-lectures", b.id];
    let back = () => {};
    later({
      policy: "lecture.who",
      word: is ? `${b.name} does not see it` : `${b.name} sees it`,
      show: () => {
        back = patch<{ items: { id: string; shared: boolean }[] }>(key, (d) => ({ ...d, items: d.items.map((x) => (x.id === l.id ? { ...x, shared: !is } : x)) }));
      },
      back: () => back(),
      run: () => lectureCalls.share(b.id, l.id, !is),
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
  // What he read when he opened this. Another admin may have saved since: then the server says so.
  const [seen, setSeen] = React.useState({ title: l.title, description: l.description ?? null, week: l.week ?? null });
  const [other, setOther] = React.useState(false);
  const save = async () => {
    setTried(true);
    if (fault) return false;
    const now = { title: title.trim(), description: notes.trim(), week, seen };
    const ok = await confirmed({ policy: "lecture.words", button: true, word: "Saved", run: () => lectureCalls.saveDetails(l.id, now).catch((e: unknown) => (setOther(isConflict(e)), Promise.reject(e))), changes: "lecture.change" });
    if (ok) onClose();
    return ok;
  };
  const again = () => {
    setSeen({ title: l.title, description: l.description ?? null, week: l.week ?? null });
    setTitle(l.title);
    setNotes(l.description ?? "");
    setWeek(l.week ?? 1);
    setOther(false);
  };
  return (
    <Stack>
      {other ? <Notice tone="careful" word="Load again" onPress={again} testID="words-again">Changed by someone else just now. Your words are not saved.</Notice> : null}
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
