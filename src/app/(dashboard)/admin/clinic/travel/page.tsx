import { clinicAdminTravel } from "@/lib/clinic/actions";
import { opdLinkPair } from "@/lib/clinic/engine/actions";
import { AdminPage, Empty, Notice } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { OpdSteps } from "../_ui/opd-steps";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { TravelList } from "../_ui/travel-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Travel" };

/** Who comes with whom, when they go back, guests, and who is held up today. */
export default async function AdminTravelPage({ searchParams }: { searchParams: Promise<{ cohort?: string }> }) {
  const { cohort } = await clinicAdmin(searchParams);
  const res = await clinicAdminTravel(cohort);
  const id = res.ok ? res.data.cohortId : null;
  return (
    <AdminPage title="Travel" actions={res.ok && id ? <CohortSwitch cohorts={res.data.cohorts} current={id} hrefFor={(c) => `/admin/clinic/travel?cohort=${c}`} /> : null}>
      {id ? <OpdSteps cohortId={id} here="travel" /> : null}
      {!res.ok ? (
        <ClinicLoadError res={res} what="the travel list" href="/admin/clinic/travel" />
      ) : !id ? (
        <Empty>Make a cohort first.</Empty>
      ) : !res.data.ready ? (
        <Notice>Travel details start once this database file is run: 2026_12_23_travel_details.sql</Notice>
      ) : (
        <TravelList key={id} data={res.data} link={opdLinkPair} />
      )}
    </AdminPage>
  );
}
