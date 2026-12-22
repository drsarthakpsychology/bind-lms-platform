"use client";

import * as React from "react";
import type { PathwaysData } from "@/lib/study/types";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { DOPAMINE_DRUGS, DOPAMINE_SAY, PATH_END, dopamineFlow, type DopamineDrug, type PathId } from "@/lib/models/dopamine";
import { ModelView } from "@/components/models3d/model-view";
import type { BrainLook } from "@/components/models3d/core/brain-model";
import { PathwaysArt } from "@/components/sketch/pathways-art";
import { DOPAMINE_3D } from "./scenes/brain-paths";
import { Rich } from "./rich";

export const DA_PATHS = [
  { id: "mesolimbic", name: "Mesolimbic", role: "reward and motivation; too active in psychosis", blocked: "Hallucinations and delusions ease. This is the effect you want.", rescued: "Still blocked enough: hallucinations and delusions stay controlled.", partial: "Where dopamine is too high, the partial agonist takes its place and gives a smaller signal: hallucinations and delusions ease." },
  { id: "mesocortical", name: "Mesocortical", role: "thinking, planning and drive; thought to be too quiet when drive and thinking are poor", blocked: "Can worsen low drive, flat mood and slowed thinking.", rescued: "One explanation: blocking serotonin 2A lets a little more dopamine through here, so drive and mood suffer less.", partial: "Where dopamine is low, the partial agonist keeps some signal going, so drive is less likely to worsen." },
  { id: "nigrostriatal", name: "Nigrostriatal", role: "smooth movement", blocked: "Movement side effects: stiffness, tremor, restlessness (akathisia), and later tardive dyskinesia.", rescued: "Less blocked in practice: fewer movement side effects.", partial: "Partly switched on, not blocked: stiffness is uncommon, but restlessness (akathisia) is common." },
  { id: "tuberoinfundibular", name: "Tuberoinfundibular", role: "dopamine here keeps prolactin low", blocked: "Prolactin rises: breast changes, missed periods, sexual problems.", rescued: "Prolactin usually rises less, but risperidone is an exception and raises it a lot.", partial: "Enough signal stays to keep prolactin low; prolactin often falls." },
] as const;

export function pathwaySay(path: PathId, drug: DopamineDrug): string {
  const p = DA_PATHS.find((x) => x.id === path)!;
  if (drug === "none") return "Dopamine flows as usual.";
  if (drug === "d2") return p.blocked;
  if (drug === "d2-2a") return p.rescued;
  if (drug === "partial") return p.partial;
  return DOPAMINE_SAY[path][drug];
}

/** The four paths inside the clear 3D brain, with the flow along each and a bar where a medicine lowers it. */
export function PathwaysPicture({ pick, drug, onPick, className }: { pick: PathId; drug: DopamineDrug; onPick?: (id: PathId) => void; className?: string }) {
  const look = React.useMemo<BrainLook>(() => ({
    focus: ["accumbens", "basal-ganglia", "vta", "nigra", "hypothalamus", "pituitary"],
    pick: null,
    view: "inside",
    clear: true,
    tracts: DA_PATHS.map((p) => {
      const flow = dopamineFlow(p.id, drug);
      return { id: p.id, pts: DOPAMINE_3D[p.id], on: p.id === pick, color: p.id === pick ? "#1d44d8" : "#55618f", flow, bar: flow < 0.3 ? "#c4271b" : flow < 0.9 ? "#e39a2f" : undefined, name: p.id === pick ? PATH_END[p.id] : undefined };
    }),
  }), [pick, drug]);
  const name = DA_PATHS.find((p) => p.id === pick)!.name;
  return (
    <ModelView kind="brain" state={look} onPick={(id) => { if (id && DA_PATHS.some((p) => p.id === id)) onPick?.(id as PathId); }} className={className} label={`A see-through brain, front to the left, with the four dopamine paths. ${name} is picked and ends in the ${PATH_END[pick]}.`}
      flat={<PathwaysArt pick={pick} flow={(id) => Math.min(1, dopamineFlow(id, drug))} block={drug === "partial" ? "partial" : drug === "none" || drug === "stimulant" || drug === "muscarinic" ? "none" : drug} label={`Brain cut down the middle, front to the left, with the four dopamine pathways; ${name} picked`} className="mx-auto max-w-[30rem]" />} />
  );
}

export function Pathways({ d }: { d: PathwaysData }) {
  const [drug, setDrug] = React.useState<DopamineDrug>("none");
  const [pick, setPick] = React.useState<PathId>("mesolimbic");
  const [guess, setGuess] = React.useState<PathId | null>(null);
  const sel = DA_PATHS.find((p) => p.id === pick)!;
  const right = guess === "nigrostriatal";
  return (
    <figure className="rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]">
      <p className="text-xs font-semibold tracking-wide uppercase text-link">{d.title ? <Rich text={d.title} /> : "The four dopamine pathways"}</p>
      <div className="mt-3"><PathwaysPicture pick={pick} drug={drug} onPick={setPick} /></div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Pathway">
        {DA_PATHS.map((p) => (
          <button key={p.id} type="button" aria-pressed={pick === p.id} onClick={() => setPick(p.id)} className={cn("min-h-11 rounded-md border-2 px-2.5 text-sm font-semibold", pick === p.id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>{p.name}</button>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status" aria-live="polite">
        <span className="font-semibold">{sel.name}: </span>{sel.role}.{" "}
        {drug === "none" ? null : <span className="font-semibold">{pathwaySay(pick, drug)}</span>}
      </p>
      {guess === null ? (
        <div className="mt-3 rounded-xl border-2 border-foreground p-3">
          <p className="font-semibold">Haloperidol blocks D2 in all four paths. Which path gives stiffness and tremor?</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DA_PATHS.map((p) => (
              <button key={p.id} type="button" className="min-h-11 rounded-md border-2 border-foreground/30 bg-card px-2.5 text-sm font-semibold" onClick={() => { setGuess(p.id); setDrug("d2"); setPick("nigrostriatal"); trackLearn({ type: "widget", kind: "pathways", ok: p.id === "nigrostriatal", item: p.id }); }}>{p.name}</button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="mt-3 font-semibold" role="status">{right ? "Yes, nigrostriatal." : "Not quite: it is the nigrostriatal path."} It ends in the striatum, which runs smooth movement.</p>
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-semibold">
            Now try another medicine
            <select value={drug} onChange={(e) => setDrug(e.target.value as DopamineDrug)} className="min-h-11 w-full rounded-md border-2 border-foreground bg-card px-3 text-base">
              {DOPAMINE_DRUGS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        </>
      )}
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
