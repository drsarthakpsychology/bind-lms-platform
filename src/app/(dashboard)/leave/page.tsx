import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { LeavePanel } from "@/components/clinic/leave-panel";
import { addDays } from "@/components/clinic/format";
import type { ClinicMySession } from "@/lib/clinic/types";
import { cancelLeave, loadMyLeave, loadWeek, requestEarly, requestLeave } from "../_clinic/bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { loadMyOnline, requestOnline, withdrawOnline } from "../_clinic/online-bridge";
import { OnlinePanel } from "@/components/clinic/online-panel";
import { removeMyAwayStretch, saveMyAwayStretch } from "../opd/actions";
import { myBatchEnded } from "@/lib/cohorts/ended-server";

const ENDED_ASKS = "Your batch has ended, so new leave and online attendance requests are closed. Your history stays here.";

export const metadata: Metadata = { title: "Leave" };
export const dynamic = "force-dynamic";

/** Leaves left, ask for leave (sessions or days off OPD) or to leave early, my requests, and attend a class online (watch the recording). */
export default async function LeavePage() {
  const [leave, w1, online, ended] = await Promise.all([loadMyLeave(), loadWeek(), loadMyOnline(), myBatchEnded()]);
  if (!leave.ok) {
    return (
      <PageFrame title="Leave">
        <ClinicNotReady error={leave.error} />
      </PageFrame>
    );
  }
  // The next four weeks of sessions to pick from.
  const more = w1.ok ? await Promise.all([1, 2, 3].map((i) => loadWeek(addDays(w1.data.from, 7 * i)))) : [];
  const upcoming: ClinicMySession[] = [w1, ...more].flatMap((w) => (w.ok ? w.data.days.flatMap((d) => d.sessions) : []));
  return (
    <PageFrame title="Leave">
      <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
        <LeavePanel data={leave.data} upcoming={upcoming} actions={{ request: requestLeave, early: requestEarly, cancel: cancelLeave, daysOff: { add: saveMyAwayStretch, remove: removeMyAwayStretch } }} ended={ended ? ENDED_ASKS : undefined} />
        {/* Online attendance: quiet (nothing shown) until it is switched on, and closed once the batch has ended. */}
        {!ended && online.ok && online.data.ready && online.data.cohortId ? <OnlinePanel data={online.data} actions={{ request: requestOnline, withdraw: withdrawOnline }} /> : null}
      </div>
    </PageFrame>
  );
}
