"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReleaseData, SynapseData } from "@/lib/study/types";
import { hasMao, synapseDrugs } from "@/lib/models/synapse-drugs";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { Arrow, C, E, Label, P, R, Sheet } from "@/components/sketch/ink";
import { ModelView } from "@/components/models3d/model-view";
import type { SynapseDrug, SynapseState, SynapseStep } from "@/components/models3d/core/synapse-model";
import { Rich } from "./rich";

/**
 * The synapse, step by step, and what a medicine changes in it. One 3D
 * synapse serves every page; the drawing below stands in where 3D cannot run.
 */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";
const pill = (on: boolean) => cn("min-h-11 rounded-md border-2 px-3 text-left text-sm font-semibold", on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card");

const STEPS: { id: SynapseStep; name: string; text: (tx: string) => string }[] = [
  { id: "signal", name: "Signal arrives", text: (tx) => `An electrical signal runs down to the nerve ending. The ${tx} waits there, packed in tiny bubbles called vesicles.` },
  { id: "calcium", name: "Calcium enters", text: () => "The signal opens calcium channels. Calcium flows in. This is the trigger for release." },
  { id: "release", name: "Release", text: (tx) => `Calcium makes the vesicles open into the gap (the synapse) and spill their ${tx}.` },
  { id: "bind", name: "Binding", text: (tx) => `The ${tx} drifts across and fits into receptors on the next cell, like a key in a lock. The next cell gets the message.` },
  { id: "reuptake", name: "Clearing up", text: (tx) => (/acetylcholine/i.test(tx) ? "An enzyme in the gap (acetylcholinesterase) splits the acetylcholine, and the ending takes the pieces back. The message ends." : `The ${tx} lets go. Pumps pull most of it back into the ending, and the message ends.`) },
  { id: "breakdown", name: "Reuse", text: (tx) => (hasMao(tx) ? `Inside, the MAO enzyme breaks some ${tx} down. The rest is packed into vesicles again.` : `The ${tx} is packed into vesicles again, ready for the next signal.`) },
];

/* ------------------------------------------------------- the flat drawing */
type Drug = SynapseDrug;
const VES = [[110, 42], [160, 36], [210, 42]];
const RECEPTORS = [116, 160, 204];
const TRANSPORTER = 250;

/** Where molecule m sits, given the step and the drug. */
function molPos(m: number, step: number, drug: Drug): { x: number; y: number; o: number; s: number } {
  const [vx, vy] = VES[m % 3];
  const inVes = { x: vx + (m < 3 ? -4 : 4), y: vy + (m < 3 ? -3 : 4), o: 1, s: 1 };
  const cleft = { x: 112 + m * 18, y: 100 + (m % 2) * 6, o: 1, s: 1 };
  const bound = m < 3 ? { x: RECEPTORS[m], y: 113, o: 1, s: 1 } : cleft;
  if (drug === "botox" && step >= 2) return inVes;
  if (drug === "amph" && step >= 1) {
    if (step === 1 || step === 2) return m < 3 ? inVes : { x: TRANSPORTER - 4 - (m - 3) * 16, y: 98 + (m % 2) * 6, o: 1, s: 1 };
    return step === 3 ? bound : { ...cleft, x: cleft.x + 10 };
  }
  if (step < 2) return inVes;
  if (step === 2) return cleft;
  if (step === 3) return drug === "antag" ? { ...cleft, y: 96 } : bound;
  if (drug === "antag") return { ...cleft, y: 96 };
  if (drug === "ssri") return step === 4 ? cleft : bound;
  // reuptake through the transporter
  if (step === 4) return m < 4 ? { x: TRANSPORTER - 8 + (m % 2) * 12, y: 58 + Math.floor(m / 2) * 10, o: 1, s: 1 } : cleft;
  // breakdown: MAO breaks two, the rest go back into a vesicle
  if (drug !== "maoi" && (m === 1 || m === 4)) return { x: m === 1 ? 256 : 266, y: 50, o: 0.6, s: 0.5 };
  return inVes;
}


export function SynapseDrawing({ step, drug, label }: { step: number; drug: Drug; label: string }) {
  const signal = messageOf(STEPS[step].id, drug);
  const fused = drug !== "botox" && drug !== "amph" && step >= 2 && step <= 4;
  return (
    <Sheet name="release" w={320} h={200} label={label} className="mx-auto w-full max-w-[32rem]">
      {/* axon and terminal */}
      <R k="rel-axon" x={146} y={0} w={28} h={16} sw={2} fill={C.wash} fillStyle="solid" />
      <P k="rel-term" d="M60 14 H260 Q280 14 280 34 V82 H40 V34 Q40 14 60 14 Z" sw={2} fill={C.wash} fillStyle="solid" />
      <Label x={42} y={11} size={12}>nerve ending</Label>
      {/* action potential */}
      <circle cx="160" cy="6" r="5" fill={C.lime} stroke={C.ink} strokeWidth={1.5} style={{ opacity: step === 0 ? 1 : 0, transform: step === 0 ? "translateY(10px)" : "none", transition: "transform 900ms var(--ease-out-expo), opacity 300ms" }} />
      {/* calcium channels */}
      {[70, 190].map((x) => (
        <R key={x} k={`rel-ca-${x}-${step >= 1}`} x={x - 6} y={76} w={12} h={12} sw={1.5} fill={step >= 1 ? C.lime : C.paper} fillStyle="solid" />
      ))}
      {step === 1 ? [70, 190].map((x) => <Label key={x} x={x} y={70} size={12} anchor="middle" color={C.blue}>Ca</Label>) : null}
      <Label x={58} y={104} size={12} bold={false}>calcium channel</Label>
      {/* vesicles */}
      {VES.map(([x, y], k) => (
        <g key={k} style={{ transform: fused ? `translateY(${78 - y - 10}px) scale(0.6)` : "none", transformBox: "fill-box", transformOrigin: "center", opacity: fused ? 0.35 : 1, transition: "transform 700ms var(--ease-out-expo), opacity 500ms" }}>
          <E k={`rel-ves-${k}`} cx={x} cy={y} w={26} h={26} sw={1.5} fill={C.paper} fillStyle="solid" />
        </g>
      ))}
      {drug === "botox" && step >= 2 ? <Label x={160} y={68} size={12} anchor="middle" color={C.red}>vesicles cannot fuse</Label> : null}
      {/* MAO enzyme */}
      <P k="rel-mao" d="M262 36 L271 31 A10 10 0 1 0 271 41 Z" sw={1.5} fill={C.soft} fillStyle="solid" />
      <Label x={262} y={60} size={12} anchor="middle">MAO</Label>
      {drug === "maoi" ? <P k="rel-mao-x" d="M254 28 l16 16 M270 28 l-16 16" stroke={C.red} sw={2.4} single /> : null}
      {/* transporter */}
      <R k="rel-tr" x={TRANSPORTER - 9} y={74} w={18} h={16} sw={1.5} fill={C.soft} fillStyle="solid" />
      <Arrow k={`rel-tr-dir-${drug === "amph"}`} from={drug === "amph" ? [TRANSPORTER, 60] : [TRANSPORTER, 96]} to={drug === "amph" ? [TRANSPORTER, 96] : [TRANSPORTER, 60]} sw={1.4} />
      <Label x={318} y={106} size={11} anchor="end" bold={false}>transporter</Label>
      {drug === "ssri" ? <P k="rel-tr-x" d="M242 74 l16 16 M258 74 l-16 16" stroke={C.red} sw={2.4} single /> : null}
      {/* amphetamine molecules */}
      {drug === "amph" ? [0, 1].map((k) => (
        <rect key={k} x={TRANSPORTER - 3} y="100" width="6" height="6" fill={C.red} style={{ transform: step >= 1 ? `translate(${k * 8 - 4}px, -44px) rotate(45deg)` : "rotate(45deg)", transformBox: "fill-box", transformOrigin: "center", transition: "transform 800ms var(--ease-out-expo)" }} />
      )) : null}
      <Label x={8} y={110} size={12} bold={false} color={C.soft}>gap</Label>
      {/* next cell */}
      <R k="rel-next" x={40} y={120} w={240} h={78} sw={2} fill={C.wash} fillStyle="solid" />
      {RECEPTORS.map((x) => (
        <g key={x}>
          <P k={`rel-rec-${x}-${signal > 0}`} d={`M${x - 10} 120 V112 h6 v6 h8 v-6 h6 V120`} sw={1.5} fill={signal > 0 ? C.lime : C.paper} fillStyle="solid" />
          {drug === "antag" ? <rect x={x - 4} y="111" width="8" height="7" fill={C.ink} style={{ opacity: step >= 2 ? 1 : 0, transition: "opacity 400ms" }} /> : null}
        </g>
      ))}
      <Label x={232} y={138} size={12} bold={false}>receptors</Label>
      <Label x={50} y={156} size={13}>Message to the next cell</Label>
      <R k="rel-bar" x={50} y={164} w={220} h={12} sw={1.5} fill={C.paper} fillStyle="solid" />
      <rect x="52" y="166" width="216" height="8" rx="2" fill={C.blue} style={{ transform: `scaleX(${signal})`, transformBox: "fill-box", transformOrigin: "0 50%", transition: "transform 700ms var(--ease-out-expo)" }} />
      <Label x={160} y={192} size={12} anchor="middle" bold={false}>{signal >= 0.9 ? (drug === "ssri" && step >= 4 ? "still on: the message lasts longer" : drug === "amph" ? "strong, even without a signal" : "on") : "off"}</Label>
      {/* molecules */}
      {Array.from({ length: 6 }, (_, m) => {
        const p = molPos(m, step, drug);
        return <circle key={m} cx="0" cy="0" r="4" fill={C.lime} stroke={C.ink} strokeWidth={1} style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${p.s})`, opacity: p.o, transition: `transform 900ms var(--ease-out-expo) ${m * 50}ms, opacity 500ms` }} />;
      })}
    </Sheet>
  );
}

/** How much of the message the next cell is getting. */
function messageOf(step: SynapseStep, drug: Drug): number {
  const k = STEPS.findIndex((s) => s.id === step);
  if (drug === "botox" || drug === "antag") return 0;
  if (drug === "amph") return k >= 3 ? 1 : k >= 1 ? 0.6 : 0;
  if (k === 3) return 1;
  return drug === "ssri" && k > 3 ? 0.9 : 0;
}

function Message({ value }: { value: number }) {
  return (
    <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
      <span>Message to the next cell</span>
      <span className="h-4 flex-1 overflow-hidden rounded-full border-2 border-foreground bg-background" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label="Message to the next cell">
        <span className="block h-full origin-left bg-[var(--brand)] transition-transform duration-slow" style={{ transform: `scaleX(${value})` }} />
      </span>
      <span className="w-14 text-right">{value > 0.8 ? "strong" : value > 0.1 ? "some" : "none"}</span>
    </div>
  );
}

/** Release, binding and clearing up, one step at a time; then a medicine, with a guess before the answer. */
export function Release({ d }: { d: ReleaseData }) {
  const tx = d.transmitter ?? "serotonin";
  const drugs = React.useMemo(() => synapseDrugs(tx), [tx]);
  const [step, setStep] = React.useState(0);
  const [drug, setDrug] = React.useState<Drug>("none");
  const [guess, setGuess] = React.useState<"up" | "down" | null>(null);
  const cur = STEPS[step];
  const dr = drugs.find((x) => x.id === drug);
  const waiting = !!dr && guess === null;
  const state = React.useMemo<SynapseState>(() => ({ step: waiting ? "rest" : cur.id, drug: waiting ? "none" : drug, tx, mao: hasMao(tx) }), [cur.id, drug, tx, waiting]);
  const choose = (id: Drug) => {
    setDrug(id);
    setGuess(null);
    trackLearn({ type: "widget", kind: "release", item: id });
  };
  const answer = (a: "up" | "down") => {
    setGuess(a);
    setStep(3);
    trackLearn({ type: "widget", kind: "release", item: drug, ok: a === dr?.answer });
  };
  const words = `${cur.name}. ${cur.text(tx)}`;
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : `How ${tx} crosses a synapse`}</p>
      <div className="mt-3">
        <ModelView kind="synapse" state={state} label={`A synapse cut open. ${words}`} flat={<SynapseDrawing step={step} drug={waiting ? "none" : drug} label={words} />} />
      </div>
      {waiting ? (
        <div className="mt-3 rounded-xl border-2 border-foreground p-3">
          <p className="font-semibold">With {dr.name.replace(/, such as.*| \(.*\)/, "")}, what happens to the message?</p>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <button type="button" className={pill(false)} onClick={() => answer("up")}>It gets stronger or lasts longer</button>
            <button type="button" className={pill(false)} onClick={() => answer("down")}>It does not get through</button>
          </div>
        </div>
      ) : (
        <>
          <Message value={messageOf(cur.id, drug)} />
          {dr ? <p className="mt-3 text-[0.95rem] leading-relaxed" role="status"><span className="font-semibold">{guess === dr.answer ? "Yes. " : "Not quite. "}</span>{dr.text}</p> : null}
          <div className="mt-3 rounded-xl bg-muted p-3" role="status" aria-live="polite">
            <p className="font-semibold">{step + 1} of {STEPS.length}: {cur.name}</p>
            <p className="mt-1 min-h-[4.5rem] text-[0.95rem] leading-relaxed">{cur.text(tx)}</p>
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-md border-2 border-foreground bg-card px-3 font-semibold disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden /> Back</button>
            <button type="button" onClick={() => { setStep((step + 1) % STEPS.length); trackLearn({ type: "widget", kind: "release" }); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-md border-2 border-foreground bg-primary px-3 font-semibold text-primary-foreground">{step === STEPS.length - 1 ? "Next signal" : "Next"} <ChevronRight className="size-4" aria-hidden /></button>
          </div>
        </>
      )}
      <p className="mt-4 text-sm font-semibold">Add a medicine</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Add a medicine">
        <button type="button" aria-pressed={drug === "none"} className={pill(drug === "none")} onClick={() => choose("none")}>None</button>
        {drugs.map((x) => <button key={x.id} type="button" aria-pressed={drug === x.id} className={pill(drug === x.id)} onClick={() => choose(x.id)}>{x.name}</button>)}
      </div>
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------- an antidepressant over weeks */

const DRUG: Record<Exclude<SynapseData["drug"], "none">, { name: string; drug: SynapseDrug; does: string; more: string; tx2?: string }> = {
  ssri: { name: "an SSRI", drug: "ssri", does: "It blocks the serotonin pump.", more: "serotonin" },
  snri: { name: "an SNRI", drug: "ssri", does: "It blocks two pumps, the serotonin one and the noradrenaline one.", more: "serotonin and noradrenaline", tx2: "noradrenaline" },
  maoi: { name: "an MAOI", drug: "maoi", does: "It blocks the MAO enzyme inside the ending, so less is broken down and more is released each time.", more: "serotonin, noradrenaline and dopamine" },
};
const TIMES = ["First hours", "First weeks", "Weeks later"];

/** Why an antidepressant takes weeks: the same synapse in the first hours, the first weeks and later. */
export function Synapse({ d }: { d: SynapseData }) {
  const m = d.drug === "none" ? null : DRUG[d.drug];
  const [on, setOn] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const state = React.useMemo<SynapseState>(() => ({
    step: "rest",
    drug: on && m ? m.drug : "none",
    tx: "serotonin",
    tx2: m?.tx2,
    mao: true,
    steady: { gap: on ? [0.36, 0.66, 0.66][time] : 0.2, receptors: on && time === 2 ? 5 : 7 },
  }), [on, m, time]);
  const text = !on || !m
    ? "Serotonin is released into the gap. Some reaches the receptors, and the pump takes the rest back."
    : [
        `${m.does} Within hours a little more ${m.more} sits in the gap. But sensors on the sending cell (autoreceptors) notice it and make the cell fire less, so the gain is small. Side effects such as nausea can appear already. Mood has not changed yet.`,
        `The sensors slowly become less sensitive. The sending cell fires normally again, and now ${m.more} really rises. Side effects often ease.`,
        "The next cell adapts and connections between cells grow stronger. Mood usually lifts over these weeks, so the medicine needs time before anyone judges it.",
      ][time];
  return (
    <figure className={card}>
      <p className={label}>{m ? `What ${m.name} changes at the synapse` : "Inside the synapse"}</p>
      <div className="mt-3">
        <ModelView kind="synapse" state={state} label={`A synapse cut open. ${text}`} flat={<SynapseDrawing step={on ? 4 : 3} drug={on && m ? m.drug : "none"} label={text} />} />
      </div>
      {m ? (
        <button type="button" onClick={() => { setOn(!on); setTime(0); }} aria-pressed={on} className={cn("mt-3 min-h-11 w-full rounded-md border-2 border-foreground px-4 font-semibold sm:w-auto", on ? "bg-foreground text-background" : "bg-primary text-primary-foreground")}>
          {on ? "Take it away" : `Add ${m.name}`}
        </button>
      ) : null}
      {on ? (
        <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label="Time on the medicine">
          {TIMES.map((t, k) => <button key={t} type="button" aria-pressed={time === k} onClick={() => setTime(k)} className={cn(pill(time === k), "px-1.5 text-center")}>{t}</button>)}
        </div>
      ) : null}
      <p className="mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status">{text}</p>
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
