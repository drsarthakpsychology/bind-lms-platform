import Link from "next/link";

import { loadOverview } from "../../../_clinic/bridge";
import { loadPlaceBoard, loadRoundAdmin, placeStudents } from "../../../_clinic/round-bridge";
import { AdminPage, Empty, link } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { OpdDay } from "../_ui/opd-day";
import { OpdSteps } from "../_ui/opd-steps";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { publishedId } from "../_ui/round-logic";

export const dynamic = "force-dynamic";
export const metadata = { title: "Put a student on an OPD day" };

/** Put a student on any open OPD day by hand (?student= opens with that student picked, ?date= on that day). */
export default async function OpdDayPage({ searchParams }: { searchParams: Promise<{ cohort?: string; student?: string; date?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return <AdminPage title="Put a student on an OPD day">{ov.ok ? <p className="type-small text-muted-foreground">Make a batch first.</p> : <ClinicLoadError res={ov} what="the OPD days" />}</AdminPage>;
  }
  const cohortId = ov.data.cohortId;
  const round = await loadRoundAdmin(cohortId);
  const id = round.ok && round.data.ready ? publishedId(round.data) : null;
  const board = id ? await loadPlaceBoard(id) : null;
  return (
    <AdminPage title="Put a student on an OPD day" lead="Tap a day, then Morning or Evening. Days with nobody are in blue." actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(c) => `/admin/clinic/opd-day?cohort=${c}`} />}>
      <OpdSteps cohortId={cohortId} here="free" />
      {!round.ok && round.code !== "unavailable" ? (
        <ClinicLoadError res={round} what="the OPD days" />
      ) : !board ? (
        <Empty>
          No schedule is published yet.{" "}
          <Link className={link} href={`/admin/clinic/schedule?view=make&cohort=${cohortId}`}>
            Make it first
          </Link>
          .
        </Empty>
      ) : board.ok ? (
        <OpdDay key={`${id}|${sp.student ?? ""}|${sp.date ?? ""}`} initial={board.data} actions={{ place: placeStudents, reload: loadPlaceBoard }} canWrite={canWrite && round.ok && round.data.canWrite} student={sp.student ?? null} date={sp.date ?? null} />
      ) : (
        <Empty>{board.error}</Empty>
      )}
    </AdminPage>
  );
}
