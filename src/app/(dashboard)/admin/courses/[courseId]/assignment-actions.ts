"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { guardedDelete } from "@/lib/admin/delete-guard";
import { markQuiz, quizLayoutChanged, readStoredAnswers, scaleMarks, type QuizQuestion } from "@/lib/course/quiz";
import { isMissingColumn, isMissingTable, readQuizKey, readTaskSettings, taskDb, taskSettingsFrom, TASK_SETTING_COLUMNS } from "@/lib/course/assignment";
import { kindOf, submissionTypeFor } from "@/lib/course/task";
import {
  cleanTaskSetup,
  lectureIsOpen,
  loadTaskDefault,
  readPendingDue,
  resolveDue,
  setupFromDefault,
  writePendingDue,
  KIND_LOCKED,
  QUIZ_DB_STEP,
  type TaskSetup,
} from "@/lib/course/task-default";
import { CHANGED, revOf } from "@/lib/ops/seen";
import { notifyTaskLive } from "@/lib/notify/tasks";

/** Delete a task. Refused while students have sent work for it (choose No task instead). */
export async function deleteAssignment(
  courseId: string,
  lessonId: string,
  assignmentId: string,
): Promise<{ error: string | null }> {
  try {
    const me = await requireSuperAdmin();
    if (!me) return { error: "Not authorized." };

    // Admin delete through the service-role client: the anon client's DELETE
    // is RLS-filtered to 0 rows while still returning 204 (no error). The
    // guard refuses while any hand-in exists (the database would cascade them
    // away) and records the delete.
    const r = await guardedDelete(createAdminClient(), "task", assignmentId, {
      failed: "Could not delete the assignment.",
      actor: { id: me.id, email: me.email },
      details: { courseId, lessonId },
    });
    if (r.error) return r;

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
    return { error: null };
  } catch {
    return { error: "Could not delete the assignment." };
  }
}

// ------------------------------------------------- "Task for students" ---

export type LessonTaskResult = {
  error: string | null;
  /** The extra settings could not be saved yet (the SQL step is not pasted). Admin-only line. */
  needsDbStep?: boolean;
  /** One plain line for the admin, when something saved only in part. */
  notice?: string | null;
  wentLive?: boolean;
  /** Somebody else saved it since this page read it: nothing was written. */
  changed?: boolean;
  /** With `rev`, after a save that failed: how the task stands now. */
  now?: LessonTaskLoaded;
};

type ExistingTask = { id: string; submission_type: string | null; is_published: boolean; due_at: string | null };

async function handInCount(db: Awaited<ReturnType<typeof taskDb>>, assignmentId: string): Promise<number> {
  const { count, error } = await db.from("submissions").select("id", { count: "exact", head: true }).eq("assignment_id", assignmentId);
  if (error) return 0;
  return count ?? 0;
}

const QUIZ_LAYOUT_LOCKED = "Students have sent answers, so questions and options can't be added, removed or moved. You can still change the right option, the wording and the explanation.";

/**
 * Mark the sent answers again with the key just saved, so the marks and the
 * review agree. Marks a person changed by hand are left as they are.
 */
async function remarkQuiz(db: Awaited<ReturnType<typeof taskDb>>, assignmentId: string, quiz: QuizQuestion[], maxBefore: number | null, maxMarks: number | null): Promise<boolean> {
  const { data, error } = await db.from("submissions").select("id, quiz_answers, score").eq("assignment_id", assignmentId);
  if (error) return isMissingColumn(error);
  let ok = true;
  for (const row of (data ?? []) as unknown as { id: string; quiz_answers: unknown; score: number | string | null }[]) {
    const had = readStoredAnswers(row.quiz_answers);
    if (!had || had.picks.length !== quiz.length) continue;
    const mark = markQuiz(quiz, had.picks, maxMarks);
    const score = row.score === null || row.score === undefined ? null : Number(row.score);
    const auto = score === scaleMarks(had.right, had.total, maxBefore);
    if (mark.right === had.right && mark.total === had.total && (!auto || mark.marks === score)) continue;
    const { error: e } = await db
      .from("submissions")
      .update({ quiz_answers: { picks: had.picks, right: mark.right, total: mark.total }, ...(auto ? { score: mark.marks } : {}) } as never)
      .eq("id", row.id);
    if (e) ok = false;
  }
  return ok;
}

/**
 * Save the "Task for students" block for one lecture. Used by the upload
 * form (after the lesson row exists) and the edit form. Super Admin only.
 *
 * Off: the task is hidden, every hand-in kept. On: the basic task (title,
 * instructions, kind, due time, late, live) always saves; the extra settings
 * and the quiz key need the SQL step and say so instead of failing. The kind
 * is locked once anyone has sent work. Going live sends the new-task notice.
 */
export async function saveLessonTask(courseId: string, lessonId: string, title: string, setup: TaskSetup, /** From loadLessonTask, when the form opened. */ rev?: string): Promise<LessonTaskResult> {
  if (typeof rev !== "string") return writeTask(courseId, lessonId, title, setup);
  const before = await loadLessonTask(lessonId);
  if (before.error) return { error: before.error };
  if (before.rev !== rev) return { error: CHANGED, changed: true, now: before };
  const r = await writeTask(courseId, lessonId, title, setup);
  // A part may have been saved: the next Save starts from there.
  return r.error ? { ...r, now: await loadLessonTask(lessonId) } : r;
}

async function writeTask(courseId: string, lessonId: string, title: string, setup: TaskSetup): Promise<LessonTaskResult> {
  const now = Date.now();
  try {
    const me = await requireSuperAdmin();
    if (!me) return { error: "Not authorized." };
    const parsed = cleanTaskSetup(setup);
    if (!parsed.ok) return { error: parsed.error };
    const t = parsed.task;
    const db = await taskDb();

    const { data: existingRow, error: findError } = await db
      .from("assignments")
      .select("id, submission_type, is_published, due_at")
      .eq("lesson_id", lessonId)
      .maybeSingle();
    if (findError) return { error: "Could not read the task. Try again." };
    const existing = existingRow as ExistingTask | null;

    // The lock on "Mark as watched" follows the task: no task, no lock.
    const { error: lockError } = await db.from("lessons").update({ requires_assignment: t.on && t.lockWatched }).eq("id", lessonId);
    if (lockError) return { error: "Could not save the task. Try again." };

    if (!t.on) {
      if (existing?.is_published) {
        const { error } = await db.from("assignments").update({ is_published: false }).eq("id", existing.id);
        if (error) return { error: "Could not hide the task. Try again." };
      }
      revalidate(courseId, lessonId);
      return { error: null };
    }

    if (existing && kindOf(existing.submission_type).kind !== t.kind && (await handInCount(db, existing.id)) > 0) {
      return { error: KIND_LOCKED };
    }

    // Sent quiz answers are kept by position: a moved question or option would
    // change what each one means, so that edit is refused once work is in.
    let remark: { maxBefore: number | null } | null = null;
    if (existing && t.kind === "quiz" && t.quiz && (await handInCount(db, existing.id)) > 0) {
      const before = await readQuizKey(db, existing.id);
      if (before && quizLayoutChanged(before, t.quiz)) return { error: QUIZ_LAYOUT_LOCKED };
      if (before) remark = { maxBefore: (await readTaskSettings(db, [existing.id])).get(existing.id)?.maxMarks ?? null };
    }

    const goingLive = !existing || !existing.is_published;
    const { data: lessonRow } = await db.from("lessons").select("title, status").eq("id", lessonId).maybeSingle();
    const lesson = lessonRow as { title?: string; status?: string | null } | null;
    // No title given (the lecture page editor): keep the task's own, else use the lecture's.
    let taskTitle = title.trim();
    if (!taskTitle && !existing) taskTitle = String(lesson?.title ?? "").trim();

    // The due clock starts when students can watch the lecture (owner decision).
    const lectureOpen = lectureIsOpen(lesson?.status);
    const hadPending = existing ? (await readPendingDue(db, existing.id)) !== null : false;
    const due = resolveDue({ moved: t.dueMoved, dueAt: t.dueAt, hours: t.dueHours, lectureOpen, goingLive, existingDue: existing?.due_at ?? null, hadPending, now });

    // A quiz goes live only once its questions are saved: it is written
    // hidden first (unless it is already a live quiz) and shown after.
    const keepsLiveQuiz = Boolean(existing?.is_published && kindOf(existing.submission_type).kind === "quiz");
    const liveNow = t.kind !== "quiz" || keepsLiveQuiz;
    const basic = {
      ...(taskTitle || !existing ? { title: taskTitle || "Task" } : {}),
      instructions: t.instructions,
      prompt_text: t.instructions,
      submission_type: submissionTypeFor(t.kind, t.parts),
      due_at: due.dueAt,
      allow_late: t.allowLate,
      is_published: liveNow,
    };
    let id = existing?.id ?? null;
    if (existing) {
      const { error } = await db.from("assignments").update(basic).eq("id", existing.id);
      if (error) return { error: "Could not save the task. Try again." };
    } else {
      const { data, error } = await db.from("assignments").insert({ lesson_id: lessonId, ...basic }).select("id").single();
      if (error || !data) return { error: "Could not save the task. Try again." };
      id = (data as { id: string }).id;
    }
    if (!id) return { error: "Could not save the task. Try again." };

    // Hours waiting for the unlock (or cleared once a due time is set).
    if (due.pendingHours !== null || hadPending) {
      const ok = await writePendingDue(db, id, due.pendingHours);
      if (!ok && due.pendingHours === null) {
        // Old waiting hours left behind would set a due time at the unlock.
        return { error: "The task was saved, but its old due time is still waiting for the unlock. Save again." };
      }
      if (!ok) {
        // Nowhere to keep the hours: count from now instead, as before.
        const fallback = resolveDue({ moved: false, dueAt: null, hours: t.dueHours, lectureOpen: true, goingLive: true, existingDue: null, hadPending: false, now }).dueAt;
        const { error: dueError } = await db.from("assignments").update({ due_at: fallback }).eq("id", id);
        if (dueError) return { error: "The task was saved, but its due time was not. Save again." };
      }
    }
    // A waiting clock that this save started (the lecture is open now).
    const clockStarted = hadPending && lectureOpen && due.pendingHours === null;

    let needsDbStep = false;
    let notice: string | null = null;
    const { error: settingsError } = await db
      .from("assignments")
      .update({
        is_required: t.required,
        objectives: t.objectives,
        prompts: t.prompts,
        guidelines: t.guidelines,
        min_words: t.minWords,
        max_words: t.maxWords,
        rubric: t.rubric,
        max_marks: t.maxMarks,
        resubmit: t.resubmit,
      })
      .eq("id", id);
    if (settingsError) {
      if (isMissingColumn(settingsError)) needsDbStep = true;
      else return { error: "The task was saved, but its extra settings were not. Try again." };
    }

    let live = liveNow;
    if (t.kind === "quiz" && t.quiz) {
      const { error: quizError } = await db
        .from("assignment_quizzes")
        .upsert({ assignment_id: id, questions: t.quiz, updated_at: new Date(now).toISOString(), updated_by: me.id }, { onConflict: "assignment_id" });
      if (quizError) {
        if (!isMissingTable(quizError)) return { error: `The task was saved${live ? "" : " hidden"}, but its questions were not. Try again.` };
        // No questions to show: it stays hidden until the SQL step is pasted.
        needsDbStep = true;
        notice = QUIZ_DB_STEP;
      } else if (remark && !(await remarkQuiz(db, id, t.quiz, remark.maxBefore, t.maxMarks))) {
        return { error: "The questions were saved, but some sent answers were not marked again. Save once more." };
      }
      if (!quizError && !live) {
        const { error: showError } = await db.from("assignments").update({ is_published: true }).eq("id", id);
        if (showError) return { error: "The quiz and its questions were saved, but it is still hidden from students. Try again." };
        live = true;
      }
    }

    const wentLive = live && goingLive;
    // Also when the due time was only now set (the unlock could not set it):
    // the notice waited for it. Sent once per task, so a repeat is harmless.
    if (live && !wentLive && clockStarted) await notifyTaskLive(id).catch(() => undefined);
    if (wentLive) await notifyTaskLive(id).catch(() => undefined);
    revalidate(courseId, lessonId);
    return { error: null, needsDbStep, notice, wentLive };
  } catch {
    return { error: "Could not save the task. Try again." };
  }
}

function revalidate(courseId: string, lessonId: string) {
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
}

export type LessonTaskLoaded = {
  error: string | null;
  setup?: TaskSetup;
  /** The mark of this setup. It goes back with the save. */
  rev?: string;
  /** A task row exists (on or hidden). */
  exists?: boolean;
  /** Students can see it now. */
  live?: boolean;
  /** Someone has sent work: the kind is locked. */
  hasHandIns?: boolean;
  /** The extra settings columns are not there yet. */
  needsDbStep?: boolean;
  /** Students can open the lecture now (the due clock runs from then). */
  lectureOpen?: boolean;
};

/**
 * The block's starting values for the edit form, read when the form opens.
 * Super Admin only: it carries the quiz key, so it is never part of the
 * page's props. A lecture with no task starts as No task, with the default
 * ready for when the admin picks a kind.
 */
export async function loadLessonTask(lessonId: string): Promise<LessonTaskLoaded> {
  const r = await readTask(lessonId);
  return r.setup ? { ...r, rev: revOf(r.setup) } : r;
}

async function readTask(lessonId: string): Promise<LessonTaskLoaded> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };
    const db = await taskDb();
    const [{ data: lesson }, { data: row, error }, def] = await Promise.all([
      db.from("lessons").select("requires_assignment, status").eq("id", lessonId).maybeSingle(),
      db.from("assignments").select("id, submission_type, is_published, due_at, allow_late, instructions, prompt_text").eq("lesson_id", lessonId).maybeSingle(),
      loadTaskDefault(createAdminClient() as unknown as Parameters<typeof loadTaskDefault>[0]),
    ]);
    if (error) return { error: "Could not open the task. Try again." };
    const lessonInfo = lesson as { requires_assignment?: boolean; status?: string | null } | null;
    const lockWatched = Boolean(lessonInfo?.requires_assignment);
    const lectureOpen = lectureIsOpen(lessonInfo?.status);
    const fresh = setupFromDefault(def);
    if (!row) return { error: null, setup: { ...fresh, on: false }, exists: false, live: false, hasHandIns: false, needsDbStep: false, lectureOpen };

    const a = row as ExistingTask & { allow_late: boolean | null; instructions: string | null; prompt_text: string | null };
    const { kind, parts } = kindOf(a.submission_type);
    const settingsRes = await db.from("assignments").select(TASK_SETTING_COLUMNS).eq("id", a.id).maybeSingle();
    const needsDbStep = Boolean(settingsRes.error && isMissingColumn(settingsRes.error));
    const st = taskSettingsFrom(settingsRes.error ? null : (settingsRes.data as Record<string, unknown> | null));
    const [quiz, count, pending] = await Promise.all([kind === "quiz" ? readQuizKey(db, a.id) : Promise.resolve(null), handInCount(db, a.id), readPendingDue(db, a.id)]);
    const live = Boolean(a.is_published);
    // Waiting for the unlock: show the hours. A live task with a date (or with
    // no due time at all) shows the exact date box.
    const waiting = pending !== null && !a.due_at;
    const exactDue = live && !waiting;
    return {
      error: null,
      exists: true,
      live,
      hasHandIns: count > 0,
      needsDbStep,
      lectureOpen,
      setup: {
        ...fresh,
        on: live,
        kind,
        parts: kind === "custom" ? parts : fresh.parts,
        instructions: a.instructions ?? a.prompt_text ?? fresh.instructions,
        dueHours: waiting ? pending : fresh.dueHours,
        dueMoved: exactDue,
        dueAt: exactDue ? a.due_at : null,
        allowLate: a.allow_late !== false,
        required: st.required,
        lockWatched,
        objectives: st.objectives ?? "",
        prompts: st.prompts,
        guidelines: st.guidelines ?? "",
        minWords: st.minWords,
        maxWords: st.maxWords,
        rubric: st.rubric ?? "",
        maxMarks: st.maxMarks,
        resubmit: st.resubmit,
        quiz: (quiz ?? []).map((q) => ({ id: q.id, q: q.q, options: [...q.options], answer: q.answer, why: q.why ?? "" })),
      },
    };
  } catch {
    return { error: "Could not open the task. Try again." };
  }
}
