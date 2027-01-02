"use server";

import { adminSight } from "@/lib/people/sight";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { countWatched, guardedDelete } from "@/lib/admin/delete-guard";
import {
  signR2UploadUrl,
  headR2Object,
  createR2MultipartUpload,
  signR2UploadPartUrl,
  listR2UploadedParts,
  completeR2MultipartUpload,
  abortR2MultipartUpload,
  readR2Piece,
} from "@/lib/media/r2";
import { checkVideoFile, videoFileProblem } from "@/lib/media/video-check";
import { filesOfLectures, forgetUpload, noteArrived, noteSaved, noteUpload, removeFiles, retireFiles, touchUpload } from "@/lib/media/lecture-files";
import { cleanOpensAt, clearOpening, mayOpenNow, openForStudents, OPENING_WORDS, setOpening } from "@/lib/course/lecture-opening";
import { dropNext, preparingLectures, prepareAgain, prepStateOf, putNext, r2Reader, startPrep, switchToNext } from "@/lib/media/lecture-prep";
import { policyVersion } from "@/lib/legal-constants";
import { loadCourseCohorts } from "@/lib/cohorts/admin-data";
import { resolveRecordingShare, type RecordingShare } from "@/lib/cohorts/rules";
import { cleanTaskSetup, lectureIsOpen, startTaskDueClock, DUE_NOT_SET, QUIZ_NEEDS_QUESTIONS, type TaskSetup } from "@/lib/course/task-default";
import { readQuizKey, taskDb } from "@/lib/course/assignment";
import { kindOf } from "@/lib/course/task";
import { lessonWordsNow, sameWords, type LessonWords } from "@/lib/course/lesson-words";
import { CHANGED } from "@/lib/ops/seen";
import { loadLessonTask, saveLessonTask, type LessonTaskLoaded } from "./assignment-actions";
import { orderChanges, placeAtEndOfWeek, type Slot } from "./lecture-order-edit";
import { notifyTaskLive } from "@/lib/notify/tasks";

export type SignedUploadResult =
  | { ok: true; url: string; key: string }
  | { ok: false; error: string };

/** Upload messages the owner sees: plain words, no storage names, no codes. */
const UPLOAD_ERRORS = {
  notSetUp: "Video storage is not set up on this site yet. Tell your developer.",
  prepare: "Could not start the upload. Check your internet and press Try again.",
  notArrived: "The video did not finish uploading. Choose the file again.",
  notSaved: "The video uploaded, but it could not be saved to the lesson. Press Try again.",
  partsMissing: "Some of the video is still missing. Press Try again to carry on.",
  finish: "The video uploaded, but it could not be put together. Press Try again.",
  notChecked: "The video is up, but it could not be checked. Press Try again.",
  link: "Could not get the next part ready. Check your internet and press Try again.",
} as const;

/** How a new upload will travel: one request, or in parts that can resume. */
export type StartUploadResult =
  | { ok: true; mode: "single"; url: string; key: string }
  | { ok: true; mode: "parts"; key: string; uploadId: string; partSize: number; partCount: number }
  | { ok: false; error: string };

const MIB = 1024 * 1024;
/** Files from this size go in parts, so a dropped connection loses one part at most. */
const PARTS_FROM_BYTES = 32 * MIB;
const MIN_PART_BYTES = 16 * MIB;
/** Storage allows 10,000 parts; stay well under it. */
const MAX_PARTS = 9000;
/** Part links are signed in small batches, just before use, and expire fast. */
const MAX_SIGN_BATCH = 12;
const PART_LINK_SECONDS = 600;
const VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-matroska"]);

function planParts(size: number): { partSize: number; partCount: number } {
  const partSize = Math.max(MIN_PART_BYTES, Math.ceil(size / MAX_PARTS / MIB) * MIB);
  return { partSize, partCount: Math.ceil(size / partSize) };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A fresh upload key in this course's folder, or null for a bad course id. */
function sourceKey(courseId: string, fileName: string): string | null {
  if (!UUID_RE.test(courseId)) return null;
  let safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
  if (!safeName || safeName === "." || safeName === "..") safeName = "video";
  return `lessons/${courseId}/source/${crypto.randomUUID()}-${safeName}`;
}

/** An upload id as storage hands it out: printable, bounded. */
function isUploadId(id: unknown): id is string {
  return typeof id === "string" && id.length > 0 && id.length <= 1024 && /^[\x21-\x7e]+$/.test(id);
}

/** Enroll one student (by user id) in a course. Idempotent. */
export async function enrollStudent(
  courseId: string,
  userId: string,
): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    const supabase = await createClient();
    // The enrolment record carries the terms acceptance (timestamp + policy
    // version): the audit trail that makes the no-refund term defensible. On a
    // re-enrol it is only written once (first acceptance wins).
    const { data: existing } = await supabase
      .from("course_enrollments")
      .select("policy_acceptance_at")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .maybeSingle();
    const { error } = await supabase
      .from("course_enrollments")
      .upsert(
        {
          course_id: courseId,
          user_id: userId,
          ...(existing?.policy_acceptance_at
            ? {}
            : { policy_acceptance_at: new Date().toISOString(), policy_version: policyVersion() }),
        },
        { onConflict: "user_id,course_id" },
      );

    if (error) return { error: "The student was not added. Try again in a minute." };
    revalidatePath(`/admin/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "The student was not added. Try again in a minute." };
  }
}

/**
 * Enroll MANY students in one course (bulk). Idempotent; one upsert call.
 * The terms acceptance (timestamp + policy version) is only written for
 * students who don't already have it (first acceptance wins).
 */
export async function enrollStudents(
  courseId: string,
  userIds: string[],
): Promise<{ error: string | null; enrolled: number }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized.", enrolled: 0 };

    const ids = Array.from(new Set(userIds)).filter(Boolean);
    if (!ids.length) return { error: null, enrolled: 0 };

    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("course_enrollments")
      .select("user_id")
      .eq("course_id", courseId)
      .in("user_id", ids);
    const alreadyAccepted = new Set((existing ?? []).map((e) => e.user_id));
    const now = new Date().toISOString();
    const version = policyVersion();
    const rows = ids.map((userId) => ({
      course_id: courseId,
      user_id: userId,
      ...(alreadyAccepted.has(userId) ? {} : { policy_acceptance_at: now, policy_version: version }),
    }));

    const { error } = await supabase
      .from("course_enrollments")
      .upsert(rows, { onConflict: "user_id,course_id" });

    if (error) return { error: "Could not enroll the students.", enrolled: 0 };
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null, enrolled: ids.length };
  } catch {
    return { error: "Could not enroll the students.", enrolled: 0 };
  }
}

/** Remove one student from a course. */
export async function unenrollStudent(
  courseId: string,
  userId: string,
): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    // Admin deletes use the service-role client: the anon client's DELETE is
    // RLS-filtered to 0 rows while still returning 204 (no error), so the
    // change silently doesn't happen.
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("course_enrollments")
      .delete()
      .eq("course_id", courseId)
      .eq("user_id", userId)
      // course_enrollments has no id column (its key is user_id + course_id).
      .select("user_id");

    if (error || !data?.length) return { error: "Could not unenroll the student." };
    revalidatePath(`/admin/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "Could not unenroll the student." };
  }
}

/**
 * Called the moment a file is picked, before any lesson row exists: the
 * YouTube-style flow uploads first and fills in details while that
 * upload runs in the background. The path is keyed on a fresh random id
 * rather than a lesson id, since there is no lesson yet.
 */
export async function prepareVideoUpload(
  courseId: string,
  fileName: string,
  fileSize?: number,
): Promise<SignedUploadResult> {
  const me = await requireSuperAdmin();
  if (!me) return { ok: false, error: "Not authorized." };

  // Upload target is Cloudflare R2 (a pre-signed PUT), NOT Supabase Storage:
  // the Supabase Free-plan global 50MB file cap made large source uploads fail.
  // R2 has no such per-file cap, and R2 is the canonical video store anyway.
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };

  // The same look at name and size as an upload in parts. A page from before a new version sends no size.
  const problem = videoFileProblem(String(fileName ?? ""), fileSize ?? 1);
  if (problem) return { ok: false, error: problem };
  const key = sourceKey(courseId, fileName);
  if (!key) return { ok: false, error: UPLOAD_ERRORS.prepare };

  try {
    await noteUpload(createAdminClient(), { key, bucket, courseId, uploadId: null, fileName, size: fileSize ?? 0, by: me.id });
    const url = await signR2UploadUrl(bucket, key);
    return { ok: true, url, key };
  } catch {
    return { ok: false, error: UPLOAD_ERRORS.prepare };
  }
}

/**
 * Start a lecture upload. Small files get one short-lived link (as before);
 * large files start an upload in parts, so a dropped connection carries on
 * from the last finished part instead of from zero. Links for the parts are
 * signed later, a few at a time, by `signVideoUploadParts`.
 */
export async function startVideoUpload(
  courseId: string,
  fileName: string,
  fileSize: number,
  contentType: string,
): Promise<StartUploadResult> {
  const me = await requireSuperAdmin();
  if (!me) return { ok: false, error: "Not authorized." };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };
  if (!Number.isFinite(fileSize) || fileSize <= 0) return { ok: false, error: UPLOAD_ERRORS.prepare };
  const problem = videoFileProblem(String(fileName ?? ""), fileSize);
  if (problem) return { ok: false, error: problem };

  const key = sourceKey(courseId, String(fileName ?? ""));
  if (!key) return { ok: false, error: UPLOAD_ERRORS.prepare };
  try {
    const file = { key, bucket, courseId, fileName: String(fileName ?? ""), size: fileSize, by: me.id };
    if (fileSize < PARTS_FROM_BYTES) {
      await noteUpload(createAdminClient(), { ...file, uploadId: null });
      return { ok: true, mode: "single", url: await signR2UploadUrl(bucket, key), key };
    }
    const type = VIDEO_TYPES.has(contentType) ? contentType : undefined;
    const uploadId = await createR2MultipartUpload(bucket, key, type);
    await noteUpload(createAdminClient(), { ...file, uploadId });
    return { ok: true, mode: "parts", key, uploadId, ...planParts(fileSize) };
  } catch {
    return { ok: false, error: UPLOAD_ERRORS.prepare };
  }
}

/** Sign short-lived links for a few parts of an upload this course started. */
export async function signVideoUploadParts(
  courseId: string,
  key: string,
  uploadId: string,
  partNumbers: number[],
): Promise<{ ok: true; urls: Record<number, string> } | { ok: false; error: string }> {
  if (!(await requireSuperAdmin())) return { ok: false, error: "Not authorized." };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };
  const nums = Array.isArray(partNumbers) ? Array.from(new Set(partNumbers)) : [];
  if (
    !isSourceKeyFor(courseId, key) ||
    !isUploadId(uploadId) ||
    nums.length === 0 ||
    nums.length > MAX_SIGN_BATCH ||
    !nums.every((n) => Number.isInteger(n) && n >= 1 && n <= 10000)
  ) {
    return { ok: false, error: UPLOAD_ERRORS.link };
  }
  try {
    const urls: Record<number, string> = {};
    for (const n of nums) urls[n] = await signR2UploadPartUrl(bucket, key, uploadId, n, PART_LINK_SECONDS);
    await touchUpload(createAdminClient(), key);
    return { ok: true, urls };
  } catch {
    return { ok: false, error: UPLOAD_ERRORS.link };
  }
}

/** Which parts are already stored, so a retry carries on where it stopped. */
export async function listVideoUploadParts(
  courseId: string,
  key: string,
  uploadId: string,
): Promise<{ ok: true; parts: number[] } | { ok: false; error: string }> {
  if (!(await requireSuperAdmin())) return { ok: false, error: "Not authorized." };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };
  if (!isSourceKeyFor(courseId, key) || !isUploadId(uploadId)) return { ok: false, error: UPLOAD_ERRORS.link };
  try {
    const parts = await listR2UploadedParts(bucket, key, uploadId);
    return { ok: true, parts: parts.map((p) => p.partNumber) };
  } catch {
    return { ok: false, error: UPLOAD_ERRORS.link };
  }
}

/** Join every part into the final file, once all of them are stored. */
export async function finishVideoUpload(
  courseId: string,
  key: string,
  uploadId: string,
  partCount: number,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await requireSuperAdmin())) return { ok: false, error: "Not authorized." };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };
  if (!isSourceKeyFor(courseId, key) || !isUploadId(uploadId) || !Number.isInteger(partCount) || partCount < 1 || partCount > 10000) {
    return { ok: false, error: UPLOAD_ERRORS.finish };
  }
  try {
    const stored = await listR2UploadedParts(bucket, key, uploadId);
      const byNumber = new Map(stored.map((p) => [p.partNumber, p]));
    const parts = [];
    for (let n = 1; n <= partCount; n++) {
      const p = byNumber.get(n);
      if (!p) return { ok: false, error: UPLOAD_ERRORS.partsMissing };
      parts.push({ partNumber: n, etag: p.etag });
    }
    await completeR2MultipartUpload(bucket, key, uploadId, parts);
    await noteArrived(createAdminClient(), key);
    const arrived = await arrivedVideo(bucket, key);
    return arrived.ok ? { ok: true } : { ok: false, error: arrived.error };
  } catch {
    return { ok: false, error: UPLOAD_ERRORS.finish };
  }
}

/**
 * What really arrived, measured on the server: within the limit, whole, and a video inside. What the phone or browser
 * said about it before does not count: some phones name a wrong size for a good file. A file that can never play leaves the storage at once.
 */
async function arrivedVideo(bucket: string, key: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const size = await headR2Object(bucket, key);
  if (size === null) return { ok: false, error: UPLOAD_ERRORS.notArrived };
  const admin = createAdminClient();
  let unread = false;
  const found = await checkVideoFile(key, size, async (at, length) => {
    try {
      return await readR2Piece(bucket, key, at, Math.min(length, size - at));
    } catch (e) {
      unread = true;
      throw e;
    }
  });
  if (found.verdict === "refuse") {
    await removeFiles(admin, [{ bucket, key }]);
    return { ok: false, error: found.words ?? UPLOAD_ERRORS.notArrived };
  }
  return unread ? { ok: false, error: UPLOAD_ERRORS.notChecked } : { ok: true };
}

/**
 * Is the finished file in storage? Used when a retry cannot list the stored
 * parts: either the join already worked (reply lost) or the unfinished upload
 * is gone and the client should start the same file afresh.
 */
export async function videoUploadArrived(
  courseId: string,
  key: string,
): Promise<{ ok: true; exists: boolean } | { ok: false; error: string }> {
  if (!(await requireSuperAdmin())) return { ok: false, error: "Not authorized." };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) return { ok: false, error: UPLOAD_ERRORS.notSetUp };
  if (!isSourceKeyFor(courseId, key)) return { ok: false, error: UPLOAD_ERRORS.link };
  return { ok: true, exists: (await headR2Object(bucket, key)) !== null };
}

/** Abandon an upload in parts (Cancel, or a new file picked). Best effort. */
export async function cancelVideoUpload(courseId: string, key: string, uploadId: string): Promise<{ ok: boolean }> {
  if (!(await requireSuperAdmin())) return { ok: false };
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket || !isSourceKeyFor(courseId, key) || !isUploadId(uploadId)) return { ok: false };
  try {
    await abortR2MultipartUpload(bucket, key, uploadId);
    await forgetUpload(createAdminClient(), key);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/**
 * `notice` says who can see the new lecture ("Uploaded for Cohort 2 only.").
 * `lessonId` and `lessonStatus` let the form say plainly whether students can
 * watch it now, and offer one tap to unlock it.
 */
export type CreateLessonState = {
  error: string | null;
  notice?: string | null;
  lessonId?: string | null;
  lessonStatus?: "hidden" | "live" | "unlocked" | null;
  /** It opens by itself at this time. */
  opensAt?: string | null;
  /** Admin-only line about the task (saved in part, or the database step is missing). */
  taskNotice?: string | null;
  /** The task's extra settings wait for the database step. */
  taskNeedsDbStep?: boolean;
};

/** The "Task for students" block arrives as one JSON field. Missing: no task (older callers). */
function taskFromForm(formData: FormData): TaskSetup | null {
  const raw = formData.get("task");
  if (typeof raw !== "string" || !raw) return null;
  try {
    return JSON.parse(raw) as TaskSetup;
  } catch {
    return null;
  }
}

type Db = Awaited<ReturnType<typeof createClient>>;

/** The course's lectures as places (week, number), or null when they could not be read. */
async function lessonSlots(supabase: Db, courseId: string): Promise<Slot[] | null> {
  const { data, error } = await supabase.from("lessons").select("id, week, order_index").eq("course_id", courseId);
  if (error || !data) return null;
  return data.map((r) => ({ id: String(r.id), week: Number(r.week) || 1, order: Number(r.order_index) || 0 }));
}

/** Write the new numbers of lectures that moved to make room. Best effort: a miss leaves the order close, never a lecture lost. */
async function writeSlots(supabase: Db, courseId: string, changes: readonly Slot[]): Promise<void> {
  await Promise.all(changes.map((c) => supabase.from("lessons").update({ week: c.week, order_index: c.order }).eq("id", c.id).eq("course_id", courseId)));
}

const NEW_LECTURE = "__new__";

export async function createLessonWithVideo(
  courseId: string,
  _prevState: CreateLessonState,
  formData: FormData,
): Promise<CreateLessonState> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const orderIndexRaw = Number(formData.get("orderIndex") ?? 0);
  const weekRaw = Number(formData.get("week") ?? 1);
  const videoPath = String(formData.get("videoPath") ?? "").trim();

  if (!title) return { error: "Title is required." };
  if (!videoPath) return { error: "Upload a video before creating the lesson." };

  // When students can watch it. An older form or app says nothing: the database's own default stands.
  const when = String(formData.get("opens") ?? "");
  const opening = when === "at" ? cleanOpensAt(String(formData.get("opensAt") ?? "")) : null;
  if (opening && !opening.ok) return { error: opening.error };
  // Never open at once: its qualities are made first (src/lib/course/lecture-opening.ts). "Now" waits for them.
  const firstStatus = when === "now" || when === "at" || when === "hidden" ? "hidden" : "live";

  // The task is checked before anything is written, so a mistake in it never
  // leaves a lesson saved without the task the admin asked for.
  const taskSetup = taskFromForm(formData);
  const taskCheck = taskSetup ? cleanTaskSetup(taskSetup) : null;
  if (taskCheck && !taskCheck.ok) return { error: taskCheck.error };
  const lockWatched = Boolean(taskCheck?.ok && taskCheck.task.on && taskCheck.task.lockWatched);

  // Cohorts: the admin says which cohort this recording is for (or all of
  // them). Checked here against this course's running cohorts, before any
  // row is written. Without the cohort tables, nothing is shared (old rules).
  const courseCohorts = await loadCourseCohorts(courseId);
  const share: RecordingShare = courseCohorts.ready
    ? resolveRecordingShare(String(formData.get("shareWith") ?? ""), courseCohorts.cohorts)
    : { ok: true, cohortIds: [], notice: "Lesson added." };
  if (!share.ok) return { error: share.error };

  // Verify the bytes actually landed before saving a lesson that points at
  // them. The client's upload success callback is never trusted: a dropped or
  // network-failed upload leaves a path with no object, and a lesson pointing
  // at it can never play. Mirrors attachVideoToLesson: only write a playable
  // path, and never create a row that points at nothing. The source now lives
  // in R2 (pre-signed PUT), so we HEAD the R2 object.
  const bucket = process.env.R2_BUCKET_NAME ?? "";
  if (!bucket) return { error: UPLOAD_ERRORS.notSetUp };
  if (!isSourceKeyFor(courseId, videoPath)) return { error: UPLOAD_ERRORS.notArrived };

  const supabase = await createClient();
  // Sent twice (the first answer was lost, or the app was closed in between): the lecture is there already.
  const { data: there } = await supabase.from("lessons").select("id").eq("course_id", courseId).eq("video_storage_path", videoPath).limit(1);
  const twice = (there as { id: string }[] | null)?.[0];
  if (twice) return { error: null, notice: "This lecture is already in the list.", lessonId: twice.id, lessonStatus: await readLessonStatus(twice.id) };
  const arrived = await arrivedVideo(bucket, videoPath);
  if (!arrived.ok) return { error: arrived.error };
  const week = Number.isFinite(weekRaw) && weekRaw >= 1 ? Math.round(weekRaw) : 1;
  // Last in its week, not last in the course: students play by number alone, so
  // a lecture added to an earlier week must get a number before the later weeks.
  const slots = await lessonSlots(supabase, courseId);
  const placed = slots ? placeAtEndOfWeek(slots, NEW_LECTURE, week) : null;
  const newOrder = placed?.find((s) => s.id === NEW_LECTURE)?.order;

  const { data: lesson, error: lessonError } = await supabase
    .from("lessons")
    .insert({
      course_id: courseId,
      title,
      description: description || null,
      order_index: newOrder ?? (Number.isFinite(orderIndexRaw) ? orderIndexRaw : 0),
      week,
      requires_assignment: lockWatched,
      video_storage_path: videoPath,
      video_provider: "r2",
      video_bucket: bucket,
      video_status: "ready", // object verified above
      status: firstStatus,
    })
    .select("id")
    .single();

  if (lessonError || !lesson) return { error: "Could not create the lesson." };
  if (slots && placed) await writeSlots(supabase, courseId, orderChanges(slots, placed.filter((s) => s.id !== NEW_LECTURE)));

  // Record the source object on media_assets so the stream proxy resolves it
  // as an R2 legacy single-file (provider=r2, master_playlist=null). publish-lecture
  // later upserts over this same row to promote it to HLS.
  const admin = createAdminClient();
  const { error: mediaError } = await admin
    .from("media_assets")
    .upsert(
      { lesson_id: lesson.id, provider: "r2", bucket, key_prefix: videoPath, master_playlist: null },
      { onConflict: "lesson_id" },
    );
  // Without this row its qualities would never be made: no half lecture is left behind.
  if (mediaError) {
    await admin.from("lessons").delete().eq("id", lesson.id);
    return { error: "Could not create the lesson." };
  }

  await startPrep(admin, lesson.id, videoPath);
  await noteSaved(admin, { key: videoPath, bucket, courseId, lessonId: lesson.id });
  let openingNotice: string | null = null;
  let opensAt: string | null = null;
  if (opening?.ok) {
    openingNotice = (await setOpening(admin, lesson.id, opening.at, me.id)).error;
    if (!openingNotice) opensAt = opening.at;
  } else if (when === "now") {
    const answer = await mayOpenNow(admin, lesson.id, me.id);
    openingNotice = answer.open ? OPENING_WORDS.notSaved : answer.words;
    opensAt = answer.open ? null : answer.at;
  }

  // Share only with the cohort(s) picked above. Never with the others.
  if (share.cohortIds.length) {
    const { error: shareError } = await admin
      .from("lesson_cohorts")
      .upsert(share.cohortIds.map((cohort_id) => ({ lesson_id: lesson.id, cohort_id })), { onConflict: "lesson_id,cohort_id", ignoreDuplicates: true });
    if (shareError) {
      revalidatePath(`/admin/courses/${courseId}`);
      return { error: "The lesson was saved, but it isn't shared with the batch yet. Use Change on the lesson to share it." };
    }
  }

  let taskNotice: string | null = null;
  let taskNeedsDbStep = false;
  if (taskSetup && taskCheck?.ok && taskCheck.task.on) {
    const saved = await saveLessonTask(courseId, lesson.id, title, taskSetup);
    if (saved.error) {
      revalidatePath(`/admin/courses/${courseId}`);
      return {
        error: `Lesson and video were saved, but the task was not: ${saved.error} Use Edit on the lecture to set it up.`,
        notice: share.notice,
      };
    }
    taskNotice = saved.notice ?? null;
    taskNeedsDbStep = Boolean(saved.needsDbStep);
  }

  revalidatePath(`/admin/courses/${courseId}`);
  for (const id of share.cohortIds) revalidatePath(`/admin/cohorts/${id}`);
  return { error: null, notice: [share.notice, openingNotice].filter(Boolean).join(" ") || null, lessonId: lesson.id, lessonStatus: await readLessonStatus(lesson.id), opensAt, taskNotice, taskNeedsDbStep };
}

/**
 * What students see for a lesson right now, read back instead of guessing. A missing value
 * means unlocked (the lesson list treats it the same way); an unreadable one
 * is reported as unknown (null) so the form never claims something false.
 */
async function readLessonNow(lessonId: string): Promise<{ status: "hidden" | "live" | "unlocked"; path: string | null } | null> {
  const { data, error } = await createAdminClient().from("lessons").select("status, video_storage_path").eq("id", lessonId).maybeSingle();
  if (error || !data) return null;
  const l = data as { status?: unknown; video_storage_path?: string | null };
  return { status: l.status === "hidden" || l.status === "live" ? l.status : "unlocked", path: l.video_storage_path ?? null };
}

async function readLessonStatus(lessonId: string): Promise<"hidden" | "live" | "unlocked" | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("lessons").select("status").eq("id", lessonId).maybeSingle();
    if (error || !data) return null;
    const status = (data as { status?: unknown }).status;
    if (status === "hidden" || status === "live" || status === "unlocked") return status;
    return status == null ? "unlocked" : null;
  } catch {
    return null;
  }
}

export async function attachVideoToLesson(
  lessonId: string,
  courseId: string,
  path: string,
): Promise<{ error: string | null; /** What happens with the new video now. */ notice?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };

  // Verify the bytes actually landed (the source now lives in R2) before
  // marking the lesson playable.
  // A missing object changes nothing on the lesson: the old video (if any)
  // is still in place and still plays, so its status must stay as it was.
  // Marking it "failed" here used to show a broken lesson that still worked.
  const bucket = process.env.R2_BUCKET_NAME ?? "";
  if (!bucket) return { error: UPLOAD_ERRORS.notSetUp };
  if (!isSourceKeyFor(courseId, path)) return { error: UPLOAD_ERRORS.notArrived };
  const arrived = await arrivedVideo(bucket, path);
  if (!arrived.ok) return { error: arrived.error };
  const admin = createAdminClient();
  const now = await readLessonNow(lessonId);
  if (!now) return { error: UPLOAD_ERRORS.notSaved };
  // Saved already (its first answer was lost).
  if (now.path === path) return { error: null };
  const preparing = await preparingLectures(admin, [lessonId]);
  if (!preparing) return { error: UPLOAD_ERRORS.notSaved };

  // Students see something of it, or its old video plays: nothing changes for them until the new one is ready.
  if (now.status === "unlocked" || (now.path && !preparing.has(lessonId))) {
    if (!(await putNext(admin, lessonId, courseId, { key: path, bucket }, me.id))) return { error: UPLOAD_ERRORS.notSaved };
    revalidatePath(`/admin/courses/${courseId}`);
    return { error: null, notice: now.path ? "The new video is being prepared for some hours. Until then the old one stays. It changes by itself." : "The video is being prepared for some hours. Then students see it by itself." };
  }

  // Closed, and without a video that ever played: the new one simply takes the place.
  const before = await filesOfLectures(admin, [lessonId]);
  // Record the source object on media_assets (R2 legacy single-file) so the
  // stream proxy resolves it correctly; publish-lecture promotes it to HLS.
  // First this, then the lecture: Try again repeats both.
  const media = await admin
    .from("media_assets")
    .upsert(
      { lesson_id: lessonId, provider: "r2", bucket, key_prefix: path, master_playlist: null },
      { onConflict: "lesson_id" },
    );
  if (media.error) return { error: UPLOAD_ERRORS.notSaved };
  const { error } = await admin
    .from("lessons")
    .update({
      video_storage_path: path,
      video_provider: "r2",
      video_bucket: bucket,
      video_status: "ready",
    })
    .eq("id", lessonId);
  if (error) return { error: UPLOAD_ERRORS.notSaved };
  await startPrep(admin, lessonId, path);
  await noteSaved(admin, { key: path, bucket, courseId, lessonId });
  await retireFiles(admin, before, path);

  revalidatePath(`/admin/courses/${courseId}`);
  return { error: null };
}

/**
 * What he decides about a video that failed or takes too long, or that is ready:
 *  - open: open the lecture although its qualities do not exist
 *  - use: the new video takes the place of the old one now
 *  - retry: prepare it again
 *  - keep: the old video stays, the new one is thrown away
 */
export async function decideLectureVideo(lessonId: string, courseId: string, what: "open" | "use" | "retry" | "keep"): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin()) || typeof lessonId !== "string" || lessonId.length > 64) return { error: "Not authorized." };
    const admin = createAdminClient();
    const state = await prepStateOf(admin, lessonId);
    if (state === "unknown") return { error: OPENING_WORDS.notChecked };
    if (!state) return { error: "This video is ready already. Reload the page." };
    const early = "The video is still being prepared. Give it some hours.";
    if (what === "retry") {
      if (!state.late) return { error: early };
      if (!(await prepareAgain(admin, lessonId, state.kind))) return { error: "That did not work. Try again." };
    } else if (what === "open") {
      if (state.kind !== "new" || !state.late) return { error: early };
      const r = await openForStudents(admin, lessonId);
      if (r.result !== "opened") return { error: "Could not update the lesson." };
      await clearOpening(admin, lessonId);
      if (r.noDueTime) return { error: DUE_NOT_SET };
    } else {
      if (state.kind !== "next") return { error: "This video is ready already. Reload the page." };
      if (what === "keep") {
        if (!(await dropNext(admin, lessonId))) return { error: "That did not work. Try again." };
      } else {
        if (!state.ready && !state.late) return { error: early };
        const r = await switchToNext(admin, lessonId, { read: await r2Reader(), anyway: state.late });
        if (r === "not_ready") return { error: "The new video is not whole yet. Try again in some minutes." };
        if (r === "failed") return { error: "That did not work. Try again." };
      }
    }
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "That did not work. Try again." };
  }
}

/** Only a source key this course's upload step could have made. */
function isSourceKeyFor(courseId: string, key: string): boolean {
  if (typeof key !== "string" || !UUID_RE.test(courseId)) return false;
  const prefix = `lessons/${courseId}/source/`;
  if (!key.startsWith(prefix)) return false;
  const name = key.slice(prefix.length);
  return name !== "." && name !== ".." && /^[a-zA-Z0-9._-]+$/.test(name);
}

/** Open a lecture by itself at this time (it is hidden until then). */
export async function setLessonOpening(lessonId: string, courseId: string, at: string): Promise<{ error: string | null }> {
  try {
    const me = await requireSuperAdmin();
    if (!me || !UUID_RE.test(lessonId)) return { error: "Not authorized." };
    const clean = cleanOpensAt(at);
    if (!clean.ok) return { error: clean.error };
    const admin = createAdminClient();
    const saved = await setOpening(admin, lessonId, clean.at, me.id);
    if (saved.error) return { error: saved.error };
    // An open lecture is closed again: it opens at the time. "Coming soon" stays as it is.
    const { error } = await admin.from("lessons").update({ status: "hidden" }).eq("id", lessonId).eq("status", "unlocked");
    if (error) return { error: "Could not update the lesson." };
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "Could not update the lesson." };
  }
}

/** For the warning before a lecture is deleted: how many students have watched it. Null when it could not be read. */
export async function lessonWatchers(lessonId: string): Promise<number | null> {
  if (!(await requireSuperAdmin()) || !UUID_RE.test(lessonId)) return null;
  return countWatched(createAdminClient(), lessonId).catch(() => null);
}

/** `toldWatched`: how many watchers the warning named. With more than that by now, nothing is deleted and `watched` answers the new number. */
export async function deleteLesson(
  lessonId: string,
  courseId: string,
  toldWatched?: number,
): Promise<{ error: string | null; watched?: number }> {
  try {
    const me = await requireSuperAdmin();
    if (!me) return { error: "Not authorized." };

    // Admin deletes go through the service-role client. The anon client's
    // DELETE was RLS-filtered to 0 rows while still returning 204 (no error),
    // so the lesson silently "came back" on refresh. The admin client bypasses
    // RLS and actually deletes. The guard refuses while any student hand-in
    // sits under the lecture and records the delete.
    const r = await guardedDelete(createAdminClient(), "lecture", lessonId, {
      failed: "Could not delete the lesson.",
      actor: { id: me.id, email: me.email },
      details: { courseId },
      toldWatched: typeof toldWatched === "number" ? toldWatched : 0,
    });
    if (r.error) return r;

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "Could not delete the lesson." };
  }
}

/**
 * Set a lesson's go-live status (hidden | live | unlocked):
 *   - hidden   → students don't see the lesson row.
 *   - live     → students see the row but it's "yet to be live" (locked).
 *   - unlocked → students see + play it.
 */
export async function setLessonStatus(
  lessonId: string,
  courseId: string,
  status: "hidden" | "live" | "unlocked",
): Promise<{ error: string | null; /** Not open yet: it opens by itself when the video is ready. */ waits?: string }> {
  try {
    const me = await requireSuperAdmin();
    if (!me) return { error: "Not authorized." };

    if (status === "unlocked") {
      const answer = await mayOpenNow(createAdminClient(), lessonId, me.id);
      if (!answer.open) {
        if (!answer.at) return { error: answer.words };
        revalidatePath(`/admin/courses/${courseId}`);
        return { error: null, waits: answer.words };
      }
    }
    const supabase = await createClient();
    const { error } = await supabase.from("lessons").update({ status }).eq("id", lessonId);

    if (error) return { error: "Could not update the lesson." };
    await clearOpening(createAdminClient(), lessonId);
    // Closed again: whoever is watching is asked anew at once (other servers within a minute).
    if (status !== "unlocked") (await import("@/lib/media/stream-cache")).forgetStreamVerdicts([lessonId]);

    // A live task on a lecture that just opened: start its due clock if the
    // hours were waiting for this moment (students get the full time from
    // when they can watch), then tell its students (once per task).
    if (status === "unlocked") {
      const clock = await startTaskDueClock(await taskDb(), lessonId);
      // The notice waits until the due time is set (saving the task again sends it).
      if (clock.task?.published && !clock.error) await notifyTaskLive(clock.task.id).catch(() => undefined);
      if (clock.error) {
        revalidatePath(`/admin/courses/${courseId}`);
        revalidatePath(`/courses/${courseId}`);
        return { error: DUE_NOT_SET };
      }
    }

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "Could not update the lesson." };
  }
}

/**
 * Edit a lesson's title, notes and week, and its "Task for students" block,
 * without touching its video. The task is saved by saveLessonTask (off hides
 * it and keeps every hand-in; the kind is locked once work has been sent).
 * Leaving `task` out leaves the task as it is.
 */
export async function updateLesson(
  lessonId: string,
  courseId: string,
  fields: {
    title: string;
    description: string;
    week: number;
    task?: TaskSetup | null;
    /** What the form showed when it opened, and the task's mark. Left out: it saves as always. */
    seen?: LessonWords & { taskRev?: string };
  },
): Promise<{ error: string | null; needsDbStep?: boolean; notice?: string | null; changed?: boolean; now?: LessonWords | null; task?: LessonTaskLoaded }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    const title = fields.title.trim();
    if (!title) return { error: "Title is required." };
    const week = Number.isFinite(fields.week) && fields.week >= 1 ? Math.round(fields.week) : 1;
    if (fields.task) {
      const check = cleanTaskSetup(fields.task);
      if (!check.ok) return { error: check.error };
    }

    const supabase = await createClient();
    if (fields.seen) {
      // The words and the task are both looked at before anything is written.
      const now = await lessonWordsNow(supabase, lessonId);
      const taskNow = fields.task && fields.seen.taskRev ? await loadLessonTask(lessonId) : undefined;
      if (taskNow?.error) return { error: taskNow.error };
      const words = !now || sameWords(now, fields.seen) || sameWords(now, { title, description: fields.description, week });
      if (!words || (taskNow && taskNow.rev !== fields.seen.taskRev)) return { error: CHANGED, changed: true, now, ...(taskNow ? { task: taskNow } : {}) };
    }
    // A new week from the editor: last in that week, and the course renumbered so numbers rise with the week.
    const slots = await lessonSlots(supabase, courseId);
    const was = slots?.find((s) => s.id === lessonId);
    const placed = slots && was && was.week !== week ? placeAtEndOfWeek(slots, lessonId, week) : null;
    const mine = placed?.find((s) => s.id === lessonId);
    const { error: lessonError } = await supabase
      .from("lessons")
      .update({ title, description: fields.description.trim() || null, week, ...(mine ? { order_index: mine.order } : {}) })
      .eq("id", lessonId);
    if (lessonError) return { error: "Could not update the lesson." };
    if (slots && placed) await writeSlots(supabase, courseId, orderChanges(slots, placed).filter((s) => s.id !== lessonId));

    let needsDbStep = false;
    let notice: string | null = null;
    if (fields.task) {
      const saved = await saveLessonTask(courseId, lessonId, title, fields.task);
      if (saved.error) return { error: saved.error === "Not authorized." ? saved.error : `Lesson saved. ${saved.error}`, ...(fields.seen ? { now: { title, description: fields.description, week }, task: await loadLessonTask(lessonId) } : {}) };
      needsDbStep = Boolean(saved.needsDbStep);
      notice = saved.notice ?? null;
    }

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null, needsDbStep, notice };
  } catch {
    return { error: "Could not update the lesson." };
  }
}

/**
 * Show or hide the task on a lecture (the live or hidden tag). The only
 * setAssignmentPublished: hiding keeps every hand-in; showing it again sends
 * the new-task notice (once per task, inside the notice).
 */
export async function setAssignmentPublished(
  lessonId: string,
  courseId: string,
  published: boolean,
): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    const supabase = await createClient();
    const { data: assignment, error: findError } = await supabase
      .from("assignments")
      .select("id, is_published, submission_type")
      .eq("lesson_id", lessonId)
      .maybeSingle();
    if (findError || !assignment) return { error: "No task on this lecture." };
    const wasLive = Boolean(assignment.is_published);

    // A quiz with no saved questions would show students an empty quiz.
    if (published && !wasLive && kindOf(assignment.submission_type).kind === "quiz") {
      const questions = await readQuizKey(await taskDb(), assignment.id);
      if (!questions?.length) return { error: QUIZ_NEEDS_QUESTIONS };
    }

    const { error } = await supabase
      .from("assignments")
      .update({ is_published: published })
      .eq("id", assignment.id);
    if (error) return { error: "Could not update the task." };
    if (published && !wasLive) {
      // Shown on a lecture students can open: start a waiting due clock now.
      const { data: lesson } = await supabase.from("lessons").select("status").eq("id", lessonId).maybeSingle();
      if (lectureIsOpen((lesson as { status?: string | null } | null)?.status)) {
        const clock = await startTaskDueClock(await taskDb(), lessonId);
        if (clock.error) {
          revalidatePath(`/admin/courses/${courseId}`);
          revalidatePath(`/courses/${courseId}`);
          return { error: DUE_NOT_SET };
        }
      }
      await notifyTaskLive(assignment.id).catch(() => undefined);
    }

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    return { error: null };
  } catch {
    return { error: "Could not update the task." };
  }
}

/**
 * Save the order of a course's lectures in one go: each lecture's week and
 * its number in the course. The editor sends only the lectures that changed.
 * Every id is checked against this course before anything is written.
 */
export async function saveLessonOrder(
  courseId: string,
  items: { id: string; week: number; order: number }[],
): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Only a Super Admin can change the order." };
    if (!Array.isArray(items) || items.length > 2000) return { error: "Could not save the order. Refresh the page and try again." };
    const clean = items.map((i) => ({ id: String(i.id), week: Math.round(Number(i.week)), order: Math.round(Number(i.order)) }));
    if (clean.some((i) => !/^[0-9a-f-]{36}$/i.test(i.id) || !Number.isFinite(i.week) || i.week < 1 || i.week > 520 || !Number.isFinite(i.order) || i.order < 1)) {
      return { error: "Could not save the order. Refresh the page and try again." };
    }
    if (!clean.length) return { error: null };

    const supabase = await createClient();
    const { data: own, error: readError } = await supabase.from("lessons").select("id").eq("course_id", courseId);
    if (readError) return { error: "The order was not saved. Try again in a minute." };
    const mine = new Set((own ?? []).map((r) => r.id as string));
    if (clean.some((i) => !mine.has(i.id))) return { error: "A lecture in this list was deleted. Refresh the page and try again." };

    const results = await Promise.all(clean.map((i) => supabase.from("lessons").update({ week: i.week, order_index: i.order }).eq("id", i.id).eq("course_id", courseId)));
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}`);
    if (results.some((r) => r.error)) return { error: "Some lectures did not move. The list now shows the saved order; move them again." };
    return { error: null };
  } catch {
    return { error: "The order was not saved. Try again in a minute." };
  }
}

export type RosterForCourse = {
  students: Array<{ id: string; email: string | null }>;
  enrolledIds: string[];
};

/**
 * Load the full student roster + this course's enrollments on demand. The
 * builder page no longer drags the entire roster into every page load: the
 * enrolled-students section fetches only when it's first opened.
 */
export async function loadRoster(courseId: string): Promise<RosterForCourse> {
  if (!(await requireAdmin())) return { students: [], enrolledIds: [] };

  const supabase = await createClient();
  const [{ data: students }, { data: enrollments }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, is_test")
      .eq("role", "student")
      .eq("is_test", false)
      .order("email", { ascending: true }),
    supabase.from("course_enrollments").select("user_id").eq("course_id", courseId),
  ]);

  const sight = await adminSight();
  return {
    students: (students ?? []).filter((s) => !sight.hiddenPeople.has(s.id as string)).map((s) => ({ id: s.id, email: s.email })),
    enrolledIds: (enrollments ?? []).map((e) => e.user_id),
  };
}
