import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { OpdPanel } from "@/components/clinic/opd-panel";
import { TeamPanel } from "@/components/clinic/team-panel";
import { chooseBatch, loadMyOpd, sendCaseLog } from "../_clinic/bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";

export const metadata: Metadata = { title: "OPD cases" };
export const dynamic = "force-dynamic";

/** OPD: my time of day, my team and fixed day, cases done of my total, my OPD days and the case count after each. */
export default async function OpdPage() {
  const [res, team] = await Promise.all([loadMyOpd(), loadMyTeam()]);
  // The team part never blocks the page: before it is switched on (or on any error) it is left out.
  const t = team.ok && team.data.ready ? team.data : null;
  return (
    <PageFrame title="OPD cases">
      {res.ok ? (
        <OpdPanel data={res.data} actions={{ chooseBatch, log: sendCaseLog }} times={team.ok ? team.data.times : undefined} teamMode={Boolean(t?.team)}>
          {t ? <TeamPanel data={t} actions={{ ask: askFixedDay, withdraw: withdrawFixedDay }} /> : null}
        </OpdPanel>
      ) : (
        <ClinicNotReady error={res.error} />
      )}
    </PageFrame>
  );
}
