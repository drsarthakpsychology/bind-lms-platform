import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { Notice, Quiet, SmallButton, Tag } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { EmptyState, Group, Panel, Screen } from "@/admin/ui";
import { Button, Field, Row, Sheet, SwitchRow, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { dateLabel, todayIST } from "../logic";
import { caseTitle, KIND_NAME, paperLine } from "../papers";
import { catchUpLine, COMPLETION_NAME, notSetUp, SOURCE_NAME, type Board } from "../plan";
import { boardCalls, useBoard, useStudentCases } from "../plan-api";
import { ClinicLoaded, ClinicSectionsSkeleton, LineRow, Stepper } from "./kit";
import { NO_ACCESS } from "./papers";

/**
 * One student's cases on the OPD board (the website's "Add cases done
 * offline" and case corrections): every case with its paper, cases done
 * offline added with Undo, one case corrected (checked by staff, its name,
 * its date, marked not done and back), an OPD day's case count corrected,
 * and the cohort's case records matched to the case logs. Super Admin
 * changes; a View Admin reads. Every change has Undo, never a confirm box.
 */

type Case = W.ClinicOpdCase;
const UNDO_REASON = "Undo of a correction made by mistake";

/** The row's second line: where it came from, checked or not, and its paper. */
export function caseMeta(c: Case): string {
  const paper = c.papers[0];
  return [SOURCE_NAME[c.source], COMPLETION_NAME[c.completion], c.completion !== "void" && paper ? `${KIND_NAME[paper.kind]}: ${paperLine(paper, c.paperDueOn)}` : ""].filter(Boolean).join(" · ");
}
/** How many cases count for one OPD day now (those not marked not done). */
export const dayCount = (cases: readonly Case[], assignmentId: string): number => cases.filter((c) => c.assignmentId === assignmentId && c.completion !== "void").length;

/** Runs one change for a Super Admin: the busy tag, a buzz, the server's own words on a failure, then everything refreshes. */
function useChange() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  const run = async <R,>(tag: string, call: () => Promise<R>): Promise<R | null> =>
    (await guarded(role, "clinic", async () => {
      setBusy(tag);
      try {
        const r = await call();
        haptic.success();
        return r;
      } catch (e) {
        haptic.warn();
        toast.show(messageOf(e));
        return null;
      } finally {
        setBusy(null);
        void qc.invalidateQueries({ queryKey: ["admin"] });
      }
    })) ?? null;
  return { busy, run };
}

function AddOffline({ b, userId, name }: { b: Board; userId: string; name: string }) {
  const { busy, run } = useChange();
  const [count, setCount] = React.useState(1);
  const [checked, setChecked] = React.useState(true);
  const [remarks, setRemarks] = React.useState("");
  const add = async () => {
    const r = await run("add", () => boardCalls.addOffline({ cohortId: b.cohortId, userId, count, verified: checked, ...(remarks.trim() ? { remarks: remarks.trim() } : {}) }));
    if (!r) return;
    const ids = r.map((c) => c.id);
    setCount(1);
    setRemarks("");
    toast.show(`${ids.length} ${ids.length === 1 ? "case" : "cases"} added for ${name}. They can now upload the papers.`, {
      action: {
        label: "Undo",
        onPress: () => void run("add", () => Promise.all(ids.map((id) => boardCalls.correctCase(id, { void: true, reason: "Added by mistake" })))).then((x) => x && toast.show("Undone. Those cases are taken off.")),
      },
    });
  };
  return (
    <Group title="Add cases done offline" testID="cases-add">
      <Panel style={{ gap: space[3] }}>
        <LineRow label="How many cases" meta="1 to 50. Dated today.">
          <Stepper value={count} onChange={setCount} min={1} max={50} label="How many cases" testID="cases-add-count" />
        </LineRow>
        <SwitchRow title="Checked by staff" value={checked} onChange={setChecked} testID="cases-add-checked" />
        <Field label="Remarks (optional)" value={remarks} onChangeText={setRemarks} maxLength={500} testID="cases-add-remarks" />
        <Button label={`Add ${count} ${count === 1 ? "case" : "cases"}`} busy={busy === "add"} onPress={() => void add()} testID="cases-add-save" />
      </Panel>
    </Group>
  );
}

/** One case: see it, and for a Super Admin correct it. */
function CaseSheet({ c, all, canAct, onClose }: { c: Case | null; all: readonly Case[]; canAct: boolean; onClose: () => void }) {
  const { busy, run } = useChange();
  const [label, setLabel] = React.useState(c?.label ?? "");
  const [date, setDate] = React.useState(c?.date ?? "");
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const was = c && c.assignmentId ? dayCount(all, c.assignmentId) : 0;
  const [n, setN] = React.useState(was);
  // Cases and attendance are one thing: a count above 0 asks if they were there.
  const [there, setThere] = React.useState(true);
  const today = todayIST();
  const fix = (tag: string, body: W.ClinicOpdCaseCorrectBody, words: string, undo: W.ClinicOpdCaseCorrectBody | null) => {
    if (!c) return;
    setError(null);
    void run(tag, () => boardCalls.correctCase(c.id, body)).then((r) => {
      if (!r) return;
      toast.show(words, undo ? { action: { label: "Undo", onPress: () => void run(tag, () => boardCalls.correctCase(c.id, undo)).then((x) => x && toast.show("Undone.")) } } : undefined);
    });
  };
  const fixDay = () => {
    if (!c?.assignmentId) return;
    if (!reason.trim()) {
      haptic.warn();
      return setError("Write why the count changes. The student and the history show it.");
    }
    const aid = c.assignmentId;
    setError(null);
    void run("day", () => boardCalls.correctLog(aid, { cases: n, reason: reason.trim(), ...(there && n > 0 ? { present: true as const } : {}) })).then((r) => {
      if (!r) return;
      setReason("");
      toast.show(`Saved. ${dateLabel(c.date)}: ${r.cases} ${r.cases === 1 ? "case" : "cases"}.`, { action: { label: "Undo", onPress: () => void run("day", () => boardCalls.correctLog(aid, { cases: was, reason: UNDO_REASON })).then((x) => x && toast.show(`Undone. Back to ${was} ${was === 1 ? "case" : "cases"}.`)) } });
      onClose();
    });
  };
  const markNotDone = () => {
    if (!reason.trim()) {
      haptic.warn();
      return setError("Write why this case is marked not done.");
    }
    fix("void", { void: true, reason: reason.trim() }, "Marked not done. It no longer counts.", { void: false });
    setReason("");
  };
  return (
    <Sheet open={!!c} onClose={onClose} title={c ? caseTitle(c) : ""} testID="case-sheet">
      {c ? (
        <View style={{ gap: space[4] }}>
          <T v="small" tone="muted">
            {caseMeta(c)}
          </T>
          {!canAct ? null : c.completion === "void" ? (
            <Button kind="quiet" label="Count it again" busy={busy === "void"} onPress={() => fix("void", { void: false }, "Counted again.", { void: true, reason: UNDO_REASON })} testID="case-unvoid" />
          ) : (
            <>
              <SwitchRow
                title="Checked by staff"
                value={c.completion === "verified"}
                onChange={(v) => fix("check", { verified: v }, v ? "Marked as checked by staff." : "Marked as not checked yet.", { verified: !v })}
                disabled={!!busy}
                testID="case-checked"
              />
              <Field label="Name of the case (optional)" value={label} onChangeText={setLabel} maxLength={80} testID="case-label" />
              {label.trim() !== (c.label ?? "") ? <SmallButton label="Save name" busy={busy === "label"} onPress={() => fix("label", { label: label.trim() || null }, "Name saved.", { label: c.label })} testID="case-label-save" /> : null}
              {c.assignmentId ? (
                <View style={{ gap: space[3] }} testID="case-day">
                  <LineRow label={`Cases on ${dateLabel(c.date)}`} meta="Every case of this OPD day.">
                    <Stepper value={n} onChange={setN} min={0} max={50} label="Cases that day" testID="case-day-count" />
                  </LineRow>
                  {n > 0 && n !== was ? <SwitchRow title="Also present that day" meta="Turn it off if they were not there" value={there} onChange={setThere} testID="case-day-present" /> : null}
                </View>
              ) : (
                <>
                  <DateField label="Date of the case" value={date} onChange={setDate} testID="case-date" />
                  {date !== c.date ? (
                    <SmallButton
                      label="Save date"
                      busy={busy === "date"}
                      onPress={() => (date > today ? (haptic.warn(), setError("A case date cannot be in the future. Pick today or an earlier day.")) : fix("date", { date }, `Date saved: ${dateLabel(date)}.`, { date: c.date }))}
                      testID="case-date-save"
                    />
                  ) : null}
                </>
              )}
              <Field label="Reason" hint={c.assignmentId ? "Needed to change the count or mark it not done." : "Needed to mark it not done."} value={reason} onChangeText={setReason} maxLength={300} error={error} testID="case-reason" />
              {c.assignmentId && n !== was ? <Button label={`Save: ${n} ${n === 1 ? "case" : "cases"} that day`} busy={busy === "day"} onPress={fixDay} testID="case-day-save" /> : null}
              <Button kind="quiet" label="Mark not done" busy={busy === "void"} disabled={!!busy && busy !== "void"} onPress={markNotDone} testID="case-void" />
            </>
          )}
          {!canAct && error ? <T v="small" tone="danger">{error}</T> : null}
        </View>
      ) : null}
    </Sheet>
  );
}

function CatchUp({ b }: { b: Board }) {
  const { busy, run } = useChange();
  const [gone, setGone] = React.useState(false);
  if (gone) return null;
  const go = async () => {
    try {
      const r = await run("catch", async () => {
        try {
          return await boardCalls.catchUp(b.cohortId);
        } catch (e) {
          // An older server without this: the section goes away.
          if (e instanceof ApiFailure && (e.code === "not_found" || e.status === 404)) {
            setGone(true);
            return null;
          }
          throw e;
        }
      });
      if (r) toast.show(catchUpLine(r));
    } catch {
      /* the toast already says what happened */
    }
  };
  return (
    <Group title="Case records" testID="cases-catch-up">
      <Panel style={{ gap: space[2] }}>
        <T v="small" tone="muted">
          Makes every OPD day's case count match the cases listed, for the whole batch. Safe to repeat. It also runs every hour.
        </T>
        <View style={{ alignItems: "flex-start" }}>
          <SmallButton label="Match cases to case counts" busy={busy === "catch"} onPress={() => go()} testID="cases-catch-up-run" />
        </View>
      </Panel>
    </Group>
  );
}

function CasesBody({ b, userId }: { b: Board; userId: string }) {
  const q = useStudentCases(userId);
  const { canWrite: superAdmin } = useAdminRole();
  const canAct = superAdmin && b.canWrite && !b.readOnly;
  const row = b.rows.find((r) => r.userId === userId);
  const name = row?.name ?? "this student";
  const [openId, setOpenId] = React.useState<string | null>(null);
  const denied = q.isError && q.error instanceof ApiFailure && (q.error.status === 403 || q.error.code === "forbidden");
  if (denied) return <EmptyState title="No access to cases" body={NO_ACCESS} testID="cases-denied" />;
  if (q.isError && !q.data && notSetUp(q.error)) return <EmptyState title="Case records are not here yet" body="They show once the website and the case papers database update are live." testID="cases-off" />;
  return (
    <View style={{ gap: space[5] }}>
      {b.readOnly ? <Notice>This batch has ended, so it is view only. Reopen the batch to change anything.</Notice> : null}
      {canAct ? <AddOffline b={b} userId={userId} name={name} /> : null}
      <ClinicLoaded admin q={q} what="the cases" skeleton={<ClinicSectionsSkeleton sections={1} rows={4} />}>
        {(cases) => (
          <Group title="Cases" count={cases.filter((c) => c.completion !== "void").length || undefined} testID="cases-list">
            {cases.length ? (
              <Panel rows>
                {cases.map((c) => (
                  <Row key={c.id} title={caseTitle(c)} meta={caseMeta(c)} trailing={c.completion === "void" ? <Tag>Not done</Tag> : undefined} onPress={() => setOpenId(c.id)} testID={`case-row-${c.id}`} />
                ))}
              </Panel>
            ) : (
              <Quiet>No cases yet. They come from the case counts after each OPD day, and from cases added here.</Quiet>
            )}
            <CaseSheet key={openId ?? "none"} c={cases.find((c) => c.id === openId) ?? null} all={cases} canAct={canAct} onClose={() => setOpenId(null)} />
          </Group>
        )}
      </ClinicLoaded>
      {canAct ? <CatchUp b={b} /> : null}
    </View>
  );
}

/** One student's cases: add cases done offline, correct a case or an OPD day's count. Reached from the student's OPD. */
export function AdminOpdCasesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = typeof id === "string" ? id : "";
  const q = useBoard();
  const { refresh, refreshing } = useRefreshAdmin();
  const row = q.data?.ready ? q.data.rows.find((r) => r.userId === userId) : undefined;
  return (
    <Screen testID="admin-opd-cases" title="Cases" lead={row?.name ?? undefined} onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the cases" skeleton={<ClinicSectionsSkeleton sections={2} rows={3} />}>
        {(d) => (d.ready ? <CasesBody b={d} userId={userId} /> : <EmptyState title="OPD planning is not set up yet" body="Cases show here once the OPD planning database update is run." testID="cases-board-off" />)}
      </ClinicLoaded>
    </Screen>
  );
}
