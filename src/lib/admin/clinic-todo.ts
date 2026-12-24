import type { AdminTodoItem } from "./overview";

/**
 * The clinic and doubt lines of the admin Home's "Needs a look" list. Plain
 * rules, no database: the loader (clinic-todo-load.ts) reads the numbers, this
 * turns them into lines. Every line opens a list that is already narrowed to
 * the people or things it counts.
 */

export type ClinicTodoCohort = {
  id: string;
  name: string;
  /** Requests waiting for a decision (leave, OPD leave, online). */
  pendingLeave: number;
  /** Today's sessions that have started by the clock with nobody having pressed Start. */
  notStarted: number;
  /** Case counts students still owe. */
  logsDue: number;
  /** Students who have not chosen their OPD days while the form is open. */
  notChosen: number;
};

const many = (n: number, one: string, more: string) => (n === 1 ? one : more);

/** `first`: lines that cannot wait (shown at the top). `rest`: the others, in order. */
export function clinicTodo(cohorts: readonly ClinicTodoCohort[], unansweredDoubts: number): { first: AdminTodoItem[]; rest: AdminTodoItem[] } {
  const first: AdminTodoItem[] = [];
  const rest: AdminTodoItem[] = [];
  const logs: AdminTodoItem[] = [];
  const opd: AdminTodoItem[] = [];
  // With one cohort its name adds nothing; with several each line says which.
  const named = cohorts.filter((c) => c.pendingLeave + c.notStarted + c.logsDue + c.notChosen > 0).length > 1 || cohorts.length > 1;
  const of = (c: ClinicTodoCohort) => (named ? `, ${c.name}` : "");
  for (const c of cohorts) {
    const q = `?cohort=${c.id}`;
    if (c.notStarted > 0) first.push({ label: `Start ${many(c.notStarted, "today's session", "today's sessions")}${of(c)}`, count: c.notStarted, detail: "It has started and nobody pressed Start. Students cannot scan in until you do.", href: `/admin/clinic${q}`, urgent: true, icon: "play" });
    if (c.pendingLeave > 0) rest.push({ label: `Requests to answer${of(c)}`, count: c.pendingLeave, detail: "Leave, OPD leave and online attendance students asked for.", href: `/admin/clinic/requests${q}`, urgent: true, icon: "calendarCheck" });
    if (c.logsDue > 0) logs.push({ label: `Case counts due${of(c)}`, count: c.logsDue, detail: "OPD visits with no case count yet. Opens the students who owe them.", href: `/admin/clinic/trackers${q}&show=logs`, urgent: true, icon: "clipboardList" });
    if (c.notChosen > 0) opd.push({ label: `OPD days not chosen${of(c)}`, count: c.notChosen, detail: "Students who have not answered the OPD form. Remind them from there.", href: `/admin/clinic/schedule${q}`, urgent: true, icon: "calendarDays" });
  }
  if (unansweredDoubts > 0) rest.push({ label: "Answer doubts", count: unansweredDoubts, detail: "Doubts waiting for an answer.", href: "/admin/doubts?view=open", urgent: true, icon: "messageCircleQuestion" });
  return { first, rest: [...rest, ...logs, ...opd] };
}

/** The Home list with the clinic lines in: what cannot wait, then concerns and logins, then the rest. */
export function mergeTodo(base: readonly AdminTodoItem[], clinic: { first: AdminTodoItem[]; rest: AdminTodoItem[] }): AdminTodoItem[] {
  const head = base.filter((a) => a.icon === "shieldAlert" || a.icon === "keyRound");
  const tail = base.filter((a) => !head.includes(a));
  return [...clinic.first, ...head, ...clinic.rest, ...tail];
}
