"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { byName } from "@/lib/admin/find";
import { dayShort } from "@/components/clinic/format";
import type { ClinicAttendanceCsv, ClinicAttendanceRow, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicLiveAttendance } from "@/lib/clinic/types";
import { localDate } from "@/lib/clinic/time";
import { Empty, Notice, Status, btn } from "../../_v2/kit";
import { CsvButton, useNowMinute, usePress } from "./attendance-tools";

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
  const due = rows.filter((r) => r.status !== "on_leave" || r.missedOpd);
  const came = due.filter((r) => markOfRow(r) === "present").length;
  const left = due.filter((r) => markOfRow(r) === "none").length;
  return `${came} of ${due.length} came.${left ? ` ${left} not marked.` : ""}`;
}

/** Approved leave (not a missed day counted as leave): nothing to mark. */
const away = (r: ClinicAttendanceRow) => r.status === "on_leave" && !r.missedOpd && !r.inAt;

export function OpdAttendance({ first, sessionId, canWrite, bulk, csv }: { first: ClinicLiveAttendance; sessionId: string; canWrite: boolean; bulk: (sessionId: string, body: ClinicBulkMarkBody) => Promise<Res<ClinicBulkMarkResult>>; csv: (sessionId: string) => Promise<Res<ClinicAttendanceCsv>> }) {
  const [d, setD] = React.useState(first);
  const { busy, press } = usePress();
  const today = localDate(useNowMinute());
  const s = d.session;
  const rows = [...d.rows].sort(byName);
  const cancelled = s.status === "cancelled";
  const early = s.date > today;
  const write = canWrite && !cancelled && !early;

  const send = async (userIds: string[], mark: Mark) => {
    const r = await bulk(sessionId, { userIds, action: mark === "none" ? "clear" : mark }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    setD(r.data.live);
    return true;
  };
  /** Puts each student back to the mark they had before. */
  const undo = (was: Map<string, Mark>) =>
    void press("undo", async () => {
      for (const m of ["none", "absent", "present"] as const) {
        const ids = [...was].filter(([, x]) => x === m).map(([u]) => u);
        if (ids.length && !(await send(ids, m))) return;
      }
      toast.success("Undone.");
    });
  const mark = (list: ClinicAttendanceRow[], to: "present" | "absent", key: string, said: string) =>
    void press(key, async () => {
      const was = new Map(list.map((r) => [r.userId, markOfRow(r)] as const));
      if (await send([...was.keys()], to)) toast.success(said, { duration: 8000, action: { label: "Undo", onClick: () => undo(was) } });
    });
  const waiting = rows.filter((r) => !away(r) && markOfRow(r) !== "present");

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
            <button type="button" className={btn.primary} disabled={busy !== null || !waiting.length} aria-busy={busy === "all"} onClick={() => mark(waiting, "present", "all", "Everyone is marked present.")}>
              {busy === "all" ? "Saving" : "Everyone came"}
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
                {away(r) ? (
                  <Status tone="info">On leave</Status>
                ) : write ? (
                  <span role="group" aria-label={`Mark ${name}`} className="flex gap-2">
                    {(["present", "absent"] as const).map((m) => (
                      <button key={m} type="button" aria-pressed={now === m} disabled={busy !== null} aria-busy={busy === `${r.userId}:${m}`} className={now === m ? btn.ink : btn.quiet} onClick={() => now !== m && mark([r], m, `${r.userId}:${m}`, `${name} is marked ${m}.`)}>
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
    </section>
  );
}
