import { ArrowDown, ArrowUp } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { go } from "@/api/prefetch";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowsSkeleton, Sheet, T, Filters, filterGroup } from "@/ds";
import { dur } from "@/motion";
import { space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import type { AdminLessonCourse, AdminLessonRow, CourseCohortChoices, LessonStatus } from "../contract";
import { ConfirmSheet, Loaded, MoreMenu, Notice, OptionRow, Quiet, SmallButton, Status } from "../kit";
import { LectureUploader } from "../lecture-uploader";
import { inOrder, orderChanges, placeWords, stepLecture, type Slot } from "../lecture-order";
import { LESSON_ORDER, LESSON_STATUS, VIDEO_WORDS, courseTitleProblem, lessonTitleProblem, opsCalls, useCourseCohorts, useCourseMaterials, useCoursePeople, useLessons, weekFrom } from "../ops";
import { useAdminRole } from "../role";
import { setTestMode, useTestMode } from "../test-mode";
import { taskSummary, useLessonTask, useTaskDefault } from "../task-editor";
import { ControlSwitch, EmptyState, Group, Locked, Panel, Screen } from "../ui";
import { DefaultTaskSheet, TaskEditorSheet } from "./lesson-task";
import { CourseFilesSheet } from "./course-files";
import { CoursePeopleSheet } from "./course-people";

/**
 * The confirm sheet's words for a status change, from where it starts. Only a
 * change that takes something away from students is shown as a warning.
 * Pure, so it is tested.
 */
export function statusChangeWords(title: string, from: LessonStatus, to: LessonStatus): { title: string; body: string; confirm: string; danger: boolean } {
  if (to === "unlocked") return { title: `Open ${title}?`, body: "Students can see it and play it now.", confirm: "Open it", danger: false };
  if (to === "live" && from === "hidden") return { title: `Show ${title} as coming soon?`, body: "Students see it in the course with a lock. They cannot play it until you open it.", confirm: "Show as coming soon", danger: false };
  if (to === "live") return { title: `Close ${title}?`, body: "Students still see it, but it will not play. Their progress is kept.", confirm: "Close it", danger: true };
  return { title: `Hide ${title}?`, body: "It disappears from every student's course at once. Their progress is kept. You can show it again any time.", confirm: "Hide it", danger: true };
}

/** The server's plain line after a change (for example the task's due time could not be set on unlock), or null. Pure, so it is tested. */
export function lessonNotice(r: unknown): string | null {
  const n = r && typeof r === "object" ? (r as { notice?: unknown }).notice : null;
  return typeof n === "string" && n.trim() ? n.trim() : null;
}

/** A lecture's place in its course, for the order rules. Lectures with no number keep the list's order. Pure. */
export function slotsOf(course: AdminLessonCourse): Slot[] {
  return course.lessons.map((l, i) => ({ id: l.id, week: l.week ?? 1, order: l.order ?? i + 1 }));
}

const lessonMeta = (l: AdminLessonRow) => [l.week !== null ? `Week ${l.week}` : null, l.video ? (l.video === "ready" ? null : VIDEO_WORDS[l.video]) : l.hasVideo ? null : "No video yet", l.task ? (l.task.live ? "Task shown" : "Task hidden") : null].filter(Boolean).join(" · ") || undefined;

/** A change that was saved, with the way back. */
type Undo = { line: string; undo: () => Promise<unknown> };

/* ---------------------------------------------------------- one lecture */

function LessonSheet({ lesson, courseId, statusReady, onClose, onNotice, onUndo }: { lesson: AdminLessonRow | null; courseId: string; statusReady: boolean; onClose: () => void; onNotice: (line: string) => void; onUndo: (u: Undo) => void }) {
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [ask, setAsk] = React.useState<LessonStatus | null>(null);
  const [title, setTitle] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [week, setWeek] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [weekError, setWeekError] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState(false);
  const [replacing, setReplacing] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);
  const [id, setId] = React.useState<string | null>(null);
  // The lecture's task (Super Admin). An older server without the editor answers "missing": no editor then.
  const tq = useLessonTask(lesson?.id ?? null, !viewOnly);
  const task = tq.data && tq.data !== "missing" ? tq.data : null;
  if (lesson && lesson.id !== id) {
    setId(lesson.id);
    setTitle(lesson.title);
    setNotes(lesson.description ?? "");
    setWeek(lesson.week !== null ? String(lesson.week) : "1");
    setError(null);
    setWeekError(null);
    setAsk(null);
    setReplacing(false);
    setEditing(false);
    setTaskOpen(false);
  }
  if (!lesson) return <Sheet open={false} onClose={onClose} />;
  const words = ask ? statusChangeWords(lesson.title, lesson.status, ask) : null;
  const builder = lesson.description !== undefined;
  const setStatus = async () => {
    const to = ask;
    if (!to) return;
    const r = await run("switch", () => opsCalls.setLessonStatus(lesson.id, to), { done: (x) => lessonNotice(x) ?? `${lesson.title}: ${LESSON_STATUS[to].label.toLowerCase()}`, tag: "lesson-status" });
    setAsk(null);
    if (r) {
      const n = lessonNotice(r);
      if (n) onNotice(n);
      onClose();
    }
  };
  /** Title, notes and week, one Save. A course server without the builder saves the title only. */
  const save = async () => {
    const p = lessonTitleProblem(title);
    const w = weekFrom(week);
    setError(p);
    setWeekError(builder && !w ? "Use a week number from 1 to 520." : null);
    if (p || (builder && !w)) return;
    const r = await run<unknown>(builder ? "course" : "switch", () => (builder && changedDetails ? opsCalls.saveDetails(lesson.id, { title: title.trim(), description: notes, week: w! }) : opsCalls.renameLesson(lesson.id, title.trim())), { done: "Saved", tag: "lesson-save" });
    if (r) {
      const n = lessonNotice(r);
      if (n) onNotice(n);
      onClose();
    }
  };
  const setTask = async (live: boolean) => {
    const r = await run("course", () => opsCalls.setTaskLive(lesson.id, live), { tag: "lesson-task" });
    if (r) onUndo({ line: live ? `Task shown on ${lesson.title}` : `Task hidden on ${lesson.title}`, undo: () => opsCalls.setTaskLive(lesson.id, !live) });
  };
  const replace = async (key: string) => {
    const r = await run("course", () => opsCalls.replaceVideo(lesson.id, key), { done: "New video saved. Getting it ready.", tag: "lesson-video" });
    if (r) onClose();
  };
  const changedTitle = title.trim() !== lesson.title;
  const changedDetails = notes !== (lesson.description ?? "") || week.trim() !== String(lesson.week ?? 1);
  return (
    <>
      <Sheet open={!ask && !taskOpen} onClose={onClose} title={lesson.title} testID="lesson-sheet">
        <View style={{ gap: space[4] }}>
          {statusReady ? (
            <Locked>
              <View accessibilityRole="radiogroup" accessibilityLabel={`${lesson.title}: what students see`}>
                {LESSON_ORDER.map((s) => (
                  <OptionRow key={s} label={LESSON_STATUS[s].label} meta={LESSON_STATUS[s].about} on={lesson.status === s} onPress={() => (s === lesson.status || viewOnly ? undefined : setAsk(s))} testID={`lesson-state-${s}`} />
                ))}
              </View>
            </Locked>
          ) : (
            <Notice tone="warn">Hiding and locking lessons needs a database update first. Every lesson is open for now.</Notice>
          )}
          {task && !viewOnly ? (
            <View style={{ gap: space[2] }} testID="lesson-task-editor">
              <T v="bodyStrong">Task for students</T>
              <T v="small" tone="muted" testID="lesson-task-summary">{taskSummary(task)}</T>
              <Button kind="quiet" label={task.exists ? "Edit task" : "Set up a task"} onPress={() => setTaskOpen(true)} testID="lesson-task-edit" />
            </View>
          ) : null}
          {lesson.task && !viewOnly ? <ControlSwitch title="Show the task to students" meta="Hiding keeps every hand-in." value={lesson.task.live} onChange={(v) => void setTask(v)} testID="lesson-task" /> : null}
          {viewOnly ? null : !editing ? (
            <Button kind="quiet" label={builder ? "Edit title, notes, week or video" : "Edit title"} onPress={() => setEditing(true)} testID="lesson-edit" />
          ) : (
            <>
              <Field label="Title" value={title} onChangeText={setTitle} error={error} maxLength={200} testID="lesson-title" />
              {builder ? (
                <>
                  <Field label="Notes under the video" value={notes} onChangeText={setNotes} area maxLength={5000} testID="lesson-notes" />
                  <Field label="Week" value={week} onChangeText={setWeek} keyboardType="number-pad" error={weekError} maxLength={3} testID="lesson-week" />
                </>
              ) : null}
              <Button label="Save" disabled={!changedTitle && !changedDetails} busy={busy === "lesson-save"} onPress={() => save()} testID="lesson-save" />
              {builder ? (
                <>
                  <T v="small" tone="muted">{lesson.video ? VIDEO_WORDS[lesson.video] : lesson.hasVideo ? "Video ready" : "No video yet"}</T>
                  {replacing ? (
                    <LectureUploader courseId={courseId} label="Pick the new video" onUploaded={(key) => void replace(key)} testID="lesson-replace" />
                  ) : (
                    <Button kind="text" label={lesson.hasVideo ? "Replace video" : "Add video"} onPress={() => setReplacing(true)} testID="lesson-replace-open" />
                  )}
                </>
              ) : null}
            </>
          )}
          <Button kind="text" full label="Close" onPress={onClose} />
        </View>
      </Sheet>
      {task && !viewOnly ? <TaskEditorSheet lessonId={lesson.id} lessonTitle={lesson.title} open={taskOpen} onClose={() => setTaskOpen(false)} onSaved={onUndo} onNotice={onNotice} /> : null}
      <ConfirmSheet open={!!ask} onClose={() => setAsk(null)} title={words?.title ?? ""} body={words?.body ?? ""} confirm={words?.confirm ?? "Save"} danger={words?.danger} busy={busy === "lesson-status"} onConfirm={() => void setStatus()} testID="lesson-confirm" />
    </>
  );
}

/* ---------------------------------------------------------- new lecture */

/**
 * Who the recording is for, asked before the upload starts (the website's
 * "Which cohort is this recording for?"): each running cohort, and All
 * cohorts when there are two or more. Nothing to ask when none is running.
 */
function CohortPick({ choices, value, onChange }: { choices: CourseCohortChoices; value: string; onChange: (v: string) => void }) {
  const options = [...choices.cohorts.map((x) => ({ id: x.id, label: x.name, meta: `Only ${x.name} can watch it.` })), ...(choices.all ? [{ id: choices.all, label: "All batches", meta: "Every running batch can watch it." }] : [])];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Who is this recording for?" style={{ gap: space[1] }} testID="lecture-add-cohort">
      <T v="bodyStrong">Who is this recording for?</T>
      {options.map((o) => (
        <OptionRow key={o.id} label={o.label} meta={o.meta} on={value === o.id} onPress={() => onChange(o.id)} testID={`lecture-add-cohort-${o.id}`} />
      ))}
    </View>
  );
}

function AddLectureSheet({ course, onClose, asPage = false }: { course: AdminLessonCourse | null; onClose: () => void; asPage?: boolean }) {
  const { run, busy } = useAdminAction();
  const cq = useCourseCohorts(course?.id ?? null);
  // Test mode keeps the admin away from real courses: the server refuses the upload's first step.
  // Say so before the video is picked, with the way out, instead of a bare "Not authorized." after it.
  const testing = useTestMode() === "admin";
  const [leaving, setLeaving] = React.useState(false);
  const [shareWith, setShareWith] = React.useState("");
  const [shareFor, setShareFor] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [week, setWeek] = React.useState("1");
  const [key, setKey] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [forId, setForId] = React.useState<string | null>(null);
  if (course && course.id !== forId) {
    setForId(course.id);
    setTitle("");
    setNotes("");
    setKey(null);
    setError(null);
    const last = course.lessons.reduce((a, l) => Math.max(a, l.week ?? 1), 1);
    setWeek(String(last));
  }
  // Start on the website's default (the only running cohort), once the choices arrive.
  const startOn = cq.data?.choice ?? "";
  const startKey = `${course?.id ?? ""}|${cq.data ? "y" : "n"}`;
  if (course && shareFor !== startKey) {
    setShareFor(startKey);
    setShareWith(startOn);
  }
  if (!course) return asPage ? null : <Sheet open={false} onClose={onClose} />;
  const needsCohort = (cq.data?.cohorts.length ?? 0) > 0;
  // The video can go up straight away: who it is for only matters when it is saved.
  const cohortReady = !testing;
  const save = async () => {
    if (cq.isError) return setError("The batches did not load. Tap Try again above, then save.");
    if (needsCohort && !shareWith) return setError("Pick who this recording is for.");
    const p = lessonTitleProblem(title);
    if (p) return setError(p);
    const w = weekFrom(week);
    if (!w) return setError("Use a week number from 1 to 520.");
    if (!key) return setError("Pick the lecture video first.");
    setError(null);
    const r = await run("course", () => opsCalls.addLecture(course.id, { title: title.trim(), description: notes, week: w, videoKey: key, ...(shareWith ? { shareWith } : {}) }), { done: (x) => x.notice ?? "Lecture added. It is hidden from students until you open it.", tag: "lecture-add" });
    if (r) onClose();
  };
  const body = (
      <View style={{ gap: space[4] }} testID={asPage ? "lecture-add-page" : undefined}>
        {testing ? (
          <Notice
            tone="warn"
            testID="lecture-add-test-mode"
            action={
              <Button
                kind="text"
                label="Turn off test mode"
                busy={leaving}
                onPress={() => {
                  setLeaving(true);
                  void setTestMode(false).finally(() => setLeaving(false));
                }}
                testID="lecture-add-test-mode-off"
              />
            }
          >
            Test mode is on. Lectures cannot be added to a real course in test mode.
          </Notice>
        ) : null}
        <Field label="Title" value={title} onChangeText={setTitle} maxLength={200} testID="lecture-add-title" />
        <Field label="Week" value={week} onChangeText={setWeek} keyboardType="number-pad" maxLength={3} testID="lecture-add-week" />
        <Field label="Notes under the video (optional)" value={notes} onChangeText={setNotes} area maxLength={5000} testID="lecture-add-notes" />
        {cq.data && needsCohort ? <CohortPick choices={cq.data} value={shareWith} onChange={setShareWith} /> : null}
        {cq.isError ? (
          <Notice tone="warn" testID="lecture-add-cohort-error" action={<Button kind="text" label="Try again" onPress={() => void cq.refetch()} testID="lecture-add-cohort-retry" />}>
            Could not load the batches. You can still pick the video now.
          </Notice>
        ) : null}
        {cohortReady ? (
          <LectureUploader
            courseId={course.id}
            onUploaded={(k, v) => {
              setKey(k);
              // Only fill an empty title: never replace what was typed while the video was sending.
              setTitle((t) => (t.trim() ? t : v.name.replace(/\.[a-z0-9]+$/i, "")));
            }}
          />
        ) : null}
        {error ? <Notice tone="warn" testID="lecture-add-error">{error}</Notice> : null}
        <Button label="Save lecture" disabled={!key || testing} busy={busy === "lecture-add"} onPress={() => save()} testID="lecture-add-save" />
        <Button kind="text" full label="Close" onPress={onClose} />
      </View>
  );
  // On Android a pop-up window that then opens the phone's video picker flickers: the lecture form is a full page.
  if (asPage) return body;
  return (
    <Sheet open onClose={onClose} title={`Add a lecture to ${course.title}`} testID="lecture-add-sheet">
      {body}
    </Sheet>
  );
}

/** Add a lecture, as its own page (opened from Courses): /admin/lecture-add?course=<id>. */
export function AdminAddLectureScreen() {
  const q = useLessons(true);
  const { course: id } = useLocalSearchParams<{ course?: string }>();
  const course = (q.data?.courses ?? []).find((x) => x.id === id) ?? null;
  const back = () => (router.canGoBack() ? router.back() : router.replace("/admin/lessons"));
  return (
    <Screen title={course ? `Add a lecture to ${course.title}` : "Add a lecture"} testID="admin-lecture-add">
      {q.isLoading ? <RowsSkeleton /> : course ? <AddLectureSheet asPage course={course} onClose={back} /> : <Notice tone="warn">That course was not found. Go back and pick it again.</Notice>}
    </Screen>
  );
}

/* ----------------------------------------------------------- one course */

function CourseSheet({ course, onClose, onUndo, onPeople, onFiles }: { course: AdminLessonCourse | null; onClose: () => void; onUndo: (u: Undo) => void; onPeople: () => void; onFiles: () => void }) {
  const c = useTheme();
  const { run, busy } = useAdminAction();
  const [ordering, setOrdering] = React.useState(false);
  // Shown once loaded. An older server answers these with not found (null): the rows stay hidden.
  const people = useCoursePeople(course?.id ?? null);
  const files = useCourseMaterials(course?.id ?? null);
  const [title, setTitle] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [forId, setForId] = React.useState<string | null>(null);
  if (course && course.id !== forId) {
    setForId(course.id);
    setTitle(course.title);
    setError(null);
    setOrdering(false);
  }
  if (!course) return <Sheet open={false} onClose={onClose} />;
  const rename = async () => {
    const p = courseTitleProblem(title);
    if (p) return setError(p);
    setError(null);
    const before = course.title;
    const r = await run("course", () => opsCalls.editCourse(course.id, { title: title.trim() }), { tag: "course-title" });
    if (r) onUndo({ line: "Course renamed", undo: () => opsCalls.editCourse(course.id, { title: before }) });
  };
  const publish = async (on: boolean) => {
    const r = await run("course", () => opsCalls.editCourse(course.id, { published: on }), { tag: "course-publish" });
    if (r) onUndo({ line: on ? `${course.title} is open to students` : `${course.title} is a draft now`, undo: () => opsCalls.editCourse(course.id, { published: !on }) });
  };
  const move = async (id: string, dir: "up" | "down") => {
    const before = inOrder(slotsOf(course));
    const after = stepLecture(before, id, dir);
    const items = orderChanges(before, after);
    if (!items.length) return;
    const r = await run("course", () => opsCalls.saveOrder(course.id, { items }), { tag: `move-${id}` });
    const name = course.lessons.find((l) => l.id === id)?.title ?? "Lecture";
    if (r) onUndo({ line: `${name}: ${placeWords(after, id)}`, undo: () => opsCalls.saveOrder(course.id, { items: orderChanges(after, before) }) });
  };
  const ordered = inOrder(slotsOf(course)).map((s) => course.lessons.find((l) => l.id === s.id)!);
  return (
    <Sheet open onClose={onClose} title={course.title} testID="course-sheet">
      <View style={{ gap: space[4] }}>
        <ControlSwitch title="Open to students" meta="A draft course is hidden from students." value={course.published} onChange={(v) => void publish(v)} testID="course-published" />
        <Field label="Course name" value={title} onChangeText={setTitle} error={error} maxLength={200} testID="course-title" />
        {title.trim() !== course.title ? <Button label="Save name" busy={busy === "course-title"} onPress={() => rename()} testID="course-title-save" /> : null}
        {people.data || files.data ? (
          <Panel rows>
            {people.data ? <Row title="People and batches" meta={`${people.data.people.filter((p) => p.enrolled).length} in the course`} chevron onPress={onPeople} testID="course-people" /> : null}
            {files.data ? <Row title="Files and links" meta={files.data.items.length ? `${files.data.items.length} in the course` : "None yet"} chevron onPress={onFiles} testID="course-files" /> : null}
          </Panel>
        ) : null}
        {ordered.length > 1 ? <Button kind="quiet" label={ordering ? "Done with the order" : "Change the order of lectures"} onPress={() => setOrdering(!ordering)} testID="course-order" /> : null}
        {(ordering ? ordered : []).map((l, i) => (
          <View key={l.id} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }} testID={`order-${l.id}`}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="small" numberOfLines={2}>{l.title}</T>
              <T v="small" tone="muted">{`Week ${l.week ?? 1}`}</T>
            </View>
            <SmallButton label="Up" icon={<ArrowUp size={16} color={c.ink} />} busy={busy === `move-${l.id}`} onPress={() => (i === 0 && (l.week ?? 1) <= 1 ? undefined : move(l.id, "up"))} testID={`order-up-${l.id}`} />
            <SmallButton label="Down" icon={<ArrowDown size={16} color={c.ink} />} busy={busy === `move-${l.id}`} onPress={() => move(l.id, "down")} testID={`order-down-${l.id}`} />
          </View>
        ))}
        <Button kind="text" full label="Close" onPress={onClose} />
      </View>
    </Sheet>
  );
}

function NewCourseSheet({ open, onClose, onMade }: { open: boolean; onClose: () => void; onMade: (id: string) => void }) {
  const { run, busy } = useAdminAction();
  const [title, setTitle] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const make = async () => {
    const p = courseTitleProblem(title);
    if (p) return setError(p);
    setError(null);
    const r = await run("course", () => opsCalls.createCourse({ title: title.trim(), published: false }), { done: "Course made as a draft. Add its first lecture.", tag: "course-new" });
    if (r?.id) {
      setTitle("");
      onMade(r.id);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title="New course" testID="course-new-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Course name" value={title} onChangeText={setTitle} error={error} maxLength={200} testID="course-new-title" />
        <T v="small" tone="muted">It starts as a draft, hidden from students. Next you add lectures.</T>
        <Button label="Make the course" busy={busy === "course-new"} onPress={() => make()} testID="course-new-save" />
        <Button kind="text" full label="Close" onPress={onClose} />
      </View>
    </Sheet>
  );
}

/**
 * Courses and lectures: what students see in each course, and the course
 * builder (new course, rename, open or draft, lecture order, add a lecture
 * with its video, notes, week, the task and its switch, the default task,
 * replace video), and from Manage, the course's people and cohorts and its
 * files and links. A tap on a
 * lecture opens it. A View Admin reads only.
 */
export function AdminLessonsScreen() {
  const c = useTheme();
  const q = useLessons(true);
  const { viewOnly } = useAdminRole();
  const { run } = useAdminAction();
  const [course, setCourse] = React.useState("");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [manage, setManage] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState<string | null>(null);
  const [making, setMaking] = React.useState(false);
  const [defaultOpen, setDefaultOpen] = React.useState(false);
  // The "Default task" every new lecture starts with. null: an older server without it.
  const dq = useTaskDefault();
  const [peopleFor, setPeopleFor] = React.useState<string | null>(null);
  const [filesFor, setFilesFor] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [undo, setUndo] = React.useState<Undo | null>(null);
  const all = q.data?.courses ?? [];
  const open = all.flatMap((x) => x.lessons).find((l) => l.id === openId) ?? null;
  const openCourse = all.find((x) => x.lessons.some((l) => l.id === openId))?.id ?? "";
  const doUndo = async () => {
    const u = undo;
    if (!u) return;
    setUndo(null);
    await run("course", u.undo, { done: "Undone", tag: "undo" });
  };
  return (
    <Screen title="Courses" lead="Courses, lectures and what students see" testID="admin-lessons" right={<MoreMenu title="More for courses" testID="lessons-more" items={[!viewOnly && { label: "New course", meta: "Starts hidden from students", onPress: () => setMaking(true), testID: "course-new" }, !!dq.data && { label: "Task every new lecture starts with", onPress: () => setDefaultOpen(true), testID: "task-default-open" }]} />} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Loaded q={q} soon what="lessons" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => {
          const shown = d.courses.filter((x) => !course || x.id === course);
          return (
            <View style={{ gap: space[5] }}>
              {notice ? (
                <Notice tone="warn" testID="lessons-notice" action={<Button kind="text" label="Close" onPress={() => setNotice(null)} testID="lessons-notice-close" />}>
                  {notice}
                </Notice>
              ) : null}
              {undo ? (
                <Notice testID="lessons-undo" action={<Button kind="text" label="Undo" onPress={() => void doUndo()} testID="lessons-undo-go" />}>
                  {undo.line}
                </Notice>
              ) : null}
              {d.courses.length > 1 ? <Filters testID="lessons-filter" groups={[filterGroup({ label: "Course", value: course, onChange: setCourse, options: [{ id: "", name: "All" }, ...d.courses.map((x) => ({ id: x.id, name: x.title }))], testID: "lessons-course" })]} /> : null}
              {!d.courses.length ? <EmptyState title="No courses yet" body={viewOnly ? "A Super Admin makes the first course." : "Make the first one."} action={viewOnly ? undefined : { label: "New course", onPress: () => setMaking(true), primary: true }} /> : null}
              {shown.map((x) => (
                <Group key={x.id} title={x.published ? x.title : `${x.title} (draft)`} count={x.lessons.length || undefined} action={viewOnly ? undefined : { label: "Manage", onPress: () => setManage(x.id), testID: `course-manage-${x.id}` }}>
                  {x.lessons.length ? (
                    <Panel rows>
                      {x.lessons.map((l) => (
                        <Row key={l.id} testID={`lesson-${l.id}`} title={l.title} meta={lessonMeta(l)} trailing={<Status tone={LESSON_STATUS[l.status].tone}>{LESSON_STATUS[l.status].label}</Status>} onPress={() => setOpenId(l.id)} />
                      ))}
                    </Panel>
                  ) : (
                    <Quiet>No lectures in this course yet.</Quiet>
                  )}
                  {viewOnly ? null : <Button kind="quiet" label="Add a lecture" onPress={() => go(`/admin/lecture-add?course=${encodeURIComponent(x.id)}`)} testID={`lecture-add-${x.id}`} />}
                </Group>
              ))}
            </View>
          );
        }}
      </Loaded>
      <LessonSheet lesson={open} courseId={openCourse} statusReady={q.data?.statusReady ?? true} onClose={() => setOpenId(null)} onNotice={setNotice} onUndo={setUndo} />
      <CourseSheet
        course={all.find((x) => x.id === manage) ?? null}
        onClose={() => setManage(null)}
        onUndo={setUndo}
        onPeople={() => {
          setPeopleFor(manage);
          setManage(null);
        }}
        onFiles={() => {
          setFilesFor(manage);
          setManage(null);
        }}
      />
      <CoursePeopleSheet courseId={peopleFor} title={all.find((x) => x.id === peopleFor)?.title ?? "the course"} onClose={() => setPeopleFor(null)} />
      <CourseFilesSheet courseId={filesFor} title={all.find((x) => x.id === filesFor)?.title ?? "the course"} onClose={() => setFilesFor(null)} />
      <AddLectureSheet course={all.find((x) => x.id === adding) ?? null} onClose={() => setAdding(null)} />
      <DefaultTaskSheet open={defaultOpen} onClose={() => setDefaultOpen(false)} onSaved={setUndo} />
      <NewCourseSheet
        open={making}
        onClose={() => setMaking(false)}
        onMade={(id) => {
          setMaking(false);
          // Open the next sheet once this one has slid away: two windows at once glitch on Android.
          void q.refetch().then(() => setTimeout(() => go(`/admin/lecture-add?course=${encodeURIComponent(id)}`), dur.sheetOut + 100));
        }}
      />
    </Screen>
  );
}
