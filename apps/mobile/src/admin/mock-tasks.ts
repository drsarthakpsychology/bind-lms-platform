/**
 * Browser build and tests only (EXPO_PUBLIC_API_MODE=mock): the lecture task
 * review routes (GET /admin/submissions/lessons/:id, /courses/:id, accept,
 * redo, reject, reopen, accept-many, remind) in the server's shapes, with
 * one lecture holding every state so every screen works. The same rules as
 * the server: a decision writes only when the hand-in is still as the
 * reviewer saw it (409), redo, reject and reopen need the database step
 * (503 with missingStep), a note is required, marks are 0 to max. The
 * reviewer's note is saved in `feedback`; a row's `note` is the student's own.
 * It is in every bundle (src/auth imports the mock server) but only answers
 * when EXPO_PUBLIC_API_MODE=mock; offline(true) answers like an older server's
 * /api/app/v1 catch-all (a JSON not_found with its sentence).
 */
import type { RawResponse } from "@/api/client";
import type * as A from "./contract";
import { CATCH_ALL_SENTENCE } from "./screens/review-tasks";

type Ok = <T>(data: T, status?: number) => RawResponse;
type Fail = (status: number, code: "not_found" | "conflict" | "bad_request" | "unavailable", message: string, details?: Record<string, unknown>) => RawResponse;
type Is = (method: string, pattern: string) => string[] | null;

const MIN = 60_000;
const ago = (min: number) => new Date(Date.now() - min * MIN).toISOString();
const ahead = (min: number) => new Date(Date.now() + min * MIN).toISOString();

export const TASK_WORDS = {
  changed: "This changed since you opened it. Reload the page.",
  sqlStep: "Run the database step 2026_12_13_lecture_tasks.sql first.",
  noteNeeded: "Write a note for the student first.",
  dueNotSet: "The lecture is unlocked, but the task's due time could not be set. Open the lecture in Courses and save its task.",
};
const REDO_NOTES = ["I could not open this post. Make it public and send the link again.", "This post is not about this lecture.", "This is not your own post."];

type Lecture = { lessonId: string; title: string; task: A.AdminLectureTask; rows: A.AdminTaskRow[]; remindedToday: boolean };

function row(p: Partial<A.AdminTaskRow> & Pick<A.AdminTaskRow, "studentId" | "name">): A.AdminTaskRow {
  const first = p.name.split(" ")[0]!.toLowerCase();
  return { email: `${first}@example.com`, rollNumber: null, cohorts: ["Cohort Two"], onRoster: true, submissionId: null, state: "not_done", sentAt: null, late: false, link: null, text: null, note: null, hasAudio: false, files: [], quiz: null, score: null, feedback: null, redoCount: 0, reviewedAt: null, flags: [], ...p };
}

const post = (slug: string) => `https://www.linkedin.com/posts/${slug}_clinical-interview-activity-7400000000000000000-abcd`;

function seed(): Lecture[] {
  return [
    {
      lessonId: "l1",
      title: "Lecture 1: The clinical interview",
      task: { id: "t1", title: "Your task", kind: "linkedin", kindLabel: "LinkedIn post", dueAt: ago(60 * 5), allowLate: true, published: true, required: true, maxMarks: 10 },
      remindedToday: false,
      rows: [
        row({ studentId: "u5", name: "Sana Khan", rollNumber: "VIBHA-000142", submissionId: "ts1", state: "sent", sentAt: ago(60 * 30), link: { url: post("sana-khan"), handle: "sana-khan" }, note: "I made the post public this morning." }),
        row({ studentId: "u1", name: "Ananya Mehta", rollNumber: "VIBHA-000123", submissionId: "ts2", state: "sent", sentAt: ago(60 * 2), late: true, link: { url: "https://www.linkedin.com/feed/update/urn:li:activity:7400000000000000001/", handle: null }, flags: [{ kind: "name_not_in_link", text: "Name not in link" }] }),
        row({ studentId: "u12", name: "Aditi Verma", rollNumber: "VIBHA-000186", submissionId: "ts3", state: "sent", sentAt: ago(60 * 10), link: { url: post("dev-malhotra"), handle: "dev-malhotra" }, flags: [{ kind: "same_post_other_student", text: "Same post as Dev Malhotra" }, { kind: "handle_differs", text: "Different LinkedIn name from their earlier posts" }] }),
        row({ studentId: "u2", name: "Rohan Shah", rollNumber: "VIBHA-000207", submissionId: "ts4", state: "redo", sentAt: ago(60 * 40), link: { url: post("rohan-shah"), handle: "rohan-shah" }, feedback: "I could not open this post. Make it public and send the link again.", redoCount: 1, reviewedAt: ago(60 * 20) }),
        row({ studentId: "u8", name: "Dev Malhotra", rollNumber: "VIBHA-000170", submissionId: "ts5", state: "accepted", sentAt: ago(60 * 50), link: { url: post("dev-malhotra"), handle: "dev-malhotra" }, score: 8, feedback: "Clear and in your own words.", reviewedAt: ago(60 * 26), flags: [{ kind: "same_post_other_student", text: "Same post as Aditi Verma" }] }),
        row({ studentId: "u3", name: "Meera Pillai", rollNumber: "VIBHA-000118", submissionId: "ts6", state: "rejected", sentAt: ago(60 * 45), link: { url: post("someone-else"), handle: "someone-else" }, feedback: "This is not your own post.", reviewedAt: ago(60 * 24) }),
        row({ studentId: "u10", name: "Neha Joshi", rollNumber: "VIBHA-000092", cohorts: ["Cohort One"], submissionId: "ts7", state: "returned", sentAt: ago(60 * 24 * 9), text: "An older hand-in, graded before tasks.", score: 7, feedback: "Good." }),
        row({ studentId: "u4", name: "Karan Desai", rollNumber: "VIBHA-000131", onRoster: false, submissionId: "ts8", state: "sent", sentAt: ago(60 * 3), link: { url: post("karan-desai"), handle: "karan-desai" }, flags: [{ kind: "off_roster", text: "Sent, but can no longer watch this lecture" }] }),
        row({ studentId: "u6", name: "Arjun Nair", rollNumber: "VIBHA-000150" }),
        row({ studentId: "u7", name: "Priya Iyer", rollNumber: "VIBHA-000161" }),
      ],
    },
    {
      lessonId: "l2",
      title: "Lecture 2: Mental state examination",
      task: { id: "t2", title: "Your task", kind: "text", kindLabel: "Written reflection", dueAt: ahead(60 * 30), allowLate: true, published: true, required: false, maxMarks: null },
      remindedToday: false,
      rows: [
        row({ studentId: "u5", name: "Sana Khan", submissionId: "ts21", state: "sent", sentAt: ago(90), text: "Appearance and behaviour came first. I noticed how much the tone of speech tells you before any question is asked." }),
        row({ studentId: "u8", name: "Dev Malhotra", submissionId: "ts22", state: "sent", sentAt: ago(70), files: [{ id: "f22", name: "mse-reflection.pdf", format: "pdf" }], hasAudio: true }),
        row({ studentId: "u1", name: "Ananya Mehta" }),
      ],
    },
    {
      lessonId: "l3",
      title: "Lecture 3: Mood disorders",
      task: { id: "t3", title: "Your task", kind: "quiz", kindLabel: "Quiz", dueAt: null, allowLate: true, published: true, required: true, maxMarks: 5 },
      remindedToday: false,
      rows: [
        row({ studentId: "u5", name: "Sana Khan", submissionId: "ts31", state: "accepted", sentAt: ago(300), quiz: { right: 4, total: 5 }, score: 4, reviewedAt: ago(300) }),
        row({ studentId: "u1", name: "Ananya Mehta" }),
      ],
    },
  ];
}

const TAB_OF: Record<A.AdminTaskRow["state"], A.AdminTaskTab | null> = { not_done: "notsent", sent: "check", redo: "redo", accepted: "accepted", rejected: "rejected", returned: null };
const TABS: A.AdminTaskTab[] = ["check", "redo", "accepted", "rejected", "notsent", "all"];

function statsOf(rows: A.AdminTaskRow[], max: number | null): A.AdminTaskStats {
  const s: A.AdminTaskStats = { roster: 0, sent: 0, toCheck: 0, accepted: 0, redo: 0, rejected: 0, notSent: 0, onTime: 0, late: 0, averageMarks: null };
  let total = 0;
  let marked = 0;
  for (const r of rows) {
    if (r.onRoster) s.roster++;
    if (r.state === "not_done") {
      if (r.onRoster) s.notSent++;
      continue;
    }
    s.sent++;
    if (r.late) s.late++;
    else s.onTime++;
    if (r.state === "sent") s.toCheck++;
    if (r.state === "accepted") s.accepted++;
    if (r.state === "redo") s.redo++;
    if (r.state === "rejected") s.rejected++;
    if (max !== null && r.score !== null && r.state !== "sent" && r.state !== "redo") {
      marked++;
      total += r.score;
    }
  }
  s.averageMarks = marked ? Math.round((total / marked) * 10) / 10 : null;
  return s;
}

let lectures = seed();
let ready = true;
let gone = false;
let noticeOnUnlock = false;

export const tasksMock = {
  reset() {
    lectures = seed();
    ready = true;
    gone = false;
    noticeOnUnlock = false;
  },
  state: () => lectures,
  /** Before the database step: redo, reject and reopen answer 503 with missingStep. */
  setReady: (on: boolean) => void (ready = on),
  /** An older server without these routes (each answers 404). */
  offline: (on: boolean) => void (gone = on),
  /** The next unlock answers with the "due time not set" notice. */
  noticeOnUnlock: (on: boolean) => void (noticeOnUnlock = on),
  /** Someone else changed a hand-in meanwhile (a race). */
  change(submissionId: string, state: A.AdminTaskRow["state"]) {
    const r = find(submissionId);
    if (r) r.row.state = state;
  },
  /** The student page's optional Tasks list. */
  forStudent(studentId: string): A.AdminStudent["tasks"] {
    const items = lectures.flatMap((l) => l.rows.filter((r) => r.studentId === studentId).map((r) => ({ lessonId: l.lessonId, lectureTitle: l.title, courseTitle: "Clinical Psychology in Practice", kindLabel: l.task.kindLabel, required: l.task.required, state: r.state, late: r.late, link: r.link?.url ?? null, score: r.score, maxMarks: l.task.maxMarks, sentAt: r.sentAt })));
    const must = items.filter((i) => i.required);
    return { items, mustDo: { sent: must.filter((i) => i.state !== "not_done").length, total: must.length } };
  },
  /** PATCH /admin/lessons/:id answered: add the notice when asked to (an unlock). */
  withNotice(res: RawResponse, body: Record<string, unknown>): RawResponse {
    if (!noticeOnUnlock || body.status !== "unlocked" || res.status !== 200) return res;
    const j = res.json as { ok: boolean; data: Record<string, unknown> };
    return { ...res, json: { ...j, data: { ...j.data, notice: TASK_WORDS.dueNotSet } } };
  },
};

function find(submissionId: string): { lecture: Lecture; row: A.AdminTaskRow } | null {
  for (const l of lectures) {
    const r = l.rows.find((x) => x.submissionId === submissionId);
    if (r) return { lecture: l, row: r };
  }
  return null;
}

/** Answers a task review route, or null. */
export function tasksRoute(is: Is, body: Record<string, unknown>, query: Record<string, string>, role: "admin" | "view_admin", ok: Ok, fail: Fail): RawResponse | null {
  let m: string[] | null;
  if (gone) {
    // An older server: its catch-all answers these routes; everything else answers as before.
    const missing = ["GET /admin/submissions/lessons/:id", "GET /admin/submissions/courses/:id", "POST /admin/submissions/:id/accept", "POST /admin/submissions/:id/redo", "POST /admin/submissions/:id/reject", "POST /admin/submissions/:id/reopen", "POST /admin/submissions/accept-many", "POST /admin/submissions/remind"];
    return missing.some((x) => is(x.split(" ")[0]!, x.split(" ")[1]!)) ? fail(404, "not_found", CATCH_ALL_SENTENCE) : null;
  }
  if ((m = is("GET", "/admin/submissions/lessons/:id"))) {
    const l = lectures.find((x) => x.lessonId === m![0]);
    if (!l) return fail(404, "not_found", "That lecture is not there any more.");
    const tab = (TABS as string[]).includes(query.tab ?? "") ? (query.tab as A.AdminTaskTab) : "check";
    const list = l.rows.filter((r) => tab === "all" || TAB_OF[r.state] === tab);
    const size = Math.min(200, Math.max(1, Number(query.pageSize) || 50));
    const pages = Math.max(1, Math.ceil(list.length / size));
    const page = Math.min(pages, Math.max(1, Number(query.page) || 1));
    const counts = Object.fromEntries(TABS.map((t) => [t, l.rows.filter((r) => t === "all" || TAB_OF[r.state] === t).length])) as Record<A.AdminTaskTab, number>;
    return ok<A.AdminLectureReview>({ v: 1, lecture: { id: l.lessonId, title: l.title, courseId: "course1", courseTitle: "Clinical Psychology in Practice" }, task: l.task, stats: statsOf(l.rows, l.task.maxMarks), counts, tab, items: list.slice((page - 1) * size, page * size).map((r) => ({ ...r })), total: list.length, page, pageSize: size, pages, cohorts: ["Cohort One", "Cohort Two"], ready, canWrite: role === "admin", redoNotes: REDO_NOTES });
  }
  if ((m = is("GET", "/admin/submissions/courses/:id"))) {
    if (m[0] !== "course1") return ok<A.AdminCourseTasks>({ v: 1, course: { id: m[0]!, title: "Course" }, totals: statsOf([], null), lectures: [], canWrite: role === "admin" });
    return ok<A.AdminCourseTasks>({ v: 1, course: { id: "course1", title: "Clinical Psychology in Practice" }, totals: statsOf(lectures.flatMap((l) => l.rows), 10), lectures: lectures.map((l) => ({ lessonId: l.lessonId, title: l.title, task: l.task, stats: statsOf(l.rows, l.task.maxMarks) })), canWrite: role === "admin" });
  }
  if ((m = is("POST", "/admin/submissions/:id/accept"))) {
    const f = find(m[0]!);
    if (!f || f.row.state !== "sent") return fail(409, "conflict", TASK_WORDS.changed);
    const max = f.lecture.task.maxMarks;
    const raw = body.marks;
    let marks: number | null = null;
    if (raw !== null && raw !== undefined && raw !== "" && max !== null) {
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0 || n > max) return fail(400, "bad_request", `Marks must be a whole number from 0 to ${max}.`);
      marks = n;
    }
    Object.assign(f.row, { state: "accepted", score: marks, feedback: typeof body.feedback === "string" && body.feedback.trim() ? body.feedback.trim() : null, reviewedAt: new Date().toISOString() });
    return ok<A.TaskReviewResult>({ status: "approved" });
  }
  for (const action of ["redo", "reject", "reopen"] as const) {
    if ((m = is("POST", `/admin/submissions/:id/${action}`))) {
      const note = typeof body.note === "string" ? body.note.trim() : "";
      if (!note) return fail(400, "bad_request", TASK_WORDS.noteNeeded);
      const f = find(m[0]!);
      const from = action === "reopen" ? "accepted" : "sent";
      if (!f || f.row.state !== from) return fail(409, "conflict", TASK_WORDS.changed);
      if (!ready) return fail(503, "unavailable", TASK_WORDS.sqlStep, { missingStep: true });
      const to = action === "reject" ? "rejected" : "redo";
      Object.assign(f.row, { state: to, feedback: note, reviewedAt: new Date().toISOString(), redoCount: f.row.redoCount + (to === "redo" ? 1 : 0) });
      return ok<A.TaskReviewResult>({ status: to });
    }
  }
  if (is("POST", "/admin/submissions/accept-many")) {
    const ids = Array.isArray(body.ids) ? (body.ids as string[]) : [];
    let accepted = 0;
    let changed = 0;
    for (const id of ids) {
      const f = find(id);
      if (f && f.row.state === "sent") {
        Object.assign(f.row, { state: "accepted", reviewedAt: new Date().toISOString() });
        accepted++;
      } else changed++;
    }
    return ok<A.AcceptManyResult>({ accepted, changed });
  }
  if (is("POST", "/admin/submissions/remind")) {
    const l = lectures.find((x) => x.lessonId === body.lessonId);
    if (!l) return fail(404, "not_found", "No such lecture.");
    if (l.remindedToday) return ok<A.RemindResult>({ sent: 0, already: true });
    l.remindedToday = true;
    return ok<A.RemindResult>({ sent: l.rows.filter((r) => r.onRoster && r.state === "not_done").length, already: false });
  }
  return null;
}
