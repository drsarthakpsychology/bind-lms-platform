import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { byName, type FindChip } from "@/admin/find";
import { ListFinder, useListFind } from "@/admin/finder";
import { Figures, FilterChips, Meter, Quiet, SmallButton, Tag } from "@/admin/kit";
import { openStudent } from "@/admin/nav";
import { Row, screenList } from "@/ds";
import { Locked, Pinned, Screen, SlotRows } from "@/admin/ui";
import { space } from "@/theme";
import { adminClinicCalls, useClinicStudents } from "../api";
import { NotDoingOpd } from "./not-doing-opd";
import { ClinicListSkeleton, ClinicLoaded } from "./kit";
import type { ClinicStudent, ClinicStudents } from "../contract";
import { pct } from "../logic";

type Sort = "name" | "attendance" | "cases" | "logs";

export function sortTrackers(rows: ClinicStudent[], by: Sort): ClinicStudent[] {
  const r = [...rows];
  if (by === "name") return r.sort(byName);
  if (by === "attendance") return r.sort((a, b) => (a.attendancePct ?? 101) - (b.attendancePct ?? 101) || byName(a, b));
  if (by === "cases") return r.sort((a, b) => (pct(a.casesDone, a.opdTotal) ?? 0) - (pct(b.casesDone, b.opdTotal) ?? 0) || byName(a, b));
  return r.filter((x) => x.unsubmitted > 0).sort((a, b) => b.unsubmitted - a.unsubmitted || byName(a, b));
}

export const LOW_ATTENDANCE = 75;

/** What needs a look, as chips with their counts (the website's Trackers has the same ones). Links open on one with `?show=`: low, logs, noleave. */
export const TRACKER_CHIPS: FindChip<ClinicStudent>[] = [
  { id: "all", label: "Everyone" },
  { id: "low", label: `Under ${LOW_ATTENDANCE}%`, test: (r) => r.attendancePct !== null && r.attendancePct < LOW_ATTENDANCE },
  { id: "logs", label: "Case logs due", test: (r) => r.unsubmitted > 0 },
  { id: "noleave", label: "No leaves left", test: (r) => r.leavesLeft <= 0 },
];
const trackerPerson = (r: ClinicStudent) => ({ name: r.name, roll: r.roll });
const ORDERS: { id: Exclude<Sort, "logs">; name: string }[] = [
  { id: "name", name: "Name" },
  { id: "attendance", name: "Attendance, lowest first" },
  { id: "cases", name: "Cases, fewest first" },
];

/** Trackers: attendance and cases for the cohort. Find one student by name, or narrow to who needs a look. */
export function AdminTrackersScreen() {
  const q = useClinicStudents();
  const { refresh, refreshing } = useRefreshAdmin();
  const params = useLocalSearchParams<{ show?: string; q?: string }>();
  return (
    <Screen listSlot testID="admin-trackers" title="Trackers" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the trackers" skeleton={<ClinicListSkeleton figures={4} chips rows={5} />}>
        {(d) => <TrackersBody d={d} show={typeof params.show === "string" ? params.show : null} query={typeof params.q === "string" ? params.q : null} />}
      </ClinicLoaded>
    </Screen>
  );
}

/** `query`: the search typed on the Clinic home (Find a student). */
function TrackersBody({ d, show, query }: { d: ClinicStudents; show: string | null; query?: string | null }) {
  const { run, busy } = useAdminAction();
  const [by, setBy] = React.useState<Exclude<Sort, "logs">>("name");
  // In name order unless another order is picked; under "Case logs due" the most logs due come first.
  const find = useListFind({ items: d.items, person: trackerPerson, chips: TRACKER_CHIPS, initial: { chip: show, query } });
  const typing = !!find.query.trim();
  // Those not doing OPD wait in one quiet group at the end; under a chip or a search they show in the list.
  const plain = !typing && find.chip === "all";
  const rows = React.useMemo(() => sortTrackers(plain ? find.rows.filter((x) => x.opd !== false) : find.rows, find.chip === "logs" ? "logs" : by), [find.rows, find.chip, by, plain]);
  const notOpd = plain ? d.items.filter((x) => x.opd === false).map((x) => ({ userId: x.studentId, name: x.name, detail: x.attendancePct === null ? null : `${x.attendancePct}% attendance` })) : [];
  const withPct = d.items.filter((x) => x.attendancePct !== null);
  const avg = withPct.length ? Math.round(withPct.reduce((n, x) => n + (x.attendancePct ?? 0), 0) / withPct.length) : null;
  const done = d.items.reduce((n, x) => n + (x.opd === false ? 0 : x.casesDone), 0);
  const total = d.items.reduce((n, x) => n + (x.opd === false ? 0 : x.opdTotal), 0);
  const due = d.items.filter((x) => x.unsubmitted > 0);
  return (
    <View style={{ gap: space[5] }}>
      <Pinned>
        <ListFinder find={find} chips={TRACKER_CHIPS} placeholder="Find a student" label="Find a student by name or roll number" testID="trk-find" />
      </Pinned>
      {/* While a name is typed the list comes straight under the finder. */}
      {typing ? null : (
        <>
          <Figures
            items={[
              { value: avg === null ? "None yet" : `${avg}%`, label: "Attendance" },
              { value: `${done}/${total}`, label: "Cases done" },
              { value: String(due.reduce((n, x) => n + x.unsubmitted, 0)), label: "Logs not in", onPress: () => find.setChip("logs"), testID: "trk-logs" },
              { value: String(d.items.reduce((n, x) => n + x.absences, 0)), label: "Missed OPD (leave)" },
            ]}
          />
          {find.chip === "logs" ? (
            due.length ? (
              <Locked>
                <View style={{ alignItems: "flex-start" }}>
                  <SmallButton label={`Remind ${due.length} ${due.length === 1 ? "student" : "students"}`} busy={!!busy} onPress={() => d.cohortId && run("clinic", () => adminClinicCalls.remind(d.cohortId!), { done: (r) => `Reminder sent to ${r.notified}` })} testID="trk-remind" />
                </View>
              </Locked>
            ) : null
          ) : (
            <FilterChips label="Order" value={by} onChange={setBy} testID="trk-sort" options={ORDERS} />
          )}
        </>
      )}
      {/* Every student in the cohort: drawn by the screen's virtual list, a window at a time. */}
      <SlotRows
        list={
          rows.length
            ? screenList<ClinicStudent>({
                data: rows,
                keyOf: (s) => s.studentId,
                render: (s) => {
                  const cp = pct(s.casesDone, s.opdTotal) ?? 0;
                  return (
                    <Row
                      key={s.studentId}
                      testID={`trk-${s.studentId}`}
                      title={s.name}
                      meta={`${s.attendancePct === null ? "No sessions yet" : `${s.attendancePct}% attendance`} · ${s.opd === false ? "Not doing OPD" : `${s.casesDone} of ${s.opdTotal} cases · ${s.visits} visits`}${s.absences ? ` · ${s.absences} OPD missed (leave)` : ""}`}
                      trailing={s.unsubmitted ? <Tag tone="warn">{`${s.unsubmitted} to log`}</Tag> : undefined}
                      below={s.opd === false ? undefined : <Meter pct={cp} label={`${cp}%`} />}
                      onPress={() => openStudent(s.studentId)}
                    />
                  );
                },
              })
            : null
        }
      />
      {d.cohortId ? <NotDoingOpd cohortId={d.cohortId} people={notOpd} /> : null}
      {rows.length ? null : <Quiet>{typing ? "No student matches. Check the spelling, or try the roll number." : find.chip === "logs" ? "Every case log is in." : find.chip === "low" ? `Nobody is under ${LOW_ATTENDANCE}%.` : find.chip === "noleave" ? "Everyone has leaves left." : "No students yet."}</Quiet>}
    </View>
  );
}
