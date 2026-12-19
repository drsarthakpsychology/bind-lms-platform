import { findFrom } from "@/lib/admin/find";
import { loadAllowances, loadOverview, saveAllowances } from "../../../_clinic/bridge";
import { AdminPage } from "../../_v2/kit";
import { Allowances } from "../_ui/allowances";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leaves allowed" };

/** How many leaves each student has: set for everyone, for the ticked, or one by hand. */
export default async function AllowancesPage({ searchParams }: { searchParams: Promise<{ cohort?: string; q?: string; show?: string; student?: string }> }) {
  const { canWrite, cohort, q } = await clinicAdmin(searchParams);
  const sp = await searchParams;
  const [res, ov] = await Promise.all([loadAllowances(cohort), loadOverview(cohort)]);
  return (
    <AdminPage title="Leaves allowed" actions={ov.ok ? <CohortSwitch cohorts={ov.data.cohorts} current={res.ok ? res.data.cohortId : ov.data.cohortId} hrefFor={(id) => `/admin/clinic/allowances?cohort=${id}`} /> : null}>
      {res.ok ? <Allowances data={res.data} save={saveAllowances} canWrite={canWrite} find={findFrom(sp)} student={typeof sp.student === "string" ? sp.student : null} /> : <ClinicLoadError res={res} what="leaves" href={`/admin/clinic/allowances${q}`} />}
    </AdminPage>
  );
}
