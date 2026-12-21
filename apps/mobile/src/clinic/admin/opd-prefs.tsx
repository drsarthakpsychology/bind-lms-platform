import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { Notice, Quiet, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { Group, Panel } from "@/admin/ui";
import { Button, Field, Row, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { DateField } from "@/admin/date-field";
import { dateLabel } from "../logic";
import { CLEAR_WORDS, DATES_WORDS, datesLine, datesMissing, filledNotListed, listResultLine, lockLine, nameMatches, parseEmails, prefsSummaryLine } from "../opd-list";
import { DURATIONS, durationLabel, SHIFT_NAME, type Board } from "../plan";
import { boardCalls } from "../plan-api";
import { Pills, Stepper } from "./kit";

/**
 * OPD list and OPD preferences in the app, Super Admin only (as on the
 * website): paste emails to put students on the OPD list (only they are asked
 * to fill OPD preferences, and once a cohort has a list only they are planned),
 * the OPD dates (students are asked only once both are set), filled and
 * waiting counts, "Filled, not on the OPD list" with Tick, clear all (typed
 * cohort name, Undo for 5 minutes); and on one student: on the list or not,
 * filled or waiting, clear (Undo) and set them for the student (Undo).
 */

type Patch = Omit<W.ClinicOpdStudentPatch, "cohortId">;

function useRun() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState(false);
  const run = async <R,>(call: () => Promise<R>): Promise<R | null> =>
    (await guarded(role, "clinic", async () => {
      setBusy(true);
      try {
        const r = await call();
        haptic.success();
        return r;
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
        return null;
      } finally {
        setBusy(false);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    })) ?? null;
  return { busy, run };
}

/* ------------------------------------------------------------- cohort */

export function OpdListGroup({ b }: { b: Board }) {
  const { busy, run } = useRun();
  const [text, setText] = React.useState("");
  const [line, setLine] = React.useState<{ ok: boolean; text: string } | null>(null);
  const summary = useQuery({ queryKey: ["admin", "clinic", "opd-prefs-summary", b.cohortId], queryFn: () => boardCalls.prefsSummary(b.cohortId) });
  const cohortName = summary.data?.cohortName ?? b.cohorts.find((c) => c.id === b.cohortId)?.name ?? "this cohort";
  const send = async (onList: boolean) => {
    const { emails, bad } = parseEmails(text);
    if (!emails.length) return setLine({ ok: false, text: bad.length ? `Not an email: ${bad.join(", ")}.` : "Paste at least one email." });
    const r = await run(() => boardCalls.setList({ cohortId: b.cohortId, onList, emails }));
    if (!r) return;
    setLine({ ok: true, text: listResultLine(r, onList, bad) });
    if (!r.notFound.length && !r.notInCohort.length && !bad.length) setText("");
  };
  const counts = summary.data ?? (b.prefsCount ? { ...b.prefsCount } : null);
  return (
    <>
    {summary.data && "startDate" in summary.data && !b.readOnly ? <OpdDatesGroup key={`${summary.data.startDate}|${summary.data.endDate}`} b={b} s={summary.data} /> : null}
    <Group title="OPD list" testID="opd-list">
      <Panel style={{ gap: space[3] }}>
        {counts ? (
          <T v="small" num testID="opd-list-summary">
            {prefsSummaryLine(counts)}
          </T>
        ) : null}
        <Field label="Emails of students who do OPD" hint="One per line, or with commas. Only students on the list are asked to fill their OPD preferences." value={text} onChangeText={setText} multiline autoCapitalize="none" autoCorrect={false} keyboardType="email-address" testID="opd-list-emails" />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          <SmallButton label="Put on OPD list" busy={busy} onPress={() => void send(true)} testID="opd-list-add" />
          <SmallButton label="Take off OPD list" onPress={() => void send(false)} testID="opd-list-remove" />
        </View>
        {line ? (
          <T v="small" tone={line.ok ? undefined : "alert"} accessibilityRole={line.ok ? undefined : "alert"} testID="opd-list-result">
            {line.text}
          </T>
        ) : null}
      </Panel>
      <FilledNotListedPart b={b} />
      {summary.data && !b.readOnly ? <ClearAll b={b} cohortName={cohortName} students={summary.data.students} /> : null}
    </Group>
    </>
  );
}

/** The OPD start and end dates. Until both are set nobody is asked; the line says so with the fields right under it. */
function OpdDatesGroup({ b, s }: { b: Board; s: W.ClinicOpdPrefsSummary }) {
  const { busy, run } = useRun();
  const [start, setStart] = React.useState(s.startDate ?? "");
  const [end, setEnd] = React.useState(s.endDate ?? "");
  const missing = datesMissing(s);
  const bad = Boolean(start && end && end < start);
  const changed = start !== (s.startDate ?? "") || end !== (s.endDate ?? "");
  const save = async () => {
    if (!start || !end) return toast.show("Pick both dates.");
    const r = await run(() => boardCalls.saveRules({ cohortId: b.cohortId, startDate: start, endDate: end }));
    if (r) toast.show(missing ? DATES_WORDS.saved : "Saved.");
  };
  const line = datesLine(s, dateLabel);
  const lock = lockLine(s.lockOn, dateLabel, s.lockAt);
  return (
    <Group title={DATES_WORDS.title} testID="opd-dates">
      <Panel style={{ gap: space[3] }}>
        {missing ? (
          <Notice tone="warn" testID="opd-dates-missing">
            {DATES_WORDS.missing}
          </Notice>
        ) : line ? (
          <T v="small" num testID="opd-dates-line">
            {lock ? `${line} ${lock}` : line}
          </T>
        ) : null}
        <DateField label={DATES_WORDS.start} value={start} onChange={setStart} testID="opd-dates-start" />
        <DateField label={DATES_WORDS.end} value={end} onChange={setEnd} min={start || undefined} error={bad ? "The end date must be on or after the start date." : null} testID="opd-dates-end" />
        {changed || missing ? <Button label={busy ? "Saving" : missing ? DATES_WORDS.set : "Save dates"} busy={busy} disabled={!start || !end || bad} onPress={() => void save()} testID="opd-dates-save" /> : null}
      </Panel>
    </Group>
  );
}

function FilledNotListedPart({ b }: { b: Board }) {
  const { busy, run } = useRun();
  const list = filledNotListed(b.rows);
  if (!list.length) return null;
  const tick = async (r: W.ClinicOpdBoardRow, undo = false) => {
    const done = await run(() => boardCalls.setList({ cohortId: b.cohortId, onList: !undo, userIds: [r.userId] }));
    if (!done) return;
    const name = r.name ?? "Student";
    toast.show(undo ? `${name} is off the OPD list again.` : `${name} is on the OPD list.`, undo ? undefined : { action: { label: "Undo", onPress: () => void tick(r, true) } });
  };
  return (
    <View style={{ gap: space[2] }} testID="opd-filled-not-listed">
      <T v="bodyStrong">{`Filled, not on the OPD list (${list.length})`}</T>
      <Quiet>They filled their OPD preferences. Only students on the OPD list get OPD days.</Quiet>
      <Panel rows>
        {list.map((r) => (
          <Row key={r.userId} title={r.name ?? "Student"} meta={r.roll ?? undefined} trailing={<SmallButton label="Tick" busy={busy} onPress={() => void tick(r)} testID={`opd-tick-${r.userId}`} />} testID={`opd-filled-${r.userId}`} />
        ))}
      </Panel>
    </View>
  );
}

function ClearAll({ b, cohortName, students }: { b: Board; cohortName: string; students: number }) {
  const { busy, run } = useRun();
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  // Undo shows until the server's 5 minutes are over, then goes by itself.
  const [undoUntil, setUndoUntil] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (undoUntil === null) return;
    const t = setTimeout(() => setUndoUntil(null), Math.max(0, undoUntil - Date.now()));
    return () => clearTimeout(t);
  }, [undoUntil]);
  const ok = nameMatches(typed, cohortName);
  const back = async () => {
    const r = await run(() => boardCalls.undoClearPrefs(b.cohortId));
    setUndoUntil(null);
    if (r) toast.show(CLEAR_WORDS.undone(r.restored));
  };
  const go = async () => {
    const r = await run(() => boardCalls.clearAllPrefs({ cohortId: b.cohortId, confirmName: typed }));
    if (!r) return;
    if (r.undoUntil) setUndoUntil(Date.parse(r.undoUntil));
    toast.show(CLEAR_WORDS.done(r.cleared), r.undoUntil ? { action: { label: CLEAR_WORDS.undo, onPress: () => void back() } } : undefined);
    setOpen(false);
    setTyped("");
  };
  if (undoUntil !== null)
    return (
      <Panel style={{ gap: space[2] }} testID="opd-clear-undo-row">
        <T v="small">Cleared. Students are told after 5 minutes.</T>
        <Button label={busy ? "Undoing" : CLEAR_WORDS.undo} busy={busy} onPress={() => void back()} testID="opd-clear-undo" />
      </Panel>
    );
  if (!open) return <Button kind="danger" label={CLEAR_WORDS.open} onPress={() => setOpen(true)} testID="opd-clear-open" />;
  return (
    <Panel style={{ gap: space[3] }} testID="opd-clear">
      <Notice tone="warn">{CLEAR_WORDS.warn(students, cohortName)}</Notice>
      <Field label={CLEAR_WORDS.type(cohortName)} value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} testID="opd-clear-name" />
      <Button kind="danger" label={busy ? "Deleting" : CLEAR_WORDS.go} disabled={!ok || busy} onPress={() => void go()} testID="opd-clear-go" />
      <Button kind="quiet" label="Cancel" onPress={() => setOpen(false)} testID="opd-clear-cancel" />
    </Panel>
  );
}

/* ------------------------------------------------------------ student */

const LENGTHS = DURATIONS.map((k) => ({ id: k, name: k === "other" ? "Other" : durationLabel(k, null) }));
const TIMES = (["morning", "evening", "both"] as const).map((s) => ({ id: s, name: SHIFT_NAME[s] }));

/** What puts back a student's preferences as they were (null when there were none). */
export function prefsUndo(row: Pick<W.ClinicOpdBoardRow, "duration" | "shift">): Patch | null {
  if (!row.duration && !row.shift) return null;
  return { durationKey: row.duration?.key ?? null, durationWeeks: row.duration?.weeks ?? null, shift: row.shift };
}

export function StudentPrefs({ b, row, canAct }: { b: Board; row: W.ClinicOpdBoardRow; canAct: boolean }) {
  const { busy, run } = useRun();
  const [editing, setEditing] = React.useState(false);
  const [key, setKey] = React.useState<W.ClinicOpdDurationKey | null>(row.duration?.key ?? null);
  const [weeks, setWeeks] = React.useState(row.duration?.weeks ?? 6);
  const [shift, setShift] = React.useState<W.ClinicOpdShift | null>(row.shift);
  const patch = async (body: Patch, line: string, undo?: Patch | null) => {
    const r = await run(() => boardCalls.student(row.userId, { cohortId: b.cohortId, ...body }));
    if (!r) return false;
    toast.show(line, undo ? { action: { label: "Undo", onPress: () => void patch(undo, "Put back.") } } : undefined);
    return true;
  };
  const on = row.onList === true;
  const save = async () => {
    if (!key || !shift) return toast.show(!key ? "Choose how long the internship is." : "Choose a time of day.");
    if (await patch({ durationKey: key, durationWeeks: key === "other" ? weeks : null, shift }, "Saved for the student.", prefsUndo(row) ?? { durationKey: null, durationWeeks: null, shift: null })) setEditing(false);
  };
  return (
    <Group title="OPD preferences" testID="opd-prefs">
      <Panel style={{ gap: space[3] }}>
        {"onList" in row ? (
          <SwitchRow title="On the OPD list" meta="Off: never asked to fill OPD preferences and gets no OPD days." value={on} disabled={!canAct || busy} onChange={(v) => void patch({ onList: v }, v ? "On the OPD list." : "Off the OPD list.", { onList: row.onList ?? null })} testID="opd-on-list" />
        ) : null}
        <T v="small" testID="opd-prefs-state">
          {row.prefs === "waiting" ? "Waiting for the student to fill them." : row.prefs === "filled" ? "Filled." : "Not known on this server."}
        </T>
        {canAct && !editing ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            <SmallButton label="Set for the student" onPress={() => setEditing(true)} testID="opd-prefs-edit" />
            {row.prefs === "filled" ? <SmallButton label="Clear preferences" onPress={() => void patch({ clearPrefs: true }, "Cleared. They fill them again.", prefsUndo(row))} testID="opd-prefs-clear" /> : null}
          </View>
        ) : null}
        {canAct && editing ? (
          <View style={{ gap: space[3] }}>
            <Pills label="How long is the internship?" options={LENGTHS} value={key} onChange={setKey} testID="opd-prefs-length" />
            {key === "other" ? <Stepper label="How many weeks?" value={weeks} onChange={setWeeks} min={1} max={52} testID="opd-prefs-weeks" /> : null}
            <Pills label="Which time?" options={TIMES} value={shift} onChange={setShift} testID="opd-prefs-time" />
            <Button label={busy ? "Saving" : "Save"} busy={busy} onPress={() => void save()} testID="opd-prefs-save" />
            <Button kind="quiet" label="Cancel" onPress={() => setEditing(false)} testID="opd-prefs-cancel" />
          </View>
        ) : null}
      </Panel>
    </Group>
  );
}
