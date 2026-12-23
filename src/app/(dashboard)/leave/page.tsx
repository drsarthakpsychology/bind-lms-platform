import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { LeavePage, type LeaveView } from "@/components/clinic/leave-page";
import { cancelLeave, loadMyLeave, requestEarly, requestLeave } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { loadMyOnline, requestOnline, withdrawOnline } from "../_clinic/online-bridge";
import { removeMyAwayStretch, saveMyAwayStretch } from "../opd/actions";
import { blocksOn } from "@/lib/ui/v2-server";
import { getSession } from "@/lib/auth/session";
import { myBatchEnded } from "@/lib/cohorts/ended-server";

const ENDED_ASKS = "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.";

export const metadata: Metadata = { title: "Leave" };
export const dynamic = "force-dynamic";

const VIEWS: LeaveView[] = ["leave", "online", "requests"];

/** Leaves left, ask for leave (sessions or days off OPD) or to leave early, my requests, and attend a class online (watch the recording). */
export default async function LeavePageRoute({ searchParams }: { searchParams: Promise<{ view?: string; day?: string }> }) {
  const [leave, online, ended, sp, blocks, session] = await Promise.all([loadMyLeave(), loadMyOnline(), myBatchEnded(), searchParams, blocksOn(), getSession()]);
  // The title is the name of the row or tile that opened the page.
  const title = blocks ? "I can't come" : "Leave";
  if (!leave.ok) {
    return (
      <PageFrame title={title}>
        <ClinicNotReady error={leave.error} />
      </PageFrame>
    );
  }
  const initialView: LeaveView = VIEWS.includes(sp.view as LeaveView) ? (sp.view as LeaveView) : "leave";
  // Online attendance: quiet (nothing shown) until it is switched on, and closed once the batch has ended.
  const onlineData = !ended && online.ok && online.data.ready && online.data.cohortId ? online.data : undefined;
  return (
    <PageFrame title={title}>
      <LeavePage
        data={leave.data}
        upcoming={leave.data.upcoming ?? []}
        actions={{ request: requestLeave, early: requestEarly, cancel: cancelLeave, daysOff: { add: saveMyAwayStretch, remove: removeMyAwayStretch } }}
        onlineActions={{ request: requestOnline, withdraw: withdrawOnline }}
        ended={ended ? ENDED_ASKS : undefined}
        online={onlineData}
        initialView={initialView}
        day={typeof sp.day === "string" ? sp.day : undefined}
        draftKey={"profile" in session ? `leave:${session.profile.id}` : null}
      />
    </PageFrame>
  );
}
