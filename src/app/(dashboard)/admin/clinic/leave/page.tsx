import { loadLeaveQueue, decideLeave, decideLeaves } from "../../../_clinic/bridge";
import { opdPatchAwayRange } from "@/lib/clinic/engine/actions";
import { findFrom } from "@/lib/admin/find";
import Link from "next/link";

import { AdminPage, ViewTabs, btn } from "../../_v2/kit";
import { LeaveQueue } from "../_ui/leave-queue";
import { clinicAdmin } from "../_ui/page-bits";

import { ClinicLoadError } from "../_ui/load-error";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leave" };

const VIEWS = [
  { id: "pending", label: "Waiting" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Not approved" },
  { id: "all", label: "All" },
] as const;
type View = (typeof VIEWS)[number]["id"];

/** Leave requests and days off OPD in one place: approve or reject (one or several), with Undo; a decided leave can be changed with a note. Requests beyond the allowance are marked. */
export default async function ClinicLeavePage({ searchParams }: { searchParams: Promise<{ cohort?: string; status?: string; q?: string; show?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const status: View = VIEWS.some((v) => v.id === sp.status) ? (sp.status as View) : "pending";
  const res = await loadLeaveQueue(cohort, status);
  const href = (s: string) => `/admin/clinic/leave?status=${s}${cohort ? `&cohort=${cohort}` : ""}`;
  return (
    <AdminPage
      title="Leave"
      actions={
        <Link href={`/admin/clinic/allowances${cohort ? `?cohort=${cohort}` : ""}`} className={btn.quiet}>
          Leaves allowed
        </Link>
      }
    >
      <ViewTabs label="Requests" current={status} tabs={VIEWS.map((v) => ({ id: v.id, label: v.label, href: href(v.id), count: v.id === "pending" && res.ok ? res.data.requests.length + (res.data.daysOff?.length ?? 0) : null }))} />
      {res.ok ? <LeaveQueue key={status} data={res.data} decide={decideLeave} decideMany={decideLeaves} patchRange={opdPatchAwayRange} canWrite={canWrite} find={findFrom(sp)} empty={status === "pending" ? "Nothing waiting." : "No requests here."} /> : <ClinicLoadError res={res} what="leave requests" href={href(status)} />}
    </AdminPage>
  );
}
