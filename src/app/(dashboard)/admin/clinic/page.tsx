import { monthGrid, monthOf, openingDay } from "@/lib/clinic/calendar";
import { addSession, loadOverview, loadSessions, patchSession, removeSession, stopRepeating } from "../../_clinic/bridge";
import { setTracking } from "../../_clinic/tracking-bridge";
import { AdminPage } from "../_v2/kit";
import { ClinicToday, CohortSwitch, type CalendarData } from "./_ui/overview";
import { clinicAdmin } from "./_ui/page-bits";

import { ClinicLoadError } from "./_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clinic" };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Clinic: a quick-access calendar of the cohort's sessions (month or week),
 * and the day picked on it (today, or the next day with sessions when today
 * has none): its sessions with Show code, live counts, Edit, Cancel and Undo.
 */
export default async function ClinicTodayPage({ searchParams }: { searchParams: Promise<{ cohort?: string; date?: string; month?: string; view?: string }> }) {
  const sp = await searchParams;
  const { cohort, q } = await clinicAdmin(Promise.resolve(sp));
  const asked = typeof sp.date === "string" && DATE.test(sp.date) ? sp.date : undefined;
  let res = await loadOverview(cohort, asked);
  // Opened with no day: today if it has a session, else the next day that has one.
  let jumped = false;
  if (!asked && res.ok && !res.data.sessions.some((s) => s.status !== "cancelled")) {
    const next = openingDay(res.data.today, res.data.sessionDays ?? []);
    if (next !== res.data.today) {
      const again = await loadOverview(cohort, next);
      if (again.ok) {
        res = again;
        jumped = true;
      }
    }
  }
  let calendar: CalendarData | undefined;
  if (res.ok && res.data.cohortId) {
    const day = res.data.date ?? res.data.today;
    const month = typeof sp.month === "string" && MONTH.test(sp.month) ? sp.month : monthOf(day);
    const g = monthGrid(month);
    // The day's own week too (the week view), when another month is shown.
    const own = monthGrid(monthOf(day));
    const from = own.from < g.from ? own.from : g.from;
    const to = own.to > g.to ? own.to : g.to;
    const list = await loadSessions(res.data.cohortId, from, to);
    calendar = { month, sessions: list.ok ? list.data.sessions : null, view: sp.view === "week" ? "week" : "month", jumped };
  }
  return (
    <AdminPage title="Clinic" actions={res.ok ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => `/admin/clinic?cohort=${id}`} /> : null}>
      {res.ok ? <ClinicToday data={res.data} track={setTracking} actions={{ addSession, removeSession, patchSession, stopRepeating }} q={res.data.cohortId ? `?cohort=${res.data.cohortId}` : q} calendar={calendar} /> : <ClinicLoadError res={res} what="the clinic" href={`/admin/clinic${q}`} />}
    </AdminPage>
  );
}
