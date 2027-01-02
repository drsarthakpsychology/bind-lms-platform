import "server-only";
import { z } from "zod";
import type { AdminRecordingLecture, AdminSessionRecording } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { dayShort } from "@/components/clinic/format";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { loadTaskRosterAll } from "@/lib/admin/task-roster";
import { closedWhy } from "@/lib/cohorts/held";
import { quietUserIds } from "@/lib/cohorts/joining";
import { canWatch } from "@/lib/cohorts/rules";
import { allRowsIn } from "@/lib/db/all-rows";
import { sanitizeRich } from "@/lib/email/rich-html";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { assertSandbox, cohortStudents, loadBundle, must, mySessions, type Db } from "./data";
import { isMissed } from "./missed";
import { isOpdKind } from "./scannable";
import { toSession } from "./timetable";
import { sessionTimes, trackingOf } from "./tracking";
import type { SessionRow } from "./types";

/**
 * Which lecture is the recording of a class that is over. Only a pointer: who
 * may watch is decided by the lecture's own rules, here and again when the
 * lecture opens. A student who can not open it gets no link at all.
 */
export const recordingSchema = z.object({ lessonId: z.uuid().nullable() }).strict();

type Course = { title: string | null; is_published: boolean | null };
type Lesson = { id: string; title: string; week: number | null; order_index: number | null; status: string | null; course_id: string; video_storage_path: string | null; courses: Course | Course[] | null };
const COLUMNS = "id, title, week, order_index, status, course_id, video_storage_path, courses(title, is_published)";
const courseOf = (l: Lesson) => (Array.isArray(l.courses) ? l.courses[0] : l.courses) ?? null;

/** It has a video, and it and its course are open to students now. */
const isOpenVideo = (l: Lesson): boolean =>
  closedWhy({ id: l.id, title: l.title, course_id: l.course_id, course_title: "", week: l.week, status: l.status, playable: Boolean(l.video_storage_path), coursePublished: courseOf(l)?.is_published === true }) === null;

const lessonsIn = async (db: Db, ids: readonly string[]): Promise<Lesson[]> => must(await allRowsIn<Lesson>([...ids], (c) => db.from("lessons").select(COLUMNS).in("id", c).order("id")), []);

async function read(db: Db, sessionId: string): Promise<SessionRow> {
  const s = must(await db.from("clinic_sessions").select("*").eq("id", sessionId).maybeSingle(), null as SessionRow | null);
  if (!s) throw new ApiFail("not_found", "That session was not found.");
  return s;
}
/** The column is there only after the database step. */
const hasColumn = (s: SessionRow) => "recording_lesson_id" in s;
const canHaveOne = (s: SessionRow, now: number) => s.status !== "cancelled" && !isOpdKind(s.kind) && (Boolean(trackingOf(s).endedAt) || now >= sessionTimes(toSession(s)).endsAt);

/** The open lectures shared with a batch of this session, newest first. */
async function choices(db: Db, s: SessionRow): Promise<AdminRecordingLecture[]> {
  const [shared, batches] = await Promise.all([
    allRowsIn<{ lesson_id: string; cohort_id: string }>(s.cohort_ids, (c) => db.from("lesson_cohorts").select("lesson_id, cohort_id").in("cohort_id", c).order("lesson_id").order("cohort_id")),
    db.from("cohorts").select("id, name").in("id", s.cohort_ids),
  ]);
  const by = new Map<string, Set<string>>();
  for (const l of must(shared, [])) by.set(l.lesson_id, (by.get(l.lesson_id) ?? new Set()).add(l.cohort_id));
  if (!by.size) return [];
  const names = new Map(must(batches, [] as { id: string; name: string | null }[]).map((c) => [c.id, c.name ?? "Batch"]));
  const [lessons, media] = await Promise.all([lessonsIn(db, [...by.keys()]), allRowsIn<{ lesson_id: string; created_at: string }>([...by.keys()], (c) => db.from("media_assets").select("lesson_id, created_at").in("lesson_id", c).order("lesson_id"))]);
  // A lecture has no date of its own: the day its video came, else its place in the course. Never a reason to fail.
  const came = new Map((media.data ?? []).map((m) => [m.lesson_id, Date.parse(m.created_at) || 0]));
  return lessons
    .filter(isOpenVideo)
    .sort((a, b) => (came.get(b.id) ?? 0) - (came.get(a.id) ?? 0) || (b.week ?? 0) - (a.week ?? 0) || (b.order_index ?? 0) - (a.order_index ?? 0))
    .map((l) => {
      const on = s.cohort_ids.filter((c) => by.get(l.id)!.has(c));
      return { id: l.id, title: l.title, week: l.week, courseTitle: courseOf(l)?.title ?? "", ...(on.length < s.cohort_ids.length ? { only: on.map((c) => names.get(c) ?? "Batch") } : {}) };
    });
}

/** GET /clinic/admin/sessions/:id/recording */
export async function sessionRecording(db: Db, sessionId: string, canWrite: boolean, now: number): Promise<AdminSessionRecording> {
  const s = await read(db, sessionId);
  const page: AdminSessionRecording = { v: 1, ready: false, canWrite, sessionId, linked: null, lectures: [] };
  if (!hasColumn(s) || !canHaveOne(s, now)) return page;
  const lectures = await choices(db, s);
  const id = s.recording_lesson_id;
  if (!id) return { ...page, ready: true, lectures };
  const open = lectures.find((l) => l.id === id);
  if (open) return { ...page, ready: true, lectures, linked: { id, title: open.title, ...(open.only ? { only: open.only } : {}) } };
  // Hidden, or no longer shared, since it was linked.
  const [was] = await lessonsIn(db, [id]);
  return { ...page, ready: true, lectures, linked: was ? { id, title: was.title, closed: true } : null };
}

/** PUT /clinic/admin/sessions/:id/recording. Who missed the session is told once (tellMissed). */
export async function writeSessionRecording(db: Db, sessionId: string, lessonId: string | null, now: number, send: Send = sendNotifications): Promise<AdminSessionRecording> {
  const s = await read(db, sessionId);
  await assertSandbox(s.cohort_ids);
  if (!hasColumn(s)) throw new ApiFail("unavailable", "This is not switched on yet. It starts once the database update for recordings is run.", { reason: "not_ready" });
  if (isOpdKind(s.kind)) throw new ApiFail("conflict", "An OPD has no recording.");
  // Taking a link away is always fine.
  if (lessonId !== null) {
    if (!canHaveOne(s, now)) throw new ApiFail("conflict", "You can link a recording once the session is over.");
    if (!(await choices(db, s)).some((l) => l.id === lessonId)) throw new ApiFail("conflict", "The students of this session cannot open that lecture. Choose another one.", { reason: "not_open" });
  }
  must(await db.from("clinic_sessions").update({ recording_lesson_id: lessonId }).eq("id", sessionId), null);
  if (lessonId !== null) await tellMissed(db, s, lessonId, now, send);
  return sessionRecording(db, sessionId, true, now);
}

type Send = typeof sendNotifications;

/** The students who missed this session, as they see it themselves. In two of its batches: only when both say so. */
async function whoMissed(db: Db, s: SessionRow, now: number): Promise<Set<string>> {
  const missed = new Set<string>();
  const not = new Set<string>();
  for (const cohortId of s.cohort_ids) {
    const [b, people] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), cohortStudents(db, cohortId)]);
    for (const p of people) (mySessions(b, p.userId, [s], now).some(isMissed) ? missed : not).add(p.userId);
  }
  return new Set([...missed].filter((u) => !not.has(u)));
}

/**
 * "The recording of ... is here", to each student who missed it and can open
 * the lecture. One notice a person for this session, ever: another lecture
 * chosen later only changes where that notice leads. No email. Never throws,
 * the link is saved whatever happens here.
 */
async function tellMissed(db: Db, s: SessionRow, lessonId: string, now: number, send: Send): Promise<void> {
  try {
    const [[lesson], missed, canOpen] = await Promise.all([lessonsIn(db, [lessonId]), whoMissed(db, s, now), loadTaskRosterAll(lessonId)]);
    if (!lesson) return;
    const batchId = batchIdFor(`session-recording:${s.id}`);
    const link = `/courses/${lesson.course_id}/lessons/${lessonId}`;
    const html = `<p>You missed it on ${dayShort(s.date)}. You can watch it now.</p><p><a href="${link}">Watch the recording</a></p>`;
    must(await db.from("notifications").update({ body_html: sanitizeRich(html) }).eq("batch_id", batchId), null);
    const ids = canOpen.map((p) => p.id).filter((u) => missed.has(u));
    const quiet = ids.length ? await quietUserIds(db, ids, now) : new Set<string>();
    const userIds = ids.filter((u) => !quiet.has(u));
    if (!userIds.length) return;
    const r = await send({ userIds, title: `The recording of ${s.title || "your class"} is here`, html, sentBy: null, batchId, link });
    if (r.error) console.warn("recording notice not sent:", r.error);
  } catch (e) {
    console.warn("recording notice not sent:", e instanceof Error ? e.message : e);
  }
}

/**
 * A student's sessions, with a recording only where this student can open it
 * now. When that can not be read the link is left out, so they see "All lectures".
 */
export async function onlyOpenRecordings<T extends { recordingLessonId?: string; recordingCourseId?: string }>(db: Db, userId: string, sessions: T[]): Promise<T[]> {
  const ids = [...new Set(sessions.flatMap((s) => s.recordingLessonId ?? []))];
  if (!ids.length) return sessions;
  let open = new Map<string, string>();
  try {
    const [access, lessons] = await Promise.all([loadStudentAccess(userId), lessonsIn(db, ids)]);
    open = new Map(lessons.filter((l) => isOpenVideo(l) && canWatch(access, l.id, false)).map((l) => [l.id, l.course_id]));
  } catch (e) {
    console.warn("recordings not read:", e instanceof Error ? e.message : e);
  }
  return sessions.map((s) => {
    if (!s.recordingLessonId) return s;
    const recordingCourseId = open.get(s.recordingLessonId);
    if (recordingCourseId) return { ...s, recordingCourseId };
    const { recordingLessonId: _closed, ...rest } = s;
    void _closed;
    return rest as T;
  });
}
