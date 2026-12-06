import { ClipboardCheck } from "lucide-react";
import { GameFrame } from "@/components/play/game-frame";
import { Row, RowList } from "@/components/ds";
import { requireFeature } from "@/lib/flags";
import { requireSession } from "@/lib/auth/guards";
import { loadHistory } from "@/lib/history/server";
import { toolCards } from "@/lib/testing/split";
import { caseProgress } from "@/lib/testing/gate";

export const dynamic = "force-dynamic";

/**
 * /practice/testing: the Testing Lab. Each tool is practised the way it is
 * used: give it, score a filled form, convert the score, interpret and
 * report. Behind its own switch, testing_lab (it follows the OSCE switch until set).
 */
export default async function TestingLabPage() {
  await requireFeature("testing_lab");
  const user = await requireSession();
  const book = user ? await loadHistory(user.id, "testing") : { ready: false, map: new Map() };
  const cards = toolCards();
  const status = (protocols: { id: string }[]) => {
    // Done once every step of every case has been marked, whatever the first result.
    const states = protocols.map((p) => caseProgress(p.id, (item) => book.map.get(item)).state);
    if (states.every((x) => x === "done")) return "Done";
    if (states.some((x) => x !== "new")) return "Started";
    return undefined;
  };

  return (
    <GameFrame title="Testing Lab" width="reading" fallback="/practice" tip={{ id: "testing-lab", label: "How it works", steps: ["Give the test: the rules that matter.", "Score a client's filled form, line by line.", "Convert the score with the table.", "Pick the reading you can defend, then write the report."] }}>
      <RowList label="Tools">
        {cards.map((t) => (
          <Row key={t.id} href={`/practice/testing/${t.id}`} icon={<ClipboardCheck />} title={t.name} meta={t.short} trailing={status(t.protocols)} />
        ))}
      </RowList>
    </GameFrame>
  );
}
