"use server";

import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { safeInternalPath } from "@/lib/safe-path";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getExtension, SUBMISSION_ATTACH_EXTENSIONS } from "@/lib/media/registry";
import { checkObject } from "@/lib/storage-verify";
import { clampProgress } from "./progress-clamp";
import { isOwnSubmissionPath } from "@/lib/media/submission-paths";
import { isTransient, withRetry } from "@/lib/save/retry";
import { completionBlock } from "@/lib/course/complete";
import { canSaveLessonProgress } from "@/lib/enrollment";
import { mayOpenCourseContent } from "@/lib/course/content-access";
import { DEFAULT_TASK_SETTINGS, isMissingColumn, readQuizKey, readTaskSettings, taskDb, type TaskSettings } from "@/lib/course/assignment";
import { allowsFor, canSend, isClosed, kindOf, type CustomPart, type TaskKind } from "@/lib/course/task";
import { readDecisions, splitTries, tryBegan } from "@/lib/course/task-history";
import { checkPostLink, looksLikeOnlyLink } from "@/lib/course/post-link";
import { linkFollowingOn, resolvePostLink } from "@/lib/course/post-link-resolve";
import { rateLimit } from "@/lib/rate-limit";
import { wordProblem } from "@/lib/course/words";
import { findPatientDetailsBy, patientDetailsMessage, type PatientDetail } from "@/lib/privacy/patient-details";
import { checkPicks, markQuiz } from "@/lib/course/quiz";
import type { Db as ClinicDb } from "@/lib/clinic/data";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";

export type PlaybackResult =
  | { ok: true; url: string; resumeSeconds: number }
  | { ok: false; error: string };

/**
 * The sign-in ended while the student was writing (signed in elsewhere, the
 * sign-in ran out). Not exported: a "use server" file may export only async functions. Said plainly so they keep their words: the form keeps the
 * typed text, and "Not authorized." made it look like their work was refused.
 */
const SIGNED_OUT_KEEP_ANSWER = "You were logged out. Copy your answer, then log in again.";
const SIGNED_OUT = "You were logged out. Log in again.";
/** The account was paused or its access ended while the student was writing. */
const ACCESS_ENDED_KEEP_ANSWER = "Your access is paused or has ended. Copy your answer; it was not sent.";
const ACCESS_ENDED = "Your access is paused or has ended.";

/** Why there is no session, in words the student can act on. `keep`: they were handing in work. */
async function noSessionMessage(keep: boolean): Promise<string> {
  const s = await getSession();
  if (s.status === "unavailable") return keep ? "This did not go through. Your answer is still here: try again." : "This did not go through. Try again.";
  const ended = s.status === "blocked" || s.status === "expired";
  if (ended) return keep ? ACCESS_ENDED_KEEP_ANSWER : ACCESS_ENDED;
  return keep ? SIGNED_OUT_KEEP_ANSWER : SIGNED_OUT;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Called every 10 seconds during playback. The client's numbers are not
 * trusted (progress-clamp.ts): the position is bounded by the lecture length
 * from media_assets (when known) and, when the optional `progress.updated_at`
 * column exists, by the wall time since the last ping; completion is decided
 * here and never undone by a later ping. The lesson must be visible to the
 * caller (lessons RLS), so progress cannot be written for lessons they cannot
 * open. Every lookup degrades gracefully when a table or column is missing.
 */
/**
 * Progress is written with the service role once the server has checked and
 * clamped it, so the student's own REST access to `progress` can be removed.
 * Falls back to the student's client where the service role isn't set.
 */
function progressWriter(fallback: Awaited<ReturnType<typeof createClient>>) {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) return createAdminClient();
  } catch {
    // fall through
  }
  return fallback;
}

export async function pingProgress(
  lessonId: string,
  watchedSeconds: number,
  durationSeconds: number,
): Promise<{ ok: boolean; retry?: boolean; completed?: boolean }> {
  const profile = await requireSession();
  // Signed out (or signed in elsewhere): the browser keeps the save for later.
  if (!profile) return { ok: false, retry: true };
  if (typeof lessonId !== "string" || !UUID_RE.test(lessonId)) return { ok: false, retry: false };

  const supabase = await createClient();

  const readPrev = async () => {
    const withTime = await supabase
      .from("progress")
      .select("watched_seconds, is_completed, updated_at")
      .eq("user_id", profile.id)
      .eq("lesson_id", lessonId)
      .maybeSingle();
    if (!withTime.error) {
      const r = withTime.data as { watched_seconds: number; is_completed: boolean; updated_at: string | null } | null;
      return { hasUpdatedAt: true, prev: r ? { watchedSeconds: Number(r.watched_seconds) || 0, isCompleted: Boolean(r.is_completed), updatedAt: r.updated_at } : null };
    }
    // progress.updated_at not migrated yet: read without it.
    const plain = await supabase
      .from("progress")
      .select("watched_seconds, is_completed")
      .eq("user_id", profile.id)
      .eq("lesson_id", lessonId)
      .maybeSingle();
    const r = plain.data as { watched_seconds: number; is_completed: boolean } | null;
    return { hasUpdatedAt: false, prev: r ? { watchedSeconds: Number(r.watched_seconds) || 0, isCompleted: Boolean(r.is_completed), updatedAt: null } : null };
  };

  const readDuration = async (): Promise<number | null> => {
    try {
      const { data } = await createAdminClient().from("media_assets").select("duration_seconds").eq("lesson_id", lessonId).maybeSingle();
      const d = Number(data?.duration_seconds);
      return Number.isFinite(d) && d > 0 ? d : null;
    } catch {
      return null;
    }
  };

  const [{ data: lesson, error: lessonErr }, { hasUpdatedAt, prev }, serverDuration] = await Promise.all([
    supabase.from("lessons").select("id").eq("id", lessonId).maybeSingle(),
    readPrev(),
    readDuration(),
  ]);
  // A failed lookup is worth retrying; a lesson this student cannot see is not.
  if (!lesson) return { ok: false, retry: isTransient(lessonErr) };

  const next = clampProgress({
    watchedSeconds: Number(watchedSeconds),
    clientDuration: Number(durationSeconds),
    serverDuration,
    prev,
    now: Date.now(),
  });

  // Written by the server after the clamp above (students cannot write
  // progress directly; see migrations_pending/2026_11_14_security.sql).
  const { error } = await withRetry(() =>
    progressWriter(supabase).from("progress").upsert(
      {
        user_id: profile.id,
        lesson_id: lessonId,
        watched_seconds: next.watchedSeconds,
        is_completed: next.isCompleted,
        ...(hasUpdatedAt ? { updated_at: new Date().toISOString() } : {}),
      },
      { onConflict: "user_id,lesson_id" },
    ),
  );
  if (error) console.error("pingProgress: progress write failed:", error.code, error.message);

  if (error) return { ok: false, retry: true };
  // Just crossed the line: the page refreshes so "Watched" and the ticks show at once.
  return next.isCompleted && !prev?.isCompleted ? { ok: true, completed: true } : { ok: true };
}

/**
 * Mark a lecture complete (the "Next lesson" button, or a completion the
 * browser or phone queued while offline: /api/save and /api/app/v1/save).
 * Sticky like pingProgress; keeps the stored resume position. Checks the
 * assignment rule and lecture access itself, so no door can skip them.
 */
export async function markLessonComplete(lessonId: string): Promise<{ ok: boolean; retry?: boolean; completed?: boolean }> {
  const profile = await requireSession();
  if (!profile) return { ok: false, retry: true };
  if (typeof lessonId !== "string" || !UUID_RE.test(lessonId)) return { ok: false, retry: false };
  const supabase = await createClient();
  const { data: lesson, error: lessonErr } = await supabase.from("lessons").select("id").eq("id", lessonId).maybeSingle();
  if (!lesson) return { ok: false, retry: isTransient(lessonErr) };
  // The same rules as the button: the assignment first (when the lecture needs
  // it), and only a lecture this student may watch (enrolment, cohort, published).
  // Readable is not enough: lessons RLS shows every published course's lessons.
  // A passing failure in either check is "try again later"; only a definite no drops the save.
  try {
    const block = await completionBlock(lessonId, profile.id);
    if (block === "retry") return { ok: false, retry: true };
    if (block !== "ok") return { ok: false, retry: false };
    const access = await canSaveLessonProgress(lessonId);
    if (!access.ok) return { ok: false, retry: access.retry === true };
  } catch (e) {
    console.error("markLessonComplete: check failed:", e instanceof Error ? e.message : e);
    return { ok: false, retry: true };
  }
  const { error } = await withRetry(() =>
    progressWriter(supabase).from("progress").upsert({ user_id: profile.id, lesson_id: lessonId, is_completed: true, updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" }),
  );
  if (error) console.error("markLessonComplete: progress write failed:", error.code, error.message);
  return error ? { ok: false, retry: true } : { ok: true, completed: true };
}

/**
 * The explicit "Complete and Continue" button. Distinct from the automatic
 * 90%-watched completion in pingProgress: this respects the student's own
 * judgment that they're done, rather than requiring a watch-time threshold,
 * and does the mark-complete + advance in a single click.
 */
export async function completeAndAdvance(
  lessonId: string,
  courseId: string,
  redirectTo: string,
): Promise<{ error: string } | void> {
  const profile = await requireSession();
  if (!profile) redirect("/login");
  if (typeof lessonId !== "string" || !UUID_RE.test(lessonId)) redirect("/courses");

  const ownLessonUrl = `/courses/${encodeURIComponent(courseId)}/lessons/${lessonId}`;
  // Same-site paths only (never another site).
  const next = safeInternalPath(redirectTo) ?? ownLessonUrl;

  // Server-side enforcement, not just a hidden button. Matches the
  // student-facing copy: a submission must exist to proceed, grading
  // (approval) is a separate, asynchronous admin workflow that shouldn't
  // stall the whole cohort's progress on review turnaround.
  // (src/lib/course/complete.ts, shared with the mobile app.)
  const block = await completionBlock(lessonId, profile.id);
  // A lesson this student cannot see (RLS) is never marked complete.
  if (block === "not_found") redirect("/courses");
  if (block === "needs_submission") redirect(ownLessonUrl);
  if (block === "retry") return { error: "Couldn't save. Try again." };

  // Previously the result was ignored and the student moved on even when the
  // write failed, so the lecture silently stayed "not done".
  const saved = await markLessonComplete(lessonId);
  if (!saved.ok) return { error: "Couldn't save. Try again." };
  redirect(next);
}

export type SubmissionResult = { error: string | null; /** What seems to name a patient: refused until the student says it is a false alarm. */ patient?: PatientDetail[] };

/**
 * Said when the submission changed between reading it and writing it (graded
 * in the meantime, or taken back in another tab). Nothing was written.
 */
const CHANGED = "This submission changed in the meantime. Reload the page and try again.";
/** Postgres unique violation: submissions has one row per (assignment, student). */
const DUPLICATE = "23505";
/** Logged (never shown to students) when a write needs the pending SQL step. */
const NEEDS_SQL_LOG = "a hand-in needs the database step 2026_12_13_lecture_tasks.sql";

type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * One student's single submission row for an assignment, written safely when
 * two saves arrive at once:
 *  - a new row is inserted; if another save inserted it first (unique
 *    assignment_id + user_id), this save becomes an update of that row;
 *  - an existing row is updated only while its status is still one of
 *    `editable`, so a review given in the meantime is never undone.
 * Answers the row id, or `changed` when 0 rows matched.
 */
async function writeOwnSubmission(
  db: Db,
  assignmentId: string,
  userId: string,
  existingId: string | null,
  values: Record<string, unknown>,
  editable: string[],
  dupEditable: string[],
  /** Extra "still as I read it" checks for an existing row (resend_count), so only one of two parallel changes wins. */
  unchanged: Record<string, unknown> = {},
): Promise<{ id: string | null; changed?: boolean; error?: unknown }> {
  const update = async (byId: string | null, statuses: string[]) => {
    if (!statuses.length) return { id: null, changed: true };
    let q = db.from("submissions").update(values);
    q = byId ? q.eq("id", byId) : q.eq("assignment_id", assignmentId).eq("user_id", userId);
    // Always this student's own row, even with the server key.
    q = q.eq("user_id", userId).in("status", statuses);
    if (byId) for (const [col, v] of Object.entries(unchanged)) q = q.eq(col, v);
    const r = await q.select("id");
    if (r.error) return { id: null, error: r.error };
    const row = (r.data ?? [])[0] as { id: string } | undefined;
    return row ? { id: row.id } : { id: null, changed: true };
  };
  if (existingId) return update(existingId, editable);
  const ins = await db.from("submissions").insert({ assignment_id: assignmentId, user_id: userId, ...values }).select("id").maybeSingle();
  if (!ins.error && ins.data) return { id: (ins.data as { id: string }).id };
  if (ins.error && (ins.error as { code?: string }).code === DUPLICATE) return update(null, dupEditable);
  return { id: null, error: ins.error ?? "no row" };
}

/** The task as the send rules need it. */
type GateTask = {
  id: string;
  lessonId: string;
  kind: TaskKind;
  parts: CustomPart[];
  allows: CustomPart[];
  dueAt: string | null;
  allowLate: boolean;
  settings: TaskSettings;
};

type Gate =
  | { profile: null; task: null; db: null }
  | { profile: NonNullable<Awaited<ReturnType<typeof requireSession>>>; task: null; db: null }
  | { profile: NonNullable<Awaited<ReturnType<typeof requireSession>>>; task: GateTask; db: Db };

/**
 * May the caller send work to this task? Signed in; the task is published
 * and its course published (admins may preview drafts); its lecture is not
 * hidden; and the lecture gate (`mayOpenCourseContent`: cohorts, grants,
 * enrolment, lectures-only; it also refuses another cohort's lecture) lets them watch it. Only after that is the task
 * read and written with the server key (the table rules still ask for an
 * enrolment row that students in a cohort often lack).
 */
async function assertCanSubmit(assignmentId: string): Promise<Gate> {
  const profile = await requireSession();
  if (!profile) return { profile: null, task: null, db: null };
  if (typeof assignmentId !== "string" || !assignmentId || assignmentId.length > 64) return { profile, task: null, db: null };

  const db = await taskDb();
  const { data } = await db
    .from("assignments")
    .select("id, lesson_id, submission_type, due_at, allow_late, is_published, lessons(id, status, course_id, courses(is_published))")
    .eq("id", assignmentId)
    .maybeSingle();
  if (!data) return { profile, task: null, db: null };
  const a = data as unknown as {
    id: string;
    lesson_id?: string | null;
    submission_type?: string | null;
    due_at?: string | null;
    allow_late?: boolean | null;
    is_published?: boolean | null;
    lessons?: unknown;
  };
  type L = { id?: string; status?: string | null; course_id?: string | null; courses?: { is_published?: boolean } | { is_published?: boolean }[] | null };
  const lesson = (Array.isArray(a.lessons) ? a.lessons[0] : a.lessons) as L | null | undefined;
  const course = lesson ? (Array.isArray(lesson.courses) ? lesson.courses[0] : lesson.courses) : null;
  const lessonId = a.lesson_id ?? lesson?.id ?? "";

  if (profile.role !== "admin") {
    // A hidden lecture does not exist for a student; a live one is locked (as loadLecture).
    if (!a.is_published || !course?.is_published || lesson?.status === "hidden" || lesson?.status === "live" || !lessonId) return { profile, task: null, db: null };
    const may = await mayOpenCourseContent(profile, { courseId: lesson?.course_id ?? "", coursePublished: true, lessonId, lessonStatus: lesson?.status ?? null });
    if (may !== true) return { profile, task: null, db: null };
  }

  const { kind, parts } = kindOf(a.submission_type);
  const settings = (await readTaskSettings(db, [a.id])).get(a.id) ?? { ...DEFAULT_TASK_SETTINGS };
  return {
    profile,
    db,
    task: { id: a.id, lessonId, kind, parts, allows: allowsFor(kind, parts), dueAt: a.due_at ?? null, allowLate: a.allow_late !== false, settings },
  };
}

/** The student's row, as the send rules need it. */
type Existing = { id: string; status: string; resends: number; /** resend_count exists (the SQL step ran) and was read as `resends`. */ counted: boolean; /** The raw value read, for the "unchanged" check. */ rawCount: number | null };

async function readExisting(db: Db, assignmentId: string, userId: string): Promise<Existing | null> {
  const withCount = await db.from("submissions").select("id, status, resend_count").eq("assignment_id", assignmentId).eq("user_id", userId).maybeSingle();
  if (!withCount.error) {
    const r = withCount.data as { id: string; status: string; resend_count?: number | null } | null;
    if (!r) return null;
    const raw = r.resend_count === undefined ? null : r.resend_count;
    return { id: r.id, status: r.status, resends: Math.max(0, Number(raw) || 0), counted: r.resend_count !== undefined, rawCount: raw };
  }
  const plain = await db.from("submissions").select("id, status").eq("assignment_id", assignmentId).eq("user_id", userId).maybeSingle();
  const r = plain.data as { id: string; status: string } | null;
  return r ? { id: r.id, status: r.status, resends: 0, counted: false, rawCount: null } : null;
}

/**
 * Columns that exist only after the SQL step (link_url, link_key,
 * link_handle, resend_count). Written separately so a database without them
 * keeps every hand-in working.
 */
async function writeExtras(db: Db, id: string, userId: string, extras: Record<string, unknown>) {
  if (!Object.keys(extras).length) return;
  const { error } = await db.from("submissions").update(extras).eq("id", id).eq("user_id", userId);
  if (error && !isMissingColumn(error)) console.error("submission extras not saved:", error.code, error.message);
}

/**
 * Send (or change) the student's work under one set of rules
 * (src/lib/course/task.ts canSend): status, resubmission rule, due time.
 * Sets submitted_at and the late mark itself.
 */
async function sendOwn(
  gate: Extract<Gate, { task: GateTask }>,
  content: Record<string, unknown>,
  extras: Record<string, unknown> = {},
  status: "pending_review" | "approved" = "pending_review",
  /** Only change this existing row: never make a new one (a change that must not turn into a first send). */
  mustBe?: string,
): Promise<{ error: string | null; submissionId?: string; created?: boolean }> {
  const { profile, task, db } = gate;
  const existing = await readExisting(db, task.id, profile.id);
  if (mustBe && existing?.id !== mustBe) return { error: CHANGED };
  const rules = { kind: task.kind, resubmit: task.settings.resubmit, dueAt: task.dueAt, allowLate: task.allowLate };
  const check = canSend(rules, existing ? { status: existing.status, resends: existing.resends } : null);
  if (!check.ok) return { error: check.message };

  // A change of something already sent counts against "once" (a redo does
  // not). The count is written in the same update and the update only lands
  // while the count is still what was read, so of two parallel changes (or
  // quiz attempts) only one wins.
  const isChange = Boolean(existing && existing.status !== "redo");
  const counts = Boolean(existing && existing.counted && isChange);
  const values: Record<string, unknown> = {
    ...content,
    status,
    submitted_at: new Date().toISOString(),
    is_late: check.late,
    ...(counts ? { resend_count: existing!.resends + 1 } : {}),
  };
  const unchanged: Record<string, unknown> = counts ? { resend_count: existing!.rawCount ?? 0 } : {};
  // A first send that loses the race to another first send becomes a change of that row, if a change is allowed.
  // (Only when changes are free: under "once" or "never", or for a quiz, the second first send is told it was already sent.)
  const dupEditable = task.settings.resubmit === "until_accepted" && task.kind !== "quiz" && canSend(rules, { status: "pending_review", resends: 0 }).ok ? ["pending_review"] : [];
  const saved = await writeOwnSubmission(db, task.id, profile.id, existing?.id ?? null, values, existing ? [existing.status] : [], dupEditable, unchanged);
  if (saved.changed) {
    // Someone else's write landed first: answer with today's rule ("already sent", "already taken this quiz") when it now says no.
    const now = await readExisting(db, task.id, profile.id);
    const again = canSend(rules, now ? { status: now.status, resends: now.resends } : null);
    return { error: again.ok ? CHANGED : again.message };
  }
  if (saved.error || !saved.id) {
    if (isMissingColumn(saved.error)) {
      console.error(`sendOwn: ${NEEDS_SQL_LOG}:`, (saved.error as { message?: string })?.message);
      return { error: "Could not save your submission. Try again." };
    }
    console.error("sendOwn: write failed:", (saved.error as { code?: string })?.code, (saved.error as { message?: string })?.message);
    return { error: "Could not save your submission. Try again." };
  }
  await writeExtras(db, saved.id, profile.id, extras);
  // Sent for the first time, or again after "do it again": it waits for a check. A change of what waits already tells nobody.
  if (status === "pending_review" && !isChange && profile.role === "student") tellAdminsWaiting(createAdminClient() as unknown as ClinicDb, { kind: "tasks_sent", userId: profile.id, what: "task" });
  return { error: null, submissionId: saved.id, created: !existing };
}

const NOT_FOR_TEXT_QUIZ = "This task is a quiz. Open it on the website, or update the app, to answer it.";

/** How many links one student can have the server follow in a minute (website and app together). */
const LINK_LOOKUPS_PER_MINUTE = 6;

/** Check a link for this task and send it. */
async function sendLink(gate: Extract<Gate, { task: GateTask }>, raw: string): Promise<SubmissionResult> {
  const linkKind = gate.task.kind === "linkedin" ? "linkedin" : "link";
  const checked = checkPostLink(raw, linkKind);
  if (!checked.ok) return { error: checked.message };
  let link = { url: checked.url, key: checked.key, handle: checked.handle };
  // A short link, or a LinkedIn address the reader does not know: follow it (docs/course/LINK_CHECKING.md).
  // A clear post link never waits for the network, and a slow or closed LinkedIn never refuses the hand-in:
  // the link is then kept as pasted and the reviewer sees "Link not checked".
  // The server visits LinkedIn only when the owner has switched it on (LINKEDIN_FOLLOW_LINKS, off by default).
  if (linkKind === "linkedin" && !checked.checked && linkFollowingOn()) {
    // First the cheap question: may this student still send at all? (sendOwn asks again when it writes.)
    const { profile, task, db } = gate;
    const existing = await readExisting(db, task.id, profile.id);
    const may = canSend({ kind: task.kind, resubmit: task.settings.resubmit, dueAt: task.dueAt, allowLate: task.allowLate }, existing ? { status: existing.status, resends: existing.resends } : null);
    if (!may.ok) return { error: may.message };
    // A few lookups a minute for each student. Past that (or when the counter cannot be read) the link is
    // simply kept as pasted: the limit never refuses a hand-in, it only stops the server being used to send requests.
    if (await rateLimit(`task-link-lookup:${profile.id}`, LINK_LOOKUPS_PER_MINUTE)) {
      const found = await resolvePostLink(checked.url);
      if (found.outcome === "post") link = { url: found.url, key: found.key, handle: found.handle };
    }
  }
  const r = await sendOwn(gate, { text_content: link.url }, { link_url: link.url, link_key: link.key, link_handle: link.handle });
  return { error: r.error };
}

/**
 * Typed work (the website form and the app's /text route). For a link task
 * the text is the pasted link: older app builds show a text box for those
 * (their submissionType is "text"), so the link is checked here the same way.
 */
export async function submitTextAssignment(
  assignmentId: string,
  _prevState: SubmissionResult,
  formData: FormData,
): Promise<SubmissionResult> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(true) };
  if (!gate.task) return { error: "Not authorized." };

  const textContent = String(formData.get("textContent") ?? "").trim();
  if (!textContent) return { error: "Write a response before submitting." };
  if (textContent.length > 50_000) return { error: "This is too long." };

  const { task } = gate;
  if (task.kind === "quiz") return { error: NOT_FOR_TEXT_QUIZ };
  if (task.kind === "linkedin" || task.kind === "link") return sendLink(gate, textContent);
  if (task.kind === "custom") {
    const canLink = task.allows.includes("link");
    const canText = task.allows.includes("text");
    if (canLink && (!canText || looksLikeOnlyLink(textContent))) return sendLink(gate, textContent);
    if (!canText) return { error: "This task takes a file. Upload it instead." };
  }
  if (task.kind === "text" || task.kind === "custom") {
    const problem = wordProblem(textContent, task.settings);
    if (problem) return { error: problem };
  }
  // A patient is never named in an assignment. The words themselves are not logged.
  const patient = formData.get("falseAlarm") ? [] : findPatientDetailsBy(gate.profile.name, textContent);
  if (patient.length) return { error: patientDetailsMessage(patient), patient };
  const r = await sendOwn(gate, { text_content: textContent });
  return { error: r.error };
}

/** A post link for a LinkedIn, external link or custom (with link) task. */
export async function submitLinkAssignment(assignmentId: string, link: string): Promise<SubmissionResult> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(true) };
  if (!gate.task) return { error: "Not authorized." };
  if (!gate.task.allows.includes("link")) return { error: "This task does not take a link." };
  return sendLink(gate, String(link ?? ""));
}

export type QuizSubmitResult = {
  error: string | null;
  /** Marked on the server. `marks` is null when the task has no marks. */
  result?: { right: number; total: number; marks: number | null };
};

/**
 * Answers to a task quiz. Marked here (the key never leaves the server before
 * this), saved as accepted with the marks.
 */
export async function submitQuizAssignment(assignmentId: string, picks: unknown): Promise<QuizSubmitResult> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(true) };
  if (!gate.task) return { error: "Not authorized." };
  if (gate.task.kind !== "quiz") return { error: "This task is not a quiz." };
  const key = await readQuizKey(gate.db, gate.task.id);
  if (!key || !key.length) return { error: "This quiz is not ready yet." };
  const checked = checkPicks(key, picks);
  if (!checked.ok) return { error: checked.error };
  const mark = markQuiz(key, checked.picks, gate.task.settings.maxMarks);
  const r = await sendOwn(gate, { quiz_answers: { picks: checked.picks, right: mark.right, total: mark.total }, score: mark.marks, text_content: null }, {}, "approved");
  if (r.error) return { error: r.error };
  return { error: null, result: mark };
}

export type SignedSubmissionUploadResult =
  | { ok: true; path: string; token: string }
  | { ok: false; error: string };

/** Kinds that take files: file, custom with file ticked; old text tasks keep taking them. */
function takesFiles(task: GateTask): string | null {
  if (task.kind === "quiz") return NOT_FOR_TEXT_QUIZ;
  if (task.kind === "linkedin" || task.kind === "link") return "This task takes a link to your post, not a file.";
  if (task.kind === "custom" && !task.allows.includes("file")) return "This task does not take a file.";
  return null;
}

/** When the newest try of a hand-in began (the last "Do it again"), or null for a first try. */
async function newestTry(submissionId: string): Promise<string | null> {
  const admin = createAdminClient();
  const r = await admin.from("submissions").select("status, redo_count, reviewed_at").eq("id", submissionId).maybeSingle();
  const row = r.error ? null : (r.data as { status?: string; redo_count?: number | null; reviewed_at?: string | null } | null);
  if (!row || !(Number(row.redo_count) > 0)) return null;
  return tryBegan({ status: row.status, redoCount: Number(row.redo_count), reviewedAt: row.reviewed_at ?? null }, (await readDecisions(admin, [submissionId])).get(submissionId));
}

export async function prepareSubmissionUpload(
  assignmentId: string,
  fileName: string,
): Promise<SignedSubmissionUploadResult> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { ok: false, error: await noSessionMessage(true) };
  if (!gate.task) return { ok: false, error: "Not authorized." };
  const wrongKind = takesFiles(gate.task);
  if (wrongKind) return { ok: false, error: wrongKind };
  const profile = gate.profile;

  // Only formats with a working student path are accepted (registry).
  const ext = getExtension(fileName);
  if (!SUBMISSION_ATTACH_EXTENSIONS[ext]) {
    return {
      ok: false,
      error: `"${fileName}" isn't an accepted file type for this submission.`,
    };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return {
      ok: false,
      error: "SUPABASE_SERVICE_ROLE_KEY isn't set in this deployment yet, so uploads can't be authorized.",
    };
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${assignmentId}/${profile.id}/${Date.now()}-${safeName}`;

  const { data, error } = await admin.storage.from("submissions").createSignedUploadUrl(path);
  if (error || !data) {
    return { ok: false, error: error?.message ?? "Could not prepare the upload." };
  }

  return { ok: true, path: data.path, token: data.token };
}

export type SubmissionWithFilesResult = { error: string | null };

const FILES_NOT_CHECKED = "Your files could not be checked just now. They are kept. Try again in a moment.";

/**
 * Submit an assignment with an optional note and a set of uploaded files.
 * One submission per student per assignment; it can be changed while the
 * task rules allow (sent and not yet accepted, or asked to do it again).
 * Returns the created/updated submission id.
 *
 * `edit` (the website's "Change what you sent"): work that waits for review is
 * changed in place. `keep` lists the ids of the sent files that stay; the
 * others go only after the new hand-in is saved, so a send that fails never
 * loses what was handed in. Without `edit` (the app), files are only added.
 */
export async function submitWithFiles(
  assignmentId: string,
  note: string,
  filePaths: { path: string; name: string }[],
  edit?: { keep: string[] },
): Promise<SubmissionWithFilesResult & { submissionId?: string }> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(true) };
  if (!gate.task) return { error: "Not authorized." };
  const wrongKind = takesFiles(gate.task);
  if (wrongKind) return { error: wrongKind };
  const profile = gate.profile;

  // Only files this student uploaded for this assignment (prepareSubmissionUpload
  // builds `<assignmentId>/<userId>/...`). Checked before anything is written.
  if (!Array.isArray(filePaths) || filePaths.length > 50) return { error: "Too many files." };
  if (edit && !Array.isArray(edit.keep)) return { error: CHANGED };
  const files: { path: string; name: string }[] = [];
  for (const f of filePaths) {
    if (!f || !isOwnSubmissionPath(f.path, assignmentId, profile.id)) {
      return { error: "One of the files isn't part of your upload. Remove it and try again." };
    }
    files.push({ path: f.path, name: String(f.name ?? "").slice(0, 255) || "file" });
  }

  // Every file must have landed before anything is written, so a hand-in is
  // never saved with a file that is not there (or half of its files).
  // Storage not answering is not a missing file: the uploads are kept and the same send can be tried again.
  const sizes = new Map<string, number>();
  for (const f of files) {
    const found = await checkObject("submissions", f.path);
    if (found.state === "unknown") return { error: FILES_NOT_CHECKED };
    if (found.state === "missing") return { error: `"${f.name}" did not finish uploading. Upload it again, then send.` };
    sizes.set(f.path, found.size);
  }

  const admin = createAdminClient();
  const dropUploads = async () => {
    // Only this student's own uploads for this task (checked above).
    const own = files.map((f) => f.path).filter((p) => isOwnSubmissionPath(p, assignmentId, profile.id));
    if (!own.length) return;
    // Never a file a saved hand-in points at (the same send arriving twice: the first one saved it).
    const kept = await admin.from("submission_files").select("storage_path").in("storage_path", own);
    if (kept.error) return;
    const attached = new Set(((kept.data ?? []) as { storage_path: string }[]).map((r) => r.storage_path));
    const paths = own.filter((p) => !attached.has(p));
    if (!paths.length) return;
    const removed = await admin.storage.from("submissions").remove(paths);
    if (removed.error) console.error("submitWithFiles: uploads not removed:", removed.error.message);
  };
  /** Which of these files this hand-in already has (the same send arriving a second time). */
  const attachedTo = async (submissionId: string): Promise<Set<string> | null> => {
    if (!files.length) return new Set();
    const r = await admin.from("submission_files").select("storage_path").eq("submission_id", submissionId).in("storage_path", files.map((f) => f.path));
    return r.error ? null : new Set(((r.data ?? []) as { storage_path: string }[]).map((x) => x.storage_path));
  };
  const allAttached = async (submissionId: string) => {
    const have = await attachedTo(submissionId);
    return Boolean(have && files.every((f) => have.has(f.path)));
  };
  const fileRows = (submissionId: string, list: { path: string; name: string }[] = files) =>
    list.map((f) => ({
      submission_id: submissionId,
      storage_path: f.path,
      original_name: f.name,
      format: f.name.split(".").pop()?.toLowerCase() ?? null,
      provider: "supabase",
      bucket: "submissions",
      status: "ready",
      size_bytes: sizes.get(f.path) ?? null,
    }));
  const NOT_SAVED = "Your files were not saved. Try again.";

  // A hand-in that already exists (a change, or after "Do it again"): the
  // file rows go in first (one statement), and the status flips last. If the
  // flip is refused, those rows and the uploads are taken away again, so the
  // hand-in stays exactly as it was.
  const existing = files.length || edit ? await readExisting(gate.db, assignmentId, profile.id) : null;
  // Asked to do a file task again: without a new file there is no new try.
  if (!files.length && !edit && gate.task.kind === "file" && (await readExisting(gate.db, assignmentId, profile.id))?.status === "redo") return { error: "Add a file before you send." };
  // An edit is of work that is still there and waiting: never a new hand-in without the files it meant to keep.
  if (edit && (!existing || existing.status === "redo")) {
    await dropUploads();
    return { error: CHANGED };
  }
  // Files of an earlier try ("Do it again") stay as they are and are no part of this one.
  const began = existing ? await newestTry(existing.id) : null;
  if (existing) {
    // The same send again (a double tap, or a retry after the answer was lost):
    // every file is already on this hand-in and it waits for review. Answer as
    // the first time. Nothing is written, and it does not count as a change.
    const have = await attachedTo(existing.id);
    if (files.length && have && existing.status === "pending_review" && files.every((f) => have.has(f.path))) return { error: null, submissionId: existing.id };
    const rules = { kind: gate.task.kind, resubmit: gate.task.settings.resubmit, dueAt: gate.task.dueAt, allowLate: gate.task.allowLate };
    const pre = canSend(rules, { status: existing.status, resends: existing.resends });
    if (!pre.ok) {
      if (edit) await dropUploads();
      return { error: pre.message };
    }
    // The sent files this edit takes out, listed before anything is written (a file another tab adds meanwhile stays).
    let leaving: { id: string; storage_path: string }[] = [];
    if (edit) {
      const before = await admin.from("submission_files").select("id, storage_path, created_at").eq("submission_id", existing.id);
      if (before.error) {
        await dropUploads();
        return { error: NOT_SAVED };
      }
      const old = splitTries((before.data ?? []) as { id: string; storage_path: string; created_at?: string | null }[], began).now.filter((r) => !files.some((f) => f.path === r.storage_path));
      leaving = old.filter((r) => !edit.keep.includes(r.id));
      if (!files.length && leaving.length === old.length) return { error: "Add a file before you send." };
    }
    const fresh = have ? files.filter((f) => !have.has(f.path)) : files;
    const ins = fresh.length ? await admin.from("submission_files").insert(fileRows(existing.id, fresh)).select("id") : { data: [], error: null };
    // The same send, at the same moment, attached them first (the one-file-once rule refused these rows).
    if (ins.error?.code === "23505" && (await allAttached(existing.id))) return { error: null, submissionId: existing.id };
    if (ins.error) {
      console.error("submitWithFiles: file rows not saved:", ins.error.code, ins.error.message);
      await dropUploads();
      return { error: NOT_SAVED };
    }
    const added = ((ins.data ?? []) as { id: string }[]).map((r) => r.id);
    // Taken back in another tab in the meantime: refused, never a new hand-in without its files.
    const sent = await sendOwn(gate, { note: (typeof note === "string" ? note.slice(0, 5000) : "") || null }, {}, "pending_review", existing.id);
    if (sent.error || !sent.submissionId) {
      if (added.length) await admin.from("submission_files").delete().in("id", added);
      await dropUploads();
      return { error: sent.error ?? "Could not save your submission." };
    }
    // Saved: only now do the files taken out go, rows first, then the stored files under this student's own prefix.
    if (leaving.length) {
      const gone = await admin.from("submission_files").delete().in("id", leaving.map((r) => r.id));
      if (gone.error) console.error("submitWithFiles: replaced files not removed:", gone.error.message);
      else {
        const own = leaving.map((r) => r.storage_path).filter((p) => isOwnSubmissionPath(p, assignmentId, profile.id));
        const removed = own.length ? await admin.storage.from("submissions").remove(own) : null;
        if (removed?.error) console.error("submitWithFiles: replaced files not removed from storage:", removed.error.message);
      }
    }
    return { error: null, submissionId: sent.submissionId };
  }

  // A first hand-in: the row is made, then all file rows in one insert; if
  // that fails the new row goes again.
  const sent = await sendOwn(gate, { note: (typeof note === "string" ? note.slice(0, 5000) : "") || null });
  if (sent.error || !sent.submissionId) {
    // Refused because the same send got there first: its files are that hand-in's files, so they stay.
    const other = files.length ? await readExisting(gate.db, assignmentId, profile.id) : null;
    if (other && (await allAttached(other.id))) return { error: null, submissionId: other.id };
    if (!other) await dropUploads();
    return { error: sent.error ?? "Could not save your submission." };
  }
  const submission = { id: sent.submissionId };
  if (!files.length) return { error: null, submissionId: submission.id };

  // Two of the same send at once land on one hand-in: only the files it does not have yet go in.
  const already = (await attachedTo(submission.id)) ?? new Set<string>();
  const toAdd = files.filter((f) => !already.has(f.path));
  if (!toAdd.length) return { error: null, submissionId: submission.id };
  const { error: filesErr } = await admin.from("submission_files").insert(fileRows(submission.id, toAdd));
  if (filesErr?.code === "23505" && (await allAttached(submission.id))) return { error: null, submissionId: submission.id };
  if (filesErr) {
    console.error("submitWithFiles: file rows not saved:", filesErr.code, filesErr.message);
    if (sent.created) await admin.from("submissions").delete().eq("id", submission.id).eq("user_id", profile.id).eq("status", "pending_review");
    await dropUploads();
    return { error: NOT_SAVED };
  }

  return { error: null, submissionId: submission.id };
}

/** Take back a second try: only what was sent after "Do it again" goes. */
async function backToRedo(admin: ReturnType<typeof createAdminClient>, id: string, assignmentId: string, userId: string, files: { id: string; storage_path: string }[]): Promise<{ error: string | null }> {
  const r = await admin.from("submissions").update({ status: "redo" }).eq("id", id).eq("user_id", userId).eq("status", "pending_review").select("id");
  if (r.error) return { error: "Could not take back your submission. Try again." };
  if (!(r.data ?? []).length) return { error: CHANGED };
  if (!files.length) return { error: null };
  const gone = await admin.from("submission_files").delete().in("id", files.map((f) => f.id));
  const own = files.map((f) => f.storage_path).filter((p) => isOwnSubmissionPath(p, assignmentId, userId));
  if (!gone.error && own.length) await admin.storage.from("submissions").remove(own);
  return { error: null };
}

/**
 * Unsubmit: clears the student's own sent work back to a blank state so they
 * can send again. Only while it waits for review, and only when the task
 * lets work be changed freely (taking back would otherwise skip the rule).
 * Never once the due time has passed on a task that takes no late work: it
 * could not be sent again. The app uses this; the website changes the work in
 * place instead (submitWithFiles with `edit`).
 */
export async function unsubmitAssignment(
  assignmentId: string,
): Promise<{ error: string | null }> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(false) };
  if (!gate.task) return { error: "Not authorized." };
  const { profile, task } = gate;

  const existing = await readExisting(gate.db, assignmentId, profile.id);
  if (!existing) return { error: "No submission to unsubmit." };
  if (existing.status !== "pending_review") {
    return { error: "This submission has been graded and can't be unsubmitted." };
  }
  if (task.kind === "quiz" || task.settings.resubmit !== "until_accepted") {
    return { error: "This task can't be taken back once sent." };
  }
  if (isClosed(task)) {
    return { error: "The due time has passed, so this can't be taken back. Your work is still handed in." };
  }

  const admin = createAdminClient();
  const began = await newestTry(existing.id);
  const { data: files } = await admin
    .from("submission_files")
    .select("id, storage_path, created_at")
    .eq("submission_id", existing.id);
  // Sent again after "Do it again": it goes back to that, with the note and everything of the earlier try still there.
  if (began) return backToRedo(admin, existing.id, assignmentId, profile.id, splitTries((files ?? []) as { id: string; storage_path: string; created_at?: string | null }[], began).now);
  // The row goes first, and only while it is still pending review: a grade
  // given a moment ago keeps its submission and files. The file rows follow
  // it (on delete cascade).
  const dropRow = () => admin.from("submissions").delete().eq("id", existing.id).eq("user_id", profile.id).eq("status", "pending_review").select("id");
  let gone = await dropRow();
  if (gone.error?.code === "23503") {
    // A database without the cascade: the file rows must go first.
    await admin.from("submission_files").delete().eq("submission_id", existing.id);
    gone = await dropRow();
  }
  if (gone.error) return { error: "Could not take back your submission. Try again." };
  if (!(gone.data ?? []).length) return { error: CHANGED };
  await admin.from("submission_files").delete().eq("submission_id", existing.id);
  // Stored files are removed only now that the row is gone, and only under
  // this student's own prefix (an older row could point at someone else's file).
  const ownPaths = (files ?? []).map((f) => f.storage_path as string).filter((p) => isOwnSubmissionPath(p, assignmentId, profile.id));
  if (ownPaths.length) {
    const removed = await admin.storage.from("submissions").remove(ownPaths);
    if (removed.error) console.error("unsubmit: stored files not removed:", removed.error.message);
  }

  return { error: null };
}

export async function submitAudioAssignment(
  assignmentId: string,
  audioPath: string,
): Promise<SubmissionResult> {
  const gate = await assertCanSubmit(assignmentId);
  if (!gate.profile) return { error: await noSessionMessage(true) };
  if (!gate.task) return { error: "Not authorized." };
  if (!isOwnSubmissionPath(audioPath, assignmentId, gate.profile.id)) return { error: "That recording isn't part of your upload." };
  const wrongKind = takesFiles(gate.task);
  if (wrongKind) return { error: wrongKind };

  const r = await sendOwn(gate, { audio_storage_path: audioPath });
  if (r.error === "Could not save your submission. Try again.") return { error: "Upload succeeded, but saving the submission failed." };
  return { error: r.error };
}

/**
 * For playing back a submitted recording: either the student listening to
 * their own submission, or an admin grading it. Uses the admin client
 * rather than relying on storage-path RLS, matching prepareSubmissionUpload
 * above: simpler to reason about than keeping a path convention and an RLS
 * policy in sync with each other.
 */
export async function getSubmissionAudioUrl(
  assignmentId: string,
  path: string,
): Promise<PlaybackResult> {
  const profile = await requireSession();
  if (!profile) return { ok: false, error: await noSessionMessage(false) };

  const supabase = await createClient();
  const { data: submission } = await supabase
    .from("submissions")
    .select("user_id")
    .eq("assignment_id", assignmentId)
    .eq("audio_storage_path", path)
    .single();

  if (!submission || (submission.user_id !== profile.id && profile.role !== "admin")) {
    return { ok: false, error: "Not authorized." };
  }
  // The path must sit under the submission owner's own prefix (rows written
  // before the prefix check could point anywhere in the bucket).
  if (!isOwnSubmissionPath(path, assignmentId, submission.user_id as string)) {
    return { ok: false, error: "Not authorized." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return {
      ok: false,
      error: "SUPABASE_SERVICE_ROLE_KEY isn't set in this deployment yet.",
    };
  }

  const { data, error } = await admin.storage.from("submissions").createSignedUrl(path, 60 * 15);
  if (error || !data) return { ok: false, error: "Could not load the recording." };

  return { ok: true, url: data.signedUrl, resumeSeconds: 0 };
}
