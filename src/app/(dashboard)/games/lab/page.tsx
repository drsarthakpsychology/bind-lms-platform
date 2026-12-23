import type { Metadata } from "next";
import { LabHome } from "@/components/lab/lab-home";
import { hiddenLabIds } from "@/lib/lab/marks-server";
import { caseSummaries } from "@/lib/casebook/summaries";
import { loadLearnState, saveLearnState } from "../../study/actions";
import { requireLab } from "./gate";

export const metadata: Metadata = { title: "Psychology Lab" };

/** /games/lab: classic experiments the student runs on themselves. */
export default async function LabPage() {
  const { isAdmin } = await requireLab();
  const [serverState, hidden] = await Promise.all([loadLearnState(), hiddenLabIds()]);
  return <LabHome cases={caseSummaries()} serverState={serverState} save={saveLearnState} hidden={hidden} showHidden={isAdmin} />;
}
