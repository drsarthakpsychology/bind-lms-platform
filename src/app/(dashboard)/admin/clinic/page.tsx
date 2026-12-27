import { addDays } from "@/components/clinic/format";
import { monthGrid, monthOf } from "@/lib/clinic/calendar";
import { addSession, changeSeries, loadOverview, loadSessions, patchSession, removeSession, stopRepeating } from "../../_clinic/bridge";
import { setTracking } from "../../_clinic/tracking-bridge";
import { AdminPage } from "../_v2/kit";
import { ClinicToday, CohortSwitch, type CalendarData } from "./_ui/overview";
import { nowInIndia } from "./_ui/home-logic";
import { clinicAdmin } from "./_ui/page-bits";

import { ClinicLoadError } from "./_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clinic" };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Clinic home: a row of buttons (Today's session, Calendar, Add session, OPD,
 * Leave, Attendance), today's sessions with Start or Show code, and Coming up.
 * The calendar opens on demand from its button.
 */
export default async function ClinicTodayPage({ searchParams }: { searchParams: Promise<{ cohort?: string; date?: string; month?: string; view?: string }> }) {
  const sp = await searchParams;
  const { cohort, q } = await clinicAdmin(Promise.resolve(sp));
  const asked = typeof sp.date === "string" && DATE.test(sp.date) ? sp.date : undefined;
  // Opens on today (the next sessions are under Coming up); the Calendar button picks another day.
  const res = await loadOverview(cohort, asked);
  let calendar: CalendarData | undefined;
  if (res.ok && res.data.cohortId) {
    const day = res.data.date ?? res.data.today;
    const month = typeof sp.month === "string" && MONTH.test(sp.month) ? sp.month : monthOf(day);
    const g = monthGrid(month);
    // The day's own week too (the week view), when another month is shown.
    const own = monthGrid(monthOf(day));
    const from = own.from < g.from ? own.from : g.from;
    // And two weeks ahead of the day, for Coming up.
    const ahead = addDays(day, 14);
    const far = own.to > g.to ? own.to : g.to;
    const to = ahead > far ? ahead : far;
    const list = await loadSessions(res.data.cohortId, from, to);
    calendar = { month, sessions: list.ok ? list.data.sessions : null, view: sp.view === "week" ? "week" : "month", open: typeof sp.month === "string" || sp.view === "week" };
  }
  return (
    <AdminPage title="Clinic" actions={res.ok ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => `/admin/clinic?cohort=${id}`} /> : null}>
      {res.ok ? <ClinicToday data={res.data} track={setTracking} actions={{ addSession, removeSession, patchSession, changeSeries, stopRepeating }} q={res.data.cohortId ? `?cohort=${res.data.cohortId}` : q} calendar={calendar} now={nowInIndia()} /> : <ClinicLoadError res={res} what="the clinic" href={`/admin/clinic${q}`} />}
    </AdminPage>
  );
}
