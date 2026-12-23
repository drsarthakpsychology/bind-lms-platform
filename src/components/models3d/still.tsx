"use client";

import * as React from "react";
import { BRAIN_SPOTS } from "@/lib/models/brain-spots";
import { cn } from "@/lib/utils";

/** A picture of a 3D model, made by scripts/models/build-stills.mjs: shown while the model loads and where 3D cannot run. */
export function Still({ name, label, className }: { name: string; label: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small fixed picture from our own site
  return <img src={`/models/still-${name}.webp`} alt={label} width={720} height={name.startsWith("neuron") ? 460 : 620} loading="lazy" className={cn("mx-auto h-auto max-h-full w-full max-w-[30rem] rounded-xl object-contain dark:bg-white", className)} />;
}

/** The brain as a picture, with a numbered button on each part in play. */
export function BrainStill({ focus, pick, inside, onPick, label }: { focus: string[]; pick: string | null; inside: boolean; onPick: (id: string) => void; label: string }) {
  return (
    <div className="relative mx-auto aspect-[36/31] max-h-full w-full max-w-[30rem]" data-still={inside ? "brain-inside" : "brain-side"}>
      <Still name={inside ? "brain-inside" : "brain-side"} label={label} />
      {focus.map((id, k) => {
        const at = BRAIN_SPOTS[id];
        if (!at) return null;
        const on = id === pick;
        return (
          <button key={id} type="button" tabIndex={-1} aria-hidden onClick={() => onPick(id)} style={{ left: `${at[0]}%`, top: `${at[1]}%` }} className={cn("absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-bold", on ? "z-10 border-white bg-[#1d44d8] text-white" : "border-[#111111] bg-[#cdf24b] text-[#111111]")}>
            {k + 1}
          </button>
        );
      })}
    </div>
  );
}
