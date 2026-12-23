import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { go } from "@/api/prefetch";
import { useRefreshAdmin } from "@/admin/api";
import { byName, type FindChip } from "@/admin/find";
import { FinderLink, ListFinder, useListFind } from "@/admin/finder";
import { FilterChips, Notice, Quiet, SmallButton, Tag } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { EmptyState, Group, Panel, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Button, Row, Sheet, T, screenList, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { cohortStore } from "../api";
import { dateLabel, todayIST } from "../logic";
import type { OpdPlan } from "../contract";
import { BOARD_LISTS, boardMeta, LIST_NAME, MODE_NAME, offWords, plannerLine, runCounts, runResultLine, seatShort, type Board } from "../plan";
import { boardCalls, useBoard, useOpdWeek, weekDays } from "../plan-api";
import { OpdEmails } from "./emails";
import { PairSplits } from "./pairs";
import { ClinicListSkeleton, ClinicLoaded, Pills } from "./kit";
import { PersonPhoto } from "@/person/photos";

/** The calm state before the OPD planning database update (or on an older server). */
export const BOARD_OFF = { title: "OPD planning is not set up yet", body: "The board starts working here once the OPD planning database update is run. The other OPD tools work as before." };

const person = (r: W.ClinicOpdBoardRow) => ({ name: r.name, roll: r.roll });
/** Everyone, then the eight lists (the website's board has the same ones). Links open on one with `?show=`. */
export const BOARD_CHIPS: FindChip<W.ClinicOpdBoardRow>[] = [{ id: "all", label: "Everyone" }, ...BOARD_LISTS.map((l) => ({ id: l, label: LIST_NAME[l], test: (r: W.ClinicOpdBoardRow) => r.lists.includes(l) }))];
const MODES: { id: W.ClinicOpdEngineMode; name: string }[] = (["off", "review", "auto"] as const).map((m) => ({ id: m, name: MODE_NAME[m] }));

export const openOpdStudent = (userId: string) => go(`/admin/clinic/board/${encodeURIComponent(userId)}`);

/** The week view: each OPD day of a week with its sessions' seats ("4 of 6"). */
export function weekRows(plan: OpdPlan | undefined, dates: string[]): { date: string; sessions: { batch: W.ClinicBatch; used: number; seats: number; people: { studentId: string; name: string }[] }[] }[] {
  return dates.map((date) => {
    const d = plan?.days.find((x) => x.date === date);
    const sessions = (["morning", "evening"] as const)
      .map((batch) => ({ batch, used: d ? d[batch].length : 0, seats: d ? d.seats[batch] : 0, people: d ? d[batch].map((p) => ({ studentId: p.studentId, name: p.name })) : [] }))
      .filter((s) => s.seats > 0 || s.used > 0);
    return { date, sessions };
  });
}

function WeekView({ free }: { free: Board["free"] }) {
  const [week, setWeek] = React.useState<"0" | "1">("0");
  const [open, setOpen] = React.useState<{ date: string; batch: W.ClinicBatch; people: { studentId: string; name: string }[] } | null>(null);
  const q = useOpdWeek();
  const rows = weekRows(q.data, weekDays(Number(week)));
  const freeHere = free.filter((f) => rows.some((r) => r.date === f.date));
  return (
    <Group title="Week" testID="board-week">
      <FilterChips label="Week" value={week} onChange={setWeek} options={[{ id: "0", name: "This week" }, { id: "1", name: "Next week" }]} testID="board-week-pick" />
      <Panel rows>
        {rows.map((r) => (
          <View key={r.date} style={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 52, paddingVertical: space[2] }} testID={`board-day-${r.date}`}>
            <T v="bodyStrong" num style={{ width: 92 }}>
              {dateLabel(r.date)}
            </T>
            <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {r.sessions.length ? (
                r.sessions.map((s) => (
                  <SmallButton key={s.batch} label={`${s.batch === "morning" ? "Morning" : "Evening"} ${s.used} of ${s.seats}`} onPress={() => setOpen({ date: r.date, batch: s.batch, people: s.people })} testID={`board-seat-${r.date}-${s.batch}`} />
                ))
              ) : (
                <T v="small" tone="muted">
                  {q.isPending ? "" : "No OPD"}
                </T>
              )}
            </View>
          </View>
        ))}
      </Panel>
      {freeHere.map((f) => (
        <T key={`${f.date}-${f.batch}`} v="small" tone="muted" style={{ paddingHorizontal: space[1] }}>
          {f.text || `${seatShort(f)}: ${f.free} free`}
        </T>
      ))}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? seatShort(open) : ""} testID="board-seat-sheet">
        {open ? (
          open.people.length ? (
            <Panel rows>
              {[...open.people].sort(byName).map((p) => (
                <Row
                  key={p.studentId}
                  title={p.name}
                  onPress={() => {
                    setOpen(null);
                    openOpdStudent(p.studentId);
                  }}
                />
              ))}
            </Panel>
          ) : (
            <Quiet>Nobody on this session yet.</Quiet>
          )
        ) : null}
      </Sheet>
    </Group>
  );
}

/** Automatic planning: its mode, Plan now, a proposal to Apply or Discard, and a refused run with what broke. */
function Planner({ b, canAct }: { b: Board; canAct: boolean }) {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [all, setAll] = React.useState(false);
  const today = todayIST();
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin"] });
  const act = async (tag: string, call: () => Promise<unknown>, done?: (r: unknown) => void) =>
    guarded(role, "clinic", async () => {
      setBusy(tag);
      try {
        const r = await call();
        haptic.success();
        done?.(r);
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
      } finally {
        setBusy(null);
        refresh();
      }
    });
  const setMode = (mode: W.ClinicOpdEngineMode, undoing = false) => {
    const was = b.rules.mode;
    // Undo runs from the toast with the mode it was before; the screen may not have redrawn yet.
    if (mode === was && !undoing) return;
    void act("mode", () => boardCalls.setMode(b.cohortId, mode), () => toast.show(undoing ? `Undone. Automatic planning: ${MODE_NAME[mode]}` : `Automatic planning: ${MODE_NAME[mode]}`, undoing ? undefined : { action: { label: "Undo", onPress: () => setMode(was, true) } }));
  };
  const run = b.lastRun;
  const broke = run && (run.status === "refused" || run.status === "failed") ? run : null;
  const p = b.proposal;
  const changes = p ? (all ? p.changes : p.changes.slice(0, 8)) : [];
  return (
    <Group title="Automatic planning" action={{ label: "Rules", onPress: () => go("/admin/clinic/rules"), testID: "board-rules" }} testID="board-planner">
      <Panel style={{ gap: space[3] }}>
        <T v="small" testID="board-planner-line">
          {plannerLine(b, today)}
        </T>
        {b.dirty?.reasons.length ? (
          <T v="small" tone="muted">
            {`To plan again: ${b.dirty.reasons.join(", ").toLowerCase()}.`}
          </T>
        ) : null}
        {canAct ? (
          <>
            <Pills label="Mode" options={MODES} value={b.rules.mode} onChange={(m) => setMode(m)} testID="board-mode" />
            {b.rules.mode === "off" ? null : (
              <View style={{ alignItems: "flex-start" }}>
                <SmallButton label="Plan now" busy={busy === "run"} onPress={() => act("run", () => boardCalls.planNow(b.cohortId, b.rules.version), (r) => r && toast.show(runResultLine(r as W.ClinicOpdRun)))} testID="board-plan-now" />
              </View>
            )}
          </>
        ) : null}
      </Panel>
      {broke ? (
        <Notice tone="alert" testID="board-refused">
          <View style={{ gap: space[2] }}>
            <T v="bodyStrong">{broke.status === "refused" ? "The last plan broke a rule, so nothing was changed." : "The last plan could not be made. Nothing was changed."}</T>
            {broke.violations.map((v, i) => (
              <T key={i} v="small">
                {v.name && !v.text.includes(v.name) ? `${v.name}: ${v.text}` : v.text}
              </T>
            ))}
            {broke.error ? <T v="small">{broke.error}</T> : null}
          </View>
        </Notice>
      ) : null}
      {p ? (
        <Panel style={{ gap: space[3] }} testID="board-proposal">
          <T v="bodyStrong">{`${p.changes.length || p.counts.students} ${p.changes.length === 1 ? "change is" : "changes are"} ready. ${runCounts(p.counts)}.`}</T>
          {changes.map((c, i) => (
            <T key={`${c.userId}-${i}`} v="small">
              {c.text}
            </T>
          ))}
          {p.changes.length > 8 && !all ? <FinderLink label={`Show all ${p.changes.length}`} onPress={() => setAll(true)} testID="board-proposal-all" /> : null}
          {canAct ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              <Button full={false} small label="Apply" busy={busy === "apply"} onPress={() => void act("apply", () => boardCalls.apply(p.id), () => toast.show("Applied. Students are told about their new days."))} testID="board-apply" />
              <Button full={false} small kind="quiet" label="Discard" disabled={!!busy} onPress={() => void act("discard", () => boardCalls.discard(p.id), () => toast.show("Discarded. Nothing was changed."))} testID="board-discard" />
            </View>
          ) : null}
        </Panel>
      ) : null}
    </Group>
  );
}

function BoardBody({ b, show }: { b: Board; show: string | null }) {
  const { canWrite: superAdmin } = useAdminRole();
  const canAct = superAdmin && b.canWrite && !b.readOnly;
  const find = useListFind({ items: b.rows, person, chips: BOARD_CHIPS, initial: { chip: show } });
  const rows = React.useMemo(() => [...find.rows].sort(byName), [find.rows]);
  const typing = !!find.query.trim();
  const toReview = b.rows.reduce((n, r) => n + r.papers.toReview, 0);
  const live = b.cohorts.filter((c) => !c.completed);
  const done = b.cohorts.filter((c) => c.completed);
  return (
    <View style={{ gap: space[5] }}>
      <Pinned>
        <ListFinder find={find} chips={BOARD_CHIPS} placeholder="Find a student" label="Find a student by name or roll number" testID="board-find" right={<FinderLink label={toReview ? `Case PDFs to accept: ${toReview}` : "Case PDFs"} onPress={() => go("/admin/clinic/papers")} testID="board-papers" />} />
      </Pinned>
      {typing ? null : (
        <>
          {b.cohorts.length > 1 ? (
            <FilterChips label="Cohort" value={b.cohortId} onChange={(id) => cohortStore.set({ id })} testID="board-cohort" options={[...live, ...done].map((c) => ({ id: c.id, name: c.completed ? `${c.name} (completed)` : c.name }))} />
          ) : null}
          {b.readOnly ? <Notice testID="board-readonly">This batch has ended, so it is view only. Reopen the batch to change anything.</Notice> : null}
          <Planner b={b} canAct={canAct} />
          {b.needsFix.length ? (
            <Notice tone="warn" testID="board-fix">
              <View style={{ gap: space[2] }}>
                <T v="bodyStrong">Days to fix by hand</T>
                {b.needsFix.map((f) => (
                  <FinderLink key={`${f.userId}-${f.date}-${f.batch}`} label={`${f.name ?? "Student"}, ${seatShort(f)}: ${f.text}`} onPress={() => openOpdStudent(f.userId)} />
                ))}
              </View>
            </Notice>
          ) : null}
          <PairSplits b={b} onOpen={openOpdStudent} />
          <WeekView free={b.free} />
          <OpdEmails b={b} canAct={canAct} />
        </>
      )}
      <SlotRows
        list={
          rows.length
            ? screenList<W.ClinicOpdBoardRow>({
                data: rows,
                keyOf: (r) => r.userId,
                render: (r) => (
                  <Row
                    key={r.userId}
                    testID={`board-row-${r.userId}`}
                    icon={<PersonPhoto id={r.userId} name={r.name} size={36} />} title={r.name ?? "Student"}
                    meta={[boardMeta(r), r.note ?? ""].filter(Boolean).join(" · ")}
                    trailing={r.papers.overdue ? <Tag tone="alert">{`${r.papers.overdue} late`}</Tag> : r.papers.due ? <Tag tone="warn">{`${r.papers.due} papers due`}</Tag> : r.papers.toReview ? <Tag>{`${r.papers.toReview} to review`}</Tag> : undefined}
                    onPress={() => openOpdStudent(r.userId)}
                  />
                ),
              })
            : null
        }
      />
      {rows.length ? null : <Quiet>{typing ? "No student matches. Check the spelling, or try the roll number." : find.chip === "all" ? "No students in this cohort yet." : `Nobody in ${LIST_NAME[find.chip as W.ClinicOpdBoardList]?.toLowerCase() ?? "this list"}.`}</Quiet>}
    </View>
  );
}

/** OPD board: every student of the cohort with their days, cases and papers, the planner, and the week's seats. */
export function AdminOpdBoardScreen() {
  const q = useBoard();
  const { refresh, refreshing } = useRefreshAdmin();
  const params = useLocalSearchParams<{ show?: string }>();
  return (
    <Screen listSlot testID="admin-opd-board" title="OPD board" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the OPD board" skeleton={<ClinicListSkeleton search chips rows={6} />}>
        {(d) => (d.ready ? <BoardBody b={d} show={typeof params.show === "string" ? params.show : null} /> : <EmptyState {...offWords(d.why, BOARD_OFF)} testID="board-off" />)}
      </ClinicLoaded>
    </Screen>
  );
}
