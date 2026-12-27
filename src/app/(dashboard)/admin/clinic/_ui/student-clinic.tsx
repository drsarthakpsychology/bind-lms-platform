import Link from "next/link";
import { giveDayHref } from "@/lib/admin/today-rows";

import { DownloadText } from "@/components/admin/download-text";
import { AttendanceFigures, AttendanceList } from "@/components/clinic/attendance-view";
import { BATCH_LABEL, LEAVE_STATUS_LABEL, askLine, caseTarget, dayShort, extraCases, leaves } from "@/components/clinic/format";
import type { ClinicStudentDetail, ClinicVisit } from "@/lib/clinic/types";
import { Block, Empty, Facts, Rows, RowItem, Status, link, type Tone } from "../../_v2/kit";
import { studentClinicCsv, visitWords } from "./tracker-logic";

/**
 * One student's clinic record: attendance, leave, OPD days and case counts.
 * It is the Clinic tab of the student's page, so the search at the top of the
 * admin area answers "did she come on Sunday, how many cases" in one jump.
 * Reading only: nothing here changes anything.
 */

const VISIT_TONE: Record<ClinicVisit["state"], Tone> = { upcoming: "quiet", today: "info", due: "warn", done: "ok", absent: "alert", missed: "alert", on_leave: "quiet" };

export function StudentClinic({ d, cohorts }: { d: ClinicStudentDetail; cohorts?: { id: string; name: string; href: string }[] }) {
  const r = d.row;
  const q = `?cohort=${d.cohortId}`;
  const added = extraCases(r.cases);
  const sessions = [...d.sessions].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start));
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      {cohorts && cohorts.length > 1 ? (
        <nav aria-label="Batch" className="flex min-w-0 flex-wrap gap-1.5">
          {cohorts.map((c) => (
            <Link
              key={c.id}
              href={c.href}
              aria-current={c.id === d.cohortId ? "page" : undefined}
              className="inline-flex h-11 items-center rounded-full border border-[var(--ds-card-line)] px-3.5 type-small font-semibold outline-none hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background lg:pointer-fine:h-8"
            >
              {c.name}
            </Link>
          ))}
        </nav>
      ) : null}

      <AttendanceFigures s={r.attendance} />

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-6)] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-[var(--ds-7)]">
        <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
          <Block title="OPD days" count={d.visits.length || undefined} action={r.opd === false ? undefined : <Link href={giveDayHref(d.cohortId, r.userId)} className={link}>Add or change a day</Link>}>
            {d.visits.length ? (
              <Rows>
                {d.visits.map((v) => (
                  <RowItem key={v.assignmentId} className="flex-row flex-wrap items-baseline justify-between gap-x-4">
                    <span className="type-body font-semibold">
                      {dayShort(v.date)}, {BATCH_LABEL[v.batch].toLowerCase()}
                    </span>
                    <Status tone={VISIT_TONE[v.state]}>{visitWords(v)}</Status>
                  </RowItem>
                ))}
              </Rows>
            ) : (
              <Empty>No OPD days yet.</Empty>
            )}
          </Block>
          <Block title="Sessions" count={sessions.length || undefined}>
            <AttendanceList sessions={sessions} />
          </Block>
        </div>

        <aside className="flex min-w-0 flex-col gap-[var(--ds-6)]">
          <Block title="At a glance">
            <Facts
              items={[
                { label: "Batch", value: r.batch ? BATCH_LABEL[r.batch] : "None" },
                { label: "Leaves", value: `${leaves(r.leave.left)} left of ${r.leave.allowance}${r.leave.pending ? `, ${r.leave.pending} waiting` : ""}` },
                { label: "Cases", value: r.opd === false ? "Not doing OPD" : `${r.cases.done} of ${caseTarget(r.cases.total, added)}` },
                { label: "OPD visits", value: `${r.visits.done} of ${r.visits.planned}${r.visits.due ? `, ${r.visits.due} count due` : ""}${r.visits.absent + r.visits.missed ? `, ${r.visits.absent + r.visits.missed} absent` : ""}` },
              ]}
            />
            <p className="flex min-w-0 flex-wrap items-center gap-x-4 type-small">
              <Link href={`/admin/clinic/allowances${q}&student=${r.userId}`} className={`${link} inline-flex min-h-11 items-center lg:pointer-fine:min-h-0`}>
                Change leaves
              </Link>
              <Link href={`/admin/clinic/requests${q}`} className={`${link} inline-flex min-h-11 items-center lg:pointer-fine:min-h-0`}>
                Requests
              </Link>
              <DownloadText text={studentClinicCsv(d)} filename={`clinic-${(r.roll ?? r.name ?? "student").replace(/[^\w-]+/g, "-").toLowerCase()}.csv`}>
                Download summary
              </DownloadText>
            </p>
          </Block>
          <Block title="Leave" count={d.leave.length || undefined}>
            {d.leave.length ? (
              <Rows>
                {d.leave.map((l) => (
                  <RowItem key={l.id}>
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="type-body font-semibold">{askLine(l)}</span>
                      <span className="type-small text-muted-foreground">{LEAVE_STATUS_LABEL[l.status]}</span>
                    </span>
                    <span className="type-small text-muted-foreground">{l.sessions.map((s) => `${dayShort(s.date)}, ${s.title}`).join("; ")}</span>
                    {l.reason ? <span className="type-small [overflow-wrap:anywhere]">{l.reason}</span> : null}
                  </RowItem>
                ))}
              </Rows>
            ) : (
              <Empty>No leave asked.</Empty>
            )}
          </Block>
        </aside>
      </div>
    </div>
  );
}
