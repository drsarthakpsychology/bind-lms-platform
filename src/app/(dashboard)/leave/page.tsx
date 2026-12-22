import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { LeavePage, type LeaveView } from "@/components/clinic/leave-page";
import { addDays } from "@/components/clinic/format";
import type { ClinicMySession } from "@/lib/clinic/types";
import { cancelLeave, loadMyLeave, loadWeek, requestEarly, requestLeave } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { loadMyOnline, requestOnline, withdrawOnline } from "../_clinic/online-bridge";
import { removeMyAwayStretch, saveMyAwayStretch } from "../opd/actions";
import { blocksOn } from "@/lib/ui/v2-server";
import { myBatchEnded } from "@/lib/cohorts/ended-server";

const ENDED_ASKS = "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.";

export const metadata: Metadata = { title: "Leave" };
export const dynamic = "force-dynamic";

const VIEWS: LeaveView[] = ["leave", "online", "requests"];

/** Leaves left, ask for leave (sessions or days off OPD) or to leave early, my requests, and attend a class online (watch the recording). */
export default async function LeavePageRoute({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const [leave, w1, online, ended, sp, blocks] = await Promise.all([loadMyLeave(), loadWeek(), loadMyOnline(), myBatchEnded(), searchParams, blocksOn()]);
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
  // The next four weeks of sessions to pick from.
  const more = w1.ok ? await Promise.all([1, 2, 3].map((i) => loadWeek(addDays(w1.data.from, 7 * i)))) : [];
  const upcoming: ClinicMySession[] = [w1, ...more].flatMap((w) => (w.ok ? w.data.days.flatMap((d) => d.sessions) : []));
  // Online attendance: quiet (nothing shown) until it is switched on, and closed once the batch has ended.
  const onlineData = !ended && online.ok && online.data.ready && online.data.cohortId ? online.data : undefined;
  return (
    <PageFrame title={title}>
      <LeavePage
        data={leave.data}
        upcoming={upcoming}
        actions={{ request: requestLeave, early: requestEarly, cancel: cancelLeave, daysOff: { add: saveMyAwayStretch, remove: removeMyAwayStretch } }}
        onlineActions={{ request: requestOnline, withdraw: withdrawOnline }}
        ended={ended ? ENDED_ASKS : undefined}
        online={onlineData}
        initialView={initialView}
      />
    </PageFrame>
  );
}
