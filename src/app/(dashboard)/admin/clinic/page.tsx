import { addSession, loadOverview, patchSession, removeSession, stopRepeating } from "../../_clinic/bridge";
import { setTracking } from "../../_clinic/tracking-bridge";
import { AdminPage } from "../_v2/kit";
import { ClinicToday, CohortSwitch } from "./_ui/overview";
import { clinicAdmin } from "./_ui/page-bits";

import { ClinicLoadError } from "./_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clinic" };

/** Clinic for a day (today unless `date` is picked): the day's sessions with Show code and live counts, leave to decide, case counts due. */
export default async function ClinicTodayPage({ searchParams }: { searchParams: Promise<{ cohort?: string; date?: string }> }) {
  const sp = await searchParams;
  const { cohort, q } = await clinicAdmin(Promise.resolve(sp));
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  const res = await loadOverview(cohort, date);
  return (
    <AdminPage title="Clinic" actions={res.ok ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => `/admin/clinic?cohort=${id}`} /> : null}>
      {res.ok ? <ClinicToday data={res.data} track={setTracking} actions={{ addSession, removeSession, patchSession, stopRepeating }} q={res.data.cohortId ? `?cohort=${res.data.cohortId}` : q} /> : <ClinicLoadError res={res} what="the clinic" href={`/admin/clinic${q}`} />}
    </AdminPage>
  );
}
