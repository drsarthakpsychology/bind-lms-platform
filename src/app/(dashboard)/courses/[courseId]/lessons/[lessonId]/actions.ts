"use server";

import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { safeInternalPath } from "@/lib/safe-path";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getExtension, SUBMISSION_ATTACH_EXTENSIONS } from "@/lib/media/registry";
import { verifyObjectExists } from "@/lib/storage-verify";
import { clampProgress } from "./progress-clamp";
import { isOwnSubmissionPath } from "@/lib/media/submission-paths";
import { isTransient, withRetry } from "@/lib/save/retry";
import { completionBlock } from "@/lib/course/complete";
import { canAccessLesson } from "@/lib/enrollment";

export type PlaybackResult =
  | { ok: true; url: string; resumeSeconds: number }
  | { ok: false; error: string };

/**
 * The sign-in ended while the student was writing (signed in elsewhere, the
 * sign-in ran out). Not exported: a "use server" file may export only async functions. Said plainly so they keep their words: the form keeps the
 * typed text, and "Not authorized." made it look like their work was refused.
 */
const SIGNED_OUT_KEEP_ANSWER = "You were signed out. Copy your answer, then sign in again.";
const SIGNED_OUT = "You were signed out. Sign in again.";
/** The account was paused or its access ended while the student was writing. */
const ACCESS_ENDED_KEEP_ANSWER = "Your access is paused or has ended. Copy your answer; it was not sent.";
const ACCESS_ENDED = "Your access is paused or has ended.";

/** Why there is no session, in words the student can act on. `keep`: they were handing in work. */
async function noSessionMessage(keep: boolean): Promise<string> {
  const s = await getSession();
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
    const access = await canAccessLesson(lessonId);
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

export type SubmissionResult = { error: string | null };

/**
 * Said when the submission changed between reading it and writing it (graded
 * in the meantime, or taken back in another tab). Nothing was written.
 */
const CHANGED = "This submission changed in the meantime. Reload the page and try again.";
/** Postgres unique violation: submissions has one row per (assignment, student). */
const DUPLICATE = "23505";

/**
 * One student's single submission row for an assignment, written safely when
 * two saves arrive at once:
 *  - a new row is inserted; if another save inserted it first (unique
 *    assignment_id + user_id), this save becomes an update of that row;
 *  - an existing row is updated only while it is still editable (`editable`
 *    names the statuses), so a grade given in the meantime is never undone.
 * Answers the row id, or `changed` when 0 rows matched.
 */
async function writeOwnSubmission(
  supabase: Awaited<ReturnType<typeof createClient>>,
  assignmentId: string,
  userId: string,
  existingId: string | null,
  values: Record<string, unknown>,
  editable: { op: "eq" | "neq"; status: string },
): Promise<{ id: string | null; changed?: boolean; error?: unknown }> {
  const update = async (byId: string | null) => {
    let q = supabase.from("submissions").update(values);
    q = byId ? q.eq("id", byId) : q.eq("assignment_id", assignmentId).eq("user_id", userId);
    q = editable.op === "eq" ? q.eq("status", editable.status) : q.neq("status", editable.status);
    const r = await q.select("id");
    if (r.error) return { id: null, error: r.error };
    const row = (r.data ?? [])[0] as { id: string } | undefined;
    return row ? { id: row.id } : { id: null, changed: true };
  };
  if (existingId) return update(existingId);
  const ins = await supabase.from("submissions").insert({ assignment_id: assignmentId, user_id: userId, ...values }).select("id").maybeSingle();
  if (!ins.error && ins.data) return { id: (ins.data as { id: string }).id };
  if (ins.error && (ins.error as { code?: string }).code === DUPLICATE) return update(null);
  return { id: null, error: ins.error ?? "no row" };
}


/**
 * Verifies the caller can legitimately submit to this assignment before
 * doing anything else: signed in, and the assignment's lesson belongs to a
 * course they can actually see (published, or they're an admin previewing).
 * Returns the assignment row on success so callers don't re-fetch it.
 */
async function assertCanSubmit(assignmentId: string) {
  const profile = await requireSession();
  if (!profile) return { profile: null, assignment: null } as const;

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, submission_type, due_at, lessons(id, courses(is_published))")
    .eq("id", assignmentId)
    .single();

  if (!assignment) return { profile, assignment: null } as const;

  const lesson = Array.isArray(assignment.lessons) ? assignment.lessons[0] : assignment.lessons;
  const course = lesson ? (Array.isArray(lesson.courses) ? lesson.courses[0] : lesson.courses) : null;

  if (!course?.is_published && profile.role !== "admin") {
    return { profile, assignment: null } as const;
  }

  return { profile, assignment } as const;
}

export async function submitTextAssignment(
  assignmentId: string,
  _prevState: SubmissionResult,
  formData: FormData,
): Promise<SubmissionResult> {
  const { profile, assignment } = await assertCanSubmit(assignmentId);
  if (!profile) return { error: await noSessionMessage(true) };
  if (!assignment) return { error: "Not authorized." };

  const textContent = String(formData.get("textContent") ?? "").trim();
  if (!textContent) return { error: "Write a response before submitting." };

  const supabase = await createClient();

  // A student can only ever have one submission per assignment: check for
  // an existing one first so this is an update (resubmission) rather than
  // a duplicate row, and so an already-approved submission can't be edited.
  const { data: existing } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assignment_id", assignmentId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing?.status === "approved") {
    return { error: "This assignment has already been approved and can't be edited." };
  }

  // Written only while not approved (an approval in the meantime is never undone).
  const saved = await writeOwnSubmission(supabase, assignmentId, profile.id, existing?.id ?? null, { text_content: textContent, status: "pending_review" }, { op: "neq", status: "approved" });
  if (saved.changed) return { error: CHANGED };
  if (saved.error || !saved.id) return { error: "Could not save your submission. Try again." };
  return { error: null };
}

export type SignedSubmissionUploadResult =
  | { ok: true; path: string; token: string }
  | { ok: false; error: string };

export async function prepareSubmissionUpload(
  assignmentId: string,
  fileName: string,
): Promise<SignedSubmissionUploadResult> {
  const { profile, assignment } = await assertCanSubmit(assignmentId);
  if (!profile) return { ok: false, error: await noSessionMessage(true) };
  if (!assignment) return { ok: false, error: "Not authorized." };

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

/**
 * Submit an assignment with an optional note and a set of uploaded files.
 * One submission per student per assignment; editing is allowed while status
 * is pending_review (unsubmit + resubmit). Returns the created/updated
 * submission id so the caller can attach files to it.
 */
export async function submitWithFiles(
  assignmentId: string,
  note: string,
  filePaths: { path: string; name: string }[],
): Promise<SubmissionWithFilesResult & { submissionId?: string }> {
  const { profile, assignment } = await assertCanSubmit(assignmentId);
  if (!profile) return { error: await noSessionMessage(true) };
  if (!assignment) return { error: "Not authorized." };

  // Only files this student uploaded for this assignment (prepareSubmissionUpload
  // builds `<assignmentId>/<userId>/...`). Checked before anything is written.
  if (!Array.isArray(filePaths) || filePaths.length > 50) return { error: "Too many files." };
  const files: { path: string; name: string }[] = [];
  for (const f of filePaths) {
    if (!f || !isOwnSubmissionPath(f.path, assignmentId, profile.id)) {
      return { error: "One of the files isn't part of your upload. Remove it and try again." };
    }
    files.push({ path: f.path, name: String(f.name ?? "").slice(0, 255) || "file" });
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assignment_id", assignmentId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing?.status !== "pending_review" && existing?.status !== undefined) {
    // returned / approved: locked.
    return { error: "This assignment has already been graded and can't be edited." };
  }

  const submittedAt = new Date().toISOString();
  const isLate = Boolean(
    assignment.due_at && new Date(assignment.due_at).getTime() < new Date(submittedAt).getTime(),
  );

  // Edited only while still pending review (graded in the meantime: refused).
  const saved = await writeOwnSubmission(
    supabase,
    assignmentId,
    profile.id,
    existing?.id ?? null,
    { note: note || null, status: "pending_review", submitted_at: submittedAt, is_late: isLate },
    { op: "eq", status: "pending_review" },
  );
  if (saved.changed) return { error: CHANGED };
  if (saved.error || !saved.id) return { error: "Could not save your submission." };
  const submission = { id: saved.id };

  // Record the uploaded files against this submission, but only after the
  // server verifies each object actually landed (size > 0). A file whose bytes
  // never reached storage is marked failed, never shown as a real attachment.
  const admin = createAdminClient();
  for (const f of files) {
    const size = await verifyObjectExists("submissions", f.path);
    const status = size === null ? "failed" : "ready";
    await admin.from("submission_files").insert({
      submission_id: submission.id,
      storage_path: f.path,
      original_name: f.name,
      format: f.name.split(".").pop()?.toLowerCase() ?? null,
      provider: "supabase",
      bucket: "submissions",
      status,
      ...(size !== null ? { size_bytes: size } : {}),
    });
  }

  return { error: null, submissionId: submission.id };
}

/**
 * Unsubmit: clears the student's own pending submission back to a blank state
 * so they can resubmit. Only allowed while status = pending_review.
 */
export async function unsubmitAssignment(
  assignmentId: string,
): Promise<{ error: string | null }> {
  const { profile, assignment } = await assertCanSubmit(assignmentId);
  if (!profile) return { error: await noSessionMessage(false) };
  if (!assignment) return { error: "Not authorized." };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assignment_id", assignmentId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!existing) return { error: "No submission to unsubmit." };
  if (existing.status !== "pending_review") {
    return { error: "This submission has been graded and can't be unsubmitted." };
  }

  const admin = createAdminClient();
  const { data: files } = await admin
    .from("submission_files")
    .select("storage_path")
    .eq("submission_id", existing.id);
  // The row goes first, and only while it is still pending review: a grade
  // given a moment ago keeps its submission and files. The file rows follow
  // it (on delete cascade).
  const dropRow = () => admin.from("submissions").delete().eq("id", existing.id).eq("status", "pending_review").select("id");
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
  const { profile, assignment } = await assertCanSubmit(assignmentId);
  if (!profile) return { error: await noSessionMessage(true) };
  if (!assignment) return { error: "Not authorized." };
  if (!isOwnSubmissionPath(audioPath, assignmentId, profile.id)) return { error: "That recording isn't part of your upload." };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assignment_id", assignmentId)
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existing?.status === "approved") {
    return { error: "This assignment has already been approved and can't be edited." };
  }

  const saved = await writeOwnSubmission(supabase, assignmentId, profile.id, existing?.id ?? null, { audio_storage_path: audioPath, status: "pending_review" }, { op: "neq", status: "approved" });
  if (saved.changed) return { error: CHANGED };
  if (saved.error || !saved.id) return { error: "Upload succeeded, but saving the submission failed." };
  return { error: null };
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
