import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { FinderLink } from "@/admin/finder";
import { ConfirmSheet, Notice, SmallButton } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { Group, Panel } from "@/admin/ui";
import { Button, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space } from "@/theme";
import { todayIST } from "../logic";
import { MODE_NAME, plannerLine, runCounts, runResultLine, type Board } from "../plan";
import { boardCalls } from "../plan-api";
import { Pills } from "./kit";

const MODES: { id: W.ClinicOpdEngineMode; name: string }[] = (["off", "review", "auto"] as const).map((m) => ({ id: m, name: MODE_NAME[m] }));

/** Automatic planning: its mode, Plan now, a proposal to Apply or Discard, and a refused run with what broke. */
export function Planner({ b, canAct }: { b: Board; canAct: boolean }) {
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
  // Turning it on changes how every OPD day is made, so it asks first. Off does not.
  const [ask, setAsk] = React.useState<W.ClinicOpdEngineMode | null>(null);
  const run = b.lastRun;
  const broke = run && (run.status === "refused" || run.status === "failed") ? run : null;
  const p = b.proposal;
  const changes = p ? (all ? p.changes : p.changes.slice(0, 8)) : [];
  return (
    <Group title="Automatic planning" testID="board-planner">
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
            <Pills label="Mode" options={MODES} value={b.rules.mode} onChange={(m) => (m === "off" || m === b.rules.mode ? setMode(m) : setAsk(m))} testID="board-mode" />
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
      <ConfirmSheet
        open={!!ask}
        onClose={() => setAsk(null)}
        title="Turn on automatic planning?"
        body={`${ask === "auto" ? "It changes OPD days by itself and tells the students." : "It suggests changes to OPD days. Nothing is saved until you press Apply."} While it is on you cannot make a schedule in step 4 or put students on a day by hand.`}
        confirm="Turn on"
        onConfirm={() => {
          const m = ask!;
          setAsk(null);
          setMode(m);
        }}
        testID="board-mode-ask"
      />
    </Group>
  );
}
