import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { allRowsIn } from "@/lib/db/all-rows";
import { loadTaskRosterAll } from "@/lib/admin/task-roster";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { isMissingColumn } from "@/lib/course/assignment";
import { quietUserIds } from "@/lib/cohorts/joining";

/**
 * Notices about lecture tasks. Each goes through sendNotifications (bell and
 * phone, type message, no email) with a once-only key, so running anything
 * here twice never gives a student a second notice:
 *   task-new:<assignmentId>                 a task went live
 *   task-soon:<assignmentId>                due in about 24 hours
 *   task-due:<assignmentId>                 due now
 *   task-redo:<submissionId>:<redo_count>   "Do it again", with the note
 *   task-ok:<submissionId>                  accepted
 *   task-no:<submissionId>:<redo_count>     not accepted, with the reason
 *   task-nudge:<lessonId>:<day>             "remind those who have not sent", once a day
 * The automatic ones (a task went live, due tomorrow, due now) skip students
 * whose every batch is marked ended. Notices a person causes (a review, the
 * admin's remind button) still go.
 * Nothing here throws: a failure comes back as `error`.
 * Not tied to the clinic reminder choices (src/lib/reminders/prefs.ts).
 */

export type TaskNoticeResult = { sent: number; skipped?: string; error?: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const HOUR = 3600_000;

// ------------------------------------------------------------ the windows ---

/** How long after its moment "due tomorrow" may still go out (a late or missed run). */
export const SEND_GRACE_MS = 3 * HOUR;
/** "Due now" is only true for a short while: later than this it is not sent at all. */
export const DUE_GRACE_MS = HOUR;

export type TaskWindow = "soon" | "due" | null;

/**
 * Which timed notice is due for a task right now (pure).
 *  - "soon": from 24 hours before the due time, for 3 hours (a run that comes
 *    later than that skips it), and only while the due day really is tomorrow in India;
 *  - "due": from the due time, for 1 hour.
 * No due time: nothing.
 */
export function taskWindow(now: Date | number, dueAt: string | Date | null | undefined): TaskWindow {
  if (!dueAt) return null;
  const due = new Date(dueAt).getTime();
  const t = typeof now === "number" ? now : now.getTime();
  if (!Number.isFinite(due)) return null;
  if (t >= due && t < due + DUE_GRACE_MS) return "due";
  if (t >= due - 24 * HOUR && t < due - 24 * HOUR + SEND_GRACE_MS && istDay(t) < istDay(due)) return "soon";
  return null;
}

/** The India date (YYYY-MM-DD) of a moment, for once-a-day keys. */
export function istDay(now: Date | number): string {
  const t = typeof now === "number" ? now : now.getTime();
  return new Date(t + 5.5 * HOUR).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------- reading ---

type Row = Record<string, unknown>;
type Task = { id: string; lessonId: string; published: boolean; dueAt: string | null; required: boolean };
type Lecture = { id: string; title: string; courseId: string; open: boolean };

const taskOf = (r: Row): Task => ({ id: String(r.id), lessonId: String(r.lesson_id), published: r.is_published === true, dueAt: typeof r.due_at === "string" ? r.due_at : null, required: r.is_required === false ? false : true });

/** Reads assignments, tolerating a missing is_required column (before the database step). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase query builder
async function readTasks(filter: (q: any) => unknown): Promise<{ tasks: Task[]; error?: string }> {
  const admin = createAdminClient();
  const run = async (cols: string) => (await filter(admin.from("assignments").select(cols))) as { data: Row[] | null; error: { code?: string; message: string } | null };
  let res = await run("id, lesson_id, is_published, due_at, is_required");
  if (res.error && isMissingColumn(res.error)) res = await run("id, lesson_id, is_published, due_at");
  if (res.error) return { tasks: [], error: res.error.message };
  return { tasks: (res.data ?? []).map(taskOf) };
}

/** Lectures by id. `open` = students can see it: the course is published and the lecture is neither hidden nor still locked live. */
async function readLectures(ids: string[]): Promise<Map<string, Lecture>> {
  const admin = createAdminClient();
  const out = new Map<string, Lecture>();
  if (!ids.length) return out;
  const { data } = await allRowsIn<Row>(ids, (c) => admin.from("lessons").select("id, title, course_id, status").in("id", c).order("id"));
  const courseIds = [...new Set((data ?? []).map((l) => String(l.course_id)))];
  const { data: courses } = await allRowsIn<Row>(courseIds, (c) => admin.from("courses").select("id, is_published").in("id", c).order("id"));
  const published = new Set((courses ?? []).filter((c) => c.is_published === true).map((c) => String(c.id)));
  for (const l of data ?? []) {
    const courseId = String(l.course_id);
    out.set(String(l.id), { id: String(l.id), title: String(l.title ?? "your lecture"), courseId, open: published.has(courseId) && l.status !== "hidden" && l.status !== "live" });
  }
  return out;
}

/** Ids of students who have sent anything for this task (any status). */
async function sentIds(assignmentId: string): Promise<Set<string>> {
  const admin = createAdminClient();
  const { data } = await allRowsIn<Row>([assignmentId], (c) => admin.from("submissions").select("user_id").in("assignment_id", c).order("user_id"));
  return new Set((data ?? []).map((r) => String(r.user_id)));
}

const taskLink = (l: Lecture) => `/courses/${l.courseId}/lessons/${l.id}?tab=assignment`;
const body = (text: string, l: Lecture, label = "Open your task") => `<p>${esc(text)}</p><p><a href="${taskLink(l)}">${label}</a></p>`;

/** Drops students whose every batch has ended or has not started for them (automatic notices only). */
async function stillRunning(userIds: string[]): Promise<string[]> {
  if (!userIds.length) return userIds;
  const quiet = await quietUserIds(createAdminClient(), userIds);
  return quiet.size ? userIds.filter((u) => !quiet.has(u)) : userIds;
}

async function send(key: string, userIds: string[], title: string, html: string, link: string, sentBy: string | null = null): Promise<TaskNoticeResult> {
  if (!userIds.length) return { sent: 0, skipped: "nobody to tell" };
  const res = await sendNotifications({ userIds, title, html, type: "message", sentBy, batchId: batchIdFor(key), link });
  if (res.error) return { sent: res.created, error: res.error };
  return { sent: res.created, ...(res.alreadySent ? { skipped: "already sent" } : {}) };
}

const fail = (e: unknown): TaskNoticeResult => ({ sent: 0, error: e instanceof Error ? e.message : String(e) });

// ---------------------------------------------------------- the notices ---

/** A task went live: tell everyone who can watch the lecture. Once per task. */
export async function notifyTaskLive(assignmentId: string): Promise<TaskNoticeResult> {
  try {
    const { tasks, error } = await readTasks((q) => q.eq("id", assignmentId));
    if (error) return { sent: 0, error };
    const task = tasks[0];
    if (!task) return { sent: 0, skipped: "no such task" };
    if (!task.published) return { sent: 0, skipped: "task is not live" };
    const lecture = (await readLectures([task.lessonId])).get(task.lessonId);
    if (!lecture?.open) return { sent: 0, skipped: "lecture is not open to students" };
    const roster = await loadTaskRosterAll(task.lessonId);
    return await send(`task-new:${task.id}`, await stillRunning(roster.map((s) => s.id)), `New task for ${lecture.title}`, body(`There is a new task for ${lecture.title}.`, lecture), taskLink(lecture));
  } catch (e) {
    return fail(e);
  }
}

type SubmissionRow = { id: string; user_id: string; assignment_id: string; status: string; feedback: string | null; redo_count: number };

async function readSubmission(submissionId: string): Promise<SubmissionRow | null> {
  const admin = createAdminClient();
  let res = await admin.from("submissions").select("id, user_id, assignment_id, status, feedback, redo_count").eq("id", submissionId).maybeSingle();
  if (res.error && isMissingColumn(res.error)) res = (await admin.from("submissions").select("id, user_id, assignment_id, status, feedback").eq("id", submissionId).maybeSingle()) as typeof res;
  const r = res.data as Row | null;
  if (!r) return null;
  return { id: String(r.id), user_id: String(r.user_id), assignment_id: String(r.assignment_id), status: String(r.status), feedback: typeof r.feedback === "string" ? r.feedback : null, redo_count: Number(r.redo_count ?? 0) || 0 };
}

async function lectureOfSubmission(sub: SubmissionRow): Promise<Lecture | null> {
  const { tasks } = await readTasks((q) => q.eq("id", sub.assignment_id));
  if (!tasks[0]) return null;
  return (await readLectures([tasks[0].lessonId])).get(tasks[0].lessonId) ?? null;
}

/** A hand-in was not accepted: tell the student kindly, with the reason. Once (again only when it was opened again in between). */
export async function notifyTaskRejected(submissionId: string): Promise<TaskNoticeResult> {
  try {
    const sub = await readSubmission(submissionId);
    if (!sub) return { sent: 0, skipped: "no such hand-in" };
    if (sub.status !== "rejected") return { sent: 0, skipped: "not turned down" };
    const lecture = await lectureOfSubmission(sub);
    if (!lecture) return { sent: 0, skipped: "no such task" };
    const note = sub.feedback?.trim();
    const html = `<p>${esc(`Thank you for your work on ${lecture.title}. This time we could not accept it.`)}</p>${note ? `<p>${esc(note.slice(0, 1000))}</p>` : ""}<p>Is something not clear? Write to us, we are glad to help.</p><p><a href="${taskLink(lecture)}">Open your task</a></p>`;
    return await send(`task-no:${sub.id}:${sub.redo_count}`, [sub.user_id], `About your task for ${lecture.title}`, html, taskLink(lecture));
  } catch (e) {
    return fail(e);
  }
}

/** A reviewer asked this student to do it again (status redo): tell them, with the note. Once per redo. */
export async function notifyTaskRedo(submissionId: string): Promise<TaskNoticeResult> {
  try {
    const sub = await readSubmission(submissionId);
    if (!sub) return { sent: 0, skipped: "no such hand-in" };
    if (sub.status !== "redo") return { sent: 0, skipped: "not waiting for a redo" };
    const lecture = await lectureOfSubmission(sub);
    if (!lecture) return { sent: 0, skipped: "no such task" };
    const note = sub.feedback?.trim();
    const html = `<p>${esc(`Please do your task for ${lecture.title} again.`)}</p>${note ? `<p>${esc(note.slice(0, 1000))}</p>` : ""}<p><a href="${taskLink(lecture)}">Open your task</a></p>`;
    return await send(`task-redo:${sub.id}:${sub.redo_count}`, [sub.user_id], `Please do your task for ${lecture.title} again`, html, taskLink(lecture));
  } catch (e) {
    return fail(e);
  }
}

/** A reviewer accepted this hand-in: tell the student. Once per hand-in. */
export async function notifyTaskAccepted(submissionId: string): Promise<TaskNoticeResult> {
  try {
    const sub = await readSubmission(submissionId);
    if (!sub) return { sent: 0, skipped: "no such hand-in" };
    if (sub.status !== "approved") return { sent: 0, skipped: "not accepted" };
    const lecture = await lectureOfSubmission(sub);
    if (!lecture) return { sent: 0, skipped: "no such task" };
    return await send(`task-ok:${sub.id}`, [sub.user_id], `Your task for ${lecture.title} is accepted`, body(`Your task for ${lecture.title} is accepted. Well done.`, lecture, "See your task"), taskLink(lecture));
  } catch (e) {
    return fail(e);
  }
}

/** The admin's "Remind those who have not sent": everyone on the roster with nothing sent. Once a day per lecture. */
export async function remindNotSent(lessonId: string, sentBy: string | null = null, now: Date = new Date()): Promise<TaskNoticeResult> {
  try {
    const { tasks, error } = await readTasks((q) => q.eq("lesson_id", lessonId));
    if (error) return { sent: 0, error };
    const task = tasks[0];
    if (!task?.published) return { sent: 0, skipped: "no live task" };
    const lecture = (await readLectures([lessonId])).get(lessonId);
    if (!lecture?.open) return { sent: 0, skipped: "lecture is not open to students" };
    const [roster, sent] = await Promise.all([loadTaskRosterAll(lessonId), sentIds(task.id)]);
    const todo = roster.filter((s) => !sent.has(s.id)).map((s) => s.id);
    return await send(`task-nudge:${lessonId}:${istDay(now)}`, todo, `Your task for ${lecture.title} is waiting`, body(`You have not sent your task for ${lecture.title} yet.`, lecture), taskLink(lecture), sentBy);
  } catch (e) {
    return fail(e);
  }
}

// ------------------------------------------------------------- the timer ---

export type TaskReminderReport = { errors: string[]; scanned: number; soon: number; due: number; sent: number };

/**
 * The 30-minute run (cron task `task-reminders`). For each live task whose
 * due time is close: in the "soon" window send "due tomorrow", in the "due"
 * window send "due now", only to must-do students with nothing sent. Each is
 * once-only per task, so a repeat or overlapping run sends nothing new.
 */
export async function runTaskReminders(now: Date = new Date()): Promise<TaskReminderReport> {
  const report: TaskReminderReport = { errors: [], scanned: 0, soon: 0, due: 0, sent: 0 };
  try {
    const from = new Date(now.getTime() - DUE_GRACE_MS).toISOString();
    const to = new Date(now.getTime() + 24 * HOUR).toISOString();
    const { tasks, error } = await readTasks((q) => q.eq("is_published", true).gte("due_at", from).lte("due_at", to));
    if (error) {
      report.errors.push(error);
      return report;
    }
    // Soon window starts 24 h before due, so due_at up to now + 24 h; due window up to 1 h after.
    const live = tasks.filter((t) => t.published && t.required && taskWindow(now, t.dueAt));
    report.scanned = tasks.length;
    const lectures = await readLectures([...new Set(live.map((t) => t.lessonId))]);
    for (const t of live) {
      const lecture = lectures.get(t.lessonId);
      if (!lecture?.open) continue;
      const window = taskWindow(now, t.dueAt) as "soon" | "due";
      const [roster, sent] = await Promise.all([loadTaskRosterAll(t.lessonId), sentIds(t.id)]);
      const todo = await stillRunning(roster.filter((s) => !sent.has(s.id)).map((s) => s.id));
      const res =
        window === "soon"
          ? await send(`task-soon:${t.id}`, todo, `Your task for ${lecture.title} is due tomorrow`, body(`Your task for ${lecture.title} is due tomorrow.`, lecture), taskLink(lecture))
          : await send(`task-due:${t.id}`, todo, `Your task for ${lecture.title} is due now`, body(`Your task for ${lecture.title} is due now.`, lecture), taskLink(lecture));
      if (res.error) report.errors.push(`${t.id}: ${res.error}`);
      report.sent += res.sent;
      report[window] += res.sent ? 1 : 0;
    }
  } catch (e) {
    report.errors.push(e instanceof Error ? e.message : String(e));
  }
  return report;
}
