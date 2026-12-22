"use client";

import * as React from "react";
import type { JourneyData } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { StepPicker } from "./pacing";
import { JourneyArt } from "@/components/sketch/journey-art";

/** How a medicine travels from the mouth to a brain receptor, step by step. */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";

/* ------------------------------------------------------------- journey */
type Stage = { id: string; name: string; x: number; y: number; text: string };

export const ROUTE_STAGES: Record<NonNullable<JourneyData["route"]>, Stage[]> = {
  oral: [
    { id: "mouth", name: "Swallowed", x: 160, y: 62, text: "The tablet is swallowed. Nothing works yet: the medicine first has to reach the blood." },
    { id: "gut", name: "Gut", x: 160, y: 170, text: "The tablet dissolves and the medicine is absorbed through the wall of the small intestine. Food, gut speed and the tablet's coating change how fast this happens." },
    { id: "liver", name: "Liver (first pass)", x: 122, y: 146, text: "Blood from the gut goes to the liver first. Liver enzymes (the CYP family) break some of the medicine down before it ever reaches the body. This 'first-pass' loss is why oral doses are often higher than injected ones." },
    { id: "blood", name: "Bloodstream", x: 196, y: 126, text: "What survives travels in the blood. Much of it sticks to blood proteins; only the free part can leave the blood and act." },
    { id: "bbb", name: "Blood-brain barrier", x: 160, y: 44, text: "Brain blood vessels are tightly sealed. Only small, fat-soluble molecules (or ones carried by special transporters) get through. Medicines for the mind are designed to cross this barrier." },
    { id: "target", name: "Brain target", x: 172, y: 26, text: "" },
    { id: "out", name: "Leaves the body", x: 205, y: 165, text: "The liver changes the medicine into forms the kidneys can remove in urine. How fast this happens sets the half-life, and so how often a dose is needed." },
  ],
  iv: [
    { id: "vein", name: "Into a vein", x: 238, y: 120, text: "Given straight into a vein: no absorption step and no first-pass loss, so 100% reaches the blood at once." },
    { id: "blood", name: "Bloodstream", x: 196, y: 126, text: "It spreads round the body within a minute or two. Free (unbound) medicine can leave the blood and act." },
    { id: "bbb", name: "Blood-brain barrier", x: 160, y: 44, text: "Fat-soluble molecules cross quickly, which is why some IV medicines act within minutes." },
    { id: "target", name: "Brain target", x: 172, y: 26, text: "" },
    { id: "out", name: "Leaves the body", x: 205, y: 165, text: "Liver and kidneys clear it. The effect can be fast to start and fast to fade." },
  ],
  nasal: [
    { id: "nose", name: "Nasal spray", x: 168, y: 46, text: "Sprayed into the nose, the medicine is absorbed through the thin, blood-rich lining, skipping the gut and much of the liver's first pass." },
    { id: "blood", name: "Bloodstream", x: 196, y: 126, text: "It reaches the blood within minutes, so effects start quickly. This is why patients are observed for a while after a dose of nasal esketamine." },
    { id: "bbb", name: "Blood-brain barrier", x: 160, y: 44, text: "Small fat-soluble molecules cross into the brain quickly." },
    { id: "target", name: "Brain target", x: 172, y: 26, text: "" },
    { id: "out", name: "Leaves the body", x: 205, y: 165, text: "Cleared by the liver and kidneys." },
  ],
  depot: [
    { id: "muscle", name: "Muscle injection", x: 236, y: 160, text: "A long-acting ('depot') injection sits in the muscle as a reservoir." },
    { id: "slow", name: "Slow release", x: 214, y: 140, text: "The medicine seeps out of the muscle slowly, keeping levels steady for weeks without daily tablets. Useful when remembering tablets is hard." },
    { id: "blood", name: "Bloodstream", x: 196, y: 126, text: "Steady, low-variation levels in the blood." },
    { id: "bbb", name: "Blood-brain barrier", x: 160, y: 44, text: "It crosses into the brain like the tablet form does." },
    { id: "target", name: "Brain target", x: 172, y: 26, text: "" },
    { id: "out", name: "Leaves the body", x: 205, y: 165, text: "Because release is slow, the effect also fades slowly after the last injection." },
  ],
};

export function Journey({ d }: { d: JourneyData }) {
  const [route, setRoute] = React.useState<NonNullable<JourneyData["route"]>>(d.route ?? "oral");
  const stages = ROUTE_STAGES[route].map((s) => ({ ...s, text: d.notes?.[s.id] ?? (s.id === "target" ? `At last it reaches its target: ${d.target}. There it acts on receptors, and this is where the effect (and many side effects) begins.` : s.text) }));
  const [i, setI] = React.useState(0);
  const cur = stages[Math.min(i, stages.length - 1)];
  const routes = (d.routes ?? [route]) as NonNullable<JourneyData["route"]>[];
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : `${d.drug} through the body`}</p>
      {routes.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Route">
          {routes.map((r) => (
            <button key={r} type="button" aria-pressed={route === r} onClick={() => { setRoute(r); setI(0); }} className={cn("min-h-10 rounded-md border-2 px-3 text-sm font-semibold", route === r ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>
              {{ oral: "Tablet", iv: "Into a vein", nasal: "Nasal spray", depot: "Depot injection" }[r]}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-3">
        <JourneyArt stops={stages.map((s) => s.id)} i={i} route={route} label={`${d.drug}: ${cur.name}`} className="mx-auto max-w-[28rem]" />
      </div>
      <StepPicker steps={stages.map((s) => ({ id: s.id, name: s.name, text: <Rich text={s.text} /> }))} i={i} onPick={setI} kind="journey" label="Stages" />
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
