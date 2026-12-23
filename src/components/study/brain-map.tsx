"use client";

import * as React from "react";
import type { BrainMapData } from "@/lib/study/types";
import { BRAIN_PART, bestView, isDeep, partName, partsInPlay } from "@/lib/models/brain-parts";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { BrainStill } from "@/components/models3d/still";
import { ModelView, ViewRow } from "@/components/models3d/model-view";
import type { BrainLook, BrainViewId, RegionId } from "@/components/models3d/core/brain-model";
import { Rich } from "./rich";

const VIEWS: { id: BrainViewId; name: string }[] = [
  { id: "side", name: "Side" },
  { id: "inside", name: "Inside" },
  { id: "middle", name: "Cut in half" },
  { id: "below", name: "Below" },
];

/**
 * The brain with the parts a lesson talks about. Tap a part or its name: the
 * brain turns to show it, and the words below say what it does and what goes
 * wrong when it is hurt.
 */
export function BrainMap({ d }: { d: BrainMapData }) {
  const focus = React.useMemo<string[]>(() => partsInPlay(d), [d]);
  const [pick, setPick] = React.useState<string | null>(focus[0] ?? null);
  const [view, setView] = React.useState<BrainViewId>(bestView(focus[0] ?? null));
  const [hurt, setHurt] = React.useState(false);
  const name = pick ? partName(pick) : null;
  const choose = React.useCallback((id: string | null) => {
    if (!id || !focus.includes(id)) return;
    setPick(id);
    setView((v) => (isDeep(id) ? (v === "inside" || v === "middle" ? v : "inside") : v === "inside" ? bestView(id) : v));
    trackLearn({ type: "widget", kind: "brainmap", item: id });
  }, [focus]);
  const look = React.useMemo<BrainLook>(() => ({ focus: focus as RegionId[], pick: pick as RegionId | null, view, marks: focus.length > 1, name: name ?? undefined }), [focus, pick, view, name]);
  const wrong = pick ? BRAIN_PART[pick as RegionId]?.hurt : undefined;
  return (
    <figure className="rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]">
      <p className="text-xs font-semibold tracking-wide uppercase text-link">{d.title ? <Rich text={d.title} /> : "The brain"}</p>
      <div className="mt-3">
        <ModelView kind="brain" state={look} onPick={choose} label={`The brain in 3D${name ? `, ${name} picked` : ""}.`} flat={<BrainStill focus={focus} pick={pick} inside={view === "inside" || view === "middle"} onPick={choose} label={`The brain from the left side${name ? `, ${name} picked` : ""}`} />}>
          <ViewRow views={VIEWS} value={view} onChange={setView} />
        </ModelView>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Brain parts">
        {focus.map((id, k) => (
            <button key={id} type="button" onClick={() => choose(id)} aria-pressed={pick === id} className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 px-2.5 py-1 text-sm font-semibold", pick === id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>
              <span className="tabular-nums opacity-70" aria-hidden>{k + 1}</span> {partName(id)}
            </button>
        ))}
      </div>
      <div className="mt-3 min-h-[3.5rem] rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status" aria-live="polite">
        {pick ? (
          <div className="vibha-pop" key={pick}>
            <p><span className="font-semibold">{name}{isDeep(pick) ? " (deep inside)" : ""}: </span>{d.notes?.[pick] ? <Rich text={d.notes[pick]} /> : null}</p>
            {wrong && hurt ? <p className="mt-1.5"><span className="font-semibold">If it is hurt: </span>{wrong}</p> : null}
          </div>
        ) : null}
        {wrong ? (
          <button type="button" aria-expanded={hurt} onClick={() => setHurt(!hurt)} className="mt-1 min-h-11 text-sm font-semibold text-link underline underline-offset-4">
            {hurt ? "Hide what goes wrong" : "What if it is hurt?"}
          </button>
        ) : null}
      </div>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
