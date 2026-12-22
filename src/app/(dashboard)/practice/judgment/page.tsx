import { GameFrame } from "@/components/play/game-frame";
import { uiV2 } from "@/lib/ui/v2-server";
import { ToolHeader } from "@/components/help/tool-header";
import { KEYED_SCT_ITEMS } from "@/lib/practice/sct";
import { JudgmentArena } from "./judgment-arena";
import { requireFeature } from "@/lib/flags";
import { BackPill } from "@/components/study/back";

export const dynamic = "force-dynamic";

/** /practice/judgment: a new fact arrives; say which way it moves the diagnosis, then see why. */
export default async function JudgmentPage() {
  await requireFeature("judgment");
  // Only items with a written key are asked.
  const items = KEYED_SCT_ITEMS;

  if (await uiV2()) {
    return (
      <GameFrame title="Judgment calls" width="reading" tip={{ id: "judgment", label: "How it works", steps: ["Say whether each new fact makes the diagnosis more or less likely."] }}>
        <JudgmentArena items={items} />
      </GameFrame>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <BackPill className="mb-4" />
      <ToolHeader title="Judgment calls" tip={{ id: "judgment", steps: ["Say whether each new fact makes the diagnosis more or less likely."] }} />

      <div className="mt-6">
        <JudgmentArena items={items} />
      </div>
    </div>
  );
}
