import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { AskChange } from "@/components/clinic/change-request";
import { MySchedule } from "@/components/clinic/my-schedule";
import { OpdPanel } from "@/components/clinic/opd-panel";
import { MyPreference } from "@/components/clinic/pref-form";
import { notInSchedule, prefState } from "@/components/clinic/round-format";
import { TeamPanel } from "@/components/clinic/team-panel";
import { chooseBatch, loadMyOpd, sendCaseLog } from "../_clinic/bridge";
import { askRoundChange, loadMyRound, saveChatLink, saveRoundPref, withdrawRoundChange } from "../_clinic/round-bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";

export const metadata: Metadata = { title: "OPD cases" };
export const dynamic = "force-dynamic";

/**
 * OPD: my preference (while a round is open or closed), or after publish my
 * team, lead, team chat and a way to ask for a change; then cases done of my
 * total, my OPD days and the case count after each. Before rounds are
 * switched on, or with no round, the page is exactly as before.
 */
export default async function OpdPage() {
  const [res, team, mine] = await Promise.all([loadMyOpd(), loadMyTeam(), loadMyRound().catch(() => null)]);
  // The team and round parts never block the page: before they are switched on (or on any error) they are left out.
  const t = team.ok && team.data.ready ? team.data : null;
  const r = mine?.ok && mine.data.ready && mine.data.round ? mine.data : null;
  const state = prefState(r);
  // A published schedule can come together with the next period's preference form: both show.
  const published = Boolean(r?.schedule) || r?.round?.status === "published";
  // Published, but this student has no team and no days in it: one plain line where the days go.
  const absent = notInSchedule(r);
  const form = Boolean(r) && state !== "published";
  return (
    <PageFrame title="OPD cases">
      {res.ok ? (
        <OpdPanel
          data={res.data}
          actions={{ chooseBatch, log: sendCaseLog }}
          times={r?.round?.times ?? (team.ok ? team.data.times : undefined)}
          teamMode={published || Boolean(t?.team)}
          round={r ? (absent ? "absent" : published ? "published" : "waiting") : null}
        >
          {r && form ? <MyPreference data={r} actions={{ save: saveRoundPref }} /> : null}
          {r && published && !absent ? (
            <>
              <MySchedule data={r} actions={{ setChatLink: saveChatLink }} />
              <AskChange data={r} actions={{ ask: askRoundChange, withdraw: withdrawRoundChange }} />
            </>
          ) : null}
          {t && !published ? <TeamPanel data={t} actions={{ ask: askFixedDay, withdraw: withdrawFixedDay }} /> : null}
        </OpdPanel>
      ) : (
        <ClinicNotReady error={res.error} />
      )}
    </PageFrame>
  );
}
