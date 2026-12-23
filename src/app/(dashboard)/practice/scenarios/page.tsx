import type { Metadata } from "next";
import { GameFrame } from "@/components/play/game-frame";
import { requireFeature } from "@/lib/flags";
import { ScenarioGame } from "@/components/learn/clinic-games";
import { currentUser } from "@/lib/games-sims/server/results";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { foldMergedHistory } from "@/lib/learn/scenarios";
import { DECISION_HISTORY_IDS } from "@/lib/learn/decisions";
import { isDecisionTopic } from "@/lib/learn/decision-topics";
import { caseContext } from "@/lib/cases/server";
import { answerScenarioBeat, dealScenarioRound, resumeScenarioRound } from "./actions";

export const metadata: Metadata = { title: "Patient decisions" };
export const dynamic = "force-dynamic";

/** /practice/scenarios: choose what to do. Opens on a patient; `?topic=` starts with one topic, `?note=` with one note's patients. */
export default async function ScenariosPage({ searchParams }: { searchParams: Promise<{ note?: string; topic?: string; item?: string }> }) {
  await requireFeature("learn");
  const { note, topic: asked, item } = await searchParams;
  const topic = isDecisionTopic(asked) ? asked : "all";
  const [serverState, raw, first, law, games] = await Promise.all([loadLearnState(), caseContext("wwyd", DECISION_HISTORY_IDS, "wwyd"), dealScenarioRound({ noteId: note, topic, item }), currentUser({ path: "/practice/ethics", flag: "ethics" }), currentUser({ path: "/games/ward", flag: "learn" })]);
  // Answers on merged-away cases count for the case that kept the lesson.
  const ctx = { ...raw, history: foldMergedHistory(raw.history) };
  const others = games
    ? [
        {
          title: "Longer cases",
          choices: [
            { id: "week", label: "One patient, a whole week", line: "Your choices change the ending.", href: "/games/ward" },
            { id: "together", label: "Solve a case together", line: "With your team, or alone.", href: "/games/escape" },
          ],
        },
      ]
    : [];
  return (
    <GameFrame title="Patient decisions" width="reading" fallback="/practise">
      <ScenarioGame key={note ?? item ?? topic} fresh={!!item} serverState={serverState} save={saveLearnState} noteId={note} topic={topic} law={!!law} first={first} ctx={ctx} others={others} deal={dealScenarioRound} resume={resumeScenarioRound} answer={answerScenarioBeat} />
    </GameFrame>
  );
}
