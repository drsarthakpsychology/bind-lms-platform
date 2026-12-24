import { CalendarCheck, ChartColumn, ChevronDown, ChevronRight, ClipboardList, FileText, Inbox, ListChecks, Users } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go } from "@/api/prefetch";
import { useRefreshAdmin } from "@/admin/api";
import { Group, Panel, Screen } from "@/admin/ui";
import { IconDot, Row, T } from "@/ds";
import { Press } from "@/motion";
import { space, type, useTheme } from "@/theme";
import { Notice } from "@/admin/kit";
import { BATCH_NAME, dateLabel, todayIST } from "../logic";
import { DATES_WORDS } from "../opd-list";
import { allDays, opensSession, weekDates, type SeatDay } from "../place";
import { useBoard, useOpdWeek } from "../plan-api";
import { useAdminRequests, useSessionMonth } from "../api";
import { REQUEST_SECTIONS } from "../requests";
import { usePlaceBoard, useRoundAdmin } from "../rounds";
import { ClinicSectionsSkeleton } from "./kit";
import { publishedRound } from "./round";
import { SeatCalendar } from "./seat-calendar";

/**
 * OPD in the app (owner, 23 Dec 2026): this week's days with the names, a month
 * calendar where any day opens, then Requests, Case PDFs and Progress, and one row
 * "Set up OPD" that holds steps 1 to 4 in his order of 21 Dec 2026: 1 OPD list and
 * dates, 2 Students' answers, 3 Arrange, 4 Schedule.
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

/** Steps 1 to 4: done once, so they sit inside "Set up OPD". */
const SETUP: readonly HubGroup["key"][] = ["list", "choices", "arrange", "schedule"];

function Steps({ g, title, listTitle }: { g: HubGroup; title: string; listTitle?: string }) {
  return (
    <Group title={title}>
      <Panel rows>
        {g.rows.map((r) => (
          <Row key={r.id} title={r.id === "hub-list" && listTitle ? listTitle : r.title} meta={r.meta} icon={<IconDot icon={r.icon} />} onPress={() => go(r.to)} testID={r.id} />
        ))}
      </Panel>
    </Group>
  );
}

/** One session of a day: the names, or "Nobody yet, add someone". Past or running opens its own page (who came, case PDFs); a coming one opens the add screen. */
function SessionRow({ s, today, sessionId }: { s: SeatDay; today: string; sessionId: string | null }) {
  const c = useTheme();
  const over = s.date < today;
  const names = s.people.map((p) => p.name ?? "A student").join(", ");
  const to = opensSession(s, today) ? (sessionId ? `/admin/clinic/session/${encodeURIComponent(sessionId)}` : null) : `/admin/clinic/opd-day?date=${s.date}&batch=${s.batch}`;
  const tap = !!to && (!!names || !over);
  const text = names || (over ? "Nobody" : "Nobody yet, add someone");
  return (
    <Press disabled={!tap} accessibilityRole={tap ? "button" : "text"} accessibilityLabel={`${dateLabel(s.date, true)}, ${s.batch}: ${text}`} onPress={() => to && go(to)} scale={0.98} innerStyle={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[2] }} testID={`hub-s-${s.date}-${s.batch}`}>
      <T v="small" tone="muted" style={{ width: 68 }}>
        {BATCH_NAME[s.batch]}
      </T>
      <T v="bodyStrong" style={{ flex: 1, color: names ? c.ink : over ? c.muted : c.link }}>
        {text}
      </T>
      {tap ? <ChevronRight size={18} color={c.muted} /> : null}
    </Press>
  );
}

/** This week with the names, then a month calendar: a coming day opens the add screen, a past one shows its sessions under the calendar. */
function OpdDays({ roundId }: { roundId: string | null }) {
  const today = todayIST();
  const plan = useOpdWeek();
  const board = usePlaceBoard(roundId);
  const live = React.useMemo<SeatDay[]>(() => (plan.data?.days ?? []).flatMap((d) => (["morning", "evening"] as const).filter((b) => d.seats[b] > 0 || d[b].length).map((b) => ({ date: d.date, batch: b, people: d[b].map((p) => ({ userId: p.studentId, name: p.name })) }))), [plan.data]);
  const days = allDays(live, board.data ?? null, today);
  const week = weekDates(today);
  const [picked, setPicked] = React.useState<string | null>(null);
  const first = days[0]?.date ?? week[0]!;
  const sessions = useSessionMonth(first < week[0]! ? first : week[0]!, week[5]!, days.length > 0);
  const idOf = (s: SeatDay) => sessions.data?.find((x) => x.date === s.date && x.kind === `opd_${s.batch}`)?.id ?? null;
  if (!days.length) return plan.isPending && plan.fetchStatus === "fetching" ? <ClinicSectionsSkeleton sections={1} rows={5} /> : null;
  const rows = (d: string) => days.filter((s) => s.date === d).map((s) => <SessionRow key={s.batch} s={s} today={today} sessionId={idOf(s)} />);
  return (
    <>
      <Group title={week[0]! > today ? "Next week" : "This week"} testID="hub-week">
        <Panel rows>
          {week.map((d) => {
            const here = rows(d);
            return (
              <View key={d} style={{ paddingVertical: space[2] }} testID={`hub-day-${d}`}>
                <T v="small" tone={d === today ? "link" : "ink"} style={{ fontFamily: type.bodyStrong.fontFamily }}>
                  {`${d === today ? "Today, " : ""}${dateLabel(d, true)}`}
                </T>
                {here.length ? (
                  here
                ) : (
                  <T v="small" tone="muted">
                    No OPD
                  </T>
                )}
              </View>
            );
          })}
        </Panel>
      </Group>
      <Group title="Any day" testID="hub-calendar">
        <Panel style={{ gap: space[3] }}>
          <SeatCalendar
            sessions={days.map((s) => ({ date: s.date, batch: s.batch, count: s.people.length }))}
            date={picked ?? today}
            today={today}
            onPick={(d) => {
              if (d > today) return go(`/admin/clinic/opd-day?date=${d}`);
              setPicked(d);
            }}
            testID="hub-cal"
          />
          {picked ? (
            <View testID="hub-picked">
              <T v="bodyStrong">{dateLabel(picked, true)}</T>
              {rows(picked)}
            </View>
          ) : null}
        </Panel>
      </Group>
    </>
  );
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
  // Open by itself only while the OPD dates are missing: that is the next thing to do.
  const [open, setOpen] = React.useState<boolean | null>(null);
  const setup = open ?? noDates;
  const c = useTheme();
  const lineOf = (k: HubGroup["key"]): string | null => (k in lines ? lines[k as keyof typeof lines] : null);
  return (
    <Screen title="OPD" testID="admin-opd-hub" onRefresh={refresh} refreshing={refreshing}>
      {noDates ? (
        <Notice tone="warn" testID="hub-dates-first">
          {DATES_WORDS.missing}
        </Notice>
      ) : null}
      <OpdDays roundId={round.data?.ready ? (publishedRound(round.data)?.id ?? null) : null} />
      {hubGroups()
        .filter((g) => !SETUP.includes(g.key))
        .map((g) => (
          <Steps key={g.key} g={g} title={lineOf(g.key) ? `${g.label} · ${lineOf(g.key)}` : g.label} />
        ))}
      <Group title="Setting up" testID="hub-setup">
        <Panel rows>
          <Row title="Set up OPD" meta={setup ? "Steps 1 to 4" : `List, answers, teams, schedule. ${lines.schedule}`} icon={<IconDot icon={ListChecks} />} trailing={<ChevronDown size={18} color={c.muted} style={{ transform: [{ rotate: setup ? "180deg" : "0deg" }] }} />} onPress={() => setOpen(!setup)} testID="hub-setup-row" />
        </Panel>
      </Group>
      {setup
        ? hubGroups()
            .filter((g) => SETUP.includes(g.key))
            .map((g) => {
              const line = lineOf(g.key);
              return <Steps key={g.key} g={g} title={line ? `${g.n} ${g.label} · ${line}` : `${g.n} ${g.label}`} listTitle={noDates ? DATES_WORDS.set : undefined} />;
            })
        : null}
    </Screen>
  );
}
