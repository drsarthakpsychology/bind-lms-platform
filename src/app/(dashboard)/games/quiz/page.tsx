import type { Metadata } from "next";
import { GameFrame } from "@/components/play/game-frame";
import { QuickRound } from "@/components/play/quick-round";
import { LearnStoreInit } from "@/components/learn/learn-store-init";
import { requireFeature } from "@/lib/flags";
import { topicParam } from "@/lib/quick/server";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { answerQuizRound, dealQuizRound } from "./actions";

export const metadata: Metadata = { title: "Quick quiz" };
export const dynamic = "force-dynamic";

const OTHERS = [
  {
    title: "Other ways to play",
    choices: [
      { id: "clock", label: "Against the clock", line: "One minute. Beat your best.", href: "/games/blitz" },
      { id: "classmate", label: "Play a classmate", line: "The same patients, at the same time.", href: "/games/duel" },
    ],
  },
];

/** /games/quiz: test your facts. Opens on a question; `?topic=` starts with one topic. */
export default async function QuickQuizPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  await requireFeature("learn");
  const topic = topicParam((await searchParams).topic);
  const [state, first] = await Promise.all([loadLearnState(), dealQuizRound({ topic })]);
  return (
    <GameFrame title="Quick quiz" width="reading" fallback="/practise">
      <LearnStoreInit serverState={state} save={saveLearnState} />
      <QuickRound key={topic} mode="quiz" first={first} deal={dealQuizRound} answer={answerQuizRound} others={OTHERS} />
    </GameFrame>
  );
}
