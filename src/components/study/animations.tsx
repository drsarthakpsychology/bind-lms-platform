"use client";

import * as React from "react";
import type { JourneyData } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { trackLearn } from "@/lib/learn/track";
import { StepPicker, StickyPicture } from "./pacing";
import { ROUTE_NAME, journeyRoutes, journeyStops, reachOf, reachWords, type JourneyRoute } from "@/lib/study/visual-data";
import { JourneyArt } from "@/components/sketch/journey-art";

/** How a medicine travels from the mouth to a brain receptor, step by step. */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-foreground px-4 font-semibold";

/* ------------------------------------------------------------- journey */
/** Guess first: how much of the dose reaches the blood by this route. */
function Reach({ drug, route, pct }: { drug: string; route: JourneyRoute; pct: number }) {
  const [guess, setGuess] = React.useState(50);
  const [shown, setShown] = React.useState(false);
  const id = React.useId();
  const off = Math.abs(guess - pct);
  return (
    <div className="mt-3 rounded-xl border-2 border-foreground/25 p-3">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[0.95rem] font-semibold">
        <span>100 mg given. How much reaches the blood?</span>
        <span className="shrink-0 tabular-nums">{shown ? `${pct} mg` : `${guess} mg`}</span>
      </label>
      {shown ? (
        <div className="relative mt-3 h-5 overflow-hidden rounded-md border-2 border-foreground bg-card" aria-hidden>
          <div className="vibha-grow absolute inset-y-0 left-0 bg-brand" style={{ width: `${pct}%` }} />
          <div className="absolute inset-y-0 w-0 border-l-[3px] border-dashed border-foreground" style={{ left: `${Math.min(98, guess)}%` }} />
        </div>
      ) : (
        <div className="mt-1 flex items-center gap-3">
          <input id={id} type="range" min={0} max={100} step={5} value={guess} onChange={(e) => setGuess(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-[var(--brand)]" aria-valuetext={`${guess} mg`} />
          <button type="button" className={cn(btn, "shrink-0 bg-primary text-primary-foreground")} onClick={() => { setShown(true); trackLearn({ type: "widget", kind: "journey", item: "reach", ok: off <= 15 }); }}>Check</button>
        </div>
      )}
      <p className="mt-2 text-[0.92rem] leading-relaxed empty:mt-0" role="status">
        {shown ? <><span className="font-semibold">{off <= 10 ? "Very close. " : off <= 25 ? "Not far. " : "A surprise for most people. "}</span>{reachWords(drug, route, pct)}</> : null}
      </p>
    </div>
  );
}

export function Journey({ d }: { d: JourneyData }) {
  const { routes, start } = journeyRoutes(d);
  const [route, setRoute] = React.useState<JourneyRoute>(start);
  const [i, setI] = React.useState(0);
  const stages = journeyStops(d, route);
  const cur = stages[Math.min(i, stages.length - 1)];
  const reach = reachOf(d.drug, route);
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : `${d.drug} through the body`}</p>
      {routes.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Route">
          {routes.map((r) => (
            <button key={r} type="button" aria-pressed={route === r} onClick={() => { setRoute(r); setI(0); }} className={cn("min-h-11 rounded-md border-2 px-3 text-sm font-semibold", route === r ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>
              {ROUTE_NAME[r]}
            </button>
          ))}
        </div>
      ) : null}
      {reach !== null ? <Reach key={route} drug={d.drug} route={route} pct={reach} /> : null}
      <StickyPicture>
        <JourneyArt stops={stages.map((s) => s.id)} i={i} route={route} label={`${d.drug}: ${cur.name}`} className="mx-auto max-w-[28rem]" />
      </StickyPicture>
      <StepPicker steps={stages.map((s) => ({ id: s.id, name: s.name, text: <Rich text={s.text} /> }))} i={i} onPick={setI} kind="journey" label="Stages" />
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
