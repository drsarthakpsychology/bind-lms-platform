
import { openLink } from "@/lib/open";
import { pushOnce } from "@/api/prefetch";
import { Lock, PenLine } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { AdminTodayBlock } from "@/clinic/admin/today-block";
import { cohortStore, useBatchesToday } from "@/clinic/api";
import { giveDayHref } from "@/clinic/requests";
import { openSession } from "@/clinic/admin/today";
import type { AdminPapers } from "@/clinic/papers";
import { useAdminPapers } from "@/clinic/plan-api";
import { useAdminTravel } from "@/clinic/travel";
import { Block, BlockGrid, Row, Skeleton, SkeletonGroup, SkeletonRow, SkeletonTitle, T } from "@/ds";
import { config } from "@/lib/config";
import { TwoUp } from "@/screens/home/home";
import { UpdateLine } from "@/screens/update-line";
import { layout, space, useTheme } from "@/theme";
import { useAdminHome, useEnquiries, useNeedHelp } from "../api";
import { useFailedEmails, useWallReports } from "../live";
import type { AdminHome } from "../contract";
import { todoHref } from "../safe";
import { attentionGroups } from "../format";
import { Dot, Loaded } from "../kit";
import { openCompose, openStudent } from "../nav";
import { useAdminRole, VIEW_ONLY_LINE } from "../role";
import { BarAction, Group, Panel, Screen } from "../ui";

/** One line of the Waiting for you list: the count, what it is, who. */
function TodoRow({ count, label, detail, urgent, onPress, testID }: { count: number; label: string; detail: string; urgent?: boolean; onPress: () => void; testID?: string }) {
  const c = useTheme();
  return (
    <Row
      testID={testID}
      title={label}
      meta={detail}
      icon={
        <View style={{ minWidth: 32, height: 32, borderRadius: 12, paddingHorizontal: 6, backgroundColor: urgent ? c.warnBg : c.bg, alignItems: "center", justifyContent: "center" }}>
          <T v="bodyStrong" num style={urgent ? { color: c.warnFg } : undefined}>
            {count}
          </T>
        </View>
      }
      onPress={onPress}
    />
  );
}

/** A Home to-do: the app's own screen when it has one, the website otherwise. */
function openTodo(web: string) {
  const to = todoHref(web);
  if ("app" in to) pushOnce(to.app as never);
  else void openLink(`${config.site}${to.web}`);
}

/** To-dos the server may also send, which have a tile of their own. */
const TILED = /\b(leave|request|enquir|case pdf|case paper)/i;

type Todo = { key: string; count: number; label: string; detail: string; urgent: boolean; go: () => void };

/**
 * What waits for a yes, each once, with its count: who is held up today, case PDFs, requests (leave,
 * OPD leave and online are one page) and new enquiries. A queue the server
 * does not have (or this admin may not open) counts as nothing.
 */
export function useWaiting(): { list: Todo[]; loading: boolean } {
  const clinic = useBatchesToday();
  const papersQ = useAdminPapers({ state: "waiting" });
  const enquiriesQ = useEnquiries();
  const travelQ = useAdminTravel();
  // The tiles come together: one arriving late would push the page down under a thumb.
  const loading = clinic.loading || [papersQ, enquiriesQ, travelQ].some((q) => q.isPending && q.fetchStatus === "fetching");
  const papers = papersQ.data;
  const enquiries = enquiriesQ.data?.items;
  // An OPD day's cases are approved on its session (the tile above). Only papers of offline cases stay here.
  const nPapers = papers?.ready ? (papers as AdminPapers).papers.filter((p) => p.caseSource !== "opd").length : 0;
  const nNew = enquiries?.filter((e) => !e.answered).length ?? 0;
  const nHeld = travelQ.data?.items.filter((i) => i.held && i.date === travelQ.data.today).length ?? 0;
  const list: Todo[] = [
    // First: it is about the next hour.
    { key: "held-up", count: nHeld, label: "Held up today", detail: "See when they reach", urgent: true, go: () => pushOnce("/admin/clinic/travel") },
    ...clinic.list.flatMap(({ id, name, d, papers: theirs }, i): Todo[] => {
      // Opening a row shows that batch in Clinic, so the page holds exactly this many.
      const at = (href: string) => () => (cohortStore.set({ id }), pushOnce(href));
      const of = clinic.many ? `, ${name}` : "";
      const key = (k: string) => (i ? `${k}-${id}` : k);
      const owed = d.needsDay ?? [];
      return [
        { key: key("requests"), count: d.pendingLeaves, label: `Requests${of}`, detail: "to answer", urgent: false, go: at("/admin/clinic/requests") },
        { key: key("papers"), count: theirs ?? nPapers, label: `Papers of offline cases${of}`, detail: "to accept", urgent: false, go: at("/admin/clinic/papers?show=waiting") },
        { key: key("needs-day"), count: owed.length, label: owed.length === 1 ? `${owed[0]!.name ?? "A student"} needs an OPD day${of}` : `Need an OPD day${of}`, detail: "pick a day", urgent: false, go: at(owed.length === 1 ? giveDayHref(owed[0]!.userId) : "/admin/clinic/requests") },
      ];
    }),
    { key: "enquiries", count: nNew, label: "New enquiries", detail: "to answer", urgent: false, go: () => pushOnce("/admin/people?tab=enquiries") },
  ];
  return { list: list.filter((t) => t.count > 0), loading };
}

/**
 * Where "Students who need help" goes on admin Today (low attendance, not
 * opened for 7 days, OPD cases behind, work not sent). The place for a block
 * that loads and hides itself, made from `admin/screens/need-help.tsx`.
 */
export function NeedHelpSlot({ children }: { children?: React.ReactNode }) {
  return children ?? null;
}

/** One tile with how many students need help (the same count as its page). Nobody, or not loaded: no tile. */
function NeedHelpBlock() {
  const n = useNeedHelp().data?.students.length ?? 0;
  if (!n) return null;
  return (
    <BlockGrid testID="need-help-block">
      <Block wide tone="lime" label="Nudge students" title="PDFs, assignments, attendance" onPress={() => pushOnce("/admin/nudge")} testID="home-nudge" />
      <Block wide label="Students who need help" big={String(n)} note="Low attendance, away, or work not sent" onPress={() => pushOnce("/admin/activity?view=behind")} testID="home-need-help" />
    </BlockGrid>
  );
}

/** One row for each session, also when two batches share it. */
function useToMark() {
  const seen = new Set<string>();
  return useBatchesToday()
    .list.flatMap(({ d }) => d.toMark ?? [])
    .filter((x) => !seen.has(x.sessionId) && !!seen.add(x.sessionId));
}

/** OPD days that are over and not marked: first on Today until he marks them, so silence never costs a student a leave. */
export function ToMarkBlock() {
  const rows = useToMark();
  if (!rows.length) return null;
  return (
    <BlockGrid testID="opd-to-mark">
      {rows.map((x, i) => (
        <Block key={x.sessionId} wide tone={i === 0 ? "blue" : "soft"} label="OPD" title={x.label} note={x.waiting ? "Approve makes them present and counts the cases" : "Say who came. Until then the day counts for nothing"} onPress={() => openSession(x.sessionId)} testID={`to-mark-${x.sessionId}`} />
      ))}
    </BlockGrid>
  );
}

/** The tiles at the top of admin Today. Nothing waiting: no tiles. */
export function WaitingTiles() {
  const { list: waiting, loading } = useWaiting();
  const toMark = useToMark().length > 0;
  if (loading)
    return (
      <SkeletonGroup gap={space[2]} testID="waiting-skeleton">
        <Skeleton h={124} r={layout.radiusLg} />
        <TwoUp h={124} />
      </SkeletonGroup>
    );
  if (!waiting.length) return null;
  return (
    <BlockGrid testID="waiting-tiles">
      {waiting.map((t, i) => (
        <Block key={t.key} wide={i === 0 && waiting.length % 2 === 1} tone={i === 0 && !toMark ? "blue" : "soft"} label={t.label} big={String(t.count)} note={t.detail} onPress={t.go} testID={`todo-${t.key}`} />
      ))}
    </BlockGrid>
  );
}

/**
 * Admin Today, top to bottom (the website's order): OPD to approve or mark,
 * today's sessions, what waits for a yes (tiles), everything else to do as a list, then who is on VIBHA. Each
 * thing is here once; this part is the list.
 */
export function AdminHomeView({ data }: { data: AdminHome }) {
  const batches = useBatchesToday().list;
  const logsDue = batches.reduce((n, b) => n + b.d.logsDue, 0);
  const toMark = useToMark().length > 0;
  const failed = useFailedEmails().data?.items.length ?? 0;
  const reports = useWallReports().data?.length ?? 0;
  const waiting = useWaiting().list;
  const groups = attentionGroups(data.needsLook);
  const names = (rows: { name: string }[]) => (rows.length <= 2 ? rows.map((r) => r.name).join(" and ") : `${rows[0]!.name}, ${rows[1]!.name} and ${rows.length - 2} more`);
  const toGrade = data.today.submissionsToGrade;
  // The server's own list (the website's Today, same words and counts) when it sends one.
  const fromServer = data.todo.map((t) => ({ key: t.id, count: t.count, label: t.label, detail: t.detail, urgent: t.urgent, go: () => openTodo(t.target.web) }));
  const todo: Todo[] = fromServer.length ? fromServer : [
    ...groups.map((g) => ({ key: g.flag as string, count: g.students.length, label: g.label, detail: names(g.students), urgent: false, go: () => (g.students.length === 1 ? openStudent(g.students[0]!.id) : pushOnce(`/admin/students?flag=${g.flag}`)) })),
    ...(data.counts.openComplaints ? [{ key: "concerns", count: data.counts.openComplaints, label: "Private concerns", detail: "Students raised a concern. Answer them first.", urgent: true, go: () => pushOnce("/admin/doubts?view=complaint") }] : []),
    ...(toGrade ? [{ key: "grade", count: toGrade, label: "Tasks to check", detail: "Work students sent in.", urgent: false, go: () => pushOnce("/admin/review") }] : []),
  ];
  if (logsDue) todo.push({ key: "logs", count: logsDue, label: "Cases not written up", detail: "OPD days with no cases logged yet.", urgent: false, go: () => pushOnce("/admin/clinic/trackers?show=logs") });
  if (reports && !todo.some((t) => t.key.includes("wall"))) todo.push({ key: "wall", count: reports, label: "Reported doubts", detail: "Doubts and answers students reported. Read and mark handled.", urgent: false, go: () => pushOnce("/admin/doubts?view=reported") });
  if (failed && !todo.some((t) => t.key.includes("email") && t.label.toLowerCase().includes("fail"))) todo.push({ key: "failed-emails", count: failed, label: "Emails that did not arrive", detail: "Send them again, or clear them.", urgent: false, go: () => pushOnce("/admin/failed-emails") });
  // A queue that has its tile is not said again in the list.
  const rest = todo.filter((t) => !TILED.test(`${t.key} ${t.label}`));
  const total = rest.reduce((n, t) => n + t.count, 0);
  return (
    <>
      <Group title="To do" count={total || undefined} testID="needs-look">
        {rest.length ? (
          <Panel rows>
            {rest.map((t) => (
              <TodoRow key={t.key} testID={`todo-${t.key}`} count={t.count} label={t.label} detail={t.detail} urgent={t.urgent} onPress={t.go} />
            ))}
          </Panel>
        ) : waiting.length || toMark ? null : (
          <Panel>
            <T v="bodyStrong">All clear today</T>
            <T v="small" tone="muted">
              Nothing needs you right now. Requests, case PDFs, enquiries and doubts show here.
            </T>
          </Panel>
        )}
      </Group>
      <Panel rows>
        <Row
          testID="home-live"
          title={data.live.length ? `${data.live.length} on VIBHA now` : "Nobody on VIBHA right now"}
          meta={data.live.length ? "See who and what they are doing" : "See who came today"}
          icon={<Dot tone={data.live.length ? "ok" : "quiet"} />}
          onPress={() => pushOnce("/admin/activity?view=live")}
        />
        <Row testID="home-week" title="This week" meta="Classes, OPD and work, beside the week before" icon={<Dot tone="info" />} onPress={() => pushOnce("/admin/activity?view=week")} />
      </Panel>
    </>
  );
}

/** The home's first screenful: the to-do group, then the numbers. */
export function AdminHomeSkeleton() {
  return (
    <SkeletonGroup gap={16} testID="admin-home-skeleton">
      <SkeletonTitle w="40%" />
      {[0, 1, 2].map((i) => (
        <SkeletonRow key={i} i={i} />
      ))}
      <Skeleton h={56} r={12} />
    </SkeletonGroup>
  );
}

export function AdminHomeScreen() {
  const q = useAdminHome();
  const { canWrite } = useAdminRole();
  return (
    <Screen
      tab
      title="Today"
      lead={q.data ? q.data.dateLine || undefined : " "}
      testID="admin-home"
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching}
      right={canWrite ? <BarAction label="Send a message" icon={PenLine} onPress={() => openCompose()} testID="admin-compose" /> : <BarAction label={`Send a message. ${VIEW_ONLY_LINE}`} icon={Lock} onPress={() => pushOnce("/admin/messages")} testID="admin-compose-locked" />}
    >
      <UpdateLine />
      <ToMarkBlock />
      <AdminTodayBlock />
      <WaitingTiles />
      <NeedHelpSlot>
        <NeedHelpBlock />
      </NeedHelpSlot>
      <Loaded q={q} soon what="today" skeleton={<AdminHomeSkeleton />}>
        {(d) => <AdminHomeView data={d} />}
      </Loaded>
    </Screen>
  );
}
