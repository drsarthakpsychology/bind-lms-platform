import * as React from "react";
import { View } from "react-native";

import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { ActionBar, Check, Quiet, SearchBox, SmallButton } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, Field, screenList, Sheet, T, toast } from "@/ds";
import { Press } from "@/motion";
import { Screen, Locked, SlotRows } from "@/admin/ui";
import { layout, space, useTheme } from "@/theme";
import { adminClinicCalls, useAdminClinicToday, useClinicStudents } from "../api";
import { ClinicListSkeleton, ClinicLoaded, LineRow, Pills, Stepper } from "./kit";
import type { Batch, ClinicStudent, ClinicStudents, Ref } from "../contract";
import { BATCH_NAME, caseTarget } from "../logic";

/** The same leaves and cases for a whole cohort or the students ticked. */
function BulkSheet({ open, onClose, cohortId, cohortName, picked }: { open: boolean; onClose: () => void; cohortId: string; cohortName: string; picked: string[] }) {
  const [what, setWhat] = React.useState<"leaves" | "cases">("leaves");
  const [n, setN] = React.useState(4);
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  const go = async () => {
    if (!note.trim()) return setError("Write a short note for the change.");
    setError(null);
    const ids = picked.length ? picked : undefined;
    const r = await run("clinic", () => (what === "leaves" ? adminClinicCalls.setLeaves(cohortId, n, note.trim(), ids) : adminClinicCalls.setCases(cohortId, n, ids)), { done: (x) => `Saved for ${x.changed} ${x.changed === 1 ? "student" : "students"}` });
    if (r !== undefined) {
      setNote("");
      onClose();
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={picked.length ? `Set for ${picked.length} selected` : `Set for all of ${cohortName}`} testID="bulk-sheet">
      <View style={{ gap: space[4] }}>
        <Pills
          label="What"
          value={what}
          onChange={(v) => {
            setWhat(v);
            setN(v === "leaves" ? 4 : 8);
          }}
          options={[
            { id: "leaves", name: "Leaves" },
            { id: "cases", name: "OPD cases" },
          ]}
          testID="bulk-what"
        />
        <LineRow label={what === "leaves" ? "Leaves each" : "Cases each"} meta={what === "cases" ? "Extra cases are added on top" : undefined}>
          <Stepper value={n} onChange={setN} max={what === "leaves" ? 30 : 60} label={what === "leaves" ? "Leaves each" : "Cases each"} testID="bulk-n" />
        </LineRow>
        <Field label="Note" value={note} onChangeText={setNote} error={error} maxLength={140} placeholder="For example: term two" testID="bulk-note" />
        <Button label="Save" busy={!!busy} onPress={() => go()} testID="bulk-save" />
      </View>
    </Sheet>
  );
}

/** One student: leaves, total cases, time of day, and extra cases to give or remove. */
function EditSheet({ s, cohortId, onClose }: { s: ClinicStudent | null; cohortId: string; onClose: () => void }) {
  const [leaves, setLeaves] = React.useState(s?.leaveAllowance ?? 0);
  const [cases, setCases] = React.useState(s ? s.opdTotal - s.extras : 0);
  const [batch, setBatch] = React.useState<Batch | null>(s?.batch ?? null);
  const [extra, setExtra] = React.useState(0);
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const { run, busy } = useAdminAction();
  if (!s) return null;
  const changed = leaves !== s.leaveAllowance || cases !== s.opdTotal - s.extras || batch !== s.batch;
  const go = async () => {
    if (!changed && !extra) return onClose();
    // Extra cases need no note; a change to the rest keeps one.
    if (changed && !note.trim()) return setError("Write a short note for the change.");
    setError(null);
    const r = await run(
      "clinic",
      async () => {
        if (leaves !== s.leaveAllowance) await adminClinicCalls.setLeaves(cohortId, leaves, note.trim(), [s.studentId]);
        if (cases !== s.opdTotal - s.extras) await adminClinicCalls.setCases(cohortId, cases, [s.studentId]);
        if (batch && batch !== s.batch) await adminClinicCalls.setBatch(cohortId, s.studentId, batch);
        if (extra) await adminClinicCalls.extraCases(cohortId, s.studentId, extra, note.trim() || undefined);
        return true;
      },
      { done: `Saved for ${s.name}` },
    );
    if (r) onClose();
  };
  const remove = async (id: string, count: number, why?: string | null) => {
    if ((await run("clinic", () => adminClinicCalls.removeExtra(id).then(() => true), { tag: id })) === undefined) return;
    toast.show(`${count} extra removed for ${s.name}`, { action: { label: "Undo", onPress: () => void run("clinic", () => adminClinicCalls.extraCases(cohortId, s.studentId, count, why || undefined).then(() => true), { done: "Put back" }) } });
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={s.name} testID="edit-sheet">
      <View style={{ gap: space[4] }}>
        <View>
          <LineRow label="Leaves" meta={`${s.leavesUsed} used`}>
            <Stepper value={leaves} onChange={setLeaves} max={30} label="Leaves" testID="edit-leaves" />
          </LineRow>
          <LineRow label="OPD cases" meta={`${s.casesDone} done`}>
            <Stepper value={cases} onChange={setCases} max={60} label="OPD cases" testID="edit-cases" />
          </LineRow>
          <LineRow label="Give extra cases" meta={`On top of ${s.opdTotal - s.extras}`}>
            <Stepper value={extra} onChange={setExtra} max={50} label="Extra cases" testID="edit-extra" />
          </LineRow>
          {(s.extraList ?? []).map((e, i) => (
            <LineRow key={e.id ?? i} label={`${e.count} extra`} meta={e.note ?? undefined} testID={`edit-extra-${e.id ?? i}`}>
              {e.id ? <SmallButton label="Remove" danger busy={busy === e.id} onPress={() => remove(e.id!, e.count, e.note)} testID={`edit-extra-${e.id}-remove`} /> : null}
            </LineRow>
          ))}
        </View>
        <View style={{ gap: space[2] }}>
          <Pills label="Time of day" value={batch} onChange={setBatch} options={(["morning", "evening"] as const).map((b) => ({ id: b, name: BATCH_NAME[b] }))} testID="edit-batch" />
          {batch && batch !== s.batch ? (
            <T v="small" tone="muted" testID="edit-batch-line">
              {`The team changes too: ${s.name} moves to the smallest ${batch} OPD team, and their OPD days change to that team's days.`}
            </T>
          ) : null}
        </View>
        <Field label={changed ? "Note" : "Note (optional)"} value={note} onChangeText={setNote} error={error} maxLength={140} placeholder={changed ? "Why this changed" : "Optional"} testID="edit-note" />
        <Button label="Save" busy={!!busy} onPress={() => go()} testID="edit-save" />
      </View>
    </Sheet>
  );
}

function StudentLine({ s, on, onToggle, onOpen, canWrite }: { s: ClinicStudent; on: boolean; onToggle: () => void; onOpen: () => void; canWrite: boolean }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderColor: c.hairline, backgroundColor: on ? c.selected : "transparent", marginHorizontal: -space[2], paddingRight: space[2], borderRadius: 8 }}>
      {canWrite ? <Check on={on} onPress={onToggle} label={`Select ${s.name}`} testID={`allow-${s.studentId}-check`} /> : <View style={{ width: space[2] }} />}
      <Press
        testID={`allow-${s.studentId}`}
        accessibilityRole="button"
        accessibilityLabel={`${s.name}. ${s.leavesLeft} of ${s.leaveAllowance} leaves left. ${s.casesDone} of ${caseTarget(s.opdTotal, s.extras)} cases.`}
        disabled={!canWrite}
        onPress={() => {
          onOpen();
        }}
        scale={0.98}
        style={{ flex: 1 }}
        innerStyle={{ minHeight: layout.row, paddingVertical: space[2], justifyContent: "center" }}
      >
        <T v="bodyStrong">{s.name}</T>
        <T v="small" tone="muted" num>
          {s.leavesLeft} of {s.leaveAllowance} leaves left · {s.casesDone} of {caseTarget(s.opdTotal, s.extras)} cases · {s.batch ? BATCH_NAME[s.batch] : "No time of day"}
        </T>
      </Press>
    </View>
  );
}

function Body({ d, cohort }: { d: ClinicStudents; cohort: Ref }) {
  const { canWrite } = useAdminRole();
  const [search, setSearch] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [bulk, setBulk] = React.useState(false);
  const [edit, setEdit] = React.useState<ClinicStudent | null>(null);
  const rows = d.items.filter((s) => !search.trim() || s.name.toLowerCase().includes(search.trim().toLowerCase()));
  // Below the rows, as before: what to do with the picked students.
  const bar = picked.length ? (
    <ActionBar count={picked.length} onClear={() => setPicked([])} testID="allow-bar">
      <SmallButton label="Set leaves or cases" onPress={() => setBulk(true)} testID="allow-bulk-picked" />
    </ActionBar>
  ) : null;
  return (
    <View style={{ gap: space[4] }}>
      <SearchBox value={search} onChange={setSearch} placeholder="Find a student" label="Find a student" testID="allow-search" />
      {!picked.length ? <Locked><View style={{ alignItems: "flex-start" }}>
          <SmallButton label={`Set for all of ${cohort.name}`} onPress={() => setBulk(true)} testID="allow-bulk" />
        </View></Locked> : null}
      {/* The whole cohort (often 60 to 90 students) is drawn by the screen's virtual list, a window at a time. */}
      <SlotRows
        list={
          rows.length
            ? screenList<ClinicStudent>({
                data: rows,
                keyOf: (s) => s.studentId,
                // Keyed by student, so a recycled row never carries another student's state.
                render: (s) => <StudentLine key={s.studentId} s={s} canWrite={canWrite} on={picked.includes(s.studentId)} onToggle={() => setPicked((p) => (p.includes(s.studentId) ? p.filter((x) => x !== s.studentId) : [...p, s.studentId]))} onOpen={() => setEdit(s)} />,
                after: bar,
              })
            : null
        }
      />
      {rows.length ? null : <Quiet>No students match.</Quiet>}
      {rows.length ? null : bar}
      {bulk ? (
        <BulkSheet
          open
          cohortId={cohort.id}
          cohortName={cohort.name}
          picked={picked}
          onClose={() => {
            setBulk(false);
            setPicked([]);
          }}
        />
      ) : null}
      {edit ? <EditSheet key={edit.studentId} s={edit} cohortId={cohort.id} onClose={() => setEdit(null)} /> : null}
    </View>
  );
}

/** Allowances: each student's leaves and OPD cases, set in bulk or one by one (with a note). */
export function AdminAllowancesScreen() {
  const q = useClinicStudents();
  const o = useAdminClinicToday();
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen listSlot testID="admin-allowances" title="Leaves and cases allowed" lead={o.data?.cohorts.find((x) => x.id === (q.data?.cohortId ?? o.data?.cohortId))?.name} onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the students" skeleton={<ClinicListSkeleton search rows={6} />}>
        {(d) => {
          const id = d.cohortId ?? o.data?.cohortId ?? "";
          return <Body d={d} cohort={{ id, name: o.data?.cohorts.find((x) => x.id === id)?.name ?? "the cohort" }} />;
        }}
      </ClinicLoaded>
    </Screen>
  );
}
