/**
 * Browser build and tests only (EXPO_PUBLIC_API_MODE=mock): answers for the
 * round 12 admin routes (src/admin/ops.ts), in the server's shapes, with a
 * little state so actions show their result. Release builds never load this.
 */
import type { RawResponse } from "@/api/client";
import type * as A from "./contract";
import { CATCH_ALL_SENTENCE } from "./screens/review-tasks";

type Ok = <T>(data: T, status?: number) => RawResponse;
type Fail = (status: number, code: "not_found" | "conflict" | "bad_request" | "forbidden", message: string) => RawResponse;
type Is = (method: string, pattern: string) => string[] | null;

type OpsState = {
  tasks: Record<string, A.LessonTaskEditor>;
  taskDefault: A.TaskDefaultSetup;
  lessons: A.AdminLessonCourse[];
  running: Record<string, { id: string; name: string }[]>;
  lastShare: string | null;
  devices: A.MyDeviceLine[];
  cohorts: { id: string; name: string; status: string; startsOn: string | null; endsOn: string | null }[];
  /** Course 1's people and cohorts (People in the course builder). */
  people: A.CoursePersonRow[];
  courseCohorts: Omit<A.CoursePeopleCohort, "members">[];
  /** The picked first day of a membership, by "person:batch". */
  firstDays: Record<string, string>;
  /** Course 1's files and links, and what each step was sent. */
  materials: A.CourseMaterialRow[];
  materialSteps: string[];
};

const MOCK_DEFAULT: A.TaskDefaultSetup = { on: true, kind: "linkedin", parts: [], dueHours: 72, allowLate: true, required: true, lockWatched: false, instructions: "Write a LinkedIn post about what you learned from this lecture. Make the post public, then paste its link here." };
const blankSetup = (d: A.TaskDefaultSetup): A.LessonTaskSetup => ({ on: false, kind: d.kind, parts: d.parts.length ? d.parts : ["text"], instructions: d.instructions, dueHours: d.dueHours, dueMoved: false, dueAt: null, allowLate: d.allowLate, required: d.required, lockWatched: d.lockWatched, objectives: "", prompts: [], guidelines: "", minWords: null, maxWords: null, rubric: "", maxMarks: null, resubmit: "until_accepted", quiz: [] });

function fresh(): OpsState {
  return {
    taskDefault: { ...MOCK_DEFAULT },
    // Lecture 3 has a hidden written task.
    tasks: {
      l3: { id: "l3", exists: true, live: false, hasHandIns: false, needsDbStep: false, lectureOpen: false, setup: { ...blankSetup(MOCK_DEFAULT), on: false, kind: "text", instructions: "Write what you learned from this lecture and how you would use it.", dueHours: 48 } },
    },
    lessons: [
      {
        id: "course1",
        title: "Clinical Psychology in Practice",
        published: true,
        lessons: [
          { id: "l1", title: "Lecture 1: The clinical interview", week: 1, status: "unlocked", hasVideo: true },
          { id: "l2", title: "Lecture 2: Mental state examination", week: 1, status: "unlocked", hasVideo: true },
          { id: "l3", title: "Lecture 3: Mood disorders", week: 2, status: "live", hasVideo: true, order: 3, description: "", video: "ready", task: { live: false } },
          { id: "l4", title: "Lecture 4: Anxiety disorders", week: 2, status: "hidden", hasVideo: false },
        ],
      },
    ],
    // Course 1 has two running cohorts: a new recording must say which (or all).
    running: { course1: [{ id: "co2", name: "Cohort Two" }, { id: "co3", name: "Cohort Three" }] },
    lastShare: null,
    devices: [
      { kind: "phone", id: "p1", name: "Pixel 8 (Android app)", detail: "This phone", current: true },
      { kind: "phone", id: "p2", name: "Old phone (iPhone app)", detail: "Last seen 2 Dec, 9:10 pm", current: false },
      { kind: "browser", id: "0123456789abcdef", name: "Chrome on Mac", detail: "Last seen 12 Dec, 6:40 pm", current: false },
    ],
    cohorts: [],
    firstDays: { "st1:co2": "2026-12-05" },
    people: [
      { id: "st1", email: "asha@example.com", name: "Asha Rao", cohortIds: ["co2"], enrolled: true },
      { id: "st2", email: "ben@example.com", name: "Ben Shah", cohortIds: [], enrolled: true },
      { id: "st3", email: "chitra@example.com", name: "Chitra Iyer", cohortIds: [], enrolled: false },
      { id: "st4", email: "dev@example.com", name: null, cohortIds: [], enrolled: false },
    ],
    courseCohorts: [
      { id: "co1", name: "Cohort One", status: "ended" },
      { id: "co2", name: "Cohort Two", status: "active" },
      { id: "co3", name: "Cohort Three", status: "upcoming" },
    ],
    materials: [
      { id: "m1", title: "Reading list", kind: "document", format: "pdf", sizeBytes: 2_400_000, url: null, status: "ready" },
      { id: "m2", title: "APA guide", kind: "link", format: null, sizeBytes: null, url: "https://apa.org", status: "ready" },
    ],
    materialSteps: [],
  };
}

let s = fresh();
/** Tests: act as an older server that has none of these routes (each answers 404). */
let gone = false;
/** Tests: a server from before the task editor (its task and default task routes answer the catch-all 404). */
let noEditor = false;
/** Tests: a server from before course people and files (those two routes answer 404). */
let noExtras = false;
export const opsMock = { reset: () => void ((s = fresh()), (gone = false), (noEditor = false), (noExtras = false)), state: () => s, offline: (on: boolean) => void (gone = on), olderTasks: (on: boolean) => void (noEditor = on), withoutPeopleAndFiles: (on: boolean) => void (noExtras = on) };

const STEPS: A.DatabaseStep[] = [
  { id: "attendance", title: "Attendance tracking", turnsOn: "Start and stop tracking for each session, and on time marks.", state: "waiting", canCheck: true },
  { id: "opd-teams", title: "OPD teams", turnsOn: "Morning and evening OPD teams, and each team's days.", state: "applied", canCheck: true },
  { id: "lab-work", title: "Lab runs", turnsOn: "The teacher's lab work page and class totals.", state: "waiting", canCheck: true },
  { id: "testing-lab", title: "Testing Lab switch", turnsOn: "Its own row in Features for students.", state: "applied", canCheck: true },
  { id: "lecture-tasks", title: "Lecture tasks", turnsOn: "Link, quiz and written tasks under a lecture.", state: "unknown", canCheck: true, note: "The check did not answer just now. Try again in a minute." },
  { id: "phone-abroad", title: "Phone numbers from abroad", turnsOn: "Students outside India can save their WhatsApp number with the country code.", state: "unknown", canCheck: false, note: "This one cannot be checked from here. Paste the file if it is not done yet." },
];

/** Answers a round 12 route, or null. `role` decides file names and lesson writes. */
export function opsRoute(is: Is, body: Record<string, unknown>, role: "admin" | "view_admin", ok: Ok, fail: Fail): RawResponse | null {
  let m: string[] | null;
  if (gone) return null;
  if (is("GET", "/admin/lessons")) return ok<A.AdminLessons>({ courses: s.lessons, statusReady: true, canWrite: role === "admin" });
  if ((m = is("PATCH", "/admin/lessons/:id"))) {
    const l = s.lessons.flatMap((c) => c.lessons).find((x) => x.id === m![0]);
    if (!l) return fail(404, "not_found", "That lesson is not there any more.");
    if (typeof body.title === "string") {
      if (!body.title.trim()) return fail(400, "bad_request", "Give the lesson a title.");
      l.title = body.title.trim();
    }
    if (body.status === "hidden" || body.status === "live" || body.status === "unlocked") l.status = body.status;
    return ok({ id: l.id, status: l.status, title: l.title });
  }
  // Course builder (Dec 2026). Uploads answer a mock:// link: nothing is sent.
  const writer = () => (role === "admin" ? null : fail(403, "forbidden", "Only a Super Admin can change courses."));
  const lessonOf = (id: string) => s.lessons.flatMap((c) => c.lessons).find((x) => x.id === id);
  if (is("POST", "/admin/courses")) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return fail(400, "bad_request", "Title is required.");
    const id = `course${s.lessons.length + 1}`;
    s.lessons.push({ id, title, published: body.published === true, lessons: [] });
    return writer() ?? ok({ id, title, published: body.published === true });
  }
  if ((m = is("POST", "/admin/courses/:id/upload"))) {
    if (writer()) return writer();
    if (body.step === "start") return ok({ mode: "single", url: "mock://upload", key: `lessons/${m[0]}/source/mock-${String(body.fileName)}` });
    if (body.step === "exists") return ok({ exists: true });
    return ok({ finished: true });
  }
  if ((m = is("GET", "/admin/courses/:id/cohorts"))) {
    const live = s.running[m[0]!] ?? [];
    return ok<A.CourseCohortChoices>({ cohorts: live, choice: live.length === 1 ? live[0]!.id : null, all: live.length > 1 ? "all" : null });
  }
  if ((m = is("POST", "/admin/courses/:id/lessons"))) {
    if (writer()) return writer();
    const c = s.lessons.find((x) => x.id === m![0]);
    if (!c) return fail(404, "not_found", "That course is not there any more. Pull down to refresh.");
    const live = s.running[c.id] ?? [];
    const share = typeof body.shareWith === "string" ? body.shareWith : "";
    if (live.length && !share) return fail(400, "bad_request", "Pick which batch this recording is for.");
    if (live.length && share !== "all" && !live.some((x) => x.id === share)) return fail(400, "bad_request", "That batch isn't running in this course. Pick again.");
    s.lastShare = share || null;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return fail(400, "bad_request", "Give the lecture a title.");
    const id = `l${100 + c.lessons.length}`;
    const week = Number(body.week) || 1;
    const status = body.opens === "soon" ? "live" : "hidden";
    const opensAt = body.opens === "at" && typeof body.opensAt === "string" ? { opensAt: body.opensAt } : body.opens === "now" ? { opensAt: new Date().toISOString() } : {};
    c.lessons.push({ id, title, week, status, ...opensAt, hasVideo: true, order: c.lessons.length + 1, description: String(body.description ?? ""), video: "getting-ready", task: null });
    return ok({ id, notice: null, status, ...opensAt });
  }
  if ((m = is("PUT", "/admin/courses/:id/order"))) {
    if (writer()) return writer();
    const items = Array.isArray(body.items) ? (body.items as { id: string; week: number; order: number }[]) : [];
    for (const it of items) {
      const l = lessonOf(it.id);
      if (l) Object.assign(l, { week: it.week, order: it.order });
    }
    const c = s.lessons.find((x) => x.id === m![0]);
    if (c) c.lessons.sort((a, b) => (a.week ?? 0) - (b.week ?? 0) || (a.order ?? 0) - (b.order ?? 0));
    return ok({ saved: items.length });
  }
  if ((m = is("PATCH", "/admin/courses/:id"))) {
    if (writer()) return writer();
    const c = s.lessons.find((x) => x.id === m![0]);
    if (!c) return fail(404, "not_found", "That course is not there any more. Pull down to refresh.");
    if (typeof body.title === "string") c.title = body.title.trim();
    if (typeof body.published === "boolean") c.published = body.published;
    return ok({ id: c.id, title: c.title, published: c.published });
  }
  if ((m = is("PUT", "/admin/lessons/:id/details"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    Object.assign(l, { title: String(body.title ?? l.title).trim(), description: String(body.description ?? ""), week: Number(body.week) || l.week });
    return ok({ id: l.id, notice: null });
  }
  if (noEditor && (is("GET", "/admin/lessons/:id/task") || is("PUT", "/admin/lessons/:id/task") || is("GET", "/admin/task-default") || is("PUT", "/admin/task-default"))) return fail(404, "not_found", CATCH_ALL_SENTENCE);
  if ((m = is("GET", "/admin/lessons/:id/task"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    return ok<A.LessonTaskEditor>(s.tasks[l.id] ?? { id: l.id, exists: false, live: false, hasHandIns: false, needsDbStep: false, lectureOpen: l.status === "unlocked", setup: blankSetup(s.taskDefault) });
  }
  if ((m = is("PUT", "/admin/lessons/:id/task"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    const setup = (body.setup ?? null) as A.LessonTaskSetup | null;
    if (!setup || typeof setup !== "object") return fail(400, "bad_request", "The task settings were not sent. Try again.");
    const was = s.tasks[l.id];
    if (setup.on) {
      if (!String(setup.instructions ?? "").trim()) return fail(400, "bad_request", "Add instructions for the task, or choose No task.");
      if (setup.kind === "quiz") {
        if (!setup.quiz?.length) return fail(400, "bad_request", "Add at least one question.");
        const bad = setup.quiz.findIndex((q) => !q.q.trim() || q.options.some((o) => !o.trim()) || q.answer === null);
        if (bad >= 0) return fail(400, "bad_request", `Pick the right option for question ${bad + 1}.`);
      }
    }
    if (!setup.on && !was) return ok<A.LessonTaskSaveResult>({ id: l.id, notice: null, needsDbStep: false, wentLive: false, task: { id: l.id, exists: false, live: false, hasHandIns: false, needsDbStep: false, lectureOpen: l.status === "unlocked", setup } });
    const wentLive = setup.on && !was?.live;
    const task: A.LessonTaskEditor = { id: l.id, exists: true, live: setup.on, hasHandIns: was?.hasHandIns ?? false, needsDbStep: false, lectureOpen: l.status === "unlocked", setup };
    s.tasks[l.id] = task;
    l.task = { live: setup.on };
    return ok<A.LessonTaskSaveResult>({ id: l.id, notice: null, needsDbStep: false, wentLive, task });
  }
  if (is("GET", "/admin/task-default")) return ok<A.TaskDefaultData>({ value: s.taskDefault, canWrite: role === "admin" });
  if (is("PUT", "/admin/task-default")) {
    if (writer()) return writer();
    const v = (body.value ?? null) as A.TaskDefaultSetup | null;
    if (!v || typeof v !== "object") return fail(400, "bad_request", "The default was not sent. Try again.");
    if (v.on && v.kind === "custom" && !v.parts?.length) return fail(400, "bad_request", "Tick at least one thing students can send.");
    s.taskDefault = { ...v };
    return ok<A.TaskDefaultData>({ value: s.taskDefault, canWrite: true });
  }
  if ((m = is("POST", "/admin/lessons/:id/task"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l?.task) return fail(404, "not_found", "There is no task on this lecture yet. Set one up first.");
    if (s.tasks[l.id]) s.tasks[l.id] = { ...s.tasks[l.id]!, live: body.live === true, setup: { ...s.tasks[l.id]!.setup, on: body.live === true } };
    l.task = { live: body.live === true };
    return ok({ id: l.id, live: l.task.live });
  }
  if ((m = is("POST", "/admin/lessons/:id/opens"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    Object.assign(l, { opensAt: String(body.at), ...(l.status === "unlocked" ? { status: "hidden" } : {}) });
    return ok({ id: l.id, opensAt: l.opensAt });
  }
  if ((m = is("POST", "/admin/lessons/:id/prepare"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    if (body.what === "retry") l.prep = l.prep ? { ...l.prep, ready: false, late: false, failed: false } : undefined;
    else Object.assign(l, { prep: undefined, ...(body.what === "open" ? { status: "unlocked", opensAt: undefined } : {}) });
    return ok({ id: l.id });
  }
  if ((m = is("POST", "/admin/lessons/:id/video"))) {
    if (writer()) return writer();
    const l = lessonOf(m[0]!);
    if (!l) return fail(404, "not_found", "That lecture is not there any more. Pull down to refresh.");
    Object.assign(l, { hasVideo: true, video: "getting-ready" });
    return ok({ id: l.id, video: "getting-ready" });
  }
  // Course people and files (Dec 2026): course1 only.
  if (noExtras && (is("GET", "/admin/courses/:id/people") || is("POST", "/admin/courses/:id/people") || is("GET", "/admin/courses/:id/materials") || is("POST", "/admin/courses/:id/materials"))) return null;
  if ((m = is("GET", "/admin/courses/:id/people"))) {
    const members = (id: string) => s.people.filter((p) => p.cohortIds.includes(id)).length;
    return ok<A.CoursePeopleData>({ cohortsReady: true, cohorts: s.courseCohorts.map((c) => ({ ...c, members: members(c.id) })), people: s.people });
  }
  if ((m = is("POST", "/admin/courses/:id/people"))) {
    if (writer()) return writer();
    const who = (id: unknown) => s.people.find((p) => p.id === id);
    const cohort = (id: unknown) => s.courseCohorts.find((c) => c.id === id);
    if (body.action === "enroll") {
      const ids = Array.isArray(body.userIds) ? (body.userIds as string[]) : [];
      const co = body.cohortId ? cohort(body.cohortId) : null;
      if (body.cohortId && (!co || co.status === "ended")) return fail(400, "bad_request", "Pick a running batch.");
      for (const id of ids) {
        const p = who(id);
        if (!p) return fail(404, "not_found", "That person is not a student any more. Pull down to refresh.");
        p.enrolled = true;
        if (co && !p.cohortIds.includes(co.id)) p.cohortIds.push(co.id);
      }
      return ok<A.CoursePeopleResult>({ done: true, added: ids.length });
    }
    // Out of a batch: what it held goes back in the answer, for Undo.
    const leave = (userId: string, cohortId: string) => {
      const key = `${userId}:${cohortId}`;
      const firstDay = s.firstDays[key];
      delete s.firstDays[key];
      return { cohortId, addedAt: "2026-12-04T18:30:00.000Z", addedBy: null, ...(firstDay ? { firstDay } : {}) };
    };
    if (body.action === "unenroll") {
      const p = who(body.userId);
      if (!p) return fail(404, "not_found", "That person is not a student any more. Pull down to refresh.");
      const cohortIds = p.cohortIds;
      const was = cohortIds.map((c) => leave(p.id, c));
      Object.assign(p, { enrolled: false, cohortIds: [] });
      return ok<A.CoursePeopleResult>({ done: true, cohortIds, was });
    }
    if (body.action === "cohort" || body.action === "move") {
      const p = who(body.userId);
      if (!p) return fail(404, "not_found", "That person is not a student any more. Pull down to refresh.");
      const to = cohort(body.action === "move" ? body.to : body.cohortId);
      if (!to) return fail(404, "not_found", "That batch isn't in this course. Pull down to refresh.");
      if (body.action === "cohort" && body.op === "remove") {
        p.cohortIds = p.cohortIds.filter((x) => x !== to.id);
        return ok<A.CoursePeopleResult>({ done: true, was: [leave(p.id, to.id)] });
      } else {
        if (to.status === "ended") return fail(400, "bad_request", `${to.name} has ended. Pick a running batch.`);
        const was = body.action === "move" ? (body.from ? leave(p.id, String(body.from)) : undefined) : (body.was as A.CourseMembershipKept | undefined);
        if (was?.firstDay) s.firstDays[`${p.id}:${to.id}`] = was.firstDay;
        if (body.action === "move") p.cohortIds = p.cohortIds.filter((x) => x !== body.from);
        if (!p.cohortIds.includes(to.id)) p.cohortIds.push(to.id);
        p.enrolled = true;
      }
      return ok<A.CoursePeopleResult>({ done: true });
    }
    if (body.action === "newCohort") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name) return fail(400, "bad_request", "Give the cohort a name.");
      if (s.courseCohorts.some((c) => c.name === name)) return fail(400, "bad_request", "That name is taken. Try another.");
      const id = `co${10 + s.courseCohorts.length}`;
      s.courseCohorts.push({ id, name, status: "upcoming" });
      return ok<A.CoursePeopleResult>({ done: true, id });
    }
    return fail(400, "bad_request", "Unknown change.");
  }
  if ((m = is("GET", "/admin/courses/:id/materials"))) return ok<A.CourseMaterialsData>({ items: s.materials, accept: ["pdf", "mp3", "m4a", "wav", "png", "jpg", "jpeg", "webp"], maxBytes: 100 * 1024 * 1024 });
  if ((m = is("POST", "/admin/courses/:id/materials"))) {
    if (writer()) return writer();
    s.materialSteps.push(String(body.step));
    const mat = (id: unknown) => s.materials.find((x) => x.id === id);
    const gone = () => fail(404, "not_found", "That file is not there any more. Pull down to refresh.");
    const ticket = (materialId: string) => ({ materialId, url: "mock://materials", headers: { "content-type": "application/pdf" } });
    switch (body.step) {
      case "prepare": {
        const name = String(body.fileName ?? "file");
        const id = `m${10 + s.materials.length}`;
        s.materials.push({ id, title: name.replace(/\.[^.]+$/, ""), kind: "document", format: name.split(".").pop() ?? null, sizeBytes: Number(body.size) || null, url: null, status: "pending" });
        return ok(ticket(id));
      }
      case "confirm": {
        const x = mat(body.materialId);
        if (!x) return gone();
        x.status = "ready";
        return ok({ done: true, id: x.id });
      }
      case "link": {
        const id = `m${10 + s.materials.length}`;
        s.materials.push({ id, title: String(body.title ?? "Link"), kind: "link", format: null, sizeBytes: null, url: String(body.url ?? ""), status: "ready" });
        return ok({ done: true, id });
      }
      case "rename": {
        const x = mat(body.materialId);
        if (!x) return gone();
        x.title = String(body.title ?? x.title).trim();
        return ok({ done: true, id: x.id });
      }
      case "order": {
        const ids = Array.isArray(body.ids) ? (body.ids as string[]) : [];
        s.materials.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        return ok({ done: true });
      }
      case "replace": {
        const x = mat(body.materialId);
        if (!x) return gone();
        return ok({ ...ticket(x.id), previous: `course1/old-${x.id}` });
      }
      case "replaceDone":
      case "replaceFailed": {
        const x = mat(body.materialId);
        if (!x) return gone();
        if (body.step === "replaceDone") x.title = "Replaced file";
        return ok({ done: true, id: x.id });
      }
      case "remove": {
        if (!mat(body.materialId)) return gone();
        s.materials = s.materials.filter((x) => x.id !== body.materialId);
        return ok({ done: true, id: String(body.materialId) });
      }
    }
    return fail(400, "bad_request", "Unknown step.");
  }
  if (is("POST", "/admin/cohorts/create")) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return fail(400, "bad_request", "Give the cohort a name.");
    if (name === "Cohort Two" || s.cohorts.some((c) => c.name === name)) return fail(409, "conflict", "A cohort with that name already exists.");
    const id = `c${10 + s.cohorts.length}`;
    s.cohorts.push({ id, name, status: typeof body.status === "string" ? body.status : "upcoming", startsOn: (body.startsOn as string | null) ?? null, endsOn: null });
    return ok({ id });
  }
  if ((m = is("PATCH", "/admin/cohorts/:id/settings"))) {
    if (typeof body.name === "string" && !body.name.trim()) return fail(400, "bad_request", "Give the cohort a name.");
    return ok({ id: m[0] });
  }
  if (is("GET", "/admin/devices/mine")) return ok<A.MyDevicesData>({ lines: s.devices, browsersReady: true, phonesReady: true });
  if (is("POST", "/admin/devices/mine/sign-out")) {
    const d = s.devices.find((x) => x.id === body.id && x.kind === body.kind);
    if (!d) return fail(400, "bad_request", "Could not sign that device out. Try again.");
    if (d.current) return fail(400, "bad_request", "This is the phone you are using. Use Log out instead.");
    s.devices = s.devices.filter((x) => x !== d);
    return ok({ signedOut: true });
  }
  if (is("POST", "/admin/devices/mine/sign-out-others")) {
    s.devices = s.devices.filter((x) => x.current);
    return ok({ signedOut: true });
  }
  if (is("GET", "/admin/database-steps")) {
    const files: Record<string, string> = { attendance: "2026_12_06_attendance_tracking.sql", "opd-teams": "2026_12_06_opd_teams.sql", "lab-work": "2026_12_06_lab_runs.sql", "testing-lab": "2026_12_07_testing_lab_flag.sql", "lecture-tasks": "2026_12_13_lecture_tasks.sql", "phone-abroad": "2026_12_13_mobile_number_international.sql" };
    const steps = STEPS.map((x) => (role === "admin" ? { ...x, file: files[x.id] } : x));
    return ok<A.DatabaseSteps>({ checkedAt: new Date().toISOString(), steps, waiting: steps.filter((x) => x.state === "waiting").length });
  }
  return null;
}
