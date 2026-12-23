import type { Metadata } from "next";
import { GameFrame } from "@/components/play/game-frame";
import { isFeatureEnabled, requireFeature } from "@/lib/flags";
import { currentUser, loadAccuracyBoard } from "@/lib/games-sims/server/results";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { dealMseRound, tagMseFinding } from "./actions";
import { MseLab } from "./mse-lab";

export const metadata: Metadata = { title: "Mental state exam" };
export const dynamic = "force-dynamic";

/** /games/mse: name what you see. Opens on an interview at the student's own level. */
export default async function MsePage() {
  await requireFeature("learn");
  const user = await currentUser();
  const [serverState, board, first, write] = await Promise.all([loadLearnState(), loadAccuracyBoard("mse", user?.id ?? null), dealMseRound(), isFeatureEnabled("mse")]);
  // Writing the findings in your own words stays behind its own switch until its marking is checked.
  const others = write ? [{ title: "Other ways", choices: [{ id: "write", label: "Write it yourself", line: "Describe what you see, then compare.", href: "/practice/mse" }] }] : [];
  return (
    <GameFrame title="Mental state exam" width="play" fallback="/practise">
      <MseLab serverState={serverState} save={saveLearnState} board={board} first={first} others={others} actions={{ deal: dealMseRound, tag: tagMseFinding }} />
    </GameFrame>
  );
}
