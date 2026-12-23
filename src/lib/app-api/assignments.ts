import "server-only";
import type { OverviewModel } from "@/components/course/course-overview-view";
import type { Profile } from "@/lib/auth/session";
import { loadAssignment, taskSummariesAfterGate } from "@/lib/course/assignment";
import { rowStatus } from "@/lib/course/task";
import type { AssignmentRow, PrepareUploadResult, SubmitResult } from "./contract";
import { ApiFail } from "./respond";
import { submissionOut } from "./views/courses";

/** The assignment must be one the student can open (published, their lecture), or the write is refused as not found. */
export async function openAssignment(profile: Profile, assignmentId: string) {
  const a = await loadAssignment(profile, assignmentId);
  if (!a) throw new ApiFail("not_found");
  return a;
}

/** The website actions answer `{ error }` in plain words; turn that into the app's error codes. */
export function submitError(error: string): ApiFail {
  if (error === "Not authorized.") return new ApiFail("forbidden", error);
  if (/already (been )?(approved|graded)|can't be edited|can't be taken back|due time has passed|changed in the meantime/i.test(error)) return new ApiFail("conflict", error);
  // Storage could not be asked: nothing is wrong with the upload, and the same send can be tried again (503).
  if (/could not be checked just now/i.test(error)) return new ApiFail("unavailable", error);
  if (/^Could not save|saving the submission failed|^Run the database step/i.test(error)) return new ApiFail("server_error", error);
  return new ApiFail("bad_request", error);
}

export async function afterSubmit(profile: Profile, assignmentId: string, error: string | null): Promise<SubmitResult> {
  if (error) throw submitError(error);
  const a = await loadAssignment(profile, assignmentId);
  if (!a?.submission) throw new ApiFail("server_error", "Saved, but it couldn't be read back. Pull to refresh.");
  return { submission: submissionOut(a.submission) };
}

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  heic: "image/heic",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  webm: "audio/webm",
  aac: "audio/aac",
  ogg: "audio/ogg",
};

/**
 * Where the app PUTs the bytes: Supabase Storage's signed upload address for
 * the path prepareSubmissionUpload made (the same one the website's
 * uploadToSignedUrl uses). Nothing secret: the token works once, for one path.
 */
export function signedUploadTarget(path: string, token: string, fileName: string, base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""): PrepareUploadResult {
  const ext = (fileName.split(".").pop() ?? "").toLowerCase();
  const enc = path.split("/").map(encodeURIComponent).join("/");
  return {
    path,
    uploadUrl: `${base.replace(/\/$/, "")}/storage/v1/object/upload/sign/submissions/${enc}?token=${encodeURIComponent(token)}`,
    headers: { "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream", "x-upsert": "false" },
  };
}

/**
 * Every published task of the lectures in these course models (the models
 * hold only lectures this person may watch and open), in week order, with
 * due date, state and marks. Tasks are read with the server key after that
 * filter (taskSummariesAfterGate): the table rule still asks for an
 * enrolment row that students in a cohort often lack.
 */
export async function assignmentRows(models: OverviewModel[], userId: string): Promise<AssignmentRow[]> {
  const lessons: { lessonId: string; lessonTitle: string; week: number; courseId: string }[] = [];
  for (const m of models) {
    for (const w of m.weeks) {
      for (const l of w.lessons) {
        if (!l.href) continue; // not open to this person yet
        lessons.push({ lessonId: l.id, lessonTitle: l.title, week: w.num, courseId: m.courseId });
      }
    }
  }
  if (!lessons.length) return [];
  const tasks = await taskSummariesAfterGate(userId, lessons.map((l) => l.lessonId));
  const rows: AssignmentRow[] = [];
  for (const l of lessons) {
    const t = tasks.get(l.lessonId);
    if (!t) continue;
    rows.push({
      id: t.id,
      lessonId: l.lessonId,
      courseId: l.courseId,
      title: t.title,
      lessonTitle: l.lessonTitle,
      week: l.week,
      dueAt: t.dueAt,
      status: rowStatus(t.state),
      score: t.score,
      kind: t.kind,
      state: t.state,
      required: t.required,
      maxMarks: t.maxMarks,
      isLate: t.isLate,
      feedback: t.feedback,
      checkedAt: t.checkedAt,
      closed: t.closed,
    });
  }
  return rows;
}
