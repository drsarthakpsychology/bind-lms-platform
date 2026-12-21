import { dayMonth } from "@/components/clinic/round-format";
import { localDate } from "@/lib/clinic/time";

/**
 * The one OPD area, in the owner's order (20 Dec 2026): who does OPD, what
 * students choose, how the admin arranges them, the schedule, requests, case
 * papers and progress. Each step names the pages it holds (the old OPD
 * planner, OPD schedule, OPD teams and OPD pages, moved under one roof), and
 * says in one line where it stands. No React, so tests read it directly.
 */

export type OpdStepId = "list" | "choices" | "arrange" | "schedule" | "requests" | "papers" | "progress";

/** One page inside a step. */
export type OpdPlace = "list" | "answers" | "emails" | "students" | "leads" | "teams" | "numbers" | "make" | "preview" | "published" | "week" | "team-days" | "changes" | "fixed" | "papers" | "trackers" | "cases" | "quota";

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
    { id: "list", n: 1, label: "OPD list", places: [{ id: "list", label: "OPD list", href: board("list") }] },
    {
      id: "choices",
      n: 2,
      label: "Choices",
      places: [
        { id: "answers", label: "Answers and closing date", href: sched("prefs") },
        { id: "emails", label: "Reminder emails", href: board("emails") },
      ],
    },
    {
      id: "arrange",
      n: 3,
      label: "Arrange",
      places: [
        { id: "students", label: "Students and travel partners", href: board() },
        { id: "leads", label: "Team leads", href: sched("leads") },
        { id: "teams", label: "Teams", href: teams("teams") },
        { id: "quota", label: "Cases per student", href: `/admin/clinic/opd?part=cases&${c}` },
        { id: "numbers", label: "Numbers and dates", href: board("rules") },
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
        { id: "week", label: "Week by week", href: board("week") },
        { id: "team-days", label: "Team days", href: teams("schedule") },
      ],
    },
    {
      id: "requests",
      n: 5,
      label: "Requests",
      places: [
        { id: "changes", label: "Change requests", href: sched("requests") },
        { id: "fixed", label: "Same day every week", href: teams("requests") },
      ],
    },
    { id: "papers", n: 6, label: "Case papers", places: [{ id: "papers", label: "Case papers", href: `/admin/clinic/opd-board/papers?${c}` }] },
    {
      id: "progress",
      n: 7,
      label: "Progress",
      places: [
        { id: "trackers", label: "Students' progress", href: `/admin/clinic/trackers?${c}` },
        { id: "cases", label: "Cases and OPD days", href: `/admin/clinic/opd?${c}` },
      ],
    },
  ];
}

/** The step a page belongs to. */
export function stepOf(place: OpdPlace, steps: readonly OpdStep[]): OpdStep {
  return steps.find((s) => s.places.some((p) => p.id === place)) ?? steps[0]!;
}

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
      return filled ?? (until ? `Answers ${until}` : "Time, days away, length");
    }
    case "arrange":
      return r && r.leads ? plural(r.leads, "lead", "leads") : "Partners, leads, numbers";
    case "schedule":
      if (!r || r.status === "cancelled") return "Not made yet";
      if (r.status === "published") return `Published till ${dayMonth(r.endDate)}`;
      if (r.status === "draft" || r.status === "publishing") return "Ready to review";
      return "Not made yet";
    case "requests":
      return f.requests === null ? "Changes and leave" : f.requests ? `${f.requests} waiting` : "None waiting";
    case "papers":
      return "Check uploaded papers";
    case "progress":
      return "Cases and attendance";
  }
}
