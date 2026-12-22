"use client";

import * as React from "react";
import { RotateCcw, Zap } from "lucide-react";
import type { JourneyData, NeuronData, PathwaysData, ReceptorData } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { trackLearn } from "@/lib/learn/track";
import { StepPicker, StickyPicture } from "./pacing";
import { ROUTE_NAME, journeyRoutes, journeyStops, reachOf, reachWords, type JourneyRoute } from "@/lib/study/visual-data";
import { C, Callout, E, L, Label, P, R, Sheet } from "@/components/sketch/ink";
import { JourneyArt } from "@/components/sketch/journey-art";
import { PathwaysArt, type PathId } from "@/components/sketch/pathways-art";
import { ReceptorArt } from "@/components/sketch/receptor-art";

/**
 * Animated explainers: how a medicine travels from the mouth to a brain
 * receptor, how a neuron fires, what blocking dopamine does in each pathway,
 * and how agonists, antagonists and inverse agonists differ at a receptor.
 * Everything animates with transform/opacity (smooth on low-end phones),
 * stops under reduce-motion, and every state is also described in words.
 */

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

/* --------------------------------------------------------------- neuron */
/** The neuron: dendrites, cell body, an axon (with or without myelin) and its endings. A fired signal runs along the axon. */
function NeuronArt({ myelin, shot, label: aria }: { myelin: boolean; shot: number; label: string }) {
  return (
    <Sheet name="neuron" w={380} h={168} label={aria} className="mx-auto max-w-[32rem]">
      <P k="n-dend" d="M60 74 L30 48 M30 48 L14 52 M30 48 L26 30 M56 104 L24 118 M24 118 L12 112 M24 118 L22 134 M52 66 L48 38" sw={1.8} single />
      <E k="n-soma" cx={70} cy={88} w={52} h={46} sw={2.2} fill={C.wash} fillStyle="solid" />
      <E k="n-nuc" cx={68} cy={88} w={16} h={14} sw={1.4} fill={C.blue} gap={3} />
      <L k="n-axon" x1={94} y1={88} x2={318} y2={88} sw={2.4} />
      {myelin ? [116, 160, 204, 248, 292].map((x) => <R key={x} k={`n-my${x}`} x={x} y={79} w={30} h={18} sw={1.6} fill={C.paper} fillStyle="solid" />) : null}
      <P k="n-term" d="M318 88 L344 68 M318 88 L350 88 M318 88 L344 110" sw={1.8} single />
      {[[348, 66], [354, 88], [348, 112]].map(([x, y]) => <E key={y} k={`n-bout${y}`} cx={x} cy={y} w={11} h={11} sw={1.4} fill={C.lime} fillStyle="solid" />)}
      {shot > 0 ? <circle key={`${shot}-${myelin}`} cx={100} cy={88} r={7} fill={C.lime} stroke={C.ink} strokeWidth={1.6} className={myelin ? "vibha-ap-jump" : "vibha-ap-slide"} /> : null}
      <Callout k="n-l-soma" x={96} y={30} lines={["cell body"]} to={[84, 68]} size={14} />
      <Callout k="n-l-axon" x={200} y={30} lines={[myelin ? "myelin" : "axon"]} to={myelin ? [212, 78] : [206, 87]} size={14} />
      <Label x={10} y={158} size={14} bold={false}>{myelin ? "myelin: the signal jumps from gap to gap" : "no myelin: the signal creeps along"}</Label>
    </Sheet>
  );
}
const AP_TRACE: [number, number][] = [[0, -70], [8, -70], [10, -55], [13, 35], [16, 30], [20, -60], [24, -82], [32, -74], [40, -70]];

export function Neuron({ d }: { d: NeuronData }) {
  const [myelin, setMyelin] = React.useState(d.myelinated ?? true);
  const [strength, setStrength] = React.useState(70);
  const [shot, setShot] = React.useState(0);
  const fires = strength >= 50;
  const X = (t: number) => 56 + (t / 40) * 134;
  const Y = (mv: number) => 14 + ((40 - mv) / 130) * 86;
  const trace = fires ? AP_TRACE : ([[0, -70], [8, -70], [10, -62], [14, -68], [40, -70]] as [number, number][]);
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : "How a neuron fires"}</p>
      <div className="mt-3">
        <NeuronArt myelin={myelin} shot={fires ? shot : 0} label={fires ? "The signal travels down the axon" : "Too weak: no signal"} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          <span className="flex justify-between"><span>Stimulus strength</span><span className="tabular-nums">{strength < 50 ? "below threshold" : "above threshold"}</span></span>
          <input type="range" min={0} max={100} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="h-8 w-full accent-[var(--brand)]" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={cn(btn, "bg-primary text-primary-foreground")} onClick={() => { setShot((s) => s + 1); trackLearn({ type: "widget", kind: "neuron", ok: true }); }}><Zap className="size-4" aria-hidden /> Fire</button>
          <button type="button" aria-pressed={myelin} className={cn(btn, myelin ? "bg-foreground text-background" : "bg-card")} onClick={() => setMyelin(!myelin)}>{myelin ? "Myelin on" : "Myelin off"}</button>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[10rem_1fr] sm:items-center">
        <Sheet name="neuron-trace" w={200} h={124} label="Membrane voltage over time" className="mx-auto max-w-[16rem]">
          <L k="thr" x1={10} x2={190} y1={Y(-55)} y2={Y(-55)} stroke={C.red} sw={1.4} single dash="5 4" />
          <Label x={190} y={Y(-55) - 6} size={13} anchor="end" color={C.red}>threshold</Label>
          <P k={`trace-${shot}-${fires}`} d={trace.map(([t, v], k) => `${k ? "L" : "M"}${X(t)} ${Y(v)}`).join(" ")} stroke={C.blue} sw={2.2} single rough={0.4} />
          <Label x={6} y={Y(30) + 4} size={12} bold={false}>+30 mV</Label>
          <Label x={6} y={Y(-70) + 16} size={12} bold={false}>{"\u221270 mV"}</Label>
        </Sheet>
        <p className="text-[0.95rem] leading-relaxed" role="status">
          {shot === 0
            ? ""
            : fires
              ? <>Threshold reached, so it is all or none: sodium rushes in (the spike up), then potassium flows out (the fall and a brief dip below resting). {myelin ? "With myelin the signal leaps from gap to gap, many times faster." : "Without myelin it travels slowly; this is part of what goes wrong in multiple sclerosis."} At the end, the terminal releases its messengers.</>
              : "Below threshold: a small blip that fades. No action potential, and nothing is released. A neuron never fires 'a little'; it fires fully or not at all."}
        </p>
      </div>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------- pathways */
export const DA_PATHS = [
  { id: "mesolimbic", name: "Mesolimbic", from: [150, 112], to: [118, 92], via: [136, 96], role: "reward and motivation; overactive in psychosis (hallucinations, delusions)", blocked: "Positive symptoms ease. This is the effect you want.", rescued: "Still blocked enough: positive symptoms stay controlled.", partial: "Where dopamine is too high, the partial agonist takes its place and gives a smaller signal: positive symptoms ease." },
  { id: "mesocortical", name: "Mesocortical", from: [150, 112], to: [70, 60], via: [110, 70], role: "thinking, planning and drive; underactive in negative and cognitive symptoms", blocked: "Can worsen apathy, flat mood and slowed thinking.", rescued: "One explanation: serotonin 2A block lets a little more dopamine through here, so negative symptoms worsen less.", partial: "Where dopamine is low, the partial agonist keeps some signal going, so negative symptoms are less likely to worsen." },
  { id: "nigrostriatal", name: "Nigrostriatal", from: [158, 108], to: [124, 74], via: [146, 86], role: "movement control", blocked: "Movement side effects: stiffness, tremor, restlessness (akathisia), and later tardive dyskinesia.", rescued: "Less blocked in practice: fewer movement side effects.", partial: "Partly switched on rather than blocked: stiffness is uncommon, but restlessness (akathisia) is common." },
  { id: "tuberoinfundibular", name: "Tuberoinfundibular", from: [130, 104], to: [132, 122], via: [128, 114], role: "dopamine here keeps prolactin low", blocked: "Prolactin rises: breast changes, missed periods, sexual problems.", rescued: "Prolactin rise is usually smaller (with exceptions such as risperidone).", partial: "Enough signal stays to keep prolactin low; prolactin often falls." },
] as const;

export function Pathways({ d }: { d: PathwaysData }) {
  const [blocker, setBlocker] = React.useState(false);
  const [atypical, setAtypical] = React.useState(false);
  const [pick, setPick] = React.useState<string>(DA_PATHS[0].id);
  const sel = DA_PATHS.find((p) => p.id === pick)!;
  const flowFor = (id: string) => (!blocker ? 1 : atypical && (id === "mesocortical" || id === "nigrostriatal" || id === "tuberoinfundibular") ? 0.6 : 0.2);
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : "The four dopamine pathways"}</p>
      <div className="mt-3">
        <PathwaysArt pick={pick as PathId} flow={flowFor} block={!blocker ? "none" : atypical ? "d2-2a" : "d2"} label={`Brain cut down the middle, front to the left, with the four dopamine pathways; ${sel.name} picked`} className="mx-auto max-w-[30rem]" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {DA_PATHS.map((p) => (
          <button key={p.id} type="button" aria-pressed={pick === p.id} onClick={() => setPick(p.id)} className={cn("min-h-10 rounded-md border-2 px-2.5 text-sm font-semibold", pick === p.id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>{p.name}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={blocker} className={cn(btn, blocker ? "bg-foreground text-background" : "bg-primary text-primary-foreground")} onClick={() => { setBlocker(!blocker); if (blocker) setAtypical(false); trackLearn({ type: "widget", kind: "pathways" }); }}>
          {blocker ? "Remove the D2 blocker" : "Add a D2 blocker (antipsychotic)"}
        </button>
        {blocker ? (
          <button type="button" aria-pressed={atypical} className={cn(btn, atypical ? "bg-foreground text-background" : "bg-card")} onClick={() => setAtypical(!atypical)}>
            {atypical ? "Serotonin 2A block on" : "Add serotonin 2A block (second generation)"}
          </button>
        ) : null}
      </div>
      <p className="vibha-pop mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" key={`${pick}-${blocker}-${atypical}`} role="status" aria-live="polite">
        <span className="font-semibold">{sel.name}: </span>{sel.role}.{" "}
        {blocker ? <span className="font-semibold">{atypical ? sel.rescued : sel.blocked}</span> : "Dopamine flows normally."}
      </p>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------- receptor */
const LIGANDS = [
  { id: "none", name: "Nothing bound", signal: 0.15, shape: "", text: "Many receptors give a small background signal on their own (constitutive activity)." },
  { id: "full", name: "Full agonist", signal: 1, shape: "fill-[var(--primary)]", text: "Fits and switches the receptor fully on: maximum signal. The body's own neurotransmitter usually acts like this." },
  { id: "partial", name: "Partial agonist", signal: 0.5, shape: "fill-[var(--status-info-bg)]", text: "Fits but only half-switches the receptor on. When the natural messenger is low it raises the signal; when it is high it competes and lowers it. Aripiprazole works this way at dopamine D2 receptors." },
  { id: "antagonist", name: "Antagonist", signal: 0.15, shape: "fill-foreground/40", text: "Sits in the slot without switching anything on, and blocks the natural messenger from getting in. The signal stays at background." },
  { id: "inverse", name: "Inverse agonist", signal: 0, shape: "fill-[var(--destructive)]/60", text: "Binds and pushes the receptor below its background level: the signal falls under baseline. Some antihistamines and pimavanserin act like this." },
] as const;

export function Receptor({ d }: { d: ReceptorData }) {
  const [pick, setPick] = React.useState<(typeof LIGANDS)[number]["id"]>("none");
  const L = LIGANDS.find((x) => x.id === pick)!;
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : `What binds to the ${d.receptor ?? "receptor"}?`}</p>
      <div className="mt-3">
        <ReceptorArt id={pick} receptor={d.receptor ?? "receptor"} label={`${L.name} at the ${d.receptor ?? "receptor"}: signal ${Math.round(L.signal * 100)}%`} className="mx-auto max-w-[28rem]" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {LIGANDS.map((x) => (
          <button key={x.id} type="button" aria-pressed={pick === x.id} onClick={() => { setPick(x.id); trackLearn({ type: "widget", kind: "receptor", prompt: x.id }); }} className={cn("min-h-10 rounded-md border-2 px-2.5 text-sm font-semibold", pick === x.id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>{x.name}</button>
        ))}
      </div>
      <p className="vibha-pop mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" key={pick} role="status" aria-live="polite">
        <span className="font-semibold">{L.name}: </span>{L.text} <span className="text-muted-foreground">Dashed line on the meter: background level.</span>
      </p>
      <button type="button" className={cn(btn, "mt-2 bg-card")} onClick={() => setPick("none")}><RotateCcw className="size-4" aria-hidden /> Empty the receptor</button>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
