import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageFrame } from "@/components/ds";
import { Breathing, Bubbles, Grounding, Muscles, WorrySorter } from "@/components/free/calm-tools";
import { CrisisLine } from "@/components/free/free-shell";
import { CareLinks } from "@/components/free/links";
import { TestRunner } from "@/components/free/test-runner";
import free from "@/components/free/free.module.css";
import { getCalmTool } from "@/lib/free/calm";
import { getInstrument } from "@/lib/free/tests";

type Params = { params: Promise<{ id: string }> };
const TOOL = { breathing: Breathing, grounding: Grounding, muscles: Muscles, worry: WorrySorter, bubbles: Bubbles } as const;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: getCalmTool(id)?.title ?? getInstrument(id)?.short ?? "Look after yourself" };
}

/** One calm exercise or one self-check, inside Me. The tools are the public ones, with links that stay here. */
export default async function CareToolPage({ params }: Params) {
  const { id } = await params;
  const calm = getCalmTool(id);
  const check = calm ? undefined : getInstrument(id);
  if (!calm && !check) notFound();
  const Tool = calm ? TOOL[calm.id] : null;
  return (
    <PageFrame title={calm ? calm.title : check!.short} lead={calm ? calm.text : check!.measures} area="me" width="reading">
      <CareLinks>
        <div className={free.inside}>
          {Tool ? <Tool /> : <TestRunner id={check!.id} />}
          <CrisisLine />
        </div>
      </CareLinks>
    </PageFrame>
  );
}
