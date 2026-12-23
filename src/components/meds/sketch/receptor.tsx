"use client";

import { Fact, Figure } from "@/components/sketch/ink";
import { ReceptorExplorer } from "@/components/study/receptor-widget";

export type { LigandId } from "@/lib/models/receptors";
import { isReceptor, type LigandId } from "@/lib/models/receptors";

const PICK: Record<string, LigandId> = { "Full agonist": "full", "Partial agonist": "partial", Antagonist: "antagonist", "Inverse agonist": "inverse" };

/**
 * The receptor explainer. With `medName` the medicine itself binds the receptor and the
 * picture starts on what the medicine does there. With `messenger` the medicine does not
 * bind it: the picture shows the body's own messenger, and the medicine's name appears
 * nowhere on it.
 */
export function ReceptorSketch({ medName, messenger, receptor, pick, note }: { medName?: string; messenger?: string; receptor: string; pick: string; note: string }) {
  const title = messenger ? `${messenger}, the body's own messenger, at the ${receptor} receptor` : `${medName} at the ${receptor} receptor`;
  const id = PICK[pick] ?? "antagonist";
  return (
    <Figure title={title}>
      {/* pumps, enzymes and glands are not receptors: words only, no wrong picture */}
      {isReceptor(receptor) ? <ReceptorExplorer receptor={receptor} own={messenger || !medName ? undefined : { id, name: medName.toLowerCase() }} /> : null}
      {note ? <Fact>{note}</Fact> : null}
    </Figure>
  );
}

/** What the medicine itself does at its main target, in one box (always shown first). */
export function MainTarget({ medName, target, action, effect }: { medName: string; target: string; action: string; effect: string }) {
  return (
    <div className="rounded-lg border-2 border-foreground/80 bg-card p-4 lg:col-span-2" data-testid="med-main-target">
      <p className="text-caption font-semibold uppercase tracking-wide text-muted-foreground">Main target</p>
      <p className="mt-1 text-[1.0625rem] font-bold">{target}</p>
      <p className="mt-1 text-[0.95rem]">
        <span className="font-semibold">What {medName.toLowerCase()} does there: </span>
        {action.charAt(0).toLowerCase() + action.slice(1)}.
      </p>
      <p className="mt-1 text-[0.95rem] text-muted-foreground">{effect}.</p>
    </div>
  );
}
