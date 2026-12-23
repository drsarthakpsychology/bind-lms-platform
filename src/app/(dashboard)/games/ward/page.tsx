import type { Metadata } from "next";
import { PlayFrame } from "@/components/play/play-frame";
import { uiV2 } from "@/lib/ui/v2-server";
import { LearnStoreInit } from "@/components/learn/learn-store-init";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { requireFeature } from "@/lib/flags";
import { currentUser } from "@/lib/games-sims/server/results";
import { myTeams, teamsReady } from "@/lib/games-sims/server/teams";
import { campaignCards } from "@/lib/games-sims/ward/deal";
import { CAMPAIGNS } from "@/lib/games-sims/ward/campaigns";
import { caseContext } from "@/lib/cases/server";
import { castWardVote, createWardTeam, joinWardTeam, pickWardSolo, resumeWardSolo, startWardSolo, wardTeamView } from "./actions";
import { WardWeek } from "./ward-week";

export const metadata: Metadata = { title: "One patient, a whole week" };

export default async function WardPage({ searchParams }: { searchParams: Promise<{ team?: string }> }) {
  await requireFeature("learn");
  const learnState = await loadLearnState();
  const [{ team }, user] = await Promise.all([searchParams, currentUser()]);
  const [ready, teams, cases] = await Promise.all([teamsReady(), user ? myTeams("ward", user.id) : Promise.resolve([]), caseContext("ward", CAMPAIGNS.map((c) => c.id), "ward", user?.id ?? "")]);
  return (
    <PlayFrame v2={await uiV2()} title="One patient, a whole week" titleAs="p" tip={{ id: "ward-week", intro: "One patient. You are the trainee psychologist.", steps: ["Read each session, then make the call.", "See why it was strong or weak.", "Team mode: classmates vote, and matching votes move the story on."] }}>
      <LearnStoreInit serverState={learnState} save={saveLearnState} />
      <WardWeek
        campaigns={campaignCards()}
        cases={cases}
        teamsOn={ready}
        openTeam={team ?? null}
        teams={teams.map((t) => ({ id: t.id, name: t.name, campaign: t.scenario, status: t.status, code: t.code }))}
        actions={{ startWardSolo, resumeWardSolo, pickWardSolo, createWardTeam, joinWardTeam, wardTeamView, castWardVote }}
      />
    </PlayFrame>
  );
}
