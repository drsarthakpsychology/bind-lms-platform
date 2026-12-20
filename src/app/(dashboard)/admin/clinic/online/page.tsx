import { assignOnline, decideOnline, loadOnlineAssign, loadOnlineQueue, undoOnline } from "../../../_clinic/online-bridge";
import { findFrom } from "@/lib/admin/find";
import { AdminPage, ViewTabs } from "../../_v2/kit";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { ClinicLoadError } from "../_ui/load-error";
import { OnlineAssign, OnlineQueue } from "../_ui/online";
import { Empty } from "../../_v2/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Online attendance" };

const VIEWS = [
  { id: "pending", label: "Waiting" },
  { id: "approved", label: "Approved" },
  { id: "declined", label: "Not approved" },
  { id: "all", label: "All" },
  { id: "assign", label: "Mark online" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const NOT_ON = <Empty>Online attendance is not switched on yet. It starts once its database update is run.</Empty>;

/**
 * Online attendance for in-person classes: students' requests (approve or
 * decline, one or many, with Undo) and Mark online (pick students and
 * classes, past or future, or every chosen weekday between two dates).
 */
export default async function ClinicOnlinePage({ searchParams }: { searchParams: Promise<{ cohort?: string; view?: string; q?: string; show?: string; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const view: View = VIEWS.some((v) => v.id === sp.view) ? (sp.view as View) : "pending";
  const href = (v: string, c?: string | null) => `/admin/clinic/online?view=${v}${(c ?? cohort) ? `&cohort=${c ?? cohort}` : ""}`;

  if (view === "assign") {
    const res = await loadOnlineAssign(cohort, sp.from, sp.to);
    const tabs = <ViewTabs label="Online attendance" current={view} tabs={VIEWS.map((v) => ({ id: v.id, label: v.label, href: href(v.id, res.ok ? res.data.cohortId : null) }))} />;
    return (
      <AdminPage title="Online attendance" actions={res.ok && res.data.cohortId ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => href("assign", id)} /> : null}>
        {tabs}
        {!res.ok ? <ClinicLoadError res={res} what="online attendance" href={href(view)} /> : !res.data.ready ? NOT_ON : <OnlineAssign key={`${res.data.cohortId}-${res.data.from}-${res.data.to}`} data={res.data} canWrite={canWrite} actions={{ assign: assignOnline, undo: undoOnline }} />}
      </AdminPage>
    );
  }

  const res = await loadOnlineQueue(cohort, view);
  const counts = res.ok ? res.data.counts : null;
  const count = (id: View) => (counts && (id === "pending" || id === "approved" || id === "declined") ? counts[id] : null);
  return (
    <AdminPage title="Online attendance" actions={res.ok && res.data.cohortId ? <CohortSwitch cohorts={res.data.cohorts} current={res.data.cohortId} hrefFor={(id) => href(view, id)} /> : null}>
      <ViewTabs label="Online attendance" current={view} tabs={VIEWS.map((v) => ({ id: v.id, label: v.label, href: href(v.id, res.ok ? res.data.cohortId : null), count: v.id === "pending" ? count(v.id) : null }))} />
      {!res.ok ? (
        <ClinicLoadError res={res} what="online requests" href={href(view)} />
      ) : !res.data.ready ? (
        NOT_ON
      ) : (
        <OnlineQueue key={`${res.data.cohortId}-${view}`} data={res.data} canWrite={canWrite} find={findFrom(sp)} actions={{ decide: decideOnline, undo: undoOnline }} />
      )}
    </AdminPage>
  );
}
