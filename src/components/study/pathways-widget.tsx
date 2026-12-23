"use client";

import * as React from "react";
import type { PathwaysData } from "@/lib/study/types";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { DA_PATHS, DOPAMINE_DRUGS, PATH_END, pathsLook, pathwaySay, type DopamineDrug, type PathId } from "@/lib/models/dopamine";
import { ModelView } from "@/components/models3d/model-view";
import type { BrainLook } from "@/components/models3d/core/brain-model";
import { Still } from "@/components/models3d/still";
import { DOPAMINE_3D } from "./scenes/brain-paths";
import { Rich } from "./rich";

/** The four paths inside the clear 3D brain, with the flow along each and a bar where a medicine lowers it. */
export function PathwaysPicture({ pick, drug, onPick, className }: { pick: PathId; drug: DopamineDrug; onPick?: (id: PathId) => void; className?: string }) {
  const look = React.useMemo<BrainLook>(() => pathsLook(pick, drug, DOPAMINE_3D), [pick, drug]);
  const name = DA_PATHS.find((p) => p.id === pick)!.name;
  return (
    <ModelView kind="brain" state={look} onPick={(id) => { if (id && DA_PATHS.some((p) => p.id === id)) onPick?.(id as PathId); }} className={className} label={`A see-through brain, front to the left, with the four dopamine paths. ${name} is picked and ends in the ${PATH_END[pick]}.`}
      flat={<Still name={`path-${pick}`} label={`${name} path, ending in the ${PATH_END[pick]}`} />} />
  );
}

export function Pathways({ d }: { d: PathwaysData }) {
  const [drug, setDrug] = React.useState<DopamineDrug>("none");
  const [pick, setPick] = React.useState<PathId>("mesolimbic");
  const [guess, setGuess] = React.useState<PathId | null>(null);
  const sel = DA_PATHS.find((p) => p.id === pick)!;
  const [ask, setAsk] = React.useState(true);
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
      {ask ? (
        <div className="mt-3 rounded-xl border-2 border-foreground p-3">
          <p className="font-semibold">Haloperidol blocks D2 in all four paths. Which path gives stiffness and tremor?</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DA_PATHS.map((p) => (
              <button key={p.id} type="button" className="min-h-11 rounded-md border-2 border-foreground/30 bg-card px-2.5 text-sm font-semibold" onClick={() => { setAsk(false); setGuess(p.id); setDrug("d2"); setPick("nigrostriatal"); trackLearn({ type: "widget", kind: "pathways", ok: p.id === "nigrostriatal", item: p.id }); }}>{p.name}</button>
            ))}
          </div>
          <button type="button" className="mt-1 min-h-11 text-sm font-semibold text-link underline underline-offset-4" onClick={() => setAsk(false)}>Choose a medicine myself</button>
        </div>
      ) : (
        <>
          {guess === null ? null : <p className="mt-3 font-semibold" role="status">{right ? "Yes, nigrostriatal." : "Not quite: it is the nigrostriatal path."} It ends in the striatum, which runs smooth movement.</p>}
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-semibold">
            {guess === null ? "Choose a medicine" : "Now try another medicine"}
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
