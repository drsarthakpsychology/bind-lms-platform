import "server-only";
import type { Profile } from "@/lib/auth/session";
import { loadLearnState } from "@/app/(dashboard)/study/actions";
import { pickContinue, pickTasksRow, pickUpNext, taskCounts, type ContinueInput } from "@/app/(dashboard)/dashboard/next-step";
import { loadCourseOverview } from "@/components/course/course-overview";
import { loadMyCourses } from "@/lib/course/mine";
import { readFlags } from "@/lib/flags";
import { blockedList, blocksUnavailable, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { blockedBy } from "@/lib/access/features";
import { MODULES } from "@/lib/study";
import { courseNext, moduleStatus } from "@/lib/study/plan";
import { istToday } from "@/lib/learn/engine";
import { myDays, myStreak } from "@/lib/points/data";
import { EMPTY_STRENGTHS, getStrengthsWeaknesses } from "@/lib/progress/strengths";
import { loadQuests } from "@/lib/hints/server";

/**
 * Everything Home shows, worked out once for both the website's Home page
 * (src/app/(dashboard)/dashboard/page.tsx) and the mobile app (GET
 * /api/app/v1/home): the one Continue step, today's goal, up next, and the
 * strongest and weakest topics.
 *
 * `preview`: an admin looking at the student side sees a full student's Home
 * and every published course.
 */
export async function loadHomeModel(profile: Profile, opts: { preview: boolean }) {
  const { preview } = opts;
  const effectiveScope = preview ? "full" : profile.scope;
  const courseScope = preview ? "lectures_only" : profile.scope;

  const [myCourses, flags, blocks] = await Promise.all([
    loadMyCourses(profile, courseScope).catch(() => []), // Today still opens when only the course list cannot be read
    readFlags(),
    profile.role === "student" ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] }),
  ]);
  const blocked = blockedList(blocks);
  // Unreadable blocks: hide Study rather than show it (the shell gate already redirected here).
  const studyBlocked = blocksUnavailable(blocks) ? true : Boolean(blockedBy("/study", blocked));
  const studyOpen = flags.learn === "unlocked" && effectiveScope !== "lectures_only" && !studyBlocked;

  // Class and OPD days for the streak: this student's own, started now, read when the rest is in (never waited for long).
  const myDaysRead = studyOpen ? myDays(profile.id) : undefined;
  const questsOn = studyOpen && (profile.role === "student" || profile.role === "alumni");
  const learnRead = studyOpen ? loadLearnState() : Promise.resolve(null);
  const [models, learn, strengths, quests] = await Promise.all([
    Promise.all(myCourses.map((c) => loadCourseOverview(c.id, profile))).then((list) => list.filter((m): m is NonNullable<typeof m> => m !== null)),
    learnRead,
    studyOpen ? getStrengthsWeaknesses(profile.id, undefined, learnRead) : Promise.resolve(EMPTY_STRENGTHS),
    questsOn ? loadQuests(profile.id, undefined, learnRead).catch(() => null) : Promise.resolve(null),
  ]);

  // The course in progress, else the first with lectures left, else the first.
  const main =
    models.find((m) => m.started && m.completedCount < m.totalLessons) ?? models.find((m) => m.completedCount < m.totalLessons) ?? models[0];

  const today = istToday();
  const studyNext = learn ? courseNext(MODULES, learn.study, today) : null;
  const weakest = strengths.weakest[0];

  // Open lecture tasks: the course models already hold each open lecture's
  // task state, read by the engine (taskSummariesAfterGate) after the lecture
  // gates. Locked lectures (no link) are left out.
  const tasks = taskCounts(models.flatMap((m) => m.weeks.flatMap((w) => w.assignments.filter((a) => a.href && a.state).map((a) => ({ state: a.state!, dueAt: a.dueAt ?? null })))));

  const input: ContinueInput = {
    lecture: main?.next ? { ...main.next, started: main.started } : null,
    study: studyNext
      ? { kind: studyNext.kind, label: studyNext.label, href: studyNext.href, module: studyNext.kind === "done" ? null : studyNext.module.title, resumed: Boolean(learn?.study.last) }
      : null,
    weakest: weakest ? { title: weakest.title, href: weakest.practiceHref } : null,
    dailyCase: flags.learn === "unlocked" && effectiveScope !== "lectures_only" && !blocksUnavailable(blocks) && !blockedBy("/practice/daily", blocked),
    tasks,
  };
  const step = pickContinue(input);
  const goal = learn ? { points: learn.daily.day === today ? learn.daily.xp : 0, goal: learn.dailyGoal, streak: (await myStreak(profile.id, learn, myDaysRead)).days } : null;

  // The hero's thin line: lectures watched in the course, or how far the module is.
  const progress =
    step.kind === "lecture" || step.kind === "assignment"
      ? main && main.totalLessons > 0
        ? { pct: Math.round((main.completedCount / main.totalLessons) * 100), label: "Lectures watched" }
        : null
      : (step.kind === "study" || step.kind === "retest") && learn && studyNext && studyNext.kind !== "done"
        ? { pct: moduleStatus(studyNext.module, learn.study).pct, label: "Module done" }
        : null;
  const dateLine = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(`${today}T12:00:00+05:30`));

  return {
    models,
    main,
    learn,
    strengths,
    quests,
    studyOpen,
    studyNext,
    input,
    step,
    goal,
    progress,
    dateLine,
    welcomeBack: Boolean(main?.started || learn?.study.last),
    allDone: step.kind === "lectures" && studyNext?.kind === "done",
    upNext: pickUpNext(input, step),
    /** Home's "Tasks" row (website), or null when no task is open. */
    tasksRow: pickTasksRow(tasks),
  };
}

export type HomeModel = Awaited<ReturnType<typeof loadHomeModel>>;
