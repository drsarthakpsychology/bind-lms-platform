/**
 * Round 12, the owner runs the school from his phone: make and edit a
 * cohort, his own signed-in devices, each lesson's go-live status and title,
 * and which database steps are still waiting. Each read goes to an admin
 * route on the website (src/app/api/app/v1/admin/*); writes are refused there
 * for view-only admins (except their own devices, as on the website).
 * Answers are read defensively, so a missing field never breaks a screen.
 */
import { useQuery } from "@tanstack/react-query";

import { keys } from "@/api/queries";
import { api } from "@/auth";
import type * as A from "./contract";
import { arr, bool, courseMaterialsFrom, coursePeopleFrom, membershipsKept, num, numOr, obj, str } from "./safe";

const k = keys.admin;
const enc = encodeURIComponent;
const get = (path: string) => api.get<unknown>(path);

const LESSON_STATES: readonly A.LessonStatus[] = ["hidden", "live", "unlocked"];
const VIDEO_STATES: readonly A.CourseVideoState[] = ["none", "getting-ready", "ready", "failed"];
const STEP_STATES: readonly A.DatabaseStep["state"][] = ["applied", "waiting", "unknown"];
const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

/* -------------------------------------------------------------- lessons */

export function lessonsFrom(v: unknown): A.AdminLessons {
  const r = obj(v);
  const ready = bool(r.statusReady, true);
  return {
    statusReady: ready,
    canWrite: bool(r.canWrite),
    courses: arr(r.courses)
      .map((x) => {
        const c = obj(x);
        return {
          id: str(c.id),
          title: str(c.title, "Course"),
          published: bool(c.published, true),
          lessons: arr(c.lessons)
            .map((y) => {
              const l = obj(y);
              const row: A.AdminLessonRow = { id: str(l.id), title: str(l.title, "Lesson"), week: numOr(l.week), status: ready ? pick(l.status, LESSON_STATES, "unlocked") : "unlocked", hasVideo: bool(l.hasVideo) };
              // Course builder fields: only when the server sends them (an older server does not).
              if (typeof l.order === "number") row.order = l.order;
              if (typeof l.description === "string") row.description = l.description;
              if (l.video !== undefined) row.video = pick(l.video, VIDEO_STATES, bool(l.hasVideo) ? "ready" : "none");
              if (l.task !== undefined) row.task = l.task && typeof l.task === "object" ? { live: bool(obj(l.task).live) } : null;
              if (typeof l.opensAt === "string" && Number.isFinite(Date.parse(l.opensAt))) row.opensAt = l.opensAt;
              const p = obj(l.prep);
              if (p.kind === "new" || p.kind === "next") row.prep = { kind: p.kind, ready: bool(p.ready), late: bool(p.late), failed: bool(p.failed) };
              return row;
            })
            .filter((l) => l.id),
        };
      })
      .filter((c) => c.id),
  };
}

/** The website builder's words for each status, and what students see. */
export const LESSON_STATUS: Record<A.LessonStatus, { label: string; about: string; tone: "quiet" | "info" | "ok" }> = {
  hidden: { label: "Hidden", about: "Students do not see this lecture.", tone: "quiet" },
  live: { label: "Coming soon", about: "Students see it with a lock and cannot play it.", tone: "info" },
  unlocked: { label: "Open", about: "Students see it and can play it.", tone: "ok" },
};
export const LESSON_ORDER: readonly A.LessonStatus[] = ["unlocked", "live", "hidden"];

/** Which changes ask first: anything that takes a lesson away from students. */
export function closesLesson(from: A.LessonStatus, to: A.LessonStatus): boolean {
  const open = { hidden: 0, live: 1, unlocked: 2 } as const;
  return open[to] < open[from];
}

export function lessonTitleProblem(title: string): string | null {
  const t = title.trim();
  if (!t) return "Give the lesson a title.";
  if (t.length > 200) return "Keep the title under 200 characters.";
  return null;
}

/* -------------------------------------------------------------- cohorts */

export function cohortNameProblem(name: string): string | null {
  const n = name.trim();
  if (!n) return "Give the batch a name.";
  if (n.length > 80) return "Keep the name under 80 characters.";
  if (n.startsWith("Test mode ")) return "That name is kept for test mode. Pick another.";
  return null;
}

export function cohortDatesProblem(startsOn: string, endsOn: string): string | null {
  return startsOn && endsOn && endsOn < startsOn ? "The end date is before the start date." : null;
}

/** Only what changed, so an edit never clears a field by accident. */
export function cohortChanges(before: { name: string; status: string; starts: string | null; ends: string | null }, after: { name: string; status: "upcoming" | "active" | "ended"; starts: string; ends: string }): A.CohortEditBody {
  const out: A.CohortEditBody = {};
  if (after.name.trim() !== before.name) out.name = after.name.trim();
  if (after.status !== before.status) out.status = after.status;
  if ((after.starts || null) !== (before.starts ? before.starts.slice(0, 10) : null)) out.startsOn = after.starts || null;
  if ((after.ends || null) !== (before.ends ? before.ends.slice(0, 10) : null)) out.endsOn = after.ends || null;
  return out;
}

/* -------------------------------------------------------------- devices */

export function devicesFrom(v: unknown): A.MyDevicesData {
  const r = obj(v);
  return {
    browsersReady: bool(r.browsersReady, true),
    phonesReady: bool(r.phonesReady, true),
    lines: arr(r.lines)
      .map((x) => {
        const l = obj(x);
        return { kind: l.kind === "browser" ? ("browser" as const) : ("phone" as const), id: str(l.id), name: str(l.name, "Device"), detail: str(l.detail, "Signed in"), current: bool(l.current) };
      })
      .filter((l) => l.id),
  };
}

/* ------------------------------------------------------ database steps */

export function stepsFrom(v: unknown): A.DatabaseSteps {
  const r = obj(v);
  const steps = arr(r.steps)
    .map((x) => {
      const s = obj(x);
      const file = str(s.file);
      const note = str(s.note);
      return { id: str(s.id), title: str(s.title, "Database step"), turnsOn: str(s.turnsOn), state: pick(s.state, STEP_STATES, "unknown"), canCheck: bool(s.canCheck, true), ...(note ? { note } : {}), ...(file ? { file } : {}) };
    })
    .filter((s) => s.id);
  return { checkedAt: str(r.checkedAt), steps, waiting: num(r.waiting, steps.filter((s) => s.state === "waiting").length) };
}

/** The line over the list: the website's stepsSummary (src/lib/ops/pending-steps-words.ts), word for word. */
export function stepsSummary(steps: readonly Pick<A.DatabaseStep, "state" | "canCheck">[]): string {
  const waiting = steps.filter((s) => s.state === "waiting").length;
  const failed = steps.filter((s) => s.state === "unknown" && s.canCheck).length;
  const unseen = steps.filter((s) => !s.canCheck).length;
  const parts: string[] = [];
  if (waiting) parts.push(`${waiting} ${waiting === 1 ? "update is" : "updates are"} waiting to be pasted. The parts they turn on stay off until then.`);
  if (failed) parts.push(`${failed === 1 ? "One update" : "Some updates"} could not be checked just now.`);
  if (unseen) parts.push(`${unseen === 1 ? "One update" : `${unseen} updates`} cannot be checked from here.`);
  return parts.length ? parts.join(" ") : "Every update is in. Nothing is waiting.";
}

export const STEP_WORD: Record<A.DatabaseStep["state"], { label: string; tone: "ok" | "warn" | "quiet" }> = {
  applied: { label: "Done", tone: "ok" },
  waiting: { label: "Waiting", tone: "warn" },
  unknown: { label: "Could not check", tone: "quiet" },
};

/* ---------------------------------------------------------------- reads */

/** `watch`: check again every 30 s while a lecture's video is still getting ready (the course builder). */
export const useLessons = (watch = false) =>
  useQuery({
    queryKey: k("lessons12"),
    queryFn: async () => lessonsFrom(await get("/admin/lessons")),
    refetchInterval: watch ? (q) => (q.state.data?.courses.some((c) => c.lessons.some((l) => l.video === "getting-ready")) ? 30_000 : false) : false,
  });

/** Who a new recording can be for (GET /admin/courses/:id/cohorts). An older server without the route: nothing to pick. */
export function cohortChoicesFrom(v: unknown): A.CourseCohortChoices {
  const r = obj(v);
  const cohorts = arr(r.cohorts)
    .map((x) => ({ id: str(obj(x).id), name: str(obj(x).name, "Batch") }))
    .filter((c) => c.id);
  const choice = typeof r.choice === "string" && cohorts.some((c) => c.id === r.choice) ? r.choice : null;
  return { cohorts, choice, all: typeof r.all === "string" && r.all ? r.all : null };
}
export const useCourseCohorts = (courseId: string | null) =>
  useQuery({
    queryKey: k("course-cohorts", courseId ?? ""),
    enabled: Boolean(courseId),
    staleTime: 30_000,
    queryFn: async () => {
      try {
        return cohortChoicesFrom(await get(`/admin/courses/${enc(courseId ?? "")}/cohorts`));
      } catch (e) {
        // An older server has no such route: the save itself still checks the cohort.
        if (e && typeof e === "object" && (e as { status?: number }).status === 404) return { cohorts: [], choice: null, all: null } satisfies A.CourseCohortChoices;
        throw e;
      }
    },
  });

/** A course name the server will take, or what to fix. */
export function courseTitleProblem(title: string): string | null {
  const t = title.trim();
  if (!t) return "Give the course a name.";
  if (t.length > 200) return "Keep the name under 200 letters.";
  return null;
}

/** A week number the server will take (1 to 520), or null. */
export function weekFrom(text: string): number | null {
  const n = Number(text.trim());
  return Number.isInteger(n) && n >= 1 && n <= 520 ? n : null;
}

/** The words for a lecture's video. */
export const VIDEO_WORDS: Record<A.CourseVideoState, string> = {
  none: "No video yet",
  "getting-ready": "Getting the video ready",
  ready: "Video ready",
  failed: "Video could not be prepared. Replace it",
};
/** An older server without the route answers not found: the section is hidden (null). */
const orHidden = async <T,>(read: () => Promise<T>): Promise<T | null> => {
  try {
    return await read();
  } catch (e) {
    if (e && typeof e === "object" && (e as { status?: number }).status === 404) return null;
    throw e;
  }
};
/** People in one course and its cohorts (GET /admin/courses/:id/people). Null: an older server, hide People. */
export const useCoursePeople = (courseId: string | null) =>
  useQuery({ queryKey: k("course-people", courseId ?? ""), enabled: Boolean(courseId), queryFn: () => orHidden(async () => coursePeopleFrom(await get(`/admin/courses/${enc(courseId ?? "")}/people`))) });
/** A course's files and links (GET /admin/courses/:id/materials). Null: an older server, hide Files. */
export const useCourseMaterials = (courseId: string | null) =>
  useQuery({ queryKey: k("course-materials", courseId ?? ""), enabled: Boolean(courseId), queryFn: () => orHidden(async () => courseMaterialsFrom(await get(`/admin/courses/${enc(courseId ?? "")}/materials`))) });

export const useMyDevices = () => useQuery({ queryKey: k("my-devices12"), queryFn: async () => devicesFrom(await get("/admin/devices/mine")) });
export const useDatabaseSteps = () => useQuery({ queryKey: k("db-steps12"), queryFn: async () => stepsFrom(await get("/admin/database-steps")), staleTime: 60_000 });

/* --------------------------------------------------------------- writes */

export const opsCalls = {
  createCohort: async (body: A.CohortCreateBody) => ({ id: str(obj(await api.post<unknown>("/admin/cohorts/create", body)).id) }),
  editCohort: (id: string, body: A.CohortEditBody) => api.patch<{ id: string }>(`/admin/cohorts/${enc(id)}/settings`, body),
  setLessonStatus: (id: string, status: A.LessonStatus) => api.patch<{ id: string }>(`/admin/lessons/${enc(id)}`, { status } satisfies A.LessonEditBody),
  renameLesson: (id: string, title: string) => api.patch<{ id: string }>(`/admin/lessons/${enc(id)}`, { title } satisfies A.LessonEditBody),
  // Course builder (Dec 2026): the website's own course actions behind /admin/courses.
  createCourse: async (body: A.CourseCreateBody): Promise<A.CourseCreateResult> => {
    const r = obj(await api.post<unknown>("/admin/courses", body));
    return { id: str(r.id), title: str(r.title, body.title), published: bool(r.published) };
  },
  editCourse: (id: string, body: A.CourseEditBody) => api.patch<{ id: string }>(`/admin/courses/${enc(id)}`, body),
  saveOrder: (courseId: string, body: A.LessonOrderBody) => api.put<{ saved: number }>(`/admin/courses/${enc(courseId)}/order`, body),
  addLecture: async (courseId: string, body: A.LessonCreateBody): Promise<A.LessonCreateResult> => {
    const r = obj(await api.post<unknown>(`/admin/courses/${enc(courseId)}/lessons`, body));
    const st = r.status;
    return { id: str(r.id), notice: typeof r.notice === "string" && r.notice.trim() ? r.notice : null, status: st === "hidden" || st === "live" || st === "unlocked" ? st : null, ...(typeof r.opensAt === "string" ? { opensAt: r.opensAt } : {}) };
  },
  /** The lecture opens by itself at this time (ISO). */
  setOpening: (id: string, at: string) => api.post<{ id: string; opensAt: string }>(`/admin/lessons/${enc(id)}/opens`, { at }),
  /** A video that failed, takes too long or is ready: open it anyway, use the new one, prepare it again, or keep the old one. */
  decideVideo: (id: string, what: "open" | "use" | "retry" | "keep") => api.post<{ id: string }>(`/admin/lessons/${enc(id)}/prepare`, { what }),
  saveDetails: (id: string, body: A.LessonDetailsBody) => api.put<A.LessonDetailsResult>(`/admin/lessons/${enc(id)}/details`, body),
  setTaskLive: (id: string, live: boolean) => api.post<{ id: string; live: boolean }>(`/admin/lessons/${enc(id)}/task`, { live }),
  replaceVideo: (id: string, videoKey: string) => api.post<{ id: string; notice?: string }>(`/admin/lessons/${enc(id)}/video`, { videoKey }),
  /** One step of a lecture upload (src/admin/lecture-upload.ts sends the bytes). */
  uploadStep: (courseId: string, body: A.LectureUploadBody) => api.post<unknown>(`/admin/courses/${enc(courseId)}/upload`, body),
  /** Course people (Dec 2026): enrol, unenrol, cohort changes, a new cohort, through the website's people actions. */
  coursePeople: async (courseId: string, body: A.CoursePeopleBody): Promise<A.CoursePeopleResult> => {
    const r = obj(await api.post<unknown>(`/admin/courses/${enc(courseId)}/people`, body));
    return { done: true, added: num(r.added), cohortIds: arr(r.cohortIds).map((x) => str(x)).filter(Boolean), was: membershipsKept(r.was), ...(typeof r.id === "string" && r.id ? { id: r.id } : {}) };
  },
  /** One step of course files (src/admin/material-upload.ts sends the bytes). */
  materialStep: (courseId: string, body: A.CourseMaterialBody) => api.post<unknown>(`/admin/courses/${enc(courseId)}/materials`, body),
  signOutDevice: (body: A.SignOutDeviceBody) => api.post<{ signedOut: true }>("/admin/devices/mine/sign-out", body),
  signOutOthers: () => api.post<{ signedOut: true }>("/admin/devices/mine/sign-out-others", {}),
};
