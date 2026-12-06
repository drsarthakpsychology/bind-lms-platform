import { notFound } from "next/navigation";
import { GameFrame } from "@/components/play/game-frame";
import { TestingTool } from "@/components/testing/testing-tool";
import { requireFeature } from "@/lib/flags";
import { requireSession } from "@/lib/auth/guards";
import { loadHistory } from "@/lib/history/server";
import { toRows } from "@/lib/history/order";
import { toolById } from "@/lib/testing/tools";
import { toolPublic } from "@/lib/testing/split";

export const dynamic = "force-dynamic";

/**
 * /practice/testing/[id]: one Testing Lab tool. The page sends the script,
 * the checks' questions and each case's filled form; every key, reason and
 * model paragraph stays on the server until that step is checked
 * (./actions.ts). `?case=` reopens a case.
 */
export default async function TestingToolPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ case?: string | string[] }> }) {
  await requireFeature("testing_lab");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const tool = toolById(id);
  if (!tool) notFound();
  const user = await requireSession();
  const book = user ? await loadHistory(user.id, "testing") : null;
  const initialCase = typeof sp.case === "string" ? sp.case : null;

  return (
    <GameFrame title={tool.name} width="reading" fallback="/practice/testing" back={{ href: "/practice/testing", label: "Back to the Testing Lab" }}>
      <TestingTool tool={toolPublic(tool)} rows={book ? toRows(book.map) : []} initialCase={initialCase} />
    </GameFrame>
  );
}
