import { CalendarCheck, ChartColumn, ClipboardList, FileText, Inbox, ListChecks, Users } from "lucide-react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import { useRefreshAdmin } from "@/admin/api";
import { Group, Panel, Screen } from "@/admin/ui";
import { IconDot, Row } from "@/ds";
import { Notice } from "@/admin/kit";
import { dateLabel } from "../logic";
import { DATES_WORDS } from "../opd-list";
import { useBoard } from "../plan-api";
import { useAdminRequests } from "../api";
import { REQUEST_SECTIONS } from "../requests";
import { useRoundAdmin } from "../rounds";

/**
 * OPD in the app, one place in the owner's order (21 Dec 2026): 1 OPD list and
 * dates, 2 Students' answers, 3 Arrange, 4 Schedule, 5 Requests, 6 Case PDFs, 7 Progress.
 * Each step says where it stands in one line and opens the screens it holds
 * (the OPD board, OPD schedule, OPD teams and OPD timetable, moved under one
 * roof). Older servers: the lines fall back to what each step is for.
 */

export type HubFacts = {
  onList: number | null;
  filled: number | null;
  waiting: number | null;
  round: { status: string; open: boolean; closesAt: string; endDate: string; leads: number } | null;
  requests: number | null;
  /** True when the OPD start or end date is missing (students are not asked yet). */
  datesMissing?: boolean;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** One plain line per step ("23 students", "18 filled, 5 waiting", "Published till 10 Jan"). */
export function hubLines(f: HubFacts): Record<"list" | "choices" | "arrange" | "schedule" | "requests", string> {
  const r = f.round;
  const filled = f.filled === null ? null : `${f.filled} filled, ${f.waiting ?? 0} waiting`;
  const until = r && r.open && r.closesAt ? `open till ${dateLabel(r.closesAt.slice(0, 10))}` : null;
  return {
    list: f.datesMissing ? "Set OPD dates first" : f.onList === null ? "Who does OPD" : f.onList ? plural(f.onList, "student", "students") : "Nobody yet. Add emails",
    choices: filled && until ? `${filled}, ${until}` : (filled ?? (until ? `Answers ${until}` : "Morning or evening, days away")),
    arrange: r && r.leads ? plural(r.leads, "lead", "leads") : "Partners, leads, teams",
    schedule: !r || r.status === "cancelled" ? "Not made yet" : r.status === "published" ? `Published till ${dateLabel(r.endDate)}` : r.status === "draft" || r.status === "publishing" ? "Ready to review" : "Not made yet",
    requests: f.requests === null ? "Changes and leave" : f.requests ? `${f.requests} waiting` : "None waiting",
  };
}

/** One row of the hub: where it goes. Each destination appears once (owner, 21 Dec 2026: no two rows open the same screen). */
export type HubRow = { id: string; title: string; meta?: string; to: string; icon: typeof Users };
export type HubGroup = { key: "list" | "choices" | "arrange" | "schedule" | "requests" | "papers" | "progress"; n: number; label: string; rows: HubRow[] };

const sched = (tab: string) => `/admin/clinic/schedule?tab=${tab}`;

/**
 * The steps and their rows, in order. Before 21 Dec 2026 four rows opened the
 * same settings screen (dates, OPD list, last day, numbers) and two opened the
 * same student board (choices, travel partners): merged, one row each.
 */
export function hubGroups(): HubGroup[] {
  return [
    { key: "list", n: 1, label: "OPD list and dates", rows: [{ id: "hub-list", title: "OPD list and dates", meta: "Dates, last day to change, the list, numbers", to: "/admin/clinic/rules", icon: ListChecks }] },
    { key: "choices", n: 2, label: "Students' answers", rows: [{ id: "hub-answers", title: "Answers", meta: "Who answered, closing date, remind", to: sched("prefs"), icon: ClipboardList }] },
    {
      key: "arrange",
      n: 3,
      label: "Arrange",
      rows: [
        { id: "hub-partners", title: "Students and travel partners", meta: "Each student's answers. Open one to keep two together", to: "/admin/clinic/board", icon: Users },
        { id: "hub-travel", title: "Travel and held up", meta: "Who comes with whom, guests, and who is late", to: "/admin/clinic/travel", icon: Users },
        { id: "hub-leads", title: "Team leads", to: sched("leads"), icon: Users },
        { id: "hub-teams", title: "Teams", to: "/admin/clinic/teams", icon: Users },
        { id: "hub-quota", title: "Cases per student", meta: "Set it, or nobody gets OPD days", to: "/admin/clinic/allowances", icon: ListChecks },
      ],
    },
    {
      key: "schedule",
      n: 4,
      label: "Schedule",
      rows: [
        { id: "hub-make", title: "Make", to: sched("make"), icon: CalendarCheck },
        { id: "hub-preview", title: "Review and publish", to: sched("preview"), icon: CalendarCheck },
        { id: "hub-published", title: "Published", to: sched("published"), icon: CalendarCheck },
      ],
    },
    { key: "requests", n: 5, label: "Requests", rows: [{ id: "hub-changes", title: "Requests", meta: "Leave, OPD leave, online", to: "/admin/clinic/requests", icon: Inbox }] },
    { key: "papers", n: 6, label: "Attendance", rows: [{ id: "hub-papers", title: "OPD attendance", meta: "Approve the cases students sent", to: "/admin/clinic/papers", icon: FileText }] },
    {
      key: "progress",
      n: 7,
      label: "Progress",
      rows: [
        { id: "hub-trackers", title: "Students' progress", meta: "Cases and attendance", to: "/admin/clinic/trackers", icon: ChartColumn },
        { id: "hub-cases", title: "OPD days and seats", to: "/admin/clinic/opd", icon: ChartColumn },
      ],
    },
  ];
}

/** Destinations that more than one row opens (empty: every row is its own place). */
export function hubDuplicates(groups: readonly HubGroup[]): string[] {
  const n = new Map<string, number>();
  for (const r of groups.flatMap((g) => g.rows)) n.set(r.to, (n.get(r.to) ?? 0) + 1);
  return [...n].filter(([, k]) => k > 1).map(([to]) => to);
}

export function AdminOpdHubScreen() {
  const board = useBoard();
  const round = useRoundAdmin();
  const asked = useAdminRequests();
  const { refresh, refreshing } = useRefreshAdmin();
  const b = board.data && board.data.ready ? board.data : null;
  const rv = round.data && round.data.ready ? round.data.round : null;
  // Students are asked only once both OPD dates are set (an older server sends neither: nothing shown).
  const noDates = Boolean(b && "startDate" in b.rules && (!b.rules.startDate || !b.rules.endDate));
  const lines = hubLines({
    onList: b?.prefsCount ? b.prefsCount.onList : null,
    filled: b?.prefsCount ? b.prefsCount.filled : null,
    waiting: b?.prefsCount ? b.prefsCount.waiting : null,
    round: rv ? { status: rv.status, open: rv.open, closesAt: rv.closesAt, endDate: rv.endDate, leads: rv.leadIds.length } : null,
    requests: asked.data ? REQUEST_SECTIONS.reduce((n, s) => n + asked.data.sections[s.id].waiting.length, 0) : null,
    datesMissing: noDates,
  });
  const lineOf = (k: HubGroup["key"]): string | null => (k in lines ? lines[k as keyof typeof lines] : null);
  return (
    <Screen title="OPD" testID="admin-opd-hub" onRefresh={refresh} refreshing={refreshing}>
      {noDates ? (
        <Notice tone="warn" testID="hub-dates-first">
          {DATES_WORDS.missing}
        </Notice>
      ) : null}
      {hubGroups().map((g) => {
        const line = lineOf(g.key);
        return (
          <Group key={g.key} title={line ? `${g.n} ${g.label} · ${line}` : `${g.n} ${g.label}`}>
            <Panel rows>
              {g.rows.map((r) => (
                <Row key={r.id} title={r.id === "hub-list" && noDates ? DATES_WORDS.set : r.title} meta={r.meta} icon={<IconDot icon={r.icon} />} onPress={() => go(r.to)} testID={r.id} />
              ))}
            </Panel>
          </Group>
        );
      })}
    </Screen>
  );
}
