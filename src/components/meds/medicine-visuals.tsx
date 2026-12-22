"use client";

/**
 * The "How it works" pictures on a medicine page, all hand-drawn
 * (src/components/meds/sketch). These are used only on medicine pages; the
 * Study modules keep their own widgets unchanged.
 */
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { OnceHint } from "@/components/help/once-hint";
import type { Med } from "@/lib/meds/types";
import type { Mechanism } from "@/lib/meds/mechanisms";
import type { MedVisual } from "@/lib/meds/visuals";
import { CompareSketch } from "./sketch/compare";
import { DoseSketch } from "./sketch/curves";
import { JourneySketch } from "./sketch/journey";
import { NeuronSketch } from "./sketch/neuron";
import { PathwaysSketch } from "./sketch/pathways";
import { BrainMapSketch, HypnogramSketch, NervousSketch } from "./sketch/places";
import { MainTarget, ReceptorSketch } from "./sketch/receptor";
import { SynapseSketch } from "./sketch/synapse";
import { Figure } from "@/components/study/figures/figure";
import { Rich } from "@/components/study/rich";
import { Curve } from "@/components/study/visuals";
import { medicineDiagrams, visualDiagram, type MedDiagram } from "@/lib/meds/diagrams";

export { blocks2A, doseShapeFor, synapseActionFor } from "@/lib/meds/diagrams";

/** Nothing special on the way: the facts in a line, and the drawing only for those who want it. */
function ClosedJourney({ d, line }: { d: Extract<MedDiagram, { kind: "journey" }>; line: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="space-y-2 lg:col-span-2">
      <p className="text-[0.95rem] leading-relaxed"><Rich text={line} /></p>
      <details className="group rounded-xl border-2 border-foreground/25 bg-card" onToggle={(e) => { if (e.currentTarget.open) setOpen(true); }}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-[0.95rem] font-semibold [&::-webkit-details-marker]:hidden">
          See its journey through the body
          <ChevronRight className="size-5 shrink-0 transition-transform duration-fast group-open:rotate-90" aria-hidden />
        </summary>
        {open ? <div className="px-2 pb-2"><JourneySketch medName={d.medName} target={d.target} routes={d.routes} notes={d.notes ?? undefined} /></div> : null}
      </details>
    </div>
  );
}

/** One planned picture (src/lib/meds/diagrams.ts), drawn. */
export function MedicineDiagram({ d }: { d: MedDiagram }) {
  switch (d.kind) {
    case "note":
      return <p className="text-[0.95rem] leading-relaxed lg:col-span-2">{d.text}</p>;
    case "target":
      return <MainTarget medName={d.medName} target={d.target} action={d.action} effect={d.effect} />;
    case "receptor":
      return <ReceptorSketch medName={d.medName} receptor={d.receptor} pick={d.pick} note={d.note} />;
    case "messenger":
      return <ReceptorSketch messenger={d.messenger} receptor={d.receptor} pick="Full agonist" note={d.note} />;
    case "journey":
      return d.line ? <ClosedJourney d={d} line={d.line} /> : <JourneySketch medName={d.medName} target={d.target} routes={d.routes} notes={d.notes ?? undefined} />;
    case "synapse":
      return <SynapseSketch medName={d.medName} action={d.action} transmitter={d.transmitter} title={d.title} caption={d.caption ?? undefined} also={d.also} />;
    case "halfLife":
      return <Curve d={{ kind: "half-life", title: d.title, caption: `Half-life: ${d.hl}. ${d.meaning}`, halfLife: d.h, every: d.every }} />;
    case "dose":
      return <DoseSketch title={d.title} shape={d.shape} caption={d.caption ?? undefined} />;
    case "pathways":
      return <PathwaysSketch medName={d.medName} caption={d.caption ?? undefined} atypical={d.atypical} partial={d.partial} focus={d.focus ?? undefined} />;
    case "compare":
      return <CompareSketch title={d.title} a={d.a} b={d.b} />;
    case "neuron":
      return <NeuronSketch medName={d.medName} title={d.title} caption={d.caption ?? undefined} />;
    case "nervous":
      return <NervousSketch medName={d.medName} title={d.title} caption={d.caption ?? undefined} />;
    case "brainmap":
      return <BrainMapSketch title={d.title} focus={d.focus} notes={d.notes} caption={d.caption ?? undefined} />;
    case "hypnogram":
      return <HypnogramSketch title={d.title} caption={d.caption ?? undefined} />;
    case "figure":
      return (
        <div className="lg:col-span-2">
          <Figure d={{ id: d.id, ...(d.title ? { title: d.title } : {}) }} />
        </div>
      );
  }
}

/** One extra picture for a medicine (see src/lib/meds/visuals.ts). */
export function MedicineVisual({ v, med, atypical = false }: { v: MedVisual; med: Pick<Med, "id" | "name">; atypical?: boolean }) {
  return <MedicineDiagram d={visualDiagram(v, med, atypical)} />;
}

/** Every "how it works" picture for one medicine: its main target, the receptor (or the body's own messenger), the journey through the body, then its own pictures. */
export function MedicineSketches({ med, mech, visuals }: { med: Med; mech?: Mechanism; visuals: MedVisual[] }) {
  const plan = medicineDiagrams(med, mech, visuals);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <OnceHint id="meds-how-it-works" className="text-caption text-muted-foreground lg:col-span-2">
        Tap the buttons under a picture to change it.
      </OnceHint>
      {plan.map((d, k) => (
        <MedicineDiagram key={`${d.kind}-${k}`} d={d} />
      ))}
    </div>
  );
}
