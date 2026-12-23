import { redirect } from "next/navigation";

import { assignOnline, loadOnlineAssign, undoOnline } from "../../../_clinic/online-bridge";
import { AdminPage, Empty } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { OnlineAssign } from "../_ui/online";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mark online" };

/**
 * Mark online: pick students and classes, past or future, or every chosen
 * weekday between two dates. What students ask for is on the Requests page.
 */
export default async function ClinicOnlinePage({ searchParams }: { searchParams: Promise<{ cohort?: string; view?: string; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort, q } = await clinicAdmin(Promise.resolve(sp));
  if (sp.view !== "assign") redirect(`/admin/clinic/requests${q}#online`);
  const href = (c?: string | null) => `/admin/clinic/online?view=assign${(c ?? cohort) ? `&cohort=${c ?? cohort}` : ""}`;
  const res = await loadOnlineAssign(cohort, sp.from, sp.to);
  return (
    <AdminPage title="Mark online" back={{ href: `/admin/clinic/requests${q}`, label: "Requests" }} actions={res.ok && res.data.cohortId ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => href(id)} /> : null}>
      {!res.ok ? (
        <ClinicLoadError res={res} what="online attendance" href={href()} />
      ) : !res.data.ready ? (
        <Empty>Online attendance is not switched on yet. It starts once its database update is run.</Empty>
      ) : (
        <OnlineAssign key={res.data.cohortId ?? "none"} data={res.data} canWrite={canWrite} actions={{ assign: assignOnline, undo: undoOnline }} />
      )}
    </AdminPage>
  );
}
