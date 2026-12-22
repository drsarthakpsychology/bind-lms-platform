import * as React from "react";
import { View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { Notice, Quiet, SmallButton, Status } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Button, T, toast } from "@/ds";
import { space, useTheme } from "@/theme";
import { adminClinicCalls } from "../api";
import type { AdminSessionDetail, RosterRow } from "../contract";
import { dateLabel, sessionMeta, todayIST } from "../logic";
import { ShareCsv, useOnce } from "./tracking";

/**
 * Who came to one OPD session (owner, 23 Dec 2026), as on the website: the
 * admin marks it and nobody scans, so there is nothing to start. Present or
 * Absent for each student, Everyone came for all of them, each with Undo.
 */
type Mark = "present" | "absent" | "none";
export const markOfRow = (r: Pick<RosterRow, "inAt" | "markedAbsent">): Mark => (r.inAt ? "present" : r.markedAbsent ? "absent" : "none");
/** " 1 on approved leave was left as it is." */
export const leaveLine = (n: number) => (n ? ` ${n} on approved leave ${n === 1 ? "was" : "were"} left as ${n === 1 ? "it is" : "they are"}.` : "");
/** On approved leave or an approved day off (not a missed day counted as leave). */
const leave = (r: RosterRow) => r.state === "leave" && !r.missedOpd;
/** On leave and not marked: left as they are unless the admin chooses to mark that one student anyway. */
const away = (r: RosterRow) => leave(r) && markOfRow(r) === "none";

/** "3 of 4 came. 1 not marked." */
export function cameLine(rows: readonly RosterRow[]): string {
  const due = rows.filter((r) => !away(r));
  const left = due.filter((r) => markOfRow(r) === "none").length;
  return `${due.filter((r) => markOfRow(r) === "present").length} of ${due.length} came.${left ? ` ${left} not marked.` : ""}`;
}

export function OpdSessionBody({ d }: { d: AdminSessionDetail }) {
  const c = useTheme();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const once = useOnce();
  const s = d.session;
  const cancelled = s.status === "cancelled";
  const early = s.date > todayIST();
  const write = canWrite && !cancelled && !early;
  const [anyway, setAnyway] = React.useState<string | null>(null);
  /** The server puts back exactly what that press replaced; a mark made or changed since stays. */
  const undo = (undoId: string) => void once(() => run("clinic", () => adminClinicCalls.bulk(s.id, { action: "undo", undoId }), { tag: "undo", done: (r) => (r.changed ? "Undone." : "Nothing to undo. The marks have changed since.") }));
  const mark = (rows: RosterRow[], to: "present" | "absent", tag: string, said: string, overrideLeave = false) =>
    void once(async () => {
      const r = await run("clinic", () => adminClinicCalls.bulk(s.id, { userIds: rows.map((x) => x.studentId), action: to, ...(overrideLeave ? { overrideLeave: true } : {}) }), { tag });
      if (r === undefined) return;
      setAnyway(null);
      const id = r.undoId;
      if (id) toast.show(`${said}${leaveLine(r.onLeave.length)}`, { action: { label: "Undo", onPress: () => undo(id) } });
      else toast.show(`Nothing changed.${leaveLine(r.onLeave.length)}`);
    });
  const waiting = d.roster.filter((r) => !leave(r) && markOfRow(r) !== "present");
  return (
    <View style={{ gap: space[4] }} testID="opd-session">
      <T tone="muted" num>{`${dateLabel(s.date)}, ${sessionMeta(s)}`}</T>
      {cancelled ? (
        <Notice tone="warn">
          <T v="small">This OPD was cancelled.</T>
        </Notice>
      ) : null}
      {early ? (
        <Notice tone="plain" testID="opd-early">
          <T v="small">{`You can mark this OPD on ${dateLabel(s.date)}.`}</T>
        </Notice>
      ) : null}
      <T v="h3" num accessibilityLiveRegion="polite" testID="opd-came">
        {cameLine(d.roster)}
      </T>
      {write && d.roster.length ? <Button label="Everyone came" busy={busy === "all"} disabled={!waiting.length || !!busy} onPress={() => mark(waiting, "present", "all", "Everyone is marked present.")} testID="opd-everyone" /> : null}
      {d.roster.length ? (
        <View>
          {d.roster.map((r) => {
            const now = markOfRow(r);
            const missed = now === "absent" || !!r.missedOpd;
            return (
              <View key={r.studentId} testID={`opd-row-${r.studentId}`} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2], minHeight: 56, paddingVertical: space[2], borderTopWidth: 1, borderColor: c.hairline }}>
                <View style={{ flexGrow: 1, flexBasis: 140, minWidth: 0 }}>
                  <T v="bodyStrong">{r.name}</T>
                  {r.roll ? (
                    <T v="caption" tone="muted">
                      {r.roll}
                    </T>
                  ) : null}
                </View>
                {away(r) && anyway !== r.studentId ? (
                  <>
                    <Status tone="info">On leave</Status>
                    {write ? <SmallButton label="Mark anyway" onPress={() => setAnyway(r.studentId)} testID={`opd-${r.studentId}-anyway`} /> : null}
                  </>
                ) : write ? (
                  (["present", "absent"] as const).map((m) => (
                    <Button
                      key={m}
                      small
                      full={false}
                      kind={now === m ? "ink" : "quiet"}
                      label={m === "present" ? "Present" : "Absent"}
                      accessibilityHint={now === m ? `${r.name} is marked ${m}` : `Marks ${r.name} ${m}`}
                      busy={busy === `${r.studentId}:${m}`}
                      disabled={!!busy}
                      onPress={() => (now === m ? undefined : mark([r], m, `${r.studentId}:${m}`, `${r.name} is marked ${m}.`, leave(r)))}
                      testID={`opd-${r.studentId}-${m}`}
                    />
                  ))
                ) : (
                  <Status tone={now === "present" ? "ok" : missed ? "alert" : "quiet"}>{now === "present" ? "Present" : missed ? "Absent" : "Not marked"}</Status>
                )}
              </View>
            );
          })}
        </View>
      ) : (
        <Quiet>No students have this OPD day.</Quiet>
      )}
      <View style={{ alignItems: "flex-start" }}>
        <ShareCsv sessionId={s.id} />
      </View>
    </View>
  );
}
