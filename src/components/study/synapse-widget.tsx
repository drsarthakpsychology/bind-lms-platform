"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReleaseData, SynapseData } from "@/lib/study/types";
import { SYNAPSE_STEPS, WEEKS, WEEKS_DRUG, hasMao, messageOf, synapseDrugs, weeksGap, weeksText } from "@/lib/models/synapse-drugs";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { Still } from "@/components/models3d/still";
import { ModelView } from "@/components/models3d/model-view";
import type { SynapseDrug, SynapseState } from "@/components/models3d/core/synapse-model";
import { Rich } from "./rich";

/**
 * The synapse, step by step, and what a medicine changes in it. One 3D
 * synapse serves every page; its still pictures stand in where 3D cannot run.
 */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";
const pill = (on: boolean) => cn("min-h-11 rounded-md border-2 px-3 text-left text-sm font-semibold", on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card");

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
  const [drug, setDrug] = React.useState<SynapseDrug>("none");
  const [guess, setGuess] = React.useState<"up" | "down" | null>(null);
  const cur = SYNAPSE_STEPS[step];
  const dr = drugs.find((x) => x.id === drug);
  const waiting = !!dr && guess === null;
  const state = React.useMemo<SynapseState>(() => ({ step: waiting ? "rest" : cur.id, drug: waiting ? "none" : drug, tx, mao: hasMao(tx) }), [cur.id, drug, tx, waiting]);
  const choose = (id: SynapseDrug) => {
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
        <ModelView kind="synapse" state={state} label={`A synapse cut open. ${words}`} flat={<Still name={`synapse-${cur.id}`} label={words} />} />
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
            <p className="font-semibold">{step + 1} of {SYNAPSE_STEPS.length}: {cur.name}</p>
            <p className="mt-1 min-h-[4.5rem] text-[0.95rem] leading-relaxed">{cur.text(tx)}</p>
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-md border-2 border-foreground bg-card px-3 font-semibold disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden /> Back</button>
            <button type="button" onClick={() => { setStep((step + 1) % SYNAPSE_STEPS.length); trackLearn({ type: "widget", kind: "release" }); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-md border-2 border-foreground bg-primary px-3 font-semibold text-primary-foreground">{step === SYNAPSE_STEPS.length - 1 ? "Next signal" : "Next"} <ChevronRight className="size-4" aria-hidden /></button>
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

/** Why an antidepressant takes weeks: the same synapse in the first hours, the first weeks and later. */
export function Synapse({ d }: { d: SynapseData }) {
  const m = d.drug === "none" ? null : WEEKS_DRUG[d.drug];
  const [on, setOn] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const state = React.useMemo<SynapseState>(() => ({
    step: "rest",
    drug: on && m ? m.drug : "none",
    tx: "serotonin",
    tx2: m?.tx2,
    mao: true,
    steady: weeksGap(on, time),
  }), [on, m, time]);
  const text = weeksText(m, on, time);
  return (
    <figure className={card}>
      <p className={label}>{m ? `What ${m.name} changes at the synapse` : "Inside the synapse"}</p>
      <div className="mt-3">
        <ModelView kind="synapse" state={state} label={`A synapse cut open. ${text}`} flat={<Still name={on ? "synapse-release" : "synapse-bind"} label={text} />} />
      </div>
      {m ? (
        <button type="button" onClick={() => { setOn(!on); setTime(0); }} aria-pressed={on} className={cn("mt-3 min-h-11 w-full rounded-md border-2 border-foreground px-4 font-semibold sm:w-auto", on ? "bg-foreground text-background" : "bg-primary text-primary-foreground")}>
          {on ? "Take it away" : `Add ${m.name}`}
        </button>
      ) : null}
      {on ? (
        <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label="Time on the medicine">
          {WEEKS.map((t, k) => <button key={t} type="button" aria-pressed={time === k} onClick={() => setTime(k)} className={cn(pill(time === k), "px-1.5 text-center")}>{t}</button>)}
        </div>
      ) : null}
      <p className="mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status">{text}</p>
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
