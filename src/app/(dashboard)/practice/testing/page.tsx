import { ClipboardCheck } from "lucide-react";
import { GameFrame } from "@/components/play/game-frame";
import { Row, RowList } from "@/components/ds";
import { requireFeature } from "@/lib/flags";
import { requireSession } from "@/lib/auth/guards";
import { loadHistory } from "@/lib/history/server";
import { toolCards } from "@/lib/testing/split";
import { historyItem } from "@/lib/testing/types";

export const dynamic = "force-dynamic";

/**
 * /practice/testing: the Testing Lab. Each tool is practised the way it is
 * used: give it, score a filled form, convert the score, interpret and
 * report. Lives under the OSCE switch with the other assessment practice.
 */
export default async function TestingLabPage() {
  await requireFeature("osce");
  const user = await requireSession();
  const book = user ? await loadHistory(user.id, "testing") : { ready: false, map: new Map() };
  const cards = toolCards();
  const status = (protocols: { id: string }[]) => {
    const done = protocols.filter((p) => book.map.get(historyItem.step(p.id, "report"))?.ok === true).length;
    if (done === protocols.length) return "Done";
    if (done > 0 || protocols.some((p) => book.map.has(historyItem.step(p.id, "score")))) return "Started";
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
