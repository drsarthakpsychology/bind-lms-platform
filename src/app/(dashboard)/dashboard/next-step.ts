/**
 * Home's one Continue card: the single most useful next step. Pure, so the
 * order is easy to read and test.
 *
 * Order: resume exactly where the student left off, else the next new thing.
 *  1. A Study re-test that is due (it fades if skipped).
 *  2. A lecture they stopped part-way through.
 *  3. Study, where they stopped (the section, and in the browser the part).
 *  4. The next lecture or assignment in the live course.
 *  5. Study's first section, for someone who has not started it.
 *  6. Their weakest topic, to practise.
 *  7. Today's Daily case.
 *  8. Lectures (nothing else is open yet).
 */

import { indiaTime } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/task-words";

export type ContinueKind = "retest" | "lecture" | "assignment" | "study" | "weak" | "daily" | "lectures";

export type ContinueStep = {
  kind: ContinueKind;
  /** Small label above the title. */
  eyebrow: string;
  title: string;
  /** One short line under the title, or null. */
  meta: string | null;
  href: string;
  /** Button text. */
  cta: string;
};

export type ContinueInput = {
  /** `started`: the course has begun; `midway`: this very lecture was stopped part-way. */
  lecture: { title: string; href: string; week: number; number: number | null; kind: "lesson" | "assignment"; started: boolean; midway?: boolean } | null;
  /** Study's own next step (null when Study is locked). */
  study: { kind: string; label: string; href: string; module: string | null; resumed: boolean } | null;
  weakest: { title: string; href: string } | null;
  dailyCase: boolean;
  /** Open lecture tasks (optional: callers that do not read tasks leave it out). */
  tasks?: TaskCounts | null;
};

/** Lecture tasks still open for the student: asked to redo, and not yet sent. */
export type TaskCounts = { redo: number; todo: number; soonestDue: string | null };

export function pickContinue(i: ContinueInput): ContinueStep {
  if (i.study?.kind === "retest") {
    return { kind: "retest", eyebrow: "Due today", title: i.study.label, meta: "A short test so it sticks.", href: i.study.href, cta: "Start test" };
  }
  const l = i.lecture;
  const lectureStep = (): ContinueStep | null => {
    if (!l) return null;
    if (l.kind === "assignment") {
      return { kind: "assignment", eyebrow: "To do", title: l.title, meta: `Week ${l.week} task`, href: l.href, cta: "Open" };
    }
    return {
      kind: "lecture",
      eyebrow: l.midway ? "Continue watching" : l.started ? "Up next" : "Start here",
      title: l.title,
      meta: `Week ${l.week}${l.number ? ` · Lecture ${l.number}` : ""}`,
      href: l.href,
      cta: l.midway ? "Resume" : "Watch",
    };
  };
  const studyOpen = i.study && i.study.kind !== "done" ? i.study : null;
  const studyStep = (s: NonNullable<typeof studyOpen>): ContinueStep => ({
    kind: "study",
    eyebrow: s.resumed ? "Continue studying" : "Start studying",
    title: s.label,
    meta: s.module,
    href: s.href,
    cta: s.resumed ? "Continue" : "Start",
  });

  if (l?.midway && l.kind === "lesson") return lectureStep()!;
  if (studyOpen?.resumed) return studyStep(studyOpen);
  if (l) return lectureStep()!;
  if (studyOpen) return studyStep(studyOpen);
  if (i.weakest) {
    return { kind: "weak", eyebrow: "Needs work", title: i.weakest.title, meta: "Your weakest topic.", href: i.weakest.href, cta: "Practise" };
  }
  if (i.dailyCase) {
    return { kind: "daily", eyebrow: "Today", title: "Daily case", meta: "One new patient today.", href: "/practice/daily?from=/dashboard", cta: "Play" };
  }
  return { kind: "lectures", eyebrow: "Lectures", title: "Your lectures", meta: "New ones appear here first.", href: "/courses", cta: "Open" };
}

/** One row of "Up next" on the new Home: a single tap, no badges. */
export type UpNextRow = { kind: "lecture" | "study" | "weak" | "daily"; title: string; meta: string | null; href: string };

/**
 * Up next (new Home): at most three other useful things, never the one the
 * hero already shows. Order: the next lecture, the next Study step, a weak
 * topic to practise, today's case.
 */
export function pickUpNext(i: ContinueInput, hero: ContinueStep): UpNextRow[] {
  const rows: UpNextRow[] = [];
  const l = i.lecture;
  if (l && hero.kind !== "lecture" && hero.kind !== "assignment") {
    rows.push({ kind: "lecture", title: l.title, meta: l.kind === "assignment" ? `Week ${l.week} task` : `Week ${l.week}${l.number ? ` · Lecture ${l.number}` : ""}`, href: l.href });
  }
  if (i.study && i.study.kind !== "done" && hero.kind !== "study" && hero.kind !== "retest") {
    rows.push({ kind: "study", title: i.study.label, meta: i.study.module, href: i.study.href });
  }
  if (i.weakest && hero.kind !== "weak") {
    rows.push({ kind: "weak", title: i.weakest.title, meta: "Practise a weak topic", href: i.weakest.href });
  }
  if (i.dailyCase && hero.kind !== "daily") {
    rows.push({ kind: "daily", title: "Case of the day", meta: "One new patient today", href: "/practice/daily?from=/dashboard" });
  }
  return rows.slice(0, 3);
}

/**
 * Open tasks from the engine's per-lecture summaries (taskSummariesAfterGate):
 * "Do it again" and "Not done" count; sent, accepted and closed ones do not.
 * `now`: a task past its due time still counts (late work is usually taken).
 */
export function taskCounts(rows: { state: string; dueAt: string | null }[]): TaskCounts {
  let redo = 0;
  let todo = 0;
  let soonest: number | null = null;
  for (const r of rows) {
    if (r.state === "redo") redo++;
    else if (r.state === "not_done") {
      todo++;
      const t = r.dueAt ? Date.parse(r.dueAt) : NaN;
      if (Number.isFinite(t) && (soonest === null || t < soonest)) soonest = t;
    }
  }
  return { redo, todo, soonestDue: soonest === null ? null : new Date(soonest).toISOString() };
}

/** The "Tasks" row on Home: shown only when a task is open. No counts, just what matters next. */
export type TasksRow = { kind: "tasks"; title: string; meta: string; href: string };

export function pickTasksRow(t: TaskCounts | null | undefined): TasksRow | null {
  if (!t || (t.redo <= 0 && t.todo <= 0)) return null;
  const due = indiaTime(t.soonestDue);
  const meta = t.redo > 0 ? "Do it again" : due ? `Next due ${due}` : "To do";
  return { kind: "tasks", title: "Tasks", meta, href: "/assignments" };
}
