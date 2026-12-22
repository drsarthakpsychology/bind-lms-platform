"use client";

import * as React from "react";
import { Zap } from "lucide-react";
import type { NeuronData } from "@/lib/study/types";
import { trackLearn } from "@/lib/learn/track";
import { cn } from "@/lib/utils";
import { C, Callout, E, L, Label, P, R, Sheet } from "@/components/sketch/ink";
import { ModelView } from "@/components/models3d/model-view";
import type { NeuronState } from "@/components/models3d/core/neuron-model";
import { Rich } from "./rich";

/**
 * How a neuron says "strong": not with bigger signals but with more of them.
 * Set the push, hold it, and count the spikes. Myelin on or off shows why the
 * signal is fast or slow.
 */

/** Spikes during one held push, for a push from 0 to 100. Nothing below 50. */
export const spikesFor = (push: number) => (push < 50 ? 0 : Math.round(1 + ((push - 50) / 50) * 7));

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

const TW = 320, TH = 118;
/** The voltage during the push: identical spikes, closer together when the push is stronger. */
function Trace({ push, spikes, shot }: { push: number; spikes: number; shot: number }) {
  const X = (t: number) => 44 + t * 262;
  const Y = (mv: number) => 12 + ((40 - mv) / 125) * 92;
  const pts: string[] = [`M${X(0)} ${Y(-70)}`];
  if (!spikes) {
    const top = -70 + (push / 50) * 14;
    pts.push(`L${X(0.08)} ${Y(-70)} Q${X(0.14)} ${Y(top)} ${X(0.3)} ${Y(top)} L${X(0.72)} ${Y(top)} Q${X(0.8)} ${Y(-70)} ${X(1)} ${Y(-70)}`);
  } else {
    const gap = 0.74 / spikes;
    for (let i = 0; i < spikes; i++) {
      const t = 0.1 + i * gap;
      pts.push(`L${X(t)} ${Y(-62)} L${X(t + 0.014)} ${Y(32)} L${X(t + 0.034)} ${Y(-80)} L${X(t + Math.min(gap * 0.8, 0.09))} ${Y(-70)}`);
    }
    pts.push(`L${X(1)} ${Y(-70)}`);
  }
  return (
    <Sheet name="neuron-trace" w={TW} h={TH} label={spikes ? `${spikes} spikes, all the same height` : "A small bump that stays below the firing line"} className="mx-auto w-full max-w-[28rem]">
      <L k="thr" x1={44} x2={306} y1={Y(-55)} y2={Y(-55)} stroke={C.red} sw={1.4} single dash="5 4" />
      <Label x={306} y={Y(-55) - 5} size={12} anchor="end" color={C.red}>firing line</Label>
      <P k={`trace-${shot}-${spikes}-${spikes ? 0 : push}`} d={pts.join(" ")} stroke={C.blue} sw={2.2} single rough={0.2} />
      <Label x={6} y={Y(30) + 5} size={12} bold={false}>+30 mV</Label>
      <Label x={6} y={Y(-70) + 5} size={12} bold={false}>{"\u221270 mV"}</Label>
    </Sheet>
  );
}

export function Neuron({ d }: { d: NeuronData }) {
  const [myelin, setMyelin] = React.useState(d.myelinated ?? true);
  const [push, setPush] = React.useState(30);
  const [shot, setShot] = React.useState(0);
  const [held, setHeld] = React.useState<{ push: number; spikes: number } | null>(null);
  const state = React.useMemo<NeuronState>(() => {
    const n = held?.spikes ?? 0;
    return { myelin, shot, weak: !n, count: Math.max(1, n), gap: 3200 / Math.max(1, n) };
  }, [myelin, shot, held]);
  const hold = () => {
    const spikes = spikesFor(push);
    setHeld({ push, spikes });
    setShot((s) => s + 1);
    trackLearn({ type: "widget", kind: "neuron", ok: true });
  };
  return (
    <figure className="rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]">
      <p className="text-xs font-semibold tracking-wide uppercase text-link">{d.title ? <Rich text={d.title} /> : "How a neuron fires"}</p>
      <div className="mt-3">
        <ModelView kind="neuron" state={state} className="h-[14rem] sm:h-[20rem]" label={`A neuron: dendrites, cell body, axon ${myelin ? "with" : "without"} myelin, and endings.`} flat={<NeuronArt myelin={myelin} shot={held?.spikes ? shot : 0} label="A neuron" />} />
      </div>
      <label className="mt-3 flex flex-col gap-1 text-sm font-semibold">
        <span className="flex justify-between"><span>How strong is the push?</span><span>{push < 34 ? "weak" : push < 67 ? "medium" : "strong"}</span></span>
        <input type="range" min={0} max={100} value={push} onChange={(e) => setPush(Number(e.target.value))} className="h-11 w-full accent-[var(--brand)]" />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border-2 border-foreground bg-primary px-4 font-semibold text-primary-foreground" onClick={hold}><Zap className="size-4" aria-hidden /> Hold the push</button>
        <button type="button" aria-pressed={myelin} className={cn("inline-flex min-h-11 items-center justify-center rounded-md border-2 border-foreground px-4 font-semibold", myelin ? "bg-foreground text-background" : "bg-card")} onClick={() => setMyelin(!myelin)}>{myelin ? "Myelin on" : "Myelin off"}</button>
      </div>
      {held ? (
        <div className="mt-3">
          <Trace push={held.push} spikes={held.spikes} shot={shot} />
          <p className="mt-2 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status">
            {held.spikes ? (
              <><span className="font-semibold">{held.spikes === 1 ? "1 spike." : `${held.spikes} spikes.`} </span>Every spike is the same size. A stronger push gives more spikes, not bigger ones. {myelin ? "With myelin each spike jumps from gap to gap, many times faster." : "Without myelin each spike creeps along. This is part of what goes wrong in multiple sclerosis."}</>
            ) : (
              <><span className="font-semibold">No spike. </span>The push stayed under the firing line, so nothing travels and nothing is released.</>
            )}
          </p>
        </div>
      ) : null}
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
