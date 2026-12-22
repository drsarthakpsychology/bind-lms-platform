import { addDays } from "@/components/clinic/format";
import { mondayOf } from "@/lib/clinic/time";
import { addSession, applyTimetable, deleteSlot, loadOverview, loadSessions, loadTimetable, patchSession, previewTimetable, removeSession, saveDayNote, saveSlot, stopRepeating } from "../../../_clinic/bridge";
import { AdminPage, ViewTabs } from "../../_v2/kit";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { WeekSessions, WeeklyTimetable } from "../_ui/timetable";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Timetable" };

/**
 * Two views of the timetable: the weekly pattern (the repeating rules, and
 * making sessions from them with a preview first), and the actual sessions
 * (generated and one-offs, with moves, cancels and notes). Cohort and the
 * selected week stay in the address.
 */
export default async function TimetablePage({ searchParams }: { searchParams: Promise<{ cohort?: string; from?: string; view?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const view = sp.view === "sessions" ? "sessions" : "pattern";
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return (
      <AdminPage title="Timetable">
        {ov.ok ? <p className="type-small text-muted-foreground">Make a cohort first.</p> : <ClinicLoadError res={ov} what="the timetable" href="/admin/clinic/timetable" />}
      </AdminPage>
    );
  }
  const cohortId = ov.data.cohortId;
  const from = mondayOf(sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from) ? sp.from : ov.data.today);
  const [slots, week] = await Promise.all([loadTimetable(cohortId), loadSessions(cohortId, from, addDays(from, 6))]);
  const actions = { saveSlot, deleteSlot, apply: applyTimetable, preview: previewTimetable, addSession, patchSession, saveNote: saveDayNote, removeSession, stopRepeating };
  const tabHref = (v: string) => `/admin/clinic/timetable?cohort=${cohortId}&view=${v}&from=${from}`;
  return (
    <AdminPage title="Timetable" actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(id) => `/admin/clinic/timetable?cohort=${id}&view=${view}`} />}>
      <ViewTabs
        label="Timetable views"
        current={view}
        tabs={[
          { id: "pattern", label: "Weekly pattern", href: tabHref("pattern") },
          { id: "sessions", label: "Actual sessions", href: tabHref("sessions") },
        ]}
      />
      {view === "pattern" ? (
        slots.ok ? <WeeklyTimetable cohortId={cohortId} slots={slots.data.slots} actions={actions} canWrite={canWrite} today={ov.data.today} /> : <ClinicLoadError res={slots} what="the timetable" />
      ) : week.ok ? (
        <WeekSessions cohortId={cohortId} from={from} sessions={week.data.sessions} notes={week.data.notes} actions={actions} canWrite={canWrite} weekHref={`/admin/clinic/timetable?cohort=${cohortId}&view=sessions&from=`} />
      ) : (
        <ClinicLoadError res={week} what="the sessions" />
      )}
    </AdminPage>
  );
}
