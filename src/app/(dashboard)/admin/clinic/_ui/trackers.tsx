"use client";

import * as React from "react";
import { Download } from "lucide-react";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { StudentLink } from "@/components/admin/student-link";
import { RemindSheet, type RemindNotify } from "@/components/admin/remind-sheet";
import { BATCH_LABEL, caseTarget, extraCases } from "@/components/clinic/format";
import { byName } from "@/lib/admin/find";
import type { ClinicTrackerRow, ClinicTrackers } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Empty, Figures, Meter, Status, btn, table } from "../../_v2/kit";
import { NotDoingOpd, type AddToOpd } from "./not-doing-opd";
import { AttendanceMin, type SaveAttendanceMin } from "./attendance-min";
import { trackerChips, cohortTotals, trackerCsv, trackerDraft } from "./tracker-logic";

/**
 * Trackers: one row per student with attendance, leaves, cases and OPD
 * visits; the cohort's totals above. A pinned finder narrows the list by name
 * or by what needs a look (low attendance, case counts due, no leaves left); the
 * list on screen can be downloaded, and the students under a chip messaged.
 */

const person = (r: ClinicTrackerRow) => ({ name: r.name, roll: r.roll });
const th = (extra?: string) => cn(table.th, "top-[calc(var(--top-h)+var(--finder-h,0px))]", extra);

export function Trackers({
  data,
  find: findFirst,
  remind,
  notify,
  addToOpd,
  saveMin,
}: {
  data: ClinicTrackers;
  /** The search and chip the address held (`?show=logs` opens on the students with case counts due). */
  find?: { query?: string | null; chip?: string | null };
  /** The existing "Remind about case counts" button, shown under the Case counts due chip. */
  remind?: React.ReactNode;
  /** The existing notification sender; with it, the students under a chip can be messaged. */
  notify?: RemindNotify;
  /** Puts students on the OPD list (Super Admin only; absent: no button). */
  addToOpd?: AddToOpd;
  /** Changes the attendance a certificate needs (Super Admin only; absent: shown, not editable). */
  saveMin?: SaveAttendanceMin;
}) {
  const min = data.attendanceMin ?? 80;
  const chips = React.useMemo(() => trackerChips(min), [min]);
  const sorted = React.useMemo(() => [...data.rows].sort(byName), [data.rows]);
  const find = useListFind({ items: sorted, person, chips, defaultChip: "all", initial: findFirst });
  const [messaging, setMessaging] = React.useState(false);
  if (!data.rows.length) return <Empty>No students in this batch yet.</Empty>;
  const t = cohortTotals(data.rows);
  // Everyone else keeps their place; those not doing OPD wait in one quiet group below (under a chip or a search they show in the list).
  const plain = find.chip === "all" && !find.query.trim();
  const rows = plain ? find.rows.filter((r) => r.opd !== false) : find.rows;
  const notOpd = plain ? data.rows.filter((r) => r.opd === false).sort(byName) : [];
  const draft = trackerDraft(find.chip, min);

  const download = () => {
    const url = URL.createObjectURL(new Blob([trackerCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `trackers-${find.chip === "all" ? "everyone" : find.chip}-${rows.length}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Figures
        items={[
          { value: t.attendance === null ? "None yet" : `${t.attendance}%`, label: "Attendance, average" },
          { value: `${t.casesDone} of ${t.casesTotal}`, label: "Cases done" },
          { value: t.logsDue, label: "Case counts due" },
        ]}
      />
      <AttendanceMin key={`${data.cohortId}-${min}`} cohortId={data.cohortId} min={min} save={saveMin} />
      <section aria-label="Students" className="flex min-w-0 flex-col gap-2">
        <ListFinder
          {...find.bar}
          label="Find a student"
          sticky
          end={
            <button type="button" className={btn.quiet} disabled={!rows.length} aria-label={`Download this list (${rows.length})`} onClick={download}>
              <Download aria-hidden /> <span className="hidden sm:inline">Download</span>
            </button>
          }
        />
        {find.chip === "logs" && remind ? remind : null}
        {draft && notify && rows.length ? (
          <div className="flex min-w-0">
            <button type="button" className={btn.quiet} onClick={() => setMessaging(true)}>
              Message these {rows.length}
            </button>
          </div>
        ) : null}
        {rows.length ? (
          <table className={table.root}>
            <thead>
              <tr>
                <th className={th()}>Student</th>
                <th className={th("hidden md:table-cell")}>Batch</th>
                <th className={th()}>Attendance</th>
                <th className={th("hidden text-right sm:table-cell")}>Leaves left</th>
                <th className={th("hidden lg:table-cell")}>Cases</th>
                <th className={th("text-right")}>Visits</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const a = r.attendance;
                const away = r.visits.absent + r.visits.missed;
                const flag = r.visits.due ? `${r.visits.due} due` : away ? `${away} absent` : null;
                return (
                  <tr key={r.userId} className={table.tr}>
                    <td className={table.td}>
                      <StudentLink userId={r.userId} cohort={data.cohortId}>
                        {r.name ?? "Student"}
                      </StudentLink>
                      {r.roll ? <span className="whitespace-nowrap text-muted-foreground max-lg:block lg:ml-2">{r.roll}</span> : null}
                      <span className="block text-muted-foreground lg:hidden type-num">
                        {r.opd === false ? "Not doing OPD" : `${r.cases.done} of ${caseTarget(r.cases.total, extraCases(r.cases))} cases`}
                      </span>
                    </td>
                    <td className={cn(table.td, "hidden md:table-cell")}>{r.batch ? BATCH_LABEL[r.batch] : "None"}</td>
                    <td className={table.td}>
                      {a.percent === null ? <span className="text-muted-foreground">None yet</span> : <Meter pct={a.percent} label={`${a.percent}%`} tone={a.percent < min ? "warn" : "info"} className="min-w-24" />}
                      {a.absent || a.noScanOut ? (
                        <span className="block type-caption text-muted-foreground">
                          {[a.absent ? `${a.absent} absent` : null, a.noScanOut ? `${a.noScanOut} no scan out` : null].filter(Boolean).join(", ")}
                        </span>
                      ) : null}
                    </td>
                    <td className={cn(table.td, table.num, "hidden sm:table-cell", r.leave.left <= 0 && "font-semibold text-status-alert-fg")}>
                      {r.leave.left} of {r.leave.allowance}
                    </td>
                    <td className={cn(table.td, "hidden lg:table-cell")}>
                      {r.opd === false ? <span className="text-muted-foreground">Not doing OPD</span> : <Meter pct={r.cases.total ? (r.cases.done / r.cases.total) * 100 : 0} label={`${r.cases.done} of ${caseTarget(r.cases.total, extraCases(r.cases))}`} className="min-w-28" />}
                    </td>
                    <td className={cn(table.td, "text-right")}>
                      <span className="type-num whitespace-nowrap">{r.opd === false && !r.visits.planned ? "" : `${r.visits.done} of ${r.visits.planned}`}</span>
                      {flag ? <Status tone={away ? "alert" : "warn"} className="flex! justify-end whitespace-nowrap">{flag}</Status> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Empty>
            No student matches.{" "}
            <button type="button" onClick={find.clear} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
              Show everyone
            </button>
          </Empty>
        )}
      </section>
      <NotDoingOpd cohortId={data.cohortId} people={notOpd.map((r) => ({ userId: r.userId, name: r.name, roll: r.roll, detail: r.attendance.percent === null ? null : `${r.attendance.percent}% attendance` }))} add={addToOpd} />
      {draft && notify ? <RemindSheet open={messaging} onOpenChange={setMessaging} who={draft.who} audience={rows.map((r) => ({ id: r.userId, name: r.name, detail: r.roll }))} defaultTitle={draft.title} defaultText={draft.text} notify={notify} /> : null}
    </div>
  );
}
