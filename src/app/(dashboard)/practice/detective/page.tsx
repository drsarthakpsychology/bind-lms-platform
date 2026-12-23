import type { Metadata } from "next";
import { GameFrame } from "@/components/play/game-frame";
import { Detective } from "@/components/learn/detective";
import { requireFeature } from "@/lib/flags";
import { viewerId } from "@/lib/history/viewer";
import { progressSnapshot } from "@/lib/cases/progress-server";
import { FAMILIES } from "@/lib/learn/detective-rules";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { dealDetective } from "./actions";

export const metadata: Metadata = { title: "Guess from clues" };
export const dynamic = "force-dynamic";

/** /practice/detective: recognise it. Opens on a case; `?topic=` starts with patients, disorders or medicines. */
export default async function DetectivePage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  await requireFeature("learn");
  const { topic } = await searchParams;
  const family = FAMILIES.find((f) => f.id === topic)?.id ?? "all";
  const [serverState, progress, first] = await Promise.all([loadLearnState(), viewerId().then((id) => progressSnapshot(id, "detective")), dealDetective(family)]);
  return (
    <GameFrame title="Guess from clues" width="reading" fallback="/practise">
      <Detective key={family} serverState={serverState} save={saveLearnState} progress={progress} first={first} family={family} />
    </GameFrame>
  );
}
