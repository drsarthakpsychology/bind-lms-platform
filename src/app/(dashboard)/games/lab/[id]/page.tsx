import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ExperimentView } from "@/components/lab/experiment-view";
import { webExperimentById } from "@/lib/lab/experiments3";
import { NO_MARK } from "@/lib/lab/marks";
import { labMarks } from "@/lib/lab/marks-server";
import { sourcesFor } from "@/lib/lab/sources";
import { moduleById } from "@/lib/study";
import { loadLearnState, saveLearnState } from "../../../study/actions";
import { requireLab } from "../gate";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ recheck?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: webExperimentById(id)?.title ?? "Lab" };
}

/** /games/lab/[id]: a six-stage practical, or the older five steps for experiments and method exercises. */
export default async function ExperimentPage({ params, searchParams }: Params) {
  const { isAdmin } = await requireLab();
  const { id } = await params;
  const { recheck } = await searchParams;
  const exp = webExperimentById(id);
  if (!exp) notFound();
  const mark = (await labMarks())[exp.id] ?? NO_MARK;
  if (mark.hidden && !isAdmin) redirect("/games/lab");
  const moduleTitles = Object.fromEntries(exp.related.map((m) => [m, moduleById(m)?.title ?? m]));
  const serverState = await loadLearnState();
  // Sources and review notes are joined in on the server and go to the browser for admins only.
  return <ExperimentView exp={exp} sources={isAdmin ? sourcesFor(exp.id) : undefined} moduleTitles={moduleTitles} serverState={serverState} save={saveLearnState} recheck={recheck === "1"} isAdmin={isAdmin} mark={isAdmin ? mark : undefined} />;
}
