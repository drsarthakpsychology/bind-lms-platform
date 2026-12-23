import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go } from "@/api/prefetch";
import { useRefreshAdmin } from "@/admin/api";
import { byName, type FindChip } from "@/admin/find";
import { FinderLink, ListFinder, useListFind } from "@/admin/finder";
import { FilterChips, Notice, Quiet, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { EmptyState, Group, Panel, Pinned, Screen, SlotRows } from "@/admin/ui";
import { Button, Row, Sheet, T, screenList } from "@/ds";
import { space } from "@/theme";
import { cohortStore } from "../api";
import { dateLabel } from "../logic";
import type { OpdPlan } from "../contract";
import { BOARD_LISTS, boardMeta, LIST_NAME, offWords, seatShort, type Board } from "../plan";
import { useBoard, useOpdWeek, weekDays } from "../plan-api";
import { OpdEmails } from "./emails";
import { PairSplits } from "./pairs";
import { ClinicListSkeleton, ClinicLoaded } from "./kit";
import { PersonPhoto } from "@/person/photos";

/** The calm state before the OPD planning database update (or on an older server). */
export const BOARD_OFF = { title: "OPD planning is not set up yet", body: "The board starts working here once the OPD planning database update is run. The other OPD tools work as before." };

const person = (r: W.ClinicOpdBoardRow) => ({ name: r.name, roll: r.roll });
/** Everyone, then the eight lists (the website's board has the same ones). Links open on one with `?show=`. */
export const BOARD_CHIPS: FindChip<W.ClinicOpdBoardRow>[] = [{ id: "all", label: "Everyone" }, ...BOARD_LISTS.map((l) => ({ id: l, label: LIST_NAME[l], test: (r: W.ClinicOpdBoardRow) => r.lists.includes(l) }))];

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
          <View style={{ gap: space[3] }}>
          <Button kind="quiet" label="Put a student on this day" onPress={() => { const { date: d, batch: x } = open; setOpen(null); go(`/admin/clinic/opd-day?date=${d}&batch=${x}`); }} testID="board-seat-add" />
          {open.people.length ? (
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
          )}
          </View>
        ) : null}
      </Sheet>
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
          {b.proposal ? (
            <Notice tone="warn" testID="board-proposal-waiting" action={<SmallButton label="Look at it" onPress={() => go("/admin/clinic/rules")} testID="board-proposal-open" />}>
              Changes to OPD days are ready for you to check.
            </Notice>
          ) : null}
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
