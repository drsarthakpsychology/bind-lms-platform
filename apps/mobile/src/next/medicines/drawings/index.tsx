import * as React from "react";

import { Card, Stack, T } from "@/next/kit";
import type { MedDiagram } from "@/practise/contract";
import { BrainMap, Neuron, Nervous, Pathways, StudyFigure } from "./body";
import { DoseCurve, HalfLife, Night, ReceptorScale } from "./curves";
import { Drawing, Rich } from "./frame";
import { Synapse } from "./synapse";

export { Rich } from "./frame";

/** The pictures of "How it works", in the server's order. A kind this build does not know is left out, never guessed. */
function One({ d }: { d: MedDiagram }) {
  switch (d.kind) {
    case "note":
      return <T v="read">{d.text}</T>;
    case "target":
      return (
        <Card gap={6}>
          <T v="h3">{d.target}</T>
          <T v="read">{`${d.action}. ${d.effect}.`}</T>
        </Card>
      );
    case "receptor":
      return <ReceptorScale who={d.medName} receptor={d.receptor} pick={d.pick} note={d.note} />;
    case "messenger":
      return <ReceptorScale who={`${d.messenger}, the body’s own messenger,`} receptor={d.receptor} pick="Full agonist" note={d.note} />;
    case "synapse":
      return <Synapse {...d} />;
    case "halfLife":
      return <HalfLife d={d} />;
    case "dose":
      return <DoseCurve title={d.title} shape={d.shape} caption={d.caption} />;
    case "pathways":
      return <Pathways d={d} />;
    case "brainmap":
      return <BrainMap d={d} />;
    case "neuron":
      return <Neuron title={d.title} caption={d.caption} />;
    case "nervous":
      return <Nervous title={d.title} caption={d.caption} />;
    case "hypnogram":
      return <Night d={d} />;
    case "figure":
      return <StudyFigure id={d.id} title={d.title} />;
    case "journey":
      return d.line ? <Rich v="read">{d.line}</Rich> : null;
    case "compare":
      return (
        <Drawing title={d.title}>
          {[d.a, d.b].map((s) => (
            <Stack key={s.label} gap={4}>
              <T v="bold">{s.label}</T>
              {s.points.map((p) => (
                <T key={p}>{p}</T>
              ))}
              <T v="small">{s.summary}</T>
            </Stack>
          ))}
        </Drawing>
      );
    default:
      return null;
  }
}
export function Drawings({ list }: { list: MedDiagram[] }) {
  return list.length ? (
    <Stack gap={14}>
      {list.map((d, i) => (
        <One key={`${d.kind}-${i}`} d={d} />
      ))}
    </Stack>
  ) : null;
}
