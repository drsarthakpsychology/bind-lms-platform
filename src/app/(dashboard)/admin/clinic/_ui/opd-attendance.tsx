"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { byName } from "@/lib/admin/find";
import { dayShort } from "@/components/clinic/format";
import type { ClinicBulkUndoBody } from "@/lib/app-api/contract";
import type { ClinicAttendanceCsv, ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicLiveAttendance } from "@/lib/clinic/types";
import { localDate } from "@/lib/clinic/time";
import { Ask } from "../../_v2/ask";
import { Empty, Notice, Status, btn } from "../../_v2/kit";
import { CsvButton, useNowMinute, usePress } from "./attendance-tools";
import { clock12 } from "./teams-logic";

/**
 * Who came to one OPD session (owner, 23 Dec 2026). The admin marks it; nobody
 * scans, so there is nothing to start. The list shows at once: Present or
 * Absent for each student, and Everyone came for all of them. Every mark can
 * be taken back with Undo, and a mark can be changed any time later.
 */

type Mark = "present" | "absent" | "none";
export const markOfRow = (r: Pick<ClinicAttendanceRow, "inAt" | "markedAbsent">): Mark => (r.inAt ? "present" : r.markedAbsent ? "absent" : "none");

/** "3 of 4 came. 1 not marked." */
export function cameLine(rows: readonly ClinicAttendanceRow[]): string {
  const due = rows.filter((r) => !away(r));
  const came = due.filter((r) => markOfRow(r) === "present").length;
  const left = due.filter((r) => markOfRow(r) === "none").length;
  return `${came} of ${due.length} came.${left ? ` ${left} not marked.` : ""}`;
}

/** " 1 on approved leave was left as it is." */
export const leaveLine = (n: number) => (n ? ` ${n} on approved leave ${n === 1 ? "was" : "were"} left as ${n === 1 ? "it is" : "they are"}.` : "");

/** On approved leave or an approved day off (not a missed day counted as leave). */
const leave = (r: ClinicAttendanceRow) => r.status === "on_leave" && !r.missedOpd;
/** On leave and not marked: left as they are unless the admin chooses to mark that one student anyway. */
const away = (r: ClinicAttendanceRow) => leave(r) && markOfRow(r) === "none";

export function OpdAttendance({ first, sessionId, canWrite, bulk, csv }: { first: ClinicLiveAttendance; sessionId: string; canWrite: boolean; bulk: (sessionId: string, body: ClinicBulkMarkBody | ClinicBulkUndoBody) => Promise<Res<ClinicBulkMarkResult>>; csv: (sessionId: string) => Promise<Res<ClinicAttendanceCsv>> }) {
  const [d, setD] = React.useState(first);
  const { busy, press } = usePress();
  const clock = useNowMinute();
  const today = localDate(clock);
  const s = d.session;
  const rows = [...d.rows].sort(byName);
  const cancelled = s.status === "cancelled";
  const early = s.date > today;
  const write = canWrite && !cancelled && !early;

  const [anyway, setAnyway] = React.useState<string | null>(null);
  const call = async (body: ClinicBulkMarkBody | ClinicBulkUndoBody) => {
    const r = await bulk(sessionId, body).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    if (!r.ok) {
      toast.error(r.error);
      return null;
    }
    setD(r.data.live);
    return r.data;
  };
  /** The server puts back exactly what that press replaced; a mark made or changed since stays. */
  const undo = (undoId: string) =>
    void press("undo", async () => {
      const r = await call({ action: "undo", undoId });
      if (r) toast.success(r.changed ? "Undone." : "Nothing to undo. The marks have changed since.");
    });
  const mark = (list: ClinicAttendanceRow[], to: "present" | "absent", key: string, said: string, overrideLeave = false) =>
    void press(key, async () => {
      const r = await call({ userIds: list.map((x) => x.userId), action: to, ...(overrideLeave ? { overrideLeave: true } : {}) });
      if (!r) return;
      setAnyway(null);
      const id = r.undoId;
      if (id) toast.success(`${said}${leaveLine(r.onLeave?.length ?? 0)}`, { duration: 8000, action: { label: "Undo", onClick: () => undo(id) } });
      else toast(`Nothing changed.${leaveLine(r.onLeave?.length ?? 0)}`);
    });
  /** Pressing the chosen answer again takes it away: not marked. */
  const clear = (r: ClinicAttendanceRow) =>
    void press(`${r.userId}:clear`, async () => {
      const x = await call({ userIds: [r.userId], action: "clear" });
      if (x) toast(x.changed ? `${r.name ?? "The student"} is not marked now.` : "Nothing changed. The mark was already different.");
    });
  // Before the start time every mark asks once. At normal times nothing asks.
  const [ask, setAsk] = React.useState<(() => void) | null>(null);
  const mayAsk = (go: () => void) => (Date.parse(`${s.date}T${s.start.slice(0, 5)}:00+05:30`) > clock ? setAsk(() => go) : go());
  const waiting = rows.filter((r) => !leave(r) && markOfRow(r) !== "present");

  return (
    <section aria-label="Who came" className="flex min-w-0 flex-col gap-4">
      {cancelled ? <Notice>This OPD was cancelled.</Notice> : null}
      {early ? <Notice>You can mark this OPD on {dayShort(s.date)}.</Notice> : null}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <p role="status" className="type-h3 type-num">
          {cameLine(rows)}
        </p>
        <span className="flex flex-wrap gap-2">
          {write && rows.length ? (
            <button type="button" className={btn.primary} disabled={busy !== null || !waiting.length} aria-busy={busy === "all"} onClick={() => mayAsk(() => mark(waiting, "present", "all", "Everyone is marked present."))}>
              {busy === "all" ? "Saving" : `Everyone came${s.kind === "opd_morning" ? ", morning" : s.kind === "opd_evening" ? ", evening" : ""}`}
            </button>
          ) : null}
          <CsvButton sessionId={sessionId} api={{ csv }} />
        </span>
      </div>
      {rows.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {rows.map((r) => {
            const now = markOfRow(r);
            const name = r.name ?? "Student";
            return (
              <li key={r.userId} className="flex min-h-14 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <span className="flex min-w-0 flex-col">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{name}</span>
                  {r.roll ? <span className="type-small text-muted-foreground">{r.roll}</span> : null}
                </span>
                {away(r) && anyway !== r.userId ? (
                  <span className="flex flex-wrap items-center gap-3">
                    <Status tone="info">On leave</Status>
                    {write ? (
                      <button type="button" className={btn.ghost} disabled={busy !== null} aria-label={`Mark ${name} anyway`} onClick={() => setAnyway(r.userId)}>
                        Mark anyway
                      </button>
                    ) : null}
                  </span>
                ) : write ? (
                  <span role="group" aria-label={`Mark ${name}`} className="flex gap-2">
                    {(["present", "absent"] as const).map((m) => (
                      <button key={m} type="button" aria-pressed={now === m} disabled={busy !== null} aria-busy={busy === `${r.userId}:${m}`} className={now === m ? btn.ink : btn.quiet} title={now === m ? "Press again to take it away" : undefined} onClick={() => (now === m ? clear(r) : mayAsk(() => mark([r], m, `${r.userId}:${m}`, `${name} is marked ${m}.`, leave(r))))}>
                        {m === "present" ? "Present" : "Absent"}
                      </button>
                    ))}
                  </span>
                ) : (
                  <Status tone={now === "present" ? "ok" : now === "absent" || r.missedOpd ? "alert" : "quiet"}>{now === "present" ? "Present" : now === "absent" || r.missedOpd ? "Absent" : "Not marked"}</Status>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No students have this OPD day.</Empty>
      )}
      <Ask
        open={ask !== null}
        title={`It starts at ${clock12(s.start)}. Mark now?`}
        body="This OPD has not started yet. You can also mark it later."
        confirm="Mark now"
        onConfirm={() => {
          const go = ask;
          setAsk(null);
          go?.();
        }}
        onClose={() => setAsk(null)}
      />
    </section>
  );
}
