"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { DEFAULT_ACCEPTED_FORMATS, SUBMISSION_TYPE_CSV } from "@/lib/media/registry";
import { isMissingColumn, isMissingTable, readQuizKey, taskDb, taskSettingsFrom, TASK_SETTING_COLUMNS } from "@/lib/course/assignment";
import { kindOf, submissionTypeFor, dueFrom } from "@/lib/course/task";
import { cleanTaskSetup, loadTaskDefault, setupFromDefault, KIND_LOCKED, QUIZ_DB_STEP, type TaskSetup } from "@/lib/course/task-default";
import { notifyTaskLive } from "@/lib/notify/tasks";

export type AssignmentEditorState = { error: string | null; savedAt?: string };

/**
 * Create an assignment for a lesson. Admin only.
 */
export async function createAssignment(
  courseId: string,
  lessonId: string,
  _prev: AssignmentEditorState,
  formData: FormData,
): Promise<AssignmentEditorState> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const title = String(formData.get("title") ?? "").trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const dueAtRaw = String(formData.get("dueAt") ?? "").trim();
  const allowLate = formData.get("allowLate") === "on";
  const isPublished = formData.get("isPublished") === "on";
  const maxFiles = Number(formData.get("maxFiles") ?? 3);
  const maxFileMb = Number(formData.get("maxFileMb") ?? 25);
  const acceptedFormats = formData.getAll("acceptedFormat").map((v) => String(v));

  if (!title) return { error: "Title is required." };

  const dueAt = dueAtRaw ? new Date(dueAtRaw).toISOString() : null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("assignments")
    .insert({
      lesson_id: lessonId,
      title,
      instructions: instructions || null,
      prompt_text: instructions || null, // keep the legacy prompt in sync
      due_at: dueAt,
      allow_late: allowLate,
      is_published: isPublished,
      max_files: maxFiles || 3,
      max_file_mb: maxFileMb || 25,
      accepted_formats: acceptedFormats.length ? acceptedFormats : DEFAULT_ACCEPTED_FORMATS,
      submission_type: SUBMISSION_TYPE_CSV,
    })
    .select("id")
    .single();

  if (error || !data) return { error: "Couldn't create the assignment. Check the title and try again." };
  if (isPublished) await notifyTaskLive(data.id).catch(() => undefined);

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
  return { error: null };
}

/**
 * Save an assignment's editable fields (used by the in-place editor + autosave).
 * Admin only. Students' submissions are untouched, only metadata changes.
 */
export async function saveAssignment(
  courseId: string,
  lessonId: string,
  assignmentId: string,
  _prev: AssignmentEditorState,
  formData: FormData,
): Promise<AssignmentEditorState> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const title = String(formData.get("title") ?? "").trim();
  const instructions = String(formData.get("instructions") ?? "").trim();
  const dueAtRaw = String(formData.get("dueAt") ?? "").trim();
  const allowLate = formData.get("allowLate") === "on";
  const isPublished = formData.get("isPublished") === "on";
  const maxFiles = Number(formData.get("maxFiles") ?? 3);
  const maxFileMb = Number(formData.get("maxFileMb") ?? 25);
  const acceptedFormats = formData.getAll("acceptedFormat").map((v) => String(v));

  if (!title) return { error: "Title is required." };

  const dueAt = dueAtRaw ? new Date(dueAtRaw).toISOString() : null;

  const supabase = await createClient();
  const wasLive = await isLive(assignmentId);
  const { error } = await supabase
    .from("assignments")
    .update({
      title,
      instructions: instructions || null,
      prompt_text: instructions || null,
      due_at: dueAt,
      allow_late: allowLate,
      is_published: isPublished,
      max_files: maxFiles || 3,
      max_file_mb: maxFileMb || 25,
      accepted_formats: acceptedFormats.length ? acceptedFormats : DEFAULT_ACCEPTED_FORMATS,
    })
    .eq("id", assignmentId);

  if (error) return { error: "Couldn't save the assignment. Try again." };
  if (isPublished && !wasLive) await notifyTaskLive(assignmentId).catch(() => undefined);

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
  return { error: null, savedAt: new Date().toISOString() };
}

/**
 * Autosave helper: saves the assignment without any explicit "save" click.
 * Admin only. Used by the editor's debounced autosave.
 */
export async function autosaveAssignment(
  courseId: string,
  lessonId: string,
  assignmentId: string,
  fields: {
    title?: string;
    instructions?: string;
    dueAt?: string | null;
    allowLate?: boolean;
    isPublished?: boolean;
    maxFiles?: number;
    maxFileMb?: number;
    acceptedFormats?: string[];
  },
): Promise<{ error: string | null }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const supabase = await createClient();
  const patch: Record<string, unknown> = {};

  if (fields.title !== undefined) patch.title = fields.title;
  if (fields.instructions !== undefined) {
    patch.instructions = fields.instructions || null;
    patch.prompt_text = fields.instructions || null;
  }
  if (fields.dueAt !== undefined) patch.due_at = fields.dueAt || null;
  if (fields.allowLate !== undefined) patch.allow_late = fields.allowLate;
  if (fields.isPublished !== undefined) patch.is_published = fields.isPublished;
  if (fields.maxFiles !== undefined) patch.max_files = fields.maxFiles;
  if (fields.maxFileMb !== undefined) patch.max_file_mb = fields.maxFileMb;
  if (fields.acceptedFormats !== undefined) {
    patch.accepted_formats = fields.acceptedFormats.length
      ? fields.acceptedFormats
      : DEFAULT_ACCEPTED_FORMATS;
  }

  if (Object.keys(patch).length === 0) return { error: null };

  const wasLive = fields.isPublished ? await isLive(assignmentId) : true;
  const { error } = await supabase.from("assignments").update(patch).eq("id", assignmentId);
  if (error) return { error: "Could not autosave the assignment." };
  if (fields.isPublished && !wasLive) await notifyTaskLive(assignmentId).catch(() => undefined);

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
  return { error: null };
}

/** Delete an assignment. */
export async function deleteAssignment(
  courseId: string,
  lessonId: string,
  assignmentId: string,
): Promise<{ error: string | null }> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };

    // Admin delete through the service-role client: the anon client's DELETE
    // is RLS-filtered to 0 rows while still returning 204 (no error), so the
    // assignment silently "came back" on refresh. The admin client actually
    // deletes (and cascades to submissions), matching deleteMaterial.
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("assignments")
      .delete()
      .eq("id", assignmentId)
      .select("id");
    if (error || !data?.length) return { error: "Could not delete the assignment." };

    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/courses/${courseId}/lessons/${lessonId}`);
    return { error: null };
  } catch {
    return { error: "Could not delete the assignment." };
  }
}

async function isLive(assignmentId: string): Promise<boolean> {
  const db = await taskDb();
  const { data } = await db.from("assignments").select("is_published").eq("id", assignmentId).maybeSingle();
  return Boolean((data as { is_published?: boolean } | null)?.is_published);
}

// ------------------------------------------------- "Task for students" ---

export type LessonTaskResult = {
  error: string | null;
  /** The extra settings could not be saved yet (the SQL step is not pasted). Admin-only line. */
  needsDbStep?: boolean;
  /** One plain line for the admin, when something saved only in part. */
  notice?: string | null;
  wentLive?: boolean;
};

type ExistingTask = { id: string; submission_type: string | null; is_published: boolean; due_at: string | null };

async function handInCount(db: Awaited<ReturnType<typeof taskDb>>, assignmentId: string): Promise<number> {
  const { count, error } = await db.from("submissions").select("id", { count: "exact", head: true }).eq("assignment_id", assignmentId);
  if (error) return 0;
  return count ?? 0;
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
export async function saveLessonTask(courseId: string, lessonId: string, title: string, setup: TaskSetup): Promise<LessonTaskResult> {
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

    const goingLive = !existing || !existing.is_published;
    const dueAt = t.dueMoved ? t.dueAt : goingLive ? dueFrom(now, t.dueHours) : (existing?.due_at ?? null);
    const basic = {
      title: title.trim() || "Task",
      instructions: t.instructions,
      prompt_text: t.instructions,
      submission_type: submissionTypeFor(t.kind, t.parts),
      due_at: dueAt,
      allow_late: t.allowLate,
      is_published: true,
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

    let live = true;
    if (t.kind === "quiz" && t.quiz) {
      const { error: quizError } = await db
        .from("assignment_quizzes")
        .upsert({ assignment_id: id, questions: t.quiz, updated_at: new Date(now).toISOString(), updated_by: me.id }, { onConflict: "assignment_id" });
      if (quizError) {
        if (!isMissingTable(quizError)) return { error: "The task was saved, but its questions were not. Try again." };
        // No questions to show: keep the task hidden until the SQL step is pasted.
        await db.from("assignments").update({ is_published: false }).eq("id", id);
        live = false;
        needsDbStep = true;
        notice = QUIZ_DB_STEP;
      }
    }

    const wentLive = live && goingLive;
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
  /** A task row exists (on or hidden). */
  exists?: boolean;
  /** Students can see it now. */
  live?: boolean;
  /** Someone has sent work: the kind is locked. */
  hasHandIns?: boolean;
  /** The extra settings columns are not there yet. */
  needsDbStep?: boolean;
};

/**
 * The block's starting values for the edit form, read when the form opens.
 * Super Admin only: it carries the quiz key, so it is never part of the
 * page's props. A lecture with no task starts as No task, with the default
 * ready for when the admin picks a kind.
 */
export async function loadLessonTask(lessonId: string): Promise<LessonTaskLoaded> {
  try {
    if (!(await requireSuperAdmin())) return { error: "Not authorized." };
    const db = await taskDb();
    const [{ data: lesson }, { data: row, error }, def] = await Promise.all([
      db.from("lessons").select("requires_assignment").eq("id", lessonId).maybeSingle(),
      db.from("assignments").select("id, submission_type, is_published, due_at, allow_late, instructions, prompt_text").eq("lesson_id", lessonId).maybeSingle(),
      loadTaskDefault(createAdminClient() as unknown as Parameters<typeof loadTaskDefault>[0]),
    ]);
    if (error) return { error: "Could not open the task. Try again." };
    const lockWatched = Boolean((lesson as { requires_assignment?: boolean } | null)?.requires_assignment);
    const fresh = setupFromDefault(def);
    if (!row) return { error: null, setup: { ...fresh, on: false }, exists: false, live: false, hasHandIns: false, needsDbStep: false };

    const a = row as ExistingTask & { allow_late: boolean | null; instructions: string | null; prompt_text: string | null };
    const { kind, parts } = kindOf(a.submission_type);
    const settingsRes = await db.from("assignments").select(TASK_SETTING_COLUMNS).eq("id", a.id).maybeSingle();
    const needsDbStep = Boolean(settingsRes.error && isMissingColumn(settingsRes.error));
    const st = taskSettingsFrom(settingsRes.error ? null : (settingsRes.data as Record<string, unknown> | null));
    const [quiz, count] = await Promise.all([kind === "quiz" ? readQuizKey(db, a.id) : Promise.resolve(null), handInCount(db, a.id)]);
    const live = Boolean(a.is_published);
    return {
      error: null,
      exists: true,
      live,
      hasHandIns: count > 0,
      needsDbStep,
      setup: {
        ...fresh,
        on: live,
        kind,
        parts: kind === "custom" ? parts : fresh.parts,
        instructions: a.instructions ?? a.prompt_text ?? fresh.instructions,
        dueMoved: live,
        dueAt: live ? a.due_at : null,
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
