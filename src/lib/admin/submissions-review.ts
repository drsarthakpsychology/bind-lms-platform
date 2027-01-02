import "server-only";
import { adminSight } from "@/lib/people/sight";
import { loadRemovedIds } from "@/lib/people/hidden-ids";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { mapLimit } from "@/lib/map-limit";
import { loadTaskRosterAll, type RosterStudent } from "@/lib/admin/task-roster";
import { isMissingColumn, readTaskSettings, DEFAULT_TASK_SETTINGS } from "@/lib/course/assignment";
import { checkPostLink } from "@/lib/course/post-link";
import { kindOf, stateOf, TASK_KIND_LABELS, type TaskKind, type TaskState } from "@/lib/course/task";
import { earlierDecisions, readDecisions, splitTries, tryBegan, type TaskDecision } from "@/lib/course/task-history";
import { readStoredAnswers } from "@/lib/course/quiz";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { decideContentAccess } from "@/lib/course/content-rules";
import { REVIEW_TABS, type ReviewTab } from "@/app/(dashboard)/admin/submissions/review-words";

/**
 * The admin review of lecture tasks.
 *
 *  - loadSubmissionReview: the cross-course list (website Submissions page and
 *    the app's review list), every hand-in, newest first, then the filters.
 *  - loadLectureReview: one lecture, roster based: every student who can
 *    watch it (loadTaskRosterAll) with their hand-in or "Not sent", tabs,
 *    flags (plan 2.9) and the statistics strip.
 *  - loadCourseTaskStats: the strip per lecture and for the whole course.
 *  - taskCountsByLesson: "Task: n sent, n to check" for the course page.
 *  - loadStudentTasks: the Tasks table on the admin student page.
 *
 * Everything reads with the server key: call only after the admin check.
 * New columns (link_url, link_key, link_handle, redo_count, reviewed_at,
 * quiz_answers, max_marks) are read tolerantly; before the database step
 * 2026_12_13_lecture_tasks.sql the link is found in text_content.
 */

type Row = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number | null => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

// =================================================================== pure ===

export type ReviewFlagKind = "same_link_other_lecture" | "same_post_other_student" | "handle_differs" | "name_not_in_link" | "link_not_checked" | "off_roster";
export type ReviewFlag = { kind: ReviewFlagKind; text: string };

/** A hand-in's link as the flags see it. */
export type LinkFacts = { submissionId: string; userId: string; assignmentId: string; key: string; handle: string | null };

/**
 * The checked link of a hand-in: the stored columns after the database step,
 * else the link kept in text_content, checked again with the task's kind.
 */
export function linkOf(sub: { link_url?: unknown; link_key?: unknown; link_handle?: unknown; text_content?: unknown }, kind: TaskKind): { url: string; key: string; handle: string | null; checked: boolean } | null {
  const storedUrl = str(sub.link_url);
  const storedKey = str(sub.link_key);
  const raw = storedUrl ?? str(sub.text_content);
  if (!raw) return null;
  const kinds: ("linkedin" | "link")[] = kind === "linkedin" ? ["linkedin"] : kind === "link" ? ["link"] : storedUrl ? ["linkedin", "link"] : [];
  // `checked` is false for a LinkedIn task's link that could not be followed to a post when it was sent
  // (a short link, an unknown LinkedIn address): it was kept as pasted, so its address still says so.
  let unchecked: { url: string; key: string; handle: string | null; checked: boolean } | null = null;
  for (const k of kinds) {
    const r = checkPostLink(raw, k);
    if (!r.ok) continue;
    const found = { url: r.url, key: storedKey ?? r.key, handle: str(sub.link_handle) ?? r.handle, checked: r.checked };
    if (r.checked) return found;
    unchecked ??= found;
  }
  return unchecked;
}

/**
 * Flags for one hand-in (plan 2.9). `all` is every link hand-in known, any
 * lecture, any student. Pure.
 */
export function flagsFor(
  me: LinkFacts | null,
  all: LinkFacts[],
  ctx: { kind: TaskKind; hasLink: boolean; onRoster: boolean; lectureOf: (assignmentId: string) => string; nameOf: (userId: string) => string; linkChecked?: boolean },
): ReviewFlag[] {
  const out: ReviewFlag[] = [];
  if (!ctx.onRoster) out.push({ kind: "off_roster", text: "Not on this lecture now" });
  if (!me) return out;
  const seenLectures = new Set<string>();
  const seenPeople = new Set<string>();
  const otherHandles = new Set<string>();
  for (const o of all) {
    if (o.submissionId === me.submissionId) continue;
    if (o.userId === me.userId) {
      if (o.key === me.key && o.assignmentId !== me.assignmentId && !seenLectures.has(o.assignmentId)) {
        seenLectures.add(o.assignmentId);
        out.push({ kind: "same_link_other_lecture", text: `Same link as their task for ${ctx.lectureOf(o.assignmentId)}` });
      }
      if (o.handle) otherHandles.add(o.handle.toLowerCase());
    } else if (o.key === me.key && !seenPeople.has(o.userId)) {
      seenPeople.add(o.userId);
      out.push({ kind: "same_post_other_student", text: `Same post as ${ctx.nameOf(o.userId)}` });
    }
  }
  if (me.handle && [...otherHandles].some((h) => h !== me.handle!.toLowerCase())) {
    out.push({ kind: "handle_differs", text: "Different LinkedIn name from their earlier posts" });
  }
  const notChecked = ctx.kind === "linkedin" && ctx.hasLink && ctx.linkChecked === false;
  if (notChecked) out.push({ kind: "link_not_checked", text: "Link not checked. Open it to see the post." });
  if (ctx.kind === "linkedin" && ctx.hasLink && !me.handle && !notChecked) out.push({ kind: "name_not_in_link", text: "Name not in link" });
  return out.sort((a, b) => FLAG_ORDER.indexOf(a.kind) - FLAG_ORDER.indexOf(b.kind));
}

const FLAG_ORDER: ReviewFlagKind[] = ["off_roster", "link_not_checked", "same_link_other_lecture", "same_post_other_student", "handle_differs", "name_not_in_link"];

export type ReviewFile = { id: string; name: string; format: string | null; storagePath: string };

export type ReviewRow = {
  studentId: string;
  name: string;
  email: string | null;
  rollNumber: string | null;
  cohorts: string[];
  onRoster: boolean;
  submissionId: string | null;
  /** Task words: not_done (Not sent), sent, redo, accepted, rejected, returned (old grade). */
  state: TaskState;
  sentAt: string | null;
  late: boolean;
  link: { url: string; handle: string | null } | null;
  text: string | null;
  note: string | null;
  audioPath: string | null;
  /** The newest try. */
  files: ReviewFile[];
  /** Sent before "Do it again". */
  earlierFiles: ReviewFile[];
  /** Decisions before the one that stands, newest first. */
  earlier: TaskDecision[];
  quiz: { right: number; total: number } | null;
  score: number | null;
  feedback: string | null;
  redoCount: number;
  reviewedAt: string | null;
  flags: ReviewFlag[];
};

export function tabOfState(s: TaskState): Exclude<ReviewTab, "all"> | null {
  switch (s) {
    case "not_done":
      return "notsent";
    case "sent":
      return "check";
    case "redo":
      return "redo";
    case "accepted":
      return "accepted";
    case "rejected":
      return "rejected";
    default:
      return null; // the old "returned": under All only
  }
}

export type TaskStats = {
  /** Students who can watch the lecture now. */
  roster: number;
  /** Hand-ins of any status. */
  sent: number;
  toCheck: number;
  accepted: number;
  redo: number;
  rejected: number;
  /** On the roster with nothing sent. */
  notSent: number;
  onTime: number;
  late: number;
  /** Average marks of the hand-ins that have marks; null when none or the task has no marks. */
  averageMarks: number | null;
  marked: number;
};

export const EMPTY_STATS: TaskStats = { roster: 0, sent: 0, toCheck: 0, accepted: 0, redo: 0, rejected: 0, notSent: 0, onTime: 0, late: 0, averageMarks: null, marked: 0 };

export function statsOf(rows: ReviewRow[], maxMarks: number | null): TaskStats {
  const s: TaskStats = { ...EMPTY_STATS };
  let total = 0;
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
    if (maxMarks !== null && r.score !== null && (r.state === "accepted" || r.state === "rejected" || r.state === "returned")) {
      s.marked++;
      total += r.score;
    }
  }
  s.averageMarks = s.marked ? Math.round((total / s.marked) * 10) / 10 : null;
  return s;
}

/** Add stats of several lectures (course strip). Average marks weighted by hand-ins marked; roster is supplied (distinct students). */
export function addStats(list: TaskStats[], roster: number): TaskStats {
  const s: TaskStats = { ...EMPTY_STATS, roster };
  let total = 0;
  for (const x of list) {
    s.sent += x.sent;
    s.toCheck += x.toCheck;
    s.accepted += x.accepted;
    s.redo += x.redo;
    s.rejected += x.rejected;
    s.notSent += x.notSent;
    s.onTime += x.onTime;
    s.late += x.late;
    s.marked += x.marked;
    total += (x.averageMarks ?? 0) * x.marked;
  }
  s.averageMarks = s.marked ? Math.round((total / s.marked) * 10) / 10 : null;
  return s;
}

export type RowFilter = { tab?: ReviewTab; q?: string | null; cohort?: string | null };

/** Tab, name (or email or roll number) and cohort filters. To check: oldest first; the rest by name. */
export function filterRows(rows: ReviewRow[], { tab = "check", q, cohort }: RowFilter): ReviewRow[] {
  const needle = (q ?? "").trim().toLowerCase();
  const out = rows.filter((r) => {
    if (tab !== "all" && tabOfState(r.state) !== tab) return false;
    if (cohort && !r.cohorts.includes(cohort)) return false;
    if (needle && ![r.name, r.email ?? "", r.rollNumber ?? ""].some((v) => v.toLowerCase().includes(needle))) return false;
    return true;
  });
  if (tab === "check") out.sort((a, b) => String(a.sentAt ?? "").localeCompare(String(b.sentAt ?? "")) || a.name.localeCompare(b.name));
  return out;
}

export function tabCounts(rows: ReviewRow[], f: Omit<RowFilter, "tab"> = {}): Record<ReviewTab, number> {
  const out = {} as Record<ReviewTab, number>;
  for (const t of REVIEW_TABS) out[t.id] = filterRows(rows, { ...f, tab: t.id }).length;
  return out;
}

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number; pages: number };

export function pageOf<T>(list: T[], page?: number | null, pageSize?: number | null): Paged<T> {
  const size = Math.min(200, Math.max(1, Math.floor(Number(pageSize) || 50)));
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(pages, Math.max(1, Math.floor(Number(page) || 1)));
  return { items: list.slice((p - 1) * size, p * size), total: list.length, page: p, pageSize: size, pages };
}

// ================================================================ reading ===

const SUB_BASE = "id, user_id, assignment_id, status, text_content, audio_storage_path, note, submitted_at, is_late, score, feedback";
const SUB_EXTRA = "link_url, link_key, link_handle, redo_count, reviewed_at, quiz_answers";

type Admin = ReturnType<typeof createAdminClient>;

/** Hand-ins of these tasks, with the new columns when they exist. `ready` false: the database step is not pasted. */
async function readSubmissions(admin: Admin, assignmentIds: string[], withFiles: boolean): Promise<{ rows: Row[]; ready: boolean }> {
  if (!assignmentIds.length) return { rows: [], ready: true };
  const files = withFiles ? ", submission_files(id, original_name, storage_path, format, created_at)" : "";
  const run = (cols: string) => allRowsIn<Row>(assignmentIds, (c) => admin.from("submissions").select(cols + files).in("assignment_id", c).order("id"));
  const full = await run(`${SUB_BASE}, ${SUB_EXTRA}`);
  if (!full.error) return { rows: full.data ?? [], ready: true };
  if (!isMissingColumn(full.error)) throw new Error(full.error.message ?? "Could not read hand-ins.");
  const base = await run(SUB_BASE);
  if (base.error) throw new Error(base.error.message ?? "Could not read hand-ins.");
  return { rows: base.data ?? [], ready: false };
}

type TaskRow = { id: string; lessonId: string; title: string | null; kind: TaskKind; dueAt: string | null; allowLate: boolean; published: boolean };

async function readTasksFor(admin: Admin, lessonIds: string[]): Promise<TaskRow[]> {
  if (!lessonIds.length) return [];
  const { data } = await allRowsIn<Row>(lessonIds, (c) => admin.from("assignments").select("id, lesson_id, title, submission_type, due_at, allow_late, is_published").in("lesson_id", c).order("id"));
  return (data ?? []).map((a) => ({
    id: String(a.id),
    lessonId: String(a.lesson_id),
    title: str(a.title),
    kind: kindOf(a.submission_type as string | null).kind,
    dueAt: str(a.due_at),
    allowLate: a.allow_late !== false,
    published: a.is_published === true,
  }));
}

/** Every link hand-in on the site (for the flags), plus the lecture title of each task. Hidden and removed accounts are left out, so a flag never names one. */
async function readAllLinks(admin: Admin, excluded: Set<string>): Promise<{ links: LinkFacts[]; lectureOfTask: Map<string, string> }> {
  const { data: tasks } = await allRows<Row>(() => admin.from("assignments").select("id, lesson_id, submission_type").order("id"));
  const kinds = new Map((tasks ?? []).map((t) => [String(t.id), kindOf(t.submission_type as string | null).kind]));
  const lessonOf = new Map((tasks ?? []).map((t) => [String(t.id), String(t.lesson_id)]));
  const linkTasks = [...kinds].filter(([, k]) => k === "linkedin" || k === "link" || k === "custom").map(([id]) => id);
  const lectureOfTask = new Map<string, string>();
  const { data: lessons } = await allRowsIn<Row>([...new Set(lessonOf.values())], (c) => admin.from("lessons").select("id, title").in("id", c).order("id"));
  const titles = new Map((lessons ?? []).map((l) => [String(l.id), String(l.title ?? "another lecture")]));
  for (const [t, l] of lessonOf) lectureOfTask.set(t, titles.get(l) ?? "another lecture");
  if (!linkTasks.length) return { links: [], lectureOfTask };
  let res = await allRowsIn<Row>(linkTasks, (c) => admin.from("submissions").select("id, user_id, assignment_id, text_content, link_url, link_key, link_handle").in("assignment_id", c).order("id"));
  if (res.error && isMissingColumn(res.error)) res = await allRowsIn<Row>(linkTasks, (c) => admin.from("submissions").select("id, user_id, assignment_id, text_content").in("assignment_id", c).order("id"));
  const links: LinkFacts[] = [];
  for (const s of res.data ?? []) {
    if (excluded.has(String(s.user_id))) continue;
    const l = linkOf(s, kinds.get(String(s.assignment_id)) ?? "file");
    if (l) links.push({ submissionId: String(s.id), userId: String(s.user_id), assignmentId: String(s.assignment_id), key: l.key, handle: l.handle });
  }
  return { links, lectureOfTask };
}

async function readPeople(admin: Admin, ids: string[]): Promise<Map<string, RosterStudent>> {
  const out = new Map<string, RosterStudent>();
  if (!ids.length) return out;
  const [{ data: profiles }, { data: members }] = await Promise.all([
    allRowsIn<Row>(ids, (c) => admin.from("profiles").select("id, name, email, roll_number").in("id", c).order("id")),
    allRowsIn<Row>(ids, (c) => admin.from("cohort_members").select("user_id, cohort_id").in("user_id", c).order("user_id").order("cohort_id")),
  ]);
  const cohortIds = [...new Set((members ?? []).map((m) => String(m.cohort_id)))];
  const { data: cohorts } = await allRowsIn<Row>(cohortIds, (c) => admin.from("cohorts").select("id, name").in("id", c).order("id"));
  const cname = new Map((cohorts ?? []).map((c) => [String(c.id), String(c.name ?? "")]));
  for (const p of profiles ?? []) {
    const id = String(p.id);
    const mine = (members ?? []).filter((m) => String(m.user_id) === id).map((m) => cname.get(String(m.cohort_id)) ?? "").filter(Boolean).sort();
    out.set(id, { id, name: str(p.name), email: str(p.email), rollNumber: str(p.roll_number), cohorts: mine });
  }
  return out;
}

const displayName = (p: { name: string | null; email: string | null } | undefined, id: string) => p?.name?.trim() || (p?.email ?? "").split("@")[0] || `Student ${id.slice(0, 6)}`;

export type LectureTask = {
  id: string;
  title: string | null;
  kind: TaskKind;
  kindLabel: string;
  dueAt: string | null;
  allowLate: boolean;
  published: boolean;
  required: boolean;
  maxMarks: number | null;
};

type Built = { task: LectureTask; rows: ReviewRow[]; stats: TaskStats; ready: boolean; rosterIds: string[] };

/** All rows and the stats of one lecture's task. */
async function buildLecture(
  admin: Admin,
  lessonId: string,
  t: TaskRow,
  shared: { links: LinkFacts[]; lectureOfTask: Map<string, string>; excluded: Set<string> },
  rosterRead?: Promise<RosterStudent[]>,
): Promise<Built> {
  const [settings, roster, subs] = await Promise.all([readTaskSettings(admin as never, [t.id]), rosterRead ?? loadTaskRosterAll(lessonId, { seenOnly: true }), readSubmissions(admin, [t.id], true)]);
  const st = settings.get(t.id) ?? DEFAULT_TASK_SETTINGS;
  const task: LectureTask = { id: t.id, title: t.title, kind: t.kind, kindLabel: TASK_KIND_LABELS[t.kind], dueAt: t.dueAt, allowLate: t.allowLate, published: t.published, required: st.required, maxMarks: st.maxMarks };

  const onRoster = new Set(roster.map((s) => s.id));
  const subByUser = new Map<string, Row>();
  for (const s of subs.rows) if (!shared.excluded.has(String(s.user_id))) subByUser.set(String(s.user_id), s);
  const offIds = [...subByUser.keys()].filter((id) => !onRoster.has(id));
  const linkUserIds = [...new Set(shared.links.map((l) => l.userId))].filter((id) => !onRoster.has(id) && !offIds.includes(id));
  const people = await readPeople(admin, [...offIds, ...linkUserIds]);
  for (const r of roster) people.set(r.id, r);

  const nameOf = (id: string) => displayName(people.get(id), id);
  const history = await readDecisions(admin, subs.rows.filter((s) => s.reviewed_at).map((s) => String(s.id)));
  const rows: ReviewRow[] = [];
  const add = (p: RosterStudent, isOn: boolean) => {
    const s = subByUser.get(p.id) ?? null;
    const link = s ? linkOf(s, t.kind) : null;
    const me: LinkFacts | null = s && link ? { submissionId: String(s.id), userId: p.id, assignmentId: t.id, key: link.key, handle: link.handle } : null;
    const quiz = s ? readStoredAnswers(s.quiz_answers) : null;
    const said = s ? history.get(String(s.id)) : undefined;
    const tries = splitTries(((s?.submission_files as Row[] | null | undefined) ?? []) as (Row & { created_at?: string | null })[], s ? tryBegan({ status: str(s.status), redoCount: Number(s.redo_count) || 0, reviewedAt: str(s.reviewed_at) }, said) : null);
    const file = (f: Row): ReviewFile => ({ id: String(f.id), name: String(f.original_name ?? "file"), format: str(f.format), storagePath: String(f.storage_path ?? "") });
    rows.push({
      studentId: p.id,
      name: displayName(p, p.id),
      email: p.email,
      rollNumber: p.rollNumber,
      cohorts: p.cohorts,
      onRoster: isOn,
      submissionId: s ? String(s.id) : null,
      state: s ? stateOf(String(s.status ?? "pending_review")) : "not_done",
      sentAt: s ? str(s.submitted_at) : null,
      late: Boolean(s?.is_late),
      link: link ? { url: link.url, handle: link.handle } : null,
      // A link task keeps the link in text_content: shown as the link, not again as text.
      text: s && !(link && (t.kind === "linkedin" || t.kind === "link")) ? str(s.text_content) : null,
      note: s ? str(s.note) : null,
      audioPath: s ? str(s.audio_storage_path) : null,
      files: tries.now.map(file),
      earlierFiles: tries.earlier.map(file),
      earlier: s ? earlierDecisions(str(s.status), said) : [],
      quiz: quiz ? { right: quiz.right, total: quiz.total } : null,
      score: s ? num(s.score) : null,
      feedback: s ? str(s.feedback) : null,
      redoCount: s ? Math.max(0, Number(s.redo_count) || 0) : 0,
      reviewedAt: s ? str(s.reviewed_at) : null,
      flags: s ? flagsFor(me, shared.links, { kind: t.kind, hasLink: Boolean(link), linkChecked: link?.checked, onRoster: isOn, lectureOf: (a) => shared.lectureOfTask.get(a) ?? "another lecture", nameOf }) : [],
    });
  };
  for (const r of roster) add(r, true);
  for (const id of offIds) add(people.get(id) ?? { id, name: null, email: null, rollNumber: null, cohorts: [] }, false);
  rows.sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId));
  return { task, rows, stats: statsOf(rows, task.maxMarks), ready: subs.ready, rosterIds: roster.map((r) => r.id) };
}

async function excludedIds(): Promise<Set<string>> {
  const [hidden, removed] = await Promise.all([adminSight().then((x) => x.hiddenPeople), loadRemovedIds().catch(() => new Set<string>())]);
  return new Set([...hidden, ...removed]);
}

export type LectureReview = {
  lecture: { id: string; title: string; courseId: string; courseTitle: string };
  /** Null: this lecture has no task. */
  task: LectureTask | null;
  stats: TaskStats;
  counts: Record<ReviewTab, number>;
  tab: ReviewTab;
  page: Paged<ReviewRow>;
  /** Cohort names on this lecture (the cohort filter). */
  cohorts: string[];
  /** False until the database step is pasted (Do it again and Not accepted need it). */
  ready: boolean;
};

/** One lecture's review. Null when the lecture does not exist. */
export async function loadLectureReview(lessonId: string, opts: RowFilter & { page?: number | null; pageSize?: number | null } = {}): Promise<LectureReview | null> {
  const admin = createAdminClient();
  const { data: lesson } = await admin.from("lessons").select("id, title, course_id").eq("id", lessonId).maybeSingle();
  if (!lesson) return null;
  const l = lesson as Row;
  const { data: course } = await admin.from("courses").select("id, title").eq("id", String(l.course_id)).maybeSingle();
  const lecture = { id: lessonId, title: String(l.title ?? "Lecture"), courseId: String(l.course_id ?? ""), courseTitle: String((course as Row | null)?.title ?? "") };
  const tab = opts.tab ?? "check";
  const tasks = await readTasksFor(admin, [lessonId]);
  const t = tasks[0];
  if (!t) {
    const empty = {} as Record<ReviewTab, number>;
    for (const x of REVIEW_TABS) empty[x.id] = 0;
    return { lecture, task: null, stats: { ...EMPTY_STATS }, counts: empty, tab, page: pageOf([], 1, opts.pageSize), cohorts: [], ready: true };
  }
  const excluded = await excludedIds();
  const shared = await readAllLinks(admin, excluded);
  const built = await buildLecture(admin, lessonId, t, { ...shared, excluded });
  const filter = { q: opts.q, cohort: opts.cohort };
  return {
    lecture,
    task: built.task,
    stats: built.stats,
    counts: tabCounts(built.rows, filter),
    tab,
    page: pageOf(filterRows(built.rows, { ...filter, tab }), opts.page, opts.pageSize),
    cohorts: [...new Set(built.rows.flatMap((r) => r.cohorts))].sort(),
    ready: built.ready,
  };
}

/** Every row of one lecture's task (the CSV), with the task. Null when the lecture has no task. */
export async function loadLectureRowsAll(lessonId: string): Promise<{ lecture: LectureReview["lecture"]; task: LectureTask; rows: ReviewRow[] } | null> {
  const admin = createAdminClient();
  const { data: lesson } = await admin.from("lessons").select("id, title, course_id").eq("id", lessonId).maybeSingle();
  if (!lesson) return null;
  const l = lesson as Row;
  const { data: course } = await admin.from("courses").select("id, title").eq("id", String(l.course_id)).maybeSingle();
  const t = (await readTasksFor(admin, [lessonId]))[0];
  if (!t) return null;
  const excluded = await excludedIds();
  const shared = await readAllLinks(admin, excluded);
  const built = await buildLecture(admin, lessonId, t, { ...shared, excluded });
  return { lecture: { id: lessonId, title: String(l.title ?? "Lecture"), courseId: String(l.course_id ?? ""), courseTitle: String((course as Row | null)?.title ?? "") }, task: built.task, rows: built.rows };
}

export type CourseLectureStats = { lessonId: string; title: string; task: LectureTask; stats: TaskStats };
export type CourseTaskStats = { course: { id: string; title: string }; lectures: CourseLectureStats[]; totals: TaskStats; rows: { lessonId: string; lectureTitle: string; task: LectureTask; row: ReviewRow }[] };

/** The statistics strip per lecture and for a whole course (lectures that have a task). Null when the course does not exist. */
export async function loadCourseTaskStats(courseId: string, opts: { withRows?: boolean } = {}): Promise<CourseTaskStats | null> {
  const admin = createAdminClient();
  const { data: course } = await admin.from("courses").select("id, title").eq("id", courseId).maybeSingle();
  if (!course) return null;
  const { data: lessons } = await allRows<Row>(() => admin.from("lessons").select("id, title, order_index").eq("course_id", courseId).order("id"));
  const lessonList = (lessons ?? []).sort((a, b) => (Number(a.order_index) || 0) - (Number(b.order_index) || 0));
  const tasks = await readTasksFor(admin, lessonList.map((l) => String(l.id)));
  const taskOf = new Map<string, TaskRow>();
  for (const t of tasks) if (!taskOf.has(t.lessonId)) taskOf.set(t.lessonId, t);
  const withTask = lessonList.filter((l) => taskOf.has(String(l.id)));
  const lessonIds = withTask.map((l) => String(l.id));
  const [excluded, { data: links }, { data: grants }] = await Promise.all([
    excludedIds(),
    allRowsIn<Row>(lessonIds, (c) => admin.from("lesson_cohorts").select("lesson_id, cohort_id").in("lesson_id", c).order("lesson_id").order("cohort_id")),
    allRowsIn<Row>(lessonIds, (c) => admin.from("lesson_grants").select("lesson_id, user_id").in("lesson_id", c).order("lesson_id").order("user_id")),
  ]);
  const shared = await readAllLinks(admin, excluded);

  // Lectures shared with the same cohorts and given to the same people have
  // the same roster (enrolment is per course): read it once per such set.
  const keyOf = new Map<string, string>();
  for (const id of lessonIds) {
    const cs = (links ?? []).filter((r) => String(r.lesson_id) === id).map((r) => String(r.cohort_id)).sort();
    const gs = (grants ?? []).filter((r) => String(r.lesson_id) === id).map((r) => String(r.user_id)).sort();
    keyOf.set(id, `${cs.join(",")}|${gs.join(",")}`);
  }
  const rosterBy = new Map<string, Promise<RosterStudent[]>>();
  const rosterFor = (lessonId: string) => {
    const k = keyOf.get(lessonId) ?? lessonId;
    let p = rosterBy.get(k);
    if (!p) rosterBy.set(k, (p = loadTaskRosterAll(lessonId, { seenOnly: true })));
    return p;
  };

  // At most 4 lectures at a time; results keep the lecture order.
  const built = await mapLimit(withTask, 4, (l) => buildLecture(admin, String(l.id), taskOf.get(String(l.id))!, { ...shared, excluded }, rosterFor(String(l.id))));
  const lectures: CourseLectureStats[] = [];
  const rows: CourseTaskStats["rows"] = [];
  const students = new Set<string>();
  withTask.forEach((l, i) => {
    const b = built[i];
    b.rosterIds.forEach((id) => students.add(id));
    lectures.push({ lessonId: String(l.id), title: String(l.title ?? "Lecture"), task: b.task, stats: b.stats });
    if (opts.withRows) for (const row of b.rows) rows.push({ lessonId: String(l.id), lectureTitle: String(l.title ?? "Lecture"), task: b.task, row });
  });
  return { course: { id: String((course as Row).id), title: String((course as Row).title ?? "") }, lectures, totals: addStats(lectures.map((x) => x.stats), students.size), rows };
}

/**
 * For the admin course page: per lecture with a task, hand-ins sent and
 * waiting for a check ("Task: n sent, n to check"). Light: no roster.
 */
export async function taskCountsByLesson(courseId: string): Promise<Record<string, { sent: number; toCheck: number }>> {
  const admin = createAdminClient();
  const { data: lessons } = await allRows<Row>(() => admin.from("lessons").select("id").eq("course_id", courseId).order("id"));
  const tasks = await readTasksFor(admin, (lessons ?? []).map((l) => String(l.id)));
  const out: Record<string, { sent: number; toCheck: number }> = {};
  if (!tasks.length) return out;
  const lessonOfTask = new Map(tasks.map((t) => [t.id, t.lessonId]));
  for (const t of tasks) out[t.lessonId] ??= { sent: 0, toCheck: 0 };
  const [{ data: subs }, excluded] = await Promise.all([
    allRowsIn<Row>(tasks.map((t) => t.id), (c) => admin.from("submissions").select("id, user_id, assignment_id, status").in("assignment_id", c).order("id")),
    excludedIds(),
  ]);
  for (const s of subs ?? []) {
    if (excluded.has(String(s.user_id))) continue;
    const c = out[lessonOfTask.get(String(s.assignment_id)) ?? ""];
    if (!c) continue;
    c.sent++;
    if (s.status === "pending_review") c.toCheck++;
  }
  return out;
}

export type StudentTask = {
  lessonId: string;
  lectureTitle: string;
  courseTitle: string;
  kindLabel: string;
  required: boolean;
  state: TaskState;
  late: boolean;
  link: string | null;
  score: number | null;
  maxMarks: number | null;
  sentAt: string | null;
};

/**
 * One student's tasks for the admin student page: every live task on a
 * lecture they can watch now, with their status, and "Sent x of y must-do tasks".
 */
export async function loadStudentTasks(userId: string): Promise<{ tasks: StudentTask[]; mustDo: { sent: number; total: number } }> {
  const admin = createAdminClient();
  const { data: tasks } = await allRows<Row>(() => admin.from("assignments").select("id, lesson_id, submission_type, is_published").eq("is_published", true).order("id"));
  const list = tasks ?? [];
  if (!list.length) return { tasks: [], mustDo: { sent: 0, total: 0 } };
  const lessonIds = [...new Set(list.map((t) => String(t.lesson_id)))];
  const { data: lessons } = await allRowsIn<Row>(lessonIds, (c) => admin.from("lessons").select("id, title, course_id, status, order_index").in("id", c).order("id"));
  const courseIds = [...new Set((lessons ?? []).map((l) => String(l.course_id)))];
  const [{ data: courses }, { data: profile }, { data: enrolled }, access, settings, subs] = await Promise.all([
    allRowsIn<Row>(courseIds, (c) => admin.from("courses").select("id, title, is_published").in("id", c).order("id")),
    admin.from("profiles").select("id, scope").eq("id", userId).maybeSingle(),
    admin.from("course_enrollments").select("course_id").eq("user_id", userId),
    loadStudentAccess(userId),
    readTaskSettings(admin as never, list.map((t) => String(t.id))),
    (async () => {
      let r = await admin.from("submissions").select(`${SUB_BASE}, link_url, link_key, link_handle`).eq("user_id", userId);
      if (r.error && isMissingColumn(r.error)) r = (await admin.from("submissions").select(SUB_BASE).eq("user_id", userId)) as typeof r;
      return (r.data ?? []) as Row[];
    })(),
  ]);
  const courseBy = new Map((courses ?? []).map((c) => [String(c.id), c]));
  const lessonBy = new Map((lessons ?? []).map((l) => [String(l.id), l]));
  const enrolledIn = new Set(((enrolled ?? []) as Row[]).map((e) => String(e.course_id)));
  const subOf = new Map(subs.map((s) => [String(s.assignment_id), s]));
  // One task per lecture (the first by id, as everywhere else), so a lecture
  // never shows twice and must-do is not counted twice.
  const seenLesson = new Set<string>();
  const out: StudentTask[] = [];
  for (const t of list) {
    if (seenLesson.has(String(t.lesson_id))) continue;
    seenLesson.add(String(t.lesson_id));
    const lesson = lessonBy.get(String(t.lesson_id));
    if (!lesson || lesson.status === "hidden") continue;
    const course = courseBy.get(String(lesson.course_id));
    const may = decideContentAccess({
      isAdmin: false,
      published: course?.is_published === true,
      lecturesOnly: (profile as Row | null)?.scope === "lectures_only",
      enrolled: enrolledIn.has(String(lesson.course_id)),
      access,
      lessonId: String(lesson.id),
    });
    if (!may) continue;
    const kind = kindOf(t.submission_type as string | null).kind;
    const st = settings.get(String(t.id)) ?? DEFAULT_TASK_SETTINGS;
    const s = subOf.get(String(t.id));
    out.push({
      lessonId: String(lesson.id),
      lectureTitle: String(lesson.title ?? "Lecture"),
      courseTitle: String(course?.title ?? ""),
      kindLabel: TASK_KIND_LABELS[kind],
      required: st.required,
      state: s ? stateOf(String(s.status ?? "pending_review")) : "not_done",
      late: Boolean(s?.is_late),
      link: s ? (linkOf(s, kind)?.url ?? null) : null,
      score: s ? num(s.score) : null,
      maxMarks: st.maxMarks,
      sentAt: s ? str(s.submitted_at) : null,
    });
  }
  out.sort((a, b) => a.courseTitle.localeCompare(b.courseTitle) || (Number(lessonBy.get(a.lessonId)?.order_index) || 0) - (Number(lessonBy.get(b.lessonId)?.order_index) || 0) || a.lectureTitle.localeCompare(b.lectureTitle));
  const must = out.filter((x) => x.required);
  return { tasks: out, mustDo: { sent: must.filter((x) => x.state !== "not_done").length, total: must.length } };
}

/** The history is read with the server key (after the page's own admin check); without the key there is none to show. */
function serverKey(): unknown {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

// ===================================================== the cross-course list ===

export type ReviewFilters = { courseFilter?: string | null; assignmentFilter?: string | null; statusFilter?: string | null; q?: string | null };

/**
 * The admin Submissions review list (website page and the app's review
 * screen): every hand-in, newest first (not capped), with its assignment,
 * lecture, course, student and files, test accounts left out, then the
 * filters. status: pending | redo | accepted (approved) | rejected | graded
 * (approved or the old returned). Call it only after the admin check.
 *
 * `onlyWaiting`: reads only the hand-ins to check and their files (admin Today), and a read that fails is an error, not an empty list.
 */
export async function loadSubmissionReview({ courseFilter, assignmentFilter, statusFilter, q }: ReviewFilters = {}, opts: { onlyWaiting?: true } = {}) {
  const supabase = await createClient();
  const cols = "id, assignment_id, user_id, text_content, audio_storage_path, status, note, submitted_at, is_late, score, feedback";
  const subsRead = async () => {
    const run = (c: string) => allRows<Row>(() => (opts.onlyWaiting ? supabase.from("submissions").select(c).eq("status", "pending_review") : supabase.from("submissions").select(c)).order("submitted_at", { ascending: false }).order("id"));
    const full = await run(`${cols}, link_url, link_handle, redo_count, reviewed_at`);
    if (!full.error || !isMissingColumn(full.error)) return full;
    return run(cols);
  };

  const subsP = subsRead();
  const FILE_COLS = "id, submission_id, original_name, storage_path, format, created_at";
  const [{ data: submissions, error: subsError }, { data: assignments }, { data: lessons }, { data: courses }, { data: profiles }, { data: files }] = await Promise.all([
    subsP,
    supabase.from("assignments").select("id, lesson_id, title, prompt_text, submission_type"),
    supabase.from("lessons").select("id, title, course_id"),
    supabase.from("courses").select("id, title"),
    supabase.from("profiles").select("id, email, name").eq("role", "student"),
    opts.onlyWaiting
      ? subsP.then((r) => allRowsIn((r.data ?? []).map((s) => String(s.id)), (c) => supabase.from("submission_files").select(FILE_COLS).in("submission_id", c).order("id")))
      : allRows(() => supabase.from("submission_files").select(FILE_COLS).order("id")),
  ]);
  if (opts.onlyWaiting && subsError) throw new Error(subsError.message ?? "Could not read hand-ins.");

  const assignmentsById = new Map((assignments ?? []).map((a) => [a.id, a]));
  const lessonsById = new Map((lessons ?? []).map((l) => [l.id, l]));
  const coursesById = new Map((courses ?? []).map((c) => [c.id, c]));
  const emailsById = new Map((profiles ?? []).map((p) => [p.id, p.email]));
  const namesById = new Map((profiles ?? []).map((p) => [p.id, (p.name as string | null) ?? null]));
  const filesBySubmission = new Map<string, typeof files>();
  for (const f of files ?? []) {
    const list = filesBySubmission.get(f.submission_id) ?? [];
    list.push(f);
    filesBySubmission.set(f.submission_id, list);
  }

  const history = await readDecisions(serverKey(), ((submissions ?? []) as Row[]).filter((s) => s.reviewed_at).map((s) => String(s.id)));
  const needle = (q ?? "").trim().toLowerCase();
  const hidden = (await adminSight()).hiddenPeople;
  const enriched = ((submissions ?? []) as Row[])
    .filter((s) => !hidden.has(s.user_id as string))
    .map((s) => {
      const assignment = assignmentsById.get(s.assignment_id);
      const lesson = assignment ? lessonsById.get(assignment.lesson_id) : undefined;
      const course = lesson ? coursesById.get(lesson.course_id) : undefined;
      const kind = kindOf((assignment?.submission_type as string | null) ?? null).kind;
      const link = linkOf(s, kind);
      const said = history.get(s.id as string);
      const tries = splitTries(filesBySubmission.get(s.id as string) ?? [], tryBegan({ status: s.status as string, redoCount: Number(s.redo_count) || 0, reviewedAt: str(s.reviewed_at) }, said));
      return {
        id: s.id as string,
        assignment_id: s.assignment_id as string,
        user_id: s.user_id as string,
        text_content: (s.text_content as string | null) ?? null,
        audio_storage_path: (s.audio_storage_path as string | null) ?? null,
        status: s.status as "pending_review" | "approved" | "returned" | "redo" | "rejected",
        note: (s.note as string | null) ?? null,
        submitted_at: s.submitted_at as string,
        is_late: Boolean(s.is_late),
        score: num(s.score),
        feedback: (s.feedback as string | null) ?? null,
        state: stateOf(s.status as string),
        linkUrl: link?.url ?? null,
        linkHandle: link?.handle ?? null,
        redoCount: Math.max(0, Number(s.redo_count) || 0),
        reviewedAt: str(s.reviewed_at),
        kind,
        assignmentTitle: assignment?.title ?? assignment?.prompt_text ?? "Untitled assignment",
        assignmentId: s.assignment_id as string,
        lessonId: (lesson?.id as string | undefined) ?? null,
        lessonTitle: lesson?.title ?? "Unknown lesson",
        courseId: course?.id ?? "",
        courseTitle: course?.title ?? "Unknown course",
        studentEmail: emailsById.get(s.user_id) ?? (s.user_id as string),
        studentName: namesById.get(s.user_id)?.trim() || String(emailsById.get(s.user_id) ?? "").split("@")[0] || "Student",
        files: tries.now,
        earlierFiles: tries.earlier,
        earlier: earlierDecisions(s.status as string, said),
      };
    })
    .filter((s) => {
      if (courseFilter && s.courseId !== courseFilter) return false;
      if (assignmentFilter && s.assignmentId !== assignmentFilter) return false;
      if (statusFilter === "pending" && s.status !== "pending_review") return false;
      if (statusFilter === "graded" && !["returned", "approved"].includes(s.status)) return false;
      if (statusFilter === "redo" && s.status !== "redo") return false;
      if (statusFilter === "accepted" && s.status !== "approved") return false;
      if (statusFilter === "rejected" && s.status !== "rejected") return false;
      if (needle && ![s.studentName, String(s.studentEmail)].some((v) => v.toLowerCase().includes(needle))) return false;
      return true;
    });

  const pendingCount = ((submissions ?? []) as Row[]).filter((s) => s.status === "pending_review" && !hidden.has(s.user_id as string)).length;
  return { enriched, pendingCount, courses: courses ?? [], assignments: assignments ?? [], lessons: lessons ?? [] };
}
