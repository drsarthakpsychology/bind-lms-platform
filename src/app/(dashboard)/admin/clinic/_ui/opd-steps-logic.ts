import { dayMonth } from "@/components/clinic/round-format";
import { localDate } from "@/lib/clinic/time";

/**
 * The one OPD area, in the owner's order (21 Dec 2026): who does OPD and the
 * dates, what students answered, how the admin arranges them, the schedule, requests, case
 * papers and progress. Each step names the pages it holds (the old OPD
 * planner, OPD schedule, OPD teams and OPD pages, moved under one roof), and
 * says in one line where it stands. "days" is the OPD page itself (this week
 * and the calendar), above all steps. No React, so tests read it directly.
 */

export type OpdStepId = "list" | "choices" | "arrange" | "schedule" | "requests" | "papers" | "progress";

/** One page inside a step. */
export type OpdPlace = "list" | "answers" | "emails" | "students" | "travel" | "leads" | "teams" | "numbers" | "make" | "preview" | "published" | "week" | "days" | "extras" | "team-days" | "changes" | "papers" | "trackers" | "cases" | "quota";

export type OpdStep = { id: OpdStepId; n: number; label: string; places: { id: OpdPlace; label: string; href: string }[] };

/** Everything the status lines read. Null: not known (not set up, or it could not be read). */
export type OpdStepFacts = {
  onList: number | null;
  filled: number | null;
  waiting: number | null;
  round: { status: string; open: boolean; closesAt: string; endDate: string; leads: number } | null;
  requests: number | null;
  /** True when the OPD start or end date is missing (students are not asked yet). Absent: not known. */
  datesMissing?: boolean;
};

export function opdSteps(cohortId: string): OpdStep[] {
  const c = `cohort=${cohortId}`;
  const board = (view?: string) => `/admin/clinic/opd-board?${c}${view ? `&view=${view}` : ""}`;
  const sched = (view: string) => `/admin/clinic/schedule?view=${view}&${c}`;
  const teams = (view: string) => `/admin/clinic/teams?view=${view}&${c}`;
  return [
    {
      id: "list",
      n: 1,
      label: "OPD list and dates",
      places: [
        // The OPD list, the OPD start and end dates and the last day to change answers: one page.
        { id: "list", label: "List, dates and last day", href: board("list") },
        { id: "numbers", label: "Numbers and start days", href: board("rules") },
      ],
    },
    {
      id: "choices",
      n: 2,
      label: "Students' answers",
      places: [
        { id: "answers", label: "Answers", href: sched("prefs") },
        { id: "emails", label: "Reminder emails", href: board("emails") },
      ],
    },
    {
      id: "arrange",
      n: 3,
      label: "Arrange",
      places: [
        { id: "students", label: "Students and travel partners", href: board("students") },
        { id: "travel", label: "Travel and held up", href: `/admin/clinic/travel?${c}` },
        { id: "leads", label: "Team leads", href: sched("leads") },
        { id: "teams", label: "Teams", href: teams("teams") },
        { id: "quota", label: "Cases per student", href: `/admin/clinic/opd?part=cases&${c}` },
      ],
    },
    {
      id: "schedule",
      n: 4,
      label: "Schedule",
      places: [
        { id: "make", label: "Make", href: sched("make") },
        { id: "preview", label: "Review and publish", href: sched("preview") },
        { id: "published", label: "Published", href: sched("published") },
        { id: "week", label: "Seats by week", href: board("week") },
        { id: "extras", label: "Extra days", href: board("extras") },
        { id: "team-days", label: "Team days", href: teams("schedule") },
      ],
    },
    {
      id: "requests",
      n: 5,
      label: "Requests",
      places: [
        // Leave, OPD leave, online and OPD changes: the one Requests page.
        { id: "changes", label: "Requests", href: `/admin/clinic/requests?${c}` },
      ],
    },
    { id: "papers", n: 6, label: "Attendance", places: [{ id: "papers", label: "Attendance", href: `/admin/clinic/opd-board/papers?${c}` }] },
    {
      id: "progress",
      n: 7,
      label: "Progress",
      places: [
        { id: "trackers", label: "Students' progress", href: `/admin/clinic/trackers?${c}` },
        { id: "cases", label: "OPD days and seats", href: `/admin/clinic/opd?${c}` },
      ],
    },
  ];
}

/** Every page's address, once: no two steps or tabs open the same page (owner, 21 Dec 2026). */
export function duplicateDestinations(steps: readonly OpdStep[]): string[] {
  const seen = new Map<string, number>();
  for (const p of steps.flatMap((s) => s.places)) seen.set(p.href, (seen.get(p.href) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([h]) => h);
}

/** The step a page belongs to. */
export function stepOf(place: OpdPlace, steps: readonly OpdStep[]): OpdStep {
  return steps.find((s) => s.places.some((p) => p.id === place)) ?? steps[0]!;
}

/** Steps 1 to 4 are for setting OPD up once: they sit inside "Set up OPD", in the same order (owner, 23 Dec 2026). */
export const SETUP: readonly OpdStepId[] = ["list", "choices", "arrange", "schedule"];
export const opdHome = (cohortId: string) => `/admin/clinic/opd-day?cohort=${cohortId}`;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** One plain line per step: "23 students", "18 filled, 5 waiting", "Published till 10 Jan". */
export function stepStatus(id: OpdStepId, f: OpdStepFacts): string {
  const r = f.round;
  switch (id) {
    case "list":
      if (f.datesMissing) return "Set OPD dates first";
      return f.onList === null ? "Who does OPD" : f.onList ? plural(f.onList, "student", "students") : "Nobody yet. Add emails";
    case "choices": {
      const filled = f.filled === null ? null : `${f.filled} filled, ${f.waiting ?? 0} waiting`;
      const until = r && r.open && r.closesAt ? `open till ${dayMonth(localDate(Date.parse(r.closesAt)))}` : null;
      if (filled && until) return `${filled}, ${until}`;
      return filled ?? (until ? `Answers ${until}` : "Time, days away");
    }
    case "arrange":
      return r && r.leads ? plural(r.leads, "lead", "leads") : "Partners, leads, teams";
    case "schedule":
      if (!r || r.status === "cancelled") return "Not made yet";
      if (r.status === "published") return `Published till ${dayMonth(r.endDate)}`;
      if (r.status === "draft" || r.status === "publishing") return "Ready to review";
      return "Not made yet";
    case "requests":
      return f.requests === null ? "Changes and leave" : f.requests ? `${f.requests} waiting` : "None waiting";
    case "papers":
      return "Accept what students sent";
    case "progress":
      return "Cases and attendance";
  }
}
