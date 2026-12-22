"use client";

import * as React from "react";
import type { ReceptorData } from "@/lib/study/types";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { GABA_SITE, gabaState, known, ligandText, nmdaState, receptorType, signalOf, type GabaSite, type LigandId, type NmdaDrug } from "@/lib/models/receptors";
import { ModelView } from "@/components/models3d/model-view";
import type { ReceptorState } from "@/components/models3d/core/receptor-model";
import { ReceptorArt } from "@/components/sketch/receptor-art";
import { Rich } from "./rich";

/**
 * One receptor in the cell membrane. Ordinary receptors: choose what sits in
 * the place and how much of the body's own messenger is around. GABA-A and
 * NMDA are channels with rules of their own, so each has its own controls.
 */

const pickCls = (on: boolean) => cn("min-h-11 rounded-md border-2 px-2.5 text-sm font-semibold", on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card");

function Row<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className={pickCls(value === o.id)}>{o.name}</button>)}
      </div>
    </div>
  );
}

function Meter({ value, name, background }: { value: number; name: string; background?: number }) {
  const pc = Math.round(value * 100);
  return (
    <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
      <span className="shrink-0">{name}</span>
      <span className="relative h-4 flex-1 overflow-hidden rounded-full border-2 border-foreground bg-background" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc} aria-label={name}>
        <span className="block h-full origin-left bg-[var(--brand)] transition-transform duration-slow" style={{ transform: `scaleX(${value})` }} />
        {background ? <span className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${background * 100}%` }} aria-hidden /> : null}
      </span>
      <span className="w-20 shrink-0 text-right">{value > 0.95 ? "full" : value > 0.6 ? "strong" : value > 0.35 ? "medium" : value > 0.1 ? "weak" : "off"}</span>
    </div>
  );
}

const CHANNEL_STILL: Record<string, string> = { "gaba-open": "/models/still-gaba-open.webp", "gaba-shut": "/models/still-gaba-shut.webp", "nmda-open": "/models/still-nmda-open.webp", "nmda-shut": "/models/still-nmda-shut.webp" };
/** The still picture of a channel, for devices without 3D. */
function ChannelStill({ kind, open, label }: { kind: "gaba" | "nmda"; open: boolean; label: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small fixed picture from our own site
  return <img src={CHANNEL_STILL[`${kind}-${open ? "open" : "shut"}`]} alt={label} loading="lazy" width={640} height={480} className="mx-auto h-auto max-h-full w-full max-w-[30rem] object-contain" />;
}

const Say = ({ children }: { children: React.ReactNode }) => <p className="mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status" aria-live="polite">{children}</p>;

/** `own`: what the medicine on this page does here, and its name, so the picture starts on it. */
export type Own = { id: LigandId; name: string };

export function ReceptorExplorer({ receptor, own }: { receptor: string; own?: Own }) {
  const type = receptorType(receptor);
  if (type === "gaba") return <Gaba />;
  if (type === "nmda") return <Nmda start={own ? "memantine" : "none"} />;
  return <Coupled receptor={receptor} own={own} channel={type !== "coupled"} />;
}

function Coupled({ receptor, own, channel }: { receptor: string; own?: Own; channel: boolean }) {
  const [id, setId] = React.useState<LigandId>(own?.id ?? "none");
  const [level, setLevel] = React.useState<"low" | "high">("high");
  const names = known(receptor);
  const drug = (l: LigandId) => (l === "none" ? undefined : own?.id === l ? own.name : names[l]);
  const signal = signalOf(id, level);
  const state = React.useMemo<ReceptorState>(() => {
    const body = id === "none";
    return { build: channel ? "pentamer" : "coupled", ligand: body ? (level === "high" ? "full" : "none") : id, ligandName: body ? names.messenger : (own?.id === id ? own.name : names[id]) ?? id.replace("full", "full agonist").replace("partial", "partial agonist").replace("inverse", "inverse agonist"), signal, crowd: level === "high" ? 1 : 0.25, ion: "sodium" };
  }, [id, level, channel, signal, names, own]);
  const kind: Record<LigandId, string> = { none: "Only the body's own", full: "Full agonist", partial: "Partial agonist", antagonist: "Antagonist", inverse: "Inverse agonist" };
  const text = ligandText(id, level, names.messenger, drug(id));
  return (
    <>
      <div className="mt-3">
        <ModelView kind="receptor" state={state} label={`${kind[id]} at the ${receptor} receptor.`} flat={<ReceptorArt id={id === "none" && level === "high" ? "full" : id} receptor={receptor} label={`${kind[id]} at the ${receptor} receptor`} className="mx-auto max-w-[28rem]" />} />
      </div>
      <Meter value={signal} name={channel ? "Channel open" : "Signal"} background={0.15} />
      <Say><span className="font-semibold">{kind[id]}: </span>{text}</Say>
      <Row<LigandId> label="What sits in the receptor?" value={id} onChange={(v) => { setId(v); trackLearn({ type: "widget", kind: "receptor", prompt: v }); }} options={(["none", "full", "partial", "antagonist", "inverse"] as LigandId[]).map((l) => ({ id: l, name: drug(l) ? `${kind[l]} (${drug(l)})` : kind[l] }))} />
      <Row<"low" | "high"> label={`How much ${names.messenger} is around?`} value={level} onChange={setLevel} options={[{ id: "low", name: "Little" }, { id: "high", name: "Plenty" }]} />
    </>
  );
}

function Gaba() {
  const [gaba, setGaba] = React.useState<"on" | "off">("on");
  const [site, setSite] = React.useState<GabaSite>("none");
  const { state, text } = React.useMemo(() => gabaState(gaba === "on", site), [gaba, site]);
  return (
    <>
      <div className="mt-3">
        <ModelView kind="receptor" state={state} label={`The GABA-A receptor, a chloride channel made of five parts. ${text}`} flat={<ChannelStill kind="gaba" open={state.signal > 0.1} label={text} />} />
      </div>
      <Meter value={state.signal} name="Chloride in" />
      <Say>{text}</Say>
      <Row label="Is GABA there?" value={gaba} onChange={setGaba} options={[{ id: "off", name: "No GABA" }, { id: "on", name: "GABA" }]} />
      <Row label="What sits in the other places?" value={site} onChange={(v) => { setSite(v); trackLearn({ type: "widget", kind: "receptor", prompt: `gaba-${v}` }); }} options={GABA_SITE} />
    </>
  );
}

function Nmda({ start }: { start: NmdaDrug }) {
  const [glu, setGlu] = React.useState<"on" | "off">("on");
  const [cell, setCell] = React.useState<"rest" | "excited">(start === "none" ? "rest" : "excited");
  const [drug, setDrug] = React.useState<NmdaDrug>(start);
  const { state, text } = React.useMemo(() => nmdaState(glu === "on", cell === "excited", drug), [glu, cell, drug]);
  return (
    <>
      <div className="mt-3">
        <ModelView kind="receptor" state={state} label={`The NMDA receptor, a calcium channel made of four parts. ${text}`} flat={<ChannelStill kind="nmda" open={state.signal > 0.1} label={text} />} />
      </div>
      <Meter value={state.signal} name="Calcium in" />
      <Say>{text}</Say>
      <Row label="Is glutamate there?" value={glu} onChange={setGlu} options={[{ id: "off", name: "No glutamate" }, { id: "on", name: "Glutamate" }]} />
      <Row label="The cell is" value={cell} onChange={setCell} options={[{ id: "rest", name: "At rest" }, { id: "excited", name: "Already excited" }]} />
      <Row label="Medicine" value={drug} onChange={(v) => { setDrug(v); trackLearn({ type: "widget", kind: "receptor", prompt: `nmda-${v}` }); }} options={[{ id: "none", name: "None" }, { id: "ketamine", name: "Ketamine" }, { id: "memantine", name: "Memantine" }]} />
    </>
  );
}

export function Receptor({ d }: { d: ReceptorData }) {
  const receptor = d.receptor ?? "receptor";
  return (
    <figure className="rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]">
      <p className="text-xs font-semibold tracking-wide uppercase text-link">{d.title ? <Rich text={d.title} /> : `What binds to the ${receptor}?`}</p>
      <ReceptorExplorer receptor={receptor} />
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
