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
import { useChangeQueue, useRoundAdmin } from "../rounds";

/**
 * OPD in the app, one place in the owner's order (20 Dec 2026): 1 OPD list,
 * 2 Choices, 3 Arrange, 4 Schedule, 5 Requests, 6 Case papers, 7 Progress.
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
    arrange: r && r.leads ? plural(r.leads, "lead", "leads") : "Partners, leads, numbers",
    schedule: !r || r.status === "cancelled" ? "Not made yet" : r.status === "published" ? `Published till ${dateLabel(r.endDate)}` : r.status === "draft" || r.status === "publishing" ? "Ready to review" : "Not made yet",
    requests: f.requests === null ? "Changes and leave" : f.requests ? `${f.requests} waiting` : "None waiting",
  };
}

const sched = (tab: string) => go(`/admin/clinic/schedule?tab=${tab}`);

export function AdminOpdHubScreen() {
  const board = useBoard();
  const round = useRoundAdmin();
  const changes = useChangeQueue("pending");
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
    requests: changes.data && changes.data.ready ? changes.data.requests.length : null,
    datesMissing: noDates,
  });
  return (
    <Screen title="OPD" testID="admin-opd-hub" onRefresh={refresh} refreshing={refreshing}>
      {noDates ? (
        <Notice tone="warn" testID="hub-dates-first">
          {DATES_WORDS.missing}
        </Notice>
      ) : null}
      <Group title={`1 OPD list · ${lines.list}`}>
        <Panel rows>
          {noDates ? <Row title={DATES_WORDS.set} meta="Start and end" icon={<IconDot icon={CalendarCheck} />} onPress={() => go("/admin/clinic/rules")} testID="hub-dates" /> : null}
          <Row title="OPD list" meta="Paste emails, tick or untick students" icon={<IconDot icon={ListChecks} />} onPress={() => go("/admin/clinic/rules")} testID="hub-list" />
        </Panel>
      </Group>
      <Group title={`2 Choices · ${lines.choices}`}>
        <Panel rows>
          <Row title="Answers and closing date" icon={<IconDot icon={ClipboardList} />} onPress={() => sched("prefs")} testID="hub-answers" />
          <Row title="Last day to change choices" meta="After it, only you can change them" icon={<IconDot icon={ClipboardList} />} onPress={() => go("/admin/clinic/rules")} testID="hub-lock" />
          <Row title="Students' choices" meta="Morning or evening, days away" icon={<IconDot icon={Users} />} onPress={() => go("/admin/clinic/board")} testID="hub-choices" />
        </Panel>
      </Group>
      <Group title={`3 Arrange · ${lines.arrange}`}>
        <Panel rows>
          <Row title="Travel partners" meta="Open a student to keep two together" icon={<IconDot icon={Users} />} onPress={() => go("/admin/clinic/board")} testID="hub-partners" />
          <Row title="Team leads" icon={<IconDot icon={Users} />} onPress={() => sched("leads")} testID="hub-leads" />
          <Row title="Teams" icon={<IconDot icon={Users} />} onPress={() => go("/admin/clinic/teams")} testID="hub-teams" />
          <Row title="Cases per student" meta="Set it, or nobody gets OPD days" icon={<IconDot icon={ListChecks} />} onPress={() => go("/admin/clinic/allowances")} testID="hub-quota" />
          <Row title="Numbers and dates" meta="People per visit and per day" icon={<IconDot icon={ListChecks} />} onPress={() => go("/admin/clinic/rules")} testID="hub-numbers" />
        </Panel>
      </Group>
      <Group title={`4 Schedule · ${lines.schedule}`}>
        <Panel rows>
          <Row title="Make" icon={<IconDot icon={CalendarCheck} />} onPress={() => sched("make")} testID="hub-make" />
          <Row title="Review and publish" icon={<IconDot icon={CalendarCheck} />} onPress={() => sched("preview")} testID="hub-preview" />
          <Row title="Published" icon={<IconDot icon={CalendarCheck} />} onPress={() => sched("published")} testID="hub-published" />
        </Panel>
      </Group>
      <Group title={`5 Requests · ${lines.requests}`}>
        <Panel rows>
          <Row title="Change requests" icon={<IconDot icon={Inbox} />} onPress={() => sched("requests")} testID="hub-changes" />
        </Panel>
      </Group>
      <Group title="6 Case papers">
        <Panel rows>
          <Row title="Case papers" meta="Check uploaded papers" icon={<IconDot icon={FileText} />} onPress={() => go("/admin/clinic/papers")} testID="hub-papers" />
        </Panel>
      </Group>
      <Group title="7 Progress">
        <Panel rows>
          <Row title="Students' progress" meta="Cases and attendance" icon={<IconDot icon={ChartColumn} />} onPress={() => go("/admin/clinic/trackers")} testID="hub-trackers" />
          <Row title="Cases and OPD days" icon={<IconDot icon={ChartColumn} />} onPress={() => go("/admin/clinic/opd")} testID="hub-cases" />
        </Panel>
      </Group>
    </Screen>
  );
}
