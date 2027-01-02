"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { isMissingColumn } from "@/lib/course/assignment";
import { keepDecision, type TaskDecisionKind } from "@/lib/course/task-history";
import { notifyTaskAccepted, notifyTaskRedo, notifyTaskRejected, remindNotSent } from "@/lib/notify/tasks";
import { REVIEW_MESSAGES, checkMarks, cleanNote } from "./review-words";

/**
 * Reviewer decisions on lecture tasks. Super Admin only (checked here, on the
 * server, whatever the page shows). Each write names the state it expects
 * (`where status = ...`): if the student changed or took back their work, or
 * another admin decided first, nothing is written and the answer is
 * REVIEW_MESSAGES.changed. Every write sets reviewed_by and reviewed_at; a
 * redo adds 1 to redo_count. Before the database step
 * 2026_12_13_lecture_tasks.sql: those columns are skipped, and redo or
 * rejected fail the status check (23514), answered with REVIEW_MESSAGES.sqlStep.
 * Notices go out after a successful write and never fail the decision.
 */

export type ReviewResult = { error: string | null };

const CHANGED = REVIEW_MESSAGES.changed;
const UUID = /^[0-9a-f-]{36}$/i;

type Err = { code?: string; message?: string } | null;
type Db = Awaited<ReturnType<typeof createClient>>;

function errorText(e: Err): string {
  if (e?.code === "23514") return REVIEW_MESSAGES.sqlStep;
  return REVIEW_MESSAGES.failed;
}

/** The task's max marks (null: no marks, or the column is not there yet). */
async function maxMarksOf(db: Db, submissionId: string): Promise<number | null> {
  const { data } = await db.from("submissions").select("assignment_id").eq("id", submissionId).maybeSingle();
  const aid = (data as { assignment_id?: string } | null)?.assignment_id;
  if (!aid) return null;
  const { data: a, error } = await db.from("assignments").select("max_marks").eq("id", aid).maybeSingle();
  if (error) return null;
  const m = Number((a as { max_marks?: unknown } | null)?.max_marks);
  return Number.isInteger(m) && m > 0 ? m : null;
}

/**
 * One guarded write: try with the reviewer columns; if they do not exist yet,
 * again without them. Returns the rows written.
 */
async function guardedUpdate(db: Db, id: string, from: string, values: Record<string, unknown>, reviewer: Record<string, unknown>): Promise<{ written: boolean; error: Err }> {
  const run = (v: Record<string, unknown>) => db.from("submissions").update(v).eq("id", id).eq("status", from).select("id");
  let res = await run({ ...values, ...reviewer });
  if (res.error && isMissingColumn(res.error)) res = await run(values);
  if (res.error) return { written: false, error: res.error };
  return { written: (res.data ?? []).length > 0, error: null };
}

const reviewerOf = (adminId: string) => ({ reviewed_by: adminId, reviewed_at: new Date().toISOString() });

/** The history of a hand-in: one row for each decision. Never fails the decision. */
async function remember(submissionId: string, decision: TaskDecisionKind, note: string | null, by: { reviewed_by: string; reviewed_at: string }): Promise<void> {
  try {
    await keepDecision(createAdminClient(), { submissionId, decision, note, by: by.reviewed_by, at: by.reviewed_at });
  } catch {
    // No server key here: the newest note still stands on the hand-in.
  }
}

function done(lessonPath = true) {
  if (lessonPath) revalidatePath("/admin/submissions");
}

/** Accept a hand-in that waits for review, with optional marks (0 to max) and feedback. */
export async function acceptSubmission(submissionId: string, opts: { marks?: number | string | null; feedback?: string | null } = {}): Promise<ReviewResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: REVIEW_MESSAGES.notAuthorized };
  if (!UUID.test(submissionId)) return { error: CHANGED };
  const db = await createClient();
  const values: Record<string, unknown> = { status: "approved" };
  if (opts.marks !== undefined && opts.marks !== null && opts.marks !== "") {
    const m = checkMarks(opts.marks, await maxMarksOf(db, submissionId));
    if (!m.ok) return { error: m.message };
    if (m.marks !== null) values.score = m.marks;
  }
  const note = cleanNote(opts.feedback);
  if (note) values.feedback = note;
  const by = reviewerOf(me.id);
  const { written, error } = await guardedUpdate(db, submissionId, "pending_review", values, by);
  if (error) return { error: errorText(error) };
  if (!written) return { error: CHANGED };
  await remember(submissionId, "accepted", note, by);
  await notifyTaskAccepted(submissionId).catch(() => null);
  done();
  return { error: null };
}

/** The old Approve (app builds and the cross-course list): Accept with no marks. */
export async function approveSubmission(submissionId: string): Promise<ReviewResult> {
  return acceptSubmission(submissionId);
}

/** Ask to do it again: a note is required; redo_count goes up by one. `from`: the states it may be in; not "pending_review" means opening a decision again. */
async function toRedo(submissionId: string, note: unknown, from: readonly ("pending_review" | "approved" | "rejected")[]): Promise<ReviewResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: REVIEW_MESSAGES.notAuthorized };
  const text = cleanNote(note);
  if (!text) return { error: REVIEW_MESSAGES.noteNeeded };
  if (!UUID.test(submissionId)) return { error: CHANGED };
  const db = await createClient();
  let cur = await db.from("submissions").select("id, status, redo_count").eq("id", submissionId).maybeSingle();
  if (cur.error && isMissingColumn(cur.error)) cur = (await db.from("submissions").select("id, status").eq("id", submissionId).maybeSingle()) as typeof cur;
  const row = cur.data as { status?: string; redo_count?: number } | null;
  const was = from.find((s) => s === row?.status);
  if (!row || !was) return { error: CHANGED };
  const by = reviewerOf(me.id);
  const count = Math.max(0, Number(row.redo_count) || 0) + 1;
  const { written, error } = await guardedUpdate(db, submissionId, was, { status: "redo", feedback: text }, { ...by, redo_count: count });
  if (error) return { error: errorText(error) };
  if (!written) return { error: CHANGED };
  await remember(submissionId, was === "pending_review" ? "redo" : "reopened", text, by);
  await notifyTaskRedo(submissionId).catch(() => null);
  done();
  return { error: null };
}

export async function askRedo(submissionId: string, note: string): Promise<ReviewResult> {
  return toRedo(submissionId, note, ["pending_review"]);
}

/** Open a decision again, accepted or not accepted (a post later deleted, a mistake): it moves to Do it again, with a note. */
export async function reopenSubmission(submissionId: string, note: string): Promise<ReviewResult> {
  return toRedo(submissionId, note, ["approved", "rejected"]);
}

/** Not accepted, with a note. The student is told once; a Super Admin can open it again later. */
export async function rejectSubmission(submissionId: string, note: string): Promise<ReviewResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: REVIEW_MESSAGES.notAuthorized };
  const text = cleanNote(note);
  if (!text) return { error: REVIEW_MESSAGES.noteNeeded };
  if (!UUID.test(submissionId)) return { error: CHANGED };
  const by = reviewerOf(me.id);
  const db = await createClient();
  const { written, error } = await guardedUpdate(db, submissionId, "pending_review", { status: "rejected", feedback: text }, by);
  if (error) return { error: errorText(error) };
  if (!written) return { error: CHANGED };
  await remember(submissionId, "rejected", text, by);
  await notifyTaskRejected(submissionId).catch(() => null);
  done();
  return { error: null };
}

/** Accept every ticked hand-in (no marks). Those that changed meanwhile are left and counted. */
export async function acceptMany(submissionIds: string[]): Promise<{ error: string | null; accepted: number; changed: number }> {
  if (!(await requireSuperAdmin())) return { error: REVIEW_MESSAGES.notAuthorized, accepted: 0, changed: 0 };
  const ids = [...new Set((submissionIds ?? []).filter((x) => typeof x === "string" && UUID.test(x)))].slice(0, 500);
  let accepted = 0;
  let changed = 0;
  for (const id of ids) {
    const r = await acceptSubmission(id);
    if (!r.error) accepted++;
    else if (r.error === CHANGED) changed++;
    else return { error: r.error, accepted, changed };
  }
  return { error: null, accepted, changed };
}

/** "Remind those who have not sent": one notice to everyone on the roster with nothing sent, once a day per lecture. */
export async function remindNotSentAction(lessonId: string): Promise<{ error: string | null; sent: number; already: boolean }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: REVIEW_MESSAGES.notAuthorized, sent: 0, already: false };
  if (!UUID.test(lessonId)) return { error: "No such lecture.", sent: 0, already: false };
  const r = await remindNotSent(lessonId, me.id);
  if (r.error) return { error: "Could not send the reminder. Try again.", sent: r.sent, already: false };
  return { error: null, sent: r.sent, already: r.skipped === "already sent" };
}

export async function getSubmissionAudioUrl(audioPath: string): Promise<{ url: string | null; error: string | null }> {
  if (!(await requireAdmin())) return { url: null, error: "Not authorized." };

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { url: null, error: "SUPABASE_SERVICE_ROLE_KEY isn't set in this deployment yet." };
  }

  const { data, error } = await admin.storage.from("submissions").createSignedUrl(audioPath, 60 * 15);
  if (error || !data) return { url: null, error: "The recording would not open. Try again in a minute." };

  return { url: data.signedUrl, error: null };
}

/**
 * The old grade: feedback + optional score, status 'returned' (the student's
 * badge becomes Graded). Kept for older app builds. Super Admin only.
 */
export async function returnFeedback(submissionId: string, feedback: string, score: number | null): Promise<ReviewResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: REVIEW_MESSAGES.notAuthorized };

  const supabase = await createClient();
  const by = reviewerOf(me.id);
  const { written, error } = await guardedUpdate(
    supabase,
    submissionId,
    "pending_review",
    { feedback: feedback.trim() || null, score, status: "returned", returned_at: new Date().toISOString() },
    by,
  );
  if (error) return { error: "The feedback was not sent back. Try again in a minute." };
  if (!written) return { error: CHANGED };
  await remember(submissionId, "returned", feedback.trim() || null, by);

  done();
  return { error: null };
}

/** Mint a signed URL for a submission file (PDF/image preview, or download). */
export async function getSubmissionFileUrl(storagePath: string): Promise<{ url: string | null; error: string | null }> {
  if (!(await requireAdmin())) return { url: null, error: "Not authorized." };

  const admin = createAdminClient();
  const { data, error } = await admin.storage.from("submissions").createSignedUrl(storagePath, 60 * 15);
  if (error || !data) return { url: null, error: "The file would not open. Try again in a minute." };

  return { url: data.signedUrl, error: null };
}
