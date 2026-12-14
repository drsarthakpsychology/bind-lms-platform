import { loadSessionAttendance } from "../../../_clinic/tracking-bridge";
import { AdminPage } from "../../_v2/kit";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { SessionAttendanceList } from "../_ui/session-list";
import { DayControl } from "../_ui/session-day";
import { localDate } from "@/lib/clinic/time";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Attendance" };

/** Today in India (the clinic's day). */
const todayInIndia = () => localDate(Date.now());

const str = (v: string | string[] | undefined, max = 120) => (typeof v === "string" ? v.slice(0, max) : "");

/** Attendance by session: find a session by its name, open it for the list, marks and the CSV. */
export default async function AttendanceBySessionPage({ searchParams }: { searchParams: Promise<{ cohort?: string; q?: string | string[]; from?: string | string[]; to?: string | string[]; kind?: string | string[]; day?: string | string[] }> }) {
  const sp = await searchParams;
  const { canWrite, cohort, q } = await clinicAdmin(Promise.resolve(sp));
  // One day picked on the calendar: that day only.
  const day = /^\d{4}-\d{2}-\d{2}$/.test(str(sp.day, 10)) ? str(sp.day, 10) : "";
  const find = { q: str(sp.q), from: day || str(sp.from, 10), to: day || str(sp.to, 10), kind: str(sp.kind, 20) };
  const today = todayInIndia();
  const res = await loadSessionAttendance(cohort, { q: find.q || undefined, from: find.from || undefined, to: find.to || undefined, kind: find.kind || undefined });
  return (
    <AdminPage
      title="Attendance"
      actions={res.ok ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => `/admin/clinic/attendance?cohort=${id}`} /> : null}
    >
      {res.ok ? (
        <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
        <DayControl date={day || today} today={today} days={[...new Set(res.data.sessions.map((x) => x.date))]} base={`/admin/clinic/attendance?${res.data.cohortId ? `cohort=${res.data.cohortId}&` : ""}day=`} label="One day" />
        <SessionAttendanceList data={res.data} q={find.q} kind={find.kind} canExport={canWrite} hrefFor={(id) => `/admin/clinic/session/${id}${res.data.cohortId ? `?cohort=${res.data.cohortId}` : q}`} />
        </div>
      ) : (
        <ClinicLoadError res={res} what="the sessions" href={`/admin/clinic/attendance${q}`} />
      )}
    </AdminPage>
  );
}
