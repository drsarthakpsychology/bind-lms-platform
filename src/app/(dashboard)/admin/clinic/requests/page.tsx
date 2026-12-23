import Link from "next/link";

import { decideRequest, loadRequests } from "../../../_clinic/bridge";
import { AdminPage, Empty, btn } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { Requests } from "../_ui/requests";

export const dynamic = "force-dynamic";
export const metadata = { title: "Requests" };

/** Everything students ask for in one place: leave, OPD leave and online attendance. */
export default async function ClinicRequestsPage({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const { cohort } = await clinicAdmin(searchParams);
  const res = await loadRequests(cohort);
  const id = res.ok ? res.data.cohortId : null;
  return (
    <AdminPage title="Requests" actions={res.ok && id ? <CohortSwitch cohorts={res.data.cohorts} current={id} hrefFor={(c) => `/admin/clinic/requests?cohort=${c}`} /> : null}>
      {!res.ok ? (
        <ClinicLoadError res={res} what="the requests" href="/admin/clinic/requests" />
      ) : !id ? (
        <Empty>Make a cohort first.</Empty>
      ) : (
        <Requests
          key={id}
          data={res.data}
          decide={decideRequest}
          onlineLink={
            res.data.canWrite ? (
              <Link href={`/admin/clinic/online?view=assign&cohort=${id}`} className={btn.ghost}>
                Mark students online
              </Link>
            ) : null
          }
        />
      )}
    </AdminPage>
  );
}
