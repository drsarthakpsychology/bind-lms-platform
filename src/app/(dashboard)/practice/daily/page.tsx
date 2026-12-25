import type { Metadata } from "next";
import { PlayFrame } from "@/components/play/play-frame";
import { uiV2 } from "@/lib/ui/v2-server";
import { HowToStart } from "@/components/help/how-to";
import { requireFeature } from "@/lib/flags";
import { availableProviders } from "@/lib/ai/router";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { dailyMove } from "./actions";
import { DailyGame } from "./daily-game";

export const metadata: Metadata = { title: "Daily case" };

/** /practice/daily: one case for everyone each day (India time), plus adaptive practice. */
export default async function DailyCasePage({ searchParams }: { searchParams: Promise<{ investigate?: string }> }) {
  await requireFeature("learn");
  const { investigate } = await searchParams;
  const [serverState, initial] = await Promise.all([loadLearnState(), dailyMove({ mode: "daily", format: "workup", ahead: true })]);
  return (
    <PlayFrame v2={await uiV2()} title="Daily case" fallback="/practise" tip={{ id: "daily-case", steps: ["Work the case up stage by stage, as you would in the OPD.", "Choose what to ask, examine and order. Your work saves as you go."] }}>
      <HowToStart id="daily-case">
        <DailyGame serverState={serverState} save={saveLearnState} initial={initial} startTab={investigate ? "any" : "daily"} aiOn={availableProviders().length > 0} />
      </HowToStart>
    </PlayFrame>
  );
}
