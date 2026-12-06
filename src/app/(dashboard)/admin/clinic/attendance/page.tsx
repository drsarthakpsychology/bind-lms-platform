import { loadSessionAttendance } from "../../../_clinic/tracking-bridge";
import { AdminPage } from "../../_v2/kit";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { SessionAttendanceList } from "../_ui/session-list";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Attendance" };

const str = (v: string | string[] | undefined, max = 120) => (typeof v === "string" ? v.slice(0, max) : "");

/** Attendance by session: find a session by its name, open it for the list, marks and the CSV. */
export default async function AttendanceBySessionPage({ searchParams }: { searchParams: Promise<{ cohort?: string; q?: string | string[]; from?: string | string[]; to?: string | string[]; kind?: string | string[] }> }) {
  const sp = await searchParams;
  const { cohort, q } = await clinicAdmin(Promise.resolve(sp));
  const find = { q: str(sp.q), from: str(sp.from, 10), to: str(sp.to, 10), kind: str(sp.kind, 20) };
  const res = await loadSessionAttendance(cohort, { q: find.q || undefined, from: find.from || undefined, to: find.to || undefined, kind: find.kind || undefined });
  return (
    <AdminPage
      title="Attendance"
      actions={res.ok ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => `/admin/clinic/attendance?cohort=${id}`} /> : null}
    >
      {res.ok ? (
        <SessionAttendanceList data={res.data} q={find.q} kind={find.kind} hrefFor={(id) => `/admin/clinic/session/${id}${res.data.cohortId ? `?cohort=${res.data.cohortId}` : q}`} />
      ) : (
        <ClinicLoadError res={res} what="the sessions" href={`/admin/clinic/attendance${q}`} />
      )}
    </AdminPage>
  );
}
