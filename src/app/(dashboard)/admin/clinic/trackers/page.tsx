import { loadOverview, loadTrackers, remindLogs, saveAttendanceMin } from "../../../_clinic/bridge";
import { AdminPage } from "../../_v2/kit";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { RemindButton } from "../_ui/remind";
import { findFrom } from "@/lib/admin/find";
import { sendNotificationAction } from "../../emails/notify-actions";
import { opdSetList } from "@/lib/clinic/engine/actions";
import { cohortTotals } from "../_ui/tracker-logic";
import { Trackers } from "../_ui/trackers";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clinic progress" };

/** Per student: attendance, leaves left, cases done of the total, OPD visits. */
export default async function TrackersPage({ searchParams }: { searchParams: Promise<{ cohort?: string; q?: string; show?: string }> }) {
  const { canWrite, cohort, q } = await clinicAdmin(searchParams);
  // ?show=logs opens on the students with case counts due (the Clinic and Home figures link here).
  const find = findFrom(await searchParams);
  const [res, ov] = await Promise.all([loadTrackers(cohort), loadOverview(cohort)]);
  const cohortId = res.ok ? res.data.cohortId : null;
  return (
    <AdminPage title="Clinic progress" actions={ov.ok ? <CohortSwitch cohorts={ov.data.cohorts} current={cohortId ?? ov.data.cohortId} hrefFor={(id) => `/admin/clinic/trackers?cohort=${id}`} /> : null}>
      {res.ok ? (
        <Trackers
          data={res.data}
          find={find}
          remind={canWrite ? <RemindButton cohortId={res.data.cohortId} remind={remindLogs} due={cohortTotals(res.data.rows).logsDue} /> : null}
          notify={canWrite ? sendNotificationAction : undefined}
          addToOpd={canWrite ? opdSetList : undefined}
          saveMin={canWrite ? saveAttendanceMin : undefined}
        />
      ) : (
        <ClinicLoadError res={res} what="the trackers" href={`/admin/clinic/trackers${q}`} />
      )}
    </AdminPage>
  );
}
