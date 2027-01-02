import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { BUILT_IN_TASK_DEFAULT, DUE_NOT_SET, KIND_LOCKED, QUIZ_DB_STEP, QUIZ_NEEDS_QUESTIONS, TASK_DEFAULT_KEY, pendingDueKey, setupFromDefault, type TaskSetup } from "@/lib/course/task-default";
import { CHANGED } from "@/lib/ops/seen";
import { DEFAULT_TASK_INSTRUCTIONS, TASK_KINDS, type TaskKind } from "@/lib/course/task";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  superAdmin: true,
  /** The SQL step is not pasted: settings columns and the quiz table are missing. */
  noSql: false,
  heads: new Map<string, number>(),
  live: [] as string[],
  /** Status the database gives a new lesson (null: no status, read as unlocked). */
  lessonDefault: null as string | null,
  /** Making a task live (is_published: true alone) fails. */
  failShow: false,
  /** The waiting-hours store can't be read / written. */
  failSettingsRead: false,
  failSettingsWrite: false,
  /** Writing only the due time fails. */
  failDueWrite: false,
}));
vi.mock("@/lib/auth/guards", () => ({
  requireSuperAdmin: async () => (h.superAdmin ? { id: "me", role: "admin" } : null),
  requireAdmin: async () => ({ id: "me", role: "admin" }),
}));
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskLive: async (id: string) => { h.live.push(id); return { sent: 1 }; } }));

const SETTING_KEYS = ["is_required", "objectives", "prompts", "guidelines", "min_words", "max_words", "rubric", "max_marks", "resubmit"];
const missingColumn = { data: null, error: { code: "42703", message: "column assignments.is_required does not exist" } };
function from(t: string) {
  if (h.noSql && t === "assignment_quizzes") return makeTestDb({}, ["assignment_quizzes"]).from(t);
  const q = h.db.from(t);
  if (t === "lessons" && h.lessonDefault) {
    const insert = q.insert.bind(q);
    (q as unknown as { insert: typeof insert }).insert = (p) => insert({ status: h.lessonDefault, ...(p as object) });
  }
  const settingsErr = { data: null, error: { code: "57014", message: "timeout" } };
  if (t === "admin_settings" && (h.failSettingsRead || h.failSettingsWrite)) {
    if (h.failSettingsRead) (q as unknown as { select: unknown }).select = () => ({ eq: () => ({ maybeSingle: () => Promise.resolve(settingsErr) }) });
    if (h.failSettingsWrite) {
      (q as unknown as { upsert: unknown }).upsert = () => Promise.resolve(settingsErr);
      (q as unknown as { delete: unknown }).delete = () => ({ eq: () => Promise.resolve(settingsErr) });
    }
  }
  if (h.failDueWrite && t === "assignments") {
    const update = q.update.bind(q);
    (q as unknown as { update: unknown }).update = (p: Record<string, unknown>) =>
      Object.keys(p).length === 1 && "due_at" in p ? { eq: () => Promise.resolve(settingsErr) } : update(p);
  }
  if (h.failShow && t === "assignments") {
    const update = q.update.bind(q);
    (q as unknown as { update: unknown }).update = (p: Record<string, unknown>) =>
      Object.keys(p).length === 1 && p.is_published === true ? { eq: () => Promise.resolve({ data: null, error: { code: "57014", message: "timeout" } }) } : update(p);
  }
  if (h.noSql && t === "assignments") {
    const update = q.update.bind(q);
    const select = q.select.bind(q);
    (q as unknown as { update: unknown }).update = (p: Record<string, unknown>) =>
      Object.keys(p).some((k) => SETTING_KEYS.includes(k)) ? { eq: () => Promise.resolve(missingColumn) } : update(p);
    (q as unknown as { select: unknown }).select = (cols?: string, opts?: { count?: string; head?: boolean }) =>
      cols && cols.includes("is_required") ? { eq: () => ({ maybeSingle: () => Promise.resolve(missingColumn) }), in: () => Promise.resolve(missingColumn) } : select(cols, opts);
  }
  return q;
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from }), createAdminClient: () => ({ from }) }));
vi.mock("@/lib/cohorts/admin-data", () => ({ loadCourseCohorts: async () => ({ ready: false, cohorts: [] }) }));
vi.mock("@/lib/media/r2", () => ({
  readR2Piece: async () => new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]), headR2Object: async (_b: string, key: string) => h.heads.get(key) ?? null,
  signR2UploadUrl: async () => "",
  createR2MultipartUpload: async () => "",
  signR2UploadPartUrl: async () => "",
  listR2UploadedParts: async () => [],
  completeR2MultipartUpload: async () => undefined,
  abortR2MultipartUpload: async () => undefined,
}));

import { createLessonWithVideo, setAssignmentPublished, setLessonStatus, updateLesson } from "./actions";
import { loadLessonTask, saveLessonTask } from "./assignment-actions";
import { loadDefaultForPage, saveTaskDefaultAction } from "./task-default-actions";

const C1 = "11111111-1111-4111-8111-111111111111";
const KEY = `lessons/${C1}/source/lecture.mp4`;
const NOW = Date.parse("2026-12-14T04:30:00.000Z"); // 10 am in India

const setup = (over: Partial<TaskSetup> = {}): TaskSetup => ({ ...setupFromDefault(BUILT_IN_TASK_DEFAULT), ...over });
const quizOf = () => [{ id: "q1", q: "Which lobe?", options: ["Frontal", "Occipital"], answer: 0, why: "Planning." }];
const forKind = (kind: TaskKind): Partial<TaskSetup> => ({
  kind,
  instructions: DEFAULT_TASK_INSTRUCTIONS[kind],
  parts: kind === "custom" ? ["text", "link"] : ["text"],
  quiz: kind === "quiz" ? quizOf() : [],
});
const task = () => h.db.tables.assignments[0];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  process.env.R2_BUCKET_NAME = "videos";
  h.superAdmin = true;
  h.noSql = false;
  h.live = [];
  h.lessonDefault = null;
  h.failShow = false;
  h.failSettingsRead = false;
  h.failSettingsWrite = false;
  h.failDueWrite = false;
  h.heads = new Map([[KEY, 99]]);
  h.db = makeTestDb({
    lessons: [{ id: "L1", course_id: C1, title: "Old lecture", requires_assignment: false }],
    assignments: [],
    assignment_quizzes: [],
    submissions: [],
    admin_settings: [],
    media_assets: [],
  });
});

describe("upload form: a new lecture with its task", () => {
  const form = (t?: TaskSetup) => {
    const fd = new FormData();
    fd.set("title", "Interviewing");
    fd.set("videoPath", KEY);
    fd.set("orderIndex", "2");
    fd.set("week", "1");
    if (t) fd.set("task", JSON.stringify(t));
    return fd;
  };
  const newLesson = () => h.db.tables.lessons.find((l) => l.title === "Interviewing")!;

  it("defaults untouched: a live LinkedIn task, 72 hours from when students can watch, must do, no lock", async () => {
    const r = await createLessonWithVideo(C1, { error: null }, form(setup()));
    expect(r.error).toBeNull();
    expect(task()).toMatchObject({ lesson_id: newLesson().id, submission_type: "linkedin", is_published: true, allow_late: true, is_required: true, title: "Interviewing" });
    // A new video is prepared first, so the hours wait for the opening.
    expect(task().due_at).toBeNull();
    expect(h.db.tables.admin_settings.find((r) => r.key === pendingDueKey(String(task().id)))?.value).toEqual({ hours: 72 });
    expect(newLesson().requires_assignment).toBe(false);
    expect(h.live).toEqual([task().id]);
    expect(r.taskNeedsDbStep).toBe(false);
  });

  it.each(TASK_KINDS.map((k) => [k]))("kind %s is stored as chosen", async (kind) => {
    const r = await createLessonWithVideo(C1, { error: null }, form(setup(forKind(kind))));
    expect(r.error).toBeNull();
    expect(task().submission_type).toBe(kind === "custom" ? "custom,text,link" : kind);
    if (kind === "quiz") expect(h.db.tables.assignment_quizzes[0]).toMatchObject({ assignment_id: task().id, questions: [expect.objectContaining({ answer: 0 })] });
  });

  it("No task: no task row, no lock", async () => {
    const r = await createLessonWithVideo(C1, { error: null }, form(setup({ on: false, lockWatched: true })));
    expect(r.error).toBeNull();
    expect(h.db.tables.assignments).toHaveLength(0);
    expect(newLesson().requires_assignment).toBe(false);
  });

  it("a mistake in the task stops before anything is saved", async () => {
    const r = await createLessonWithVideo(C1, { error: null }, form(setup({ kind: "quiz", quiz: [] })));
    expect(r.error).toBe("Add at least one question.");
    expect(h.db.tables.lessons).toHaveLength(1);
  });

  it("lock Mark as watched when asked", async () => {
    await createLessonWithVideo(C1, { error: null }, form(setup({ lockWatched: true })));
    expect(newLesson().requires_assignment).toBe(true);
  });

  it("a moved due time is used as is", async () => {
    await createLessonWithVideo(C1, { error: null }, form(setup({ dueMoved: true, dueAt: "2026-12-20T12:30:00.000Z" })));
    expect(task().due_at).toBe("2026-12-20T12:30:00.000Z");
  });

  it("older callers with no task field add no task", async () => {
    const r = await createLessonWithVideo(C1, { error: null }, form());
    expect(r.error).toBeNull();
    expect(h.db.tables.assignments).toHaveLength(0);
  });

  it("before the SQL step: the basic task saves and the admin is told", async () => {
    h.noSql = true;
    const r = await createLessonWithVideo(C1, { error: null }, form(setup({ maxMarks: 10 })));
    expect(r.error).toBeNull();
    expect(r.taskNeedsDbStep).toBe(true);
    expect(task()).toMatchObject({ submission_type: "linkedin", is_published: true, allow_late: true, due_at: null });
    expect(task().max_marks).toBeUndefined();
  });

  it("a quiz before the SQL step is saved hidden, with one line why", async () => {
    h.noSql = true;
    const r = await createLessonWithVideo(C1, { error: null }, form(setup(forKind("quiz"))));
    expect(r.error).toBeNull();
    expect(r.taskNotice).toBe(QUIZ_DB_STEP);
    expect(task().is_published).toBe(false);
    expect(h.live).toEqual([]);
  });
});

describe("two admins on one lecture (website)", () => {
  const words = { title: "Old lecture", description: null, week: null };
  const open = async () => ({ ...words, taskRev: (await loadLessonTask("L1")).rev });

  it("words changed since the editor opened: nothing is written, and the new words come back", async () => {
    const seen = await open();
    h.db.tables.lessons[0].title = "Theirs";
    const r = await updateLesson("L1", C1, { title: "Mine", description: "", week: 1, task: setup(), seen });
    expect(r).toMatchObject({ error: CHANGED, changed: true, now: { title: "Theirs" } });
    expect(h.db.tables.lessons[0].title).toBe("Theirs");
    expect(h.db.tables.assignments).toEqual([]);
  });

  it("the task changed since: the words are not written either", async () => {
    const seen = await open();
    await saveLessonTask(C1, "L1", "Old lecture", setup({ instructions: "Theirs." }));
    const r = await updateLesson("L1", C1, { title: "Mine", description: "", week: 1, task: setup({ instructions: "Mine." }), seen });
    expect(r).toMatchObject({ changed: true, task: { setup: { instructions: "Theirs." } } });
    expect(h.db.tables.lessons[0].title).toBe("Old lecture");
    expect(task().instructions).toBe("Theirs.");
    // Saved again on top of what stands there now.
    expect((await updateLesson("L1", C1, { title: "Mine", description: "", week: 1, task: setup({ instructions: "Mine." }), seen: { ...words, taskRev: r.task?.rev } })).error).toBeNull();
    expect(task().instructions).toBe("Mine.");
  });

  it("the lecture page's own task card asks the same", async () => {
    const { rev } = await loadLessonTask("L1");
    await saveLessonTask(C1, "L1", "", setup({ instructions: "Theirs." }));
    expect(await saveLessonTask(C1, "L1", "", setup({ instructions: "Mine." }), rev)).toMatchObject({ error: CHANGED, changed: true, now: { setup: { instructions: "Theirs." } } });
    expect(task().instructions).toBe("Theirs.");
  });
});

describe("edit form: update the task", () => {
  const edit = (t: TaskSetup | null) => updateLesson("L1", C1, { title: "Old lecture", description: "", week: 1, task: t });

  it.each(TASK_KINDS.map((k) => [k]))("switching an existing lecture on as %s keeps that kind (no more text-only)", async (kind) => {
    const r = await edit(setup(forKind(kind)));
    expect(r.error).toBeNull();
    expect(task().submission_type).toBe(kind === "custom" ? "custom,text,link" : kind);
    expect(task().is_published).toBe(true);
  });

  it("settings are saved", async () => {
    await edit(setup({ kind: "text", instructions: "Reflect.", minWords: 100, maxWords: 300, objectives: "Know it", prompts: ["Why?"], guidelines: "Be kind", rubric: "Depth", maxMarks: 10, resubmit: "once", required: false }));
    expect(task()).toMatchObject({ min_words: 100, max_words: 300, objectives: "Know it", prompts: ["Why?"], guidelines: "Be kind", rubric: "Depth", max_marks: 10, resubmit: "once", is_required: false });
  });

  it("turning it off hides it and keeps hand-ins", async () => {
    await edit(setup());
    h.db.tables.submissions.push({ id: "s1", assignment_id: task().id, user_id: "u1", status: "pending_review" });
    const r = await edit(setup({ on: false }));
    expect(r.error).toBeNull();
    expect(task().is_published).toBe(false);
    expect(h.db.tables.submissions).toHaveLength(1);
  });

  it("kind is locked once hand-ins exist; other changes still save", async () => {
    await edit(setup());
    h.db.tables.submissions.push({ id: "s1", assignment_id: task().id, user_id: "u1", status: "pending_review" });
    const r = await edit(setup(forKind("text")));
    expect(r.error).toContain(KIND_LOCKED);
    expect(task().submission_type).toBe("linkedin");
    const ok = await edit(setup({ instructions: "New words." }));
    expect(ok.error).toBeNull();
    expect(task().instructions).toBe("New words.");
  });

  it("a live task keeps its due time unless moved; going live again starts the clock from now", async () => {
    await edit(setup());
    const first = task().due_at;
    vi.setSystemTime(NOW + 3600_000);
    await edit(setup({ instructions: "Edited." }));
    expect(task().due_at).toBe(first);
    await edit(setup({ on: false }));
    await edit(setup({ dueHours: 24 }));
    expect(task().due_at).toBe("2026-12-15T05:30:00.000Z");
  });

  it("the notice goes out only when the task goes live", async () => {
    await edit(setup());
    await edit(setup({ instructions: "Edited." }));
    expect(h.live).toHaveLength(1);
  });

  it("no task field leaves the task alone", async () => {
    await edit(setup());
    await edit(null);
    expect(task().is_published).toBe(true);
  });

  it("a View Admin cannot save", async () => {
    h.superAdmin = false;
    expect((await edit(setup())).error).toBe("Not authorized.");
    expect((await saveLessonTask(C1, "L1", "x", setup())).error).toBe("Not authorized.");
    expect(h.db.tables.assignments).toHaveLength(0);
  });
});

describe("the edit form reads the task when it opens", () => {
  it("a lecture with no task starts as No task, with the default ready", async () => {
    const r = await loadLessonTask("L1");
    expect(r).toMatchObject({ error: null, exists: false, setup: { on: false, kind: "linkedin", dueHours: 72 } });
  });
  it("an existing quiz comes back with its key, locked when work was sent", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup(forKind("quiz")));
    h.db.tables.submissions.push({ id: "s1", assignment_id: task().id, user_id: "u1", status: "approved" });
    const r = await loadLessonTask("L1");
    expect(r).toMatchObject({ exists: true, live: true, hasHandIns: true, needsDbStep: false, setup: { kind: "quiz", dueMoved: true } });
    expect(r.setup?.quiz[0]).toMatchObject({ answer: 0, why: "Planning." });
  });
  it("a corrected key marks the sent answers again; a hand-changed mark stays; moving options is refused", async () => {
    const quiz = { ...forKind("quiz"), maxMarks: 10 };
    await saveLessonTask(C1, "L1", "Old lecture", setup(quiz));
    const id = task().id as string;
    const sub = (n: string, pick: number, right: number, score: number) => ({ id: n, assignment_id: id, user_id: n, status: "approved", score, quiz_answers: { picks: [pick], right, total: 1 } });
    h.db.tables.submissions.push(sub("S1", 1, 0, 0), sub("S2", 0, 1, 10), sub("S3", 1, 0, 7));
    const moved = await saveLessonTask(C1, "L1", "Old lecture", setup({ ...quiz, quiz: [{ ...quizOf()[0], options: ["Occipital", "Frontal"], answer: 1 }] }));
    expect(moved.error).toMatch(/can't be added, removed or moved/);
    const r = await saveLessonTask(C1, "L1", "Old lecture", setup({ ...quiz, quiz: [{ ...quizOf()[0], answer: 1 }] }));
    expect(r.error).toBeNull();
    const by = Object.fromEntries(h.db.tables.submissions.map((x) => [x.id, x]));
    expect(by.S1).toMatchObject({ score: 10, quiz_answers: { right: 1 } });
    expect(by.S2).toMatchObject({ score: 0, quiz_answers: { right: 0 } });
    expect(by.S3).toMatchObject({ score: 7, quiz_answers: { right: 1 } });
  });
  it("the quiz key is for Super Admins only", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup(forKind("quiz")));
    h.superAdmin = false;
    const r = await loadLessonTask("L1");
    expect(r.error).toBe("Not authorized.");
    expect(JSON.stringify(r)).not.toContain("Frontal");
  });
  it("before the SQL step it says the settings wait", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.noSql = true;
    expect((await loadLessonTask("L1")).needsDbStep).toBe(true);
  });
});

describe("the quiz key never reaches a page prop", () => {
  const dir = join(process.cwd(), "src/app/(dashboard)/admin/courses/[courseId]");
  it("the course page and the forms never read the quiz table or the key", () => {
    for (const f of ["page.tsx", "edit-lesson.tsx", "lesson-form.tsx", "task-block.tsx", "quiz-editor.tsx", "task-default.tsx", "assignment-toggle.tsx", "assignment-editor.tsx"]) {
      const src = readFileSync(join(dir, f), "utf8");
      expect(src, f).not.toMatch(/assignment_quizzes|readQuizKey/);
    }
  });
});

describe("one show or hide switch", () => {
  it("hides and shows; showing again sends the notice", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.live = [];
    expect((await setAssignmentPublished("L1", C1, false)).error).toBeNull();
    expect(task().is_published).toBe(false);
    await setAssignmentPublished("L1", C1, true);
    expect(h.live).toEqual([task().id]);
  });
});

describe("Default task panel", () => {
  it("no saved row: the built-in default", async () => {
    expect(await loadDefaultForPage()).toEqual(BUILT_IN_TASK_DEFAULT);
  });
  it("Super Admin saves; the page then reads it", async () => {
    const r = await saveTaskDefaultAction({ ...BUILT_IN_TASK_DEFAULT, kind: "text", instructions: "Write.", dueHours: 48 });
    expect(r.error).toBeNull();
    expect(h.db.tables.admin_settings[0].key).toBe(TASK_DEFAULT_KEY);
    expect(await loadDefaultForPage()).toMatchObject({ kind: "text", dueHours: 48 });
  });
  it("a View Admin cannot save it", async () => {
    h.superAdmin = false;
    expect((await saveTaskDefaultAction(BUILT_IN_TASK_DEFAULT)).error).toBe("Not authorized.");
    expect(h.db.tables.admin_settings).toHaveLength(0);
  });
});

describe("unlocking a lecture tells students about its live task", () => {
  it("unlock with a live task sends the notice; hidden tasks and other statuses do not", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.live = [];
    expect((await setLessonStatus("L1", C1, "live")).error).toBeNull();
    expect(h.live).toEqual([]);
    expect((await setLessonStatus("L1", C1, "unlocked")).error).toBeNull();
    expect(h.live).toEqual([task().id]);
    await setAssignmentPublished("L1", C1, false);
    h.live = [];
    await setLessonStatus("L1", C1, "unlocked");
    expect(h.live).toEqual([]);
  });
  it("no task: unlocking just unlocks", async () => {
    expect((await setLessonStatus("L1", C1, "unlocked")).error).toBeNull();
    expect(h.live).toEqual([]);
    expect(h.db.tables.lessons[0].status).toBe("unlocked");
  });
});

describe("the lecture page editor saves without a title", () => {
  it("a new task takes the lecture's title; an existing one keeps its own", async () => {
    await saveLessonTask(C1, "L1", "", setup(forKind("text")));
    expect(task()).toMatchObject({ title: "Old lecture", submission_type: "text" });
    task().title = "My task";
    await saveLessonTask(C1, "L1", "", setup({ ...forKind("text"), instructions: "Changed." }));
    expect(task()).toMatchObject({ title: "My task", instructions: "Changed." });
  });
});

describe("the due clock starts when students can watch the lecture", () => {
  const lockL1 = () => (h.db.tables.lessons[0].status = "live");
  const pending = () => h.db.tables.admin_settings.find((r) => r.key === pendingDueKey(String(task().id)));

  it("a task saved on a locked lecture has no due time yet; unlocking starts the full 72 hours", async () => {
    lockL1();
    expect((await saveLessonTask(C1, "L1", "Old lecture", setup())).error).toBeNull();
    expect(task().due_at).toBeNull();
    expect(h.db.tables.admin_settings.find((r) => r.key === pendingDueKey(String(task().id)))?.value).toEqual({ hours: 72 });
    vi.setSystemTime(NOW + 5 * 24 * 3600_000); // unlocked five days later
    expect((await setLessonStatus("L1", C1, "unlocked")).error).toBeNull();
    expect(task().due_at).toBe("2026-12-22T04:30:00.000Z");
    expect(pending()).toBeUndefined();
    expect(h.live).toContain(task().id);
  });

  it("a new lecture that lands as Yet to be live waits for the unlock too", async () => {
    h.lessonDefault = "live";
    const fd = new FormData();
    fd.set("title", "Interviewing");
    fd.set("videoPath", KEY);
    fd.set("task", JSON.stringify(setup({ dueHours: 48 })));
    expect((await createLessonWithVideo(C1, { error: null }, fd)).error).toBeNull();
    expect(task().due_at).toBeNull();
    expect(pending()?.value).toEqual({ hours: 48 });
  });

  it("a date moved by hand is kept, and unlocking leaves it alone", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup({ dueMoved: true, dueAt: "2026-12-30T12:30:00.000Z" }));
    expect(pending()).toBeUndefined();
    await setLessonStatus("L1", C1, "unlocked");
    expect(task().due_at).toBe("2026-12-30T12:30:00.000Z");
  });

  it("saving again while locked keeps the newest hours; the edit form shows them, not a date", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    await saveLessonTask(C1, "L1", "Old lecture", setup({ dueHours: 24 }));
    expect(pending()?.value).toEqual({ hours: 24 });
    const r = await loadLessonTask("L1");
    expect(r).toMatchObject({ lectureOpen: false, setup: { dueMoved: false, dueHours: 24, dueAt: null } });
  });

  it("an already unlocked lecture keeps today's behaviour", async () => {
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    expect(task().due_at).toBe("2026-12-17T04:30:00.000Z");
    expect(h.db.tables.admin_settings).toHaveLength(0);
    expect((await loadLessonTask("L1")).lectureOpen).toBe(true);
  });

  it("a hidden task shown on an open lecture starts its waiting clock then", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    await setAssignmentPublished("L1", C1, false);
    h.db.tables.lessons[0].status = "unlocked"; // unlocked from somewhere else
    vi.setSystemTime(NOW + 3600_000);
    expect((await setAssignmentPublished("L1", C1, true)).error).toBeNull();
    expect(task().due_at).toBe("2026-12-17T05:30:00.000Z");
  });
});

describe("a quiz goes live only with saved questions", () => {
  const hiddenQuiz = () => h.db.tables.assignments.push({ id: "A9", lesson_id: "L1", title: "Quiz", submission_type: "quiz", is_published: false, due_at: null });
  it("the tag tap refuses a quiz with no questions", async () => {
    hiddenQuiz();
    expect((await setAssignmentPublished("L1", C1, true)).error).toBe(QUIZ_NEEDS_QUESTIONS);
    expect(task().is_published).toBe(false);
    expect(h.live).toEqual([]);
  });
  it("and refuses when the questions table is not there yet", async () => {
    hiddenQuiz();
    h.noSql = true;
    expect((await setAssignmentPublished("L1", C1, true)).error).toBe(QUIZ_NEEDS_QUESTIONS);
  });
  it("with questions saved it goes live", async () => {
    hiddenQuiz();
    h.db.tables.assignment_quizzes.push({ assignment_id: "A9", questions: quizOf() });
    expect((await setAssignmentPublished("L1", C1, true)).error).toBeNull();
    expect(task().is_published).toBe(true);
  });
  it("a save writes the quiz hidden first and never live-then-hidden", async () => {
    h.noSql = true;
    await saveLessonTask(C1, "L1", "Old lecture", setup(forKind("quiz")));
    const liveWrites = h.db.log.filter((l) => l.table === "assignments" && (l.payload as { is_published?: boolean } | null)?.is_published === true);
    expect(liveWrites).toEqual([]);
    expect(task().is_published).toBe(false);
  });
  it("if showing the saved quiz fails, it says so and claims nothing", async () => {
    h.failShow = true;
    const r = await saveLessonTask(C1, "L1", "Old lecture", setup(forKind("quiz")));
    expect(r.error).toBe("The quiz and its questions were saved, but it is still hidden from students. Try again.");
    expect(task().is_published).toBe(false);
    expect(h.live).toEqual([]);
  });
});

describe("due clock error paths say so and hold the notice back", () => {
  const lockL1 = () => (h.db.tables.lessons[0].status = "live");
  const pending = () => h.db.tables.admin_settings.find((r) => r.key === pendingDueKey(String(task().id)));

  it("unlock: a failed due write is reported and the notice waits; saving again sets the due time and sends it", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.live = [];
    h.failDueWrite = true;
    expect((await setLessonStatus("L1", C1, "unlocked")).error).toBe(DUE_NOT_SET);
    expect(task().due_at).toBeNull();
    expect(pending()).toBeDefined();
    expect(h.live).toEqual([]);
    h.failDueWrite = false;
    expect((await saveLessonTask(C1, "L1", "Old lecture", setup())).error).toBeNull();
    expect(task().due_at).toBe("2026-12-17T04:30:00.000Z");
    expect(pending()).toBeUndefined();
    expect(h.live).toEqual([task().id]);
  });

  it("unlock: a failed read of the waiting hours is not 'nothing waiting'; the row stays", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.live = [];
    h.failSettingsRead = true;
    expect((await setLessonStatus("L1", C1, "unlocked")).error).toBe(DUE_NOT_SET);
    h.failSettingsRead = false;
    expect(h.db.tables.admin_settings.find((r) => r.key === pendingDueKey(String(task().id)))?.value).toEqual({ hours: 72 });
    expect(task().due_at).toBeNull();
    expect(h.live).toEqual([]);
  });

  it("showing a hidden task on an open lecture reports a failed due write, with no notice", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    await setAssignmentPublished("L1", C1, false);
    h.db.tables.lessons[0].status = "unlocked";
    h.live = [];
    h.failDueWrite = true;
    expect((await setAssignmentPublished("L1", C1, true)).error).toBe(DUE_NOT_SET);
    expect(h.live).toEqual([]);
  });

  it("No due time while hours wait: if they can't be cleared, it says so", async () => {
    lockL1();
    await saveLessonTask(C1, "L1", "Old lecture", setup());
    h.failSettingsWrite = true;
    const r = await saveLessonTask(C1, "L1", "Old lecture", setup({ dueMoved: true, dueAt: null }));
    expect(r.error).toBe("The task was saved, but its old due time is still waiting for the unlock. Save again.");
  });

  it("nowhere to keep the hours and the fallback due write fails: it says so", async () => {
    lockL1();
    h.failSettingsWrite = true;
    h.failDueWrite = true;
    const r = await saveLessonTask(C1, "L1", "Old lecture", setup());
    expect(r.error).toBe("The task was saved, but its due time was not. Save again.");
  });

  it("nowhere to keep the hours: counts from now, as before", async () => {
    lockL1();
    h.failSettingsWrite = true;
    expect((await saveLessonTask(C1, "L1", "Old lecture", setup())).error).toBeNull();
    expect(task().due_at).toBe("2026-12-17T04:30:00.000Z");
  });
});
