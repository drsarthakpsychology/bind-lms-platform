"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import type { BrainMapData, CurveData, FlowData, LayersData } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { Arrow, C, Callout, Cv, E, HAND, L, Label, P, Pg, R, Sheet, labelWidth, plain, wrap } from "@/components/sketch/ink";
import { BOX, SketchFrame, type Link } from "@/components/sketch/frame";
import { DOSE_PLANS, FORGET_SPAN, LEVEL_MEDS, REVIEW_DAYS, forgettingPlot, levelPlot, levelWords, timeTicks, timeWords, type DosePlan } from "@/lib/study/visual-data";

/**
 * Visual teaching pieces: flowcharts and cycles and layered models (shown
 * whole, like a textbook figure), curves to explore with a slider, and a
 * brain map. Motion is transform/opacity and stops under
 * reduce-motion; every state is also written in words below the picture.
 */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-foreground px-4 font-semibold";

/* ------------------------------------------------------------------ flow */
/**
 * A plain diagram: every step and what it means is on screen at once, so a
 * student reads it like a textbook figure. No buttons, no stepping. The
 * boxes, number dots and arrows are hand-drawn round the real text.
 */
export function Flow({ d }: { d: FlowData }) {
  const ids = d.nodes.map((n, k) => `${k}-${n.id}`);
  const step = (k: number) => {
    const n = d.nodes[k];
    return (
      <div data-sk="box" data-sk-id={ids[k]} className={cn(BOX, "min-w-0 px-3 py-2.5")}>
        <p className="flex items-baseline gap-2.5 leading-snug">
          <span data-sk="dot" data-sk-id={`dot-${ids[k]}`} className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--sk-lime)] text-sm font-bold text-[var(--sk-on-lime)] group-data-drawn:bg-transparent" style={{ fontFamily: HAND }} aria-hidden>
            {k + 1}
          </span>
          <span data-sk-label="" className="min-w-0 text-[1.05rem] font-bold [overflow-wrap:anywhere]" style={{ fontFamily: HAND }}><Rich text={n.label} /></span>
        </p>
        {n.detail ? <p className="mt-1 pl-[2.125rem] text-[0.92rem] leading-relaxed text-foreground/80 [overflow-wrap:anywhere]"><Rich text={n.detail} /></p> : null}
      </div>
    );
  };

  const links: Link[] = [];
  let body: React.ReactNode;
  if (d.layout === "tree") {
    const kids = (pid?: string) => d.nodes.map((x, k) => ({ x, k })).filter(({ x }) => x.parent === pid);
    const branch = (pid?: string, depth = 0, pk?: number): React.ReactNode => {
      const list = kids(pid);
      if (!list.length) return null;
      list.forEach(({ k }, j) => {
        if (pk !== undefined) links.push({ from: ids[pk], to: ids[k], kind: "elbow", after: j ? ids[list[j - 1].k] : undefined });
      });
      return (
        <ul className={cn("flex flex-col gap-2.5", depth > 0 && "mt-2.5 pl-8")}>
          {list.map(({ x, k }) => (
            <li key={x.id}>
              {step(k)}
              {branch(x.id, depth + 1, k)}
            </li>
          ))}
        </ul>
      );
    };
    body = branch(undefined);
  } else {
    const cycle = d.layout === "cycle";
    d.nodes.forEach((_, k) => {
      if (k < d.nodes.length - 1) links.push({ from: ids[k], to: ids[k + 1] });
    });
    if (cycle && d.nodes.length > 1) links.push({ from: ids[d.nodes.length - 1], to: ids[0], kind: "loop" });
    const gap = (k: number) => {
      const next = d.nodes[k + 1] ?? (cycle ? d.nodes[0] : undefined);
      const el = next ? d.edgeLabels?.[`${d.nodes[k].id}>${next.id}`] : undefined;
      if (k === d.nodes.length - 1) return el ? <p className="py-1 pl-11 text-sm font-bold text-[var(--sk-blue)]" style={{ fontFamily: HAND }}><Rich text={el} /></p> : null;
      return (
        <div aria-hidden className="flex min-h-8 items-center py-1 pl-11 text-sm font-bold text-[var(--sk-blue)]" style={{ fontFamily: HAND }}>
          {el ? <span data-sk-label=""><Rich text={el} /></span> : null}
        </div>
      );
    };
    body = (
      <ol className={cn("flex flex-col", cycle && "pr-7")}>
        {d.nodes.map((nd, k) => (
          <li key={nd.id}>
            {step(k)}
            {gap(k)}
          </li>
        ))}
        {cycle ? <li className="pt-1 pl-11 text-sm font-bold text-[var(--sk-soft)]" style={{ fontFamily: HAND }}>then back to 1</li> : null}
      </ol>
    );
  }

  return (
    <figure className={card}>
      {d.title ? <p className={label}><Rich text={d.title} /></p> : null}
      <SketchFrame links={links} salt={`flow-${d.nodes[0]?.id ?? ""}`} className={d.title ? "mt-3" : undefined}>{body}</SketchFrame>
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ---------------------------------------------------------------- curves */
const erf = (x: number) => {
  // Abramowitz-Stegun 7.1.26
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-a * a);
  return s * y;
};
export const phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));
const pdf = (x: number, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

/* The hand-drawn chart every curve uses: 380 x 250, plot from GX0 to GX1 and GTOP to GY0. */
const GX0 = 34;
const GX1 = 366;
const GY0 = 204;
const GTOP = 36;
function path(pts: [number, number][]) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
}

function Chart({ name, label: aria, children }: { name: string; label: string; children: React.ReactNode }) {
  return (
    <Sheet name={`curve-${name}`} w={380} h={250} label={aria} className="mx-auto max-w-[32rem]">
      <L k={`${name}-x`} x1={GX0 - 4} y1={GY0} x2={GX1 + 4} y2={GY0} sw={2} />
      {children}
    </Sheet>
  );
}

/** A filled area under a curve, as a hatched polygon. */
function Area({ k, pts, fill, base = GY0 }: { k: string; pts: [number, number][]; fill: string; base?: number }) {
  if (pts.length < 2) return null;
  return <Pg k={k} pts={[[pts[0][0], base], ...pts, [pts[pts.length - 1][0], base]]} stroke="none" fill={fill} gap={5} fw={1.4} />;
}

function Slider({ label: l, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex justify-between text-sm font-semibold">
        <span>{l}</span>
        <span className="tabular-nums">{fmt ? fmt(value) : value}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-[var(--brand)]" />
    </div>
  );
}

function Pick<T extends string>({ label: l, options, value, onChange }: { label: string; options: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={l}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className={cn("min-h-11 rounded-md border-2 px-3 text-sm font-semibold", value === o.id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>{o.name}</button>
      ))}
    </div>
  );
}

const Said = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-[0.95rem] leading-relaxed" role="status">{children}</p>;
/** Ready-made words with **numbers** in bold. */
const SaidText = ({ text }: { text: string }) => <Said><Rich text={text} /></Said>;

const NX = (v: number) => GX0 + ((v + 3.5) / 7) * (GX1 - GX0);
const NY = (p: number) => GY0 - (p / 0.4) * (GY0 - GTOP - 6);
const NORMAL_PTS: [number, number][] = Array.from({ length: 141 }, (_, i) => -3.5 + i * 0.05).map((v) => [NX(v), NY(pdf(v))]);
const zTicks = [-3, -2, -1, 0, 1, 2, 3].map((v) => <Label key={v} x={NX(v)} y={GY0 + 24} size={14} anchor="middle" bold={false}>{String(v)}</Label>);

function NormalCurve() {
  const [z, setZ] = React.useState(1);
  const [tails, setTails] = React.useState(false);
  const pts = NORMAL_PTS;
  const fill = (from: number, to: number) => pts.filter(([x]) => x >= NX(from) - 0.01 && x <= NX(to) + 0.01);
  const left = phi(z);
  const twoTail = 2 * (1 - phi(Math.abs(z)));
  return (
    <>
      <Chart name="normal" label={tails ? `Area beyond plus or minus ${Math.abs(z).toFixed(2)}: ${(twoTail * 100).toFixed(1)}%` : `Area below z = ${z.toFixed(2)}: ${(left * 100).toFixed(1)}%`}>
        {tails ? (
          <>
            <Area k={`nl-${z}`} pts={fill(-3.5, -Math.abs(z))} fill={C.red} />
            <Area k={`nr-${z}`} pts={fill(Math.abs(z), 3.5)} fill={C.red} />
          </>
        ) : (
          <Area k={`na-${z}`} pts={fill(-3.5, z)} fill={C.blue} />
        )}
        <Cv k="normal" pts={pts.filter((_, i) => i % 4 === 0)} sw={2.4} single rough={0.4} />
        <L k={`nz-${z}`} x1={NX(z)} x2={NX(z)} y1={GTOP - 4} y2={GY0} stroke={C.blue} sw={2.4} single rough={0.3} />
        <Label x={Math.min(GX1 - 40, Math.max(GX0 + 40, NX(z)))} y={GTOP - 12} size={16} anchor="middle" color={C.blue}>{`z = ${z.toFixed(2)}`}</Label>
        {zTicks}
      </Chart>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="z-score" value={z} min={-3} max={3} step={0.05} onChange={setZ} fmt={(v) => v.toFixed(2)} />
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={tails} onChange={(e) => setTails(e.target.checked)} className="size-4 accent-[var(--brand)]" /> Show both tails (two-tailed p)
        </label>
      </div>
      <Said>
        {tails ? (
          <>Area beyond ±{Math.abs(z).toFixed(2)} = <strong className="tabular-nums">{(twoTail * 100).toFixed(2)}%</strong> → two-tailed p ≈ {twoTail.toFixed(3)}{twoTail < 0.05 ? " (below .05)" : ""}.</>
        ) : (
          <>Area below z = {z.toFixed(2)} is <strong className="tabular-nums">{(left * 100).toFixed(1)}%</strong>: a score here beats about {(left * 100).toFixed(0)}% of people. As an IQ (mean 100, SD 15): <strong className="tabular-nums">{Math.round(100 + 15 * z)}</strong>.</>
        )}
      </Said>
    </>
  );
}

/** Two groups the size of an effect apart: how much they still overlap. */
function TwoGroups({ start }: { start: number }) {
  const [e, setE] = React.useState(start);
  const above = phi(e) * 100;
  const overlap = 2 * phi(-e / 2) * 100;
  const top = NORMAL_PTS.map(([x, y]) => [x, y] as [number, number]);
  const shifted = Array.from({ length: 36 }, (_, i) => -3.5 + i * 0.2).map((v): [number, number] => [NX(v), NY(pdf(v, e))]);
  const both = Array.from({ length: 71 }, (_, i) => -3.5 + i * 0.1).map((v): [number, number] => [NX(v), NY(Math.min(pdf(v), pdf(v, e)))]);
  return (
    <>
      <Chart name="two-groups" label={`Two groups ${e.toFixed(2)} standard deviations apart; the curves overlap by ${overlap.toFixed(0)}%`}>
        <Area k={`tg-${e}`} pts={both} fill={C.soft} />
        <Cv k="tg-a" pts={top.filter((_, i) => i % 4 === 0)} sw={2.4} single rough={0.4} dash="7 5" />
        <Cv k={`tg-b-${e}`} pts={shifted} stroke={C.blue} sw={2.6} single rough={0.4} />
        <Label x={NX(0) - 10} y={GTOP - 12} size={16} anchor="end">without</Label>
        <Label x={NX(e) + 10} y={GTOP - 12} size={16} color={C.blue}>with</Label>
        {zTicks}
      </Chart>
      <div className="mt-3"><Slider label="Effect size (distance between the averages)" value={e} min={0} max={2} step={0.05} onChange={setE} fmt={(v) => v.toFixed(2)} /></div>
      <Said>
        The average person in the blue group scores above <strong className="tabular-nums">{above.toFixed(0)}%</strong> of the other group (50% would mean no effect). The curves still overlap by {overlap.toFixed(0)}%. {e < 0.35 ? "A small effect: real on average, hard to see in one person." : e < 0.65 ? "A medium effect." : "A large effect."}
      </Said>
    </>
  );
}

const SAMPLE_N = [1, 2, 4, 9, 16, 25, 36, 64, 100];
/** The averages of many samples spread less as each sample gets bigger. */
function SampleMeans() {
  const [k, setK] = React.useState(2);
  const n = SAMPLE_N[k];
  const se = 1 / Math.sqrt(n);
  const pts = Array.from({ length: 41 }, (_, i) => Math.max(-3.5, -3.6 * se) + (i / 40) * 2 * Math.min(3.5, 3.6 * se)).map((v): [number, number] => [NX(v), NY(0.4 * Math.exp(-0.5 * (v / se) ** 2))]);
  return (
    <>
      <Chart name="sample-means" label={`Averages of samples of ${n}: standard error ${(15 * se).toFixed(1)} points`}>
        <Cv k="sm-p" pts={NORMAL_PTS.filter((_, i) => i % 4 === 0)} sw={2} single rough={0.4} dash="7 5" />
        <Area k={`sm-f-${n}`} pts={pts} fill={C.blue} />
        <Cv k={`sm-${n}`} pts={pts} stroke={C.blue} sw={2.6} single rough={0.3} />
        <Label x={GX0} y={GTOP - 12} size={15}>single people</Label>
        <Label x={GX1} y={GTOP - 12} size={15} anchor="end" color={C.blue}>{`averages of ${n}`}</Label>
        {[-3, -2, -1, 0, 1, 2, 3].map((v) => <Label key={v} x={NX(v)} y={GY0 + 24} size={14} anchor="middle" bold={false}>{String(100 + 15 * v)}</Label>)}
      </Chart>
      <div className="mt-3"><Slider label="People in each sample" value={k} min={0} max={SAMPLE_N.length - 1} step={1} onChange={setK} fmt={(v) => String(SAMPLE_N[v])} /></div>
      <Said>
        {n === 1 ? "With one person in each sample, the averages spread just like single scores." : <>95% of samples of {n} give an average IQ between <strong className="tabular-nums">{Math.round(100 - 29.4 * se)}</strong> and <strong className="tabular-nums">{Math.round(100 + 29.4 * se)}</strong>.</>} The spread of averages (standard error) is 15 ÷ √{n} = {(15 * se).toFixed(1)}. Four times as many people halves it.
      </Said>
      <p className="mt-1 text-xs text-muted-foreground">Both curves are drawn to the same height, to compare their widths.</p>
    </>
  );
}

function SdtCurve({ d }: { d: CurveData }) {
  const clinical = d.common !== undefined || !!d.groups || !!d.low;
  const [dp, setDp] = React.useState(1.5);
  const [c, setC] = React.useState(0);
  const [common, setCommon] = React.useState(d.common ?? 50);
  const [noise, signal] = d.groups ?? (clinical ? ["do not have it", "have it"] : ["noise only", "signal + noise"]);
  const lo = -3.5;
  const hi = 5.5;
  const low = !!d.low;
  const X = (v: number) => (low ? GX1 - ((v - lo) / (hi - lo)) * (GX1 - GX0) : GX0 + ((v - lo) / (hi - lo)) * (GX1 - GX0));
  const Y = (p: number) => GY0 - (p / 0.4) * (GY0 - GTOP - 6);
  const xs = Array.from({ length: 46 }, (_, i) => lo + i * 0.2);
  const xc = dp / 2 + c;
  const hit = 1 - phi(xc - dp);
  const fa = 1 - phi(xc);
  // With a rare condition its hump really is smaller (never drawn thinner than can be seen).
  const p = common / 100;
  const size = d.common === undefined ? 1 : Math.min(1, Math.max(0.05, p / (1 - p)));
  const ill = Math.round(1000 * p);
  const right = Math.round(ill * hit);
  const wrong = Math.round((1000 - ill) * fa);
  const flagged = right + wrong;
  const yes = low ? "\u2190 say \u201cyes\u201d" : "say \u201cyes\u201d \u2192";
  // The noise name sits on the outer side of its hump, the signal name on its own outer side.
  const outer = low ? "start" : "end";
  const wS = labelWidth(signal, 15);
  const sx = low ? Math.max(GX0 + wS, X(dp) - 6) : Math.min(GX1 - wS, X(dp) + 6);
  const wN = labelWidth(noise, 15);
  const nx = low ? Math.min(GX1 - wN, X(0) + 6) : Math.max(GX0 + wN, X(0) - 6);
  return (
    <>
      <Chart name="sdt" label={`Hit rate ${(hit * 100).toFixed(0)}%, false alarms ${(fa * 100).toFixed(0)}%`}>
        <Cv k="noise" pts={xs.map((v) => [X(v), Y(pdf(v))])} sw={2.2} single rough={0.4} dash="7 5" />
        <Cv k={`signal-${dp}-${size}`} pts={xs.map((v) => [X(v), Y(pdf(v, dp) * size)])} stroke={C.blue} sw={2.6} single rough={0.4} />
        <L k={`crit-${xc}`} x1={X(xc)} x2={X(xc)} y1={GTOP - 6} y2={GY0} stroke={C.red} sw={2.4} single rough={0.3} />
        <Label x={nx} y={GTOP - 12} size={15} anchor={outer}>{noise}</Label>
        <Label x={sx} y={GTOP - 12} size={15} anchor={low ? "end" : "start"} color={C.blue}>{signal}</Label>
        <Label x={low ? Math.max(X(xc) - 6, GX0 + labelWidth(yes, 16)) : Math.min(X(xc) + 6, GX1 - labelWidth(yes, 16))} y={GY0 + 24} size={16} anchor={low ? "end" : "start"} color={C.red}>{yes}</Label>
        {clinical ? <Label x={low ? GX1 : GX0} y={GY0 + 39} size={13} bold={false} anchor={low ? "end" : "start"}>{low ? "high score" : "low score"}</Label> : null}
        {clinical ? <Label x={low ? GX0 : GX1} y={GY0 + 39} size={13} bold={false} anchor={low ? "start" : "end"}>{low ? "low score" : "high score"}</Label> : null}
      </Chart>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label={clinical ? "How well the test separates them (d′)" : "Sensitivity d′ (how far apart)"} value={dp} min={0} max={3.5} step={0.05} onChange={setDp} fmt={(v) => v.toFixed(2)} />
        <Slider label={clinical ? "Where the line is drawn" : "Criterion c (how cautious)"} value={c} min={-1.5} max={1.5} step={0.05} onChange={setC} fmt={(v) => (clinical ? (v < -0.3 ? "flag more people" : v > 0.3 ? "flag fewer people" : "in the middle") : (v > 0 ? "+" : "") + v.toFixed(2))} />
        {d.common !== undefined ? <Slider label="How common the condition is" value={common} min={1} max={50} step={1} onChange={setCommon} fmt={(v) => `${v} in 100`} /> : null}
      </div>
      {d.common !== undefined ? (
        <Said>
          Of 1,000 people, {ill} have it. The test flags {right} of them and also <strong className="tabular-nums">{wrong}</strong> who do not. So of everyone flagged, only <strong className="tabular-nums">{flagged ? Math.round((100 * right) / flagged) : 0}%</strong> have it. {ill - right} with the condition are missed. The rarer the condition, the more of the alarms are false.
        </Said>
      ) : (
        <Said>
          Hits <strong className="tabular-nums">{(hit * 100).toFixed(0)}%</strong> · misses {(100 - hit * 100).toFixed(0)}% · false alarms <strong className="tabular-nums">{(fa * 100).toFixed(0)}%</strong> · correct rejections {(100 - fa * 100).toFixed(0)}%.{" "}
          {clinical ? null : c > 0.3 ? "A cautious observer: fewer false alarms, but more misses. " : c < -0.3 ? "A liberal observer: more hits, but more false alarms. " : "A neutral criterion. "}
          Moving the line trades one error for the other; only {clinical ? "a better test" : "a bigger d′"} improves both.
        </Said>
      )}
    </>
  );
}

function ForgettingCurve() {
  const [n, setN] = React.useState(0);
  const { pts, end } = forgettingPlot(n);
  const X = (t: number) => GX0 + (t / FORGET_SPAN) * (GX1 - GX0);
  const Y = (r: number) => GTOP + (1 - r) * (GY0 - GTOP);
  const next = REVIEW_DAYS[n];
  return (
    <>
      <Chart name="forgetting" label={`Remembered after ${FORGET_SPAN} days: about ${(end * 100).toFixed(0)}% with ${n} reviews`}>
        <L k="fy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 6} sw={2} />
        {REVIEW_DAYS.slice(0, n).map((r) => (
          <L key={r} k={`rev-${r}`} x1={X(r)} x2={X(r)} y1={GTOP} y2={GY0} stroke={C.soft} sw={1.2} single dash="4 4" />
        ))}
        {n ? <P k="forget-0" d={path(forgettingPlot(0).pts.map(([t, r]) => [X(t), Y(r)]))} stroke={C.soft} sw={1.6} dash="5 5" single rough={0.3} /> : null}
        <P k={`forget-${n}`} d={path(pts.map(([t, r]) => [X(t), Y(r)]))} stroke={C.blue} sw={2.6} single rough={0.3} />
        <Label x={GX0 + 8} y={GTOP - 12} size={16}>100% remembered</Label>
        <circle cx={X(FORGET_SPAN)} cy={Y(end)} r={5} fill={C.blue} />
        <Label x={GX1 - 2} y={Y(end) - 10} size={16} anchor="end" color={C.blue}>{`${(end * 100).toFixed(0)}%`}</Label>
        {[0, 10, 20, 30].map((t) => <Label key={t} x={X(t)} y={GY0 + 24} size={14} anchor={t === 0 ? "start" : t === 30 ? "end" : "middle"} bold={false}>{`day ${t}`}</Label>)}
      </Chart>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={cn(btn, "bg-primary text-primary-foreground disabled:opacity-40")} disabled={next === undefined} onClick={() => setN((v) => v + 1)}>
          {next === undefined ? "All reviews done" : `Review on day ${next}`}
        </button>
        <button type="button" className={cn(btn, "bg-card")} onClick={() => setN(0)}><RotateCcw className="size-4" aria-hidden /> Reset</button>
      </div>
      <Said>
        {n === 0
          ? <>Most is lost in the first day; then the curve flattens. After a month about <strong className="tabular-nums">{(end * 100).toFixed(0)}%</strong> is left. This is what Ebbinghaus measured on himself with nonsense syllables.</>
          : <>With {n} spaced review{n === 1 ? "" : "s"}, about <strong className="tabular-nums">{(end * 100).toFixed(0)}%</strong> is left on day {FORGET_SPAN}. Each review makes the next fall slower, so the gaps can grow. (The size of this gain is an example; it differs between people and material.)</>}
      </Said>
    </>
  );
}

function InvertedU() {
  const [a, setA] = React.useState(50);
  const X = (v: number) => GX0 + (v / 100) * (GX1 - GX0);
  const Y = (p: number) => GY0 - p * (GY0 - GTOP - 4);
  const perf = (v: number, peak: number, width: number) => Math.exp(-(((v - peak) / width) ** 2));
  const xs = Array.from({ length: 101 }, (_, i) => i);
  const simple = perf(a, 68, 38);
  const complex = perf(a, 38, 26);
  return (
    <>
      <Chart name="inverted-u" label={`At arousal ${a}: simple task ${(simple * 100).toFixed(0)}%, complex task ${(complex * 100).toFixed(0)}%`}>
        <Cv k="simple" pts={xs.filter((v) => v % 4 === 0).map((v) => [X(v), Y(perf(v, 68, 38))])} sw={2.2} single rough={0.4} dash="7 5" />
        <Cv k="complex" pts={xs.filter((v) => v % 4 === 0).map((v) => [X(v), Y(perf(v, 38, 26))])} stroke={C.blue} sw={2.6} single rough={0.4} />
        <L k={`ar-${a}`} x1={X(a)} x2={X(a)} y1={GTOP - 6} y2={GY0} stroke={C.red} sw={2.4} single rough={0.3} />
        <Label x={X(68) + 4} y={GTOP - 12} size={16}>simple task</Label>
        <Label x={X(38) - 4} y={GTOP - 12} size={16} anchor="end" color={C.blue}>complex task</Label>
        <Label x={GX0} y={GY0 + 24} size={14} bold={false}>calm</Label>
        <Label x={GX1} y={GY0 + 24} size={14} anchor="end" bold={false}>very aroused</Label>
      </Chart>
      <div className="mt-3"><Slider label="Arousal" value={a} min={0} max={100} step={1} onChange={setA} /></div>
      <p className="mt-2 text-[0.95rem]" role="status">
        Simple task: <strong className="tabular-nums">{(simple * 100).toFixed(0)}%</strong> of best · complex task: <strong className="tabular-nums">{(complex * 100).toFixed(0)}%</strong> of best. Complex tasks peak at lower arousal. This is an idealised picture; the real relationship varies by person and task.
      </p>
    </>
  );
}

type DoseShow = NonNullable<CurveData["show"]>;
const DOSE_SHOW: { id: DoseShow; name: string }[] = [
  { id: "potency", name: "Stronger or weaker" },
  { id: "partial", name: "Partial agonist" },
  { id: "antagonist", name: "Add a blocker" },
  { id: "harm", name: "Harm as well" },
];
const DX = (v: number) => GX0 + ((v + 3) / 6) * (GX1 - GX0);
const DY = (r: number) => GY0 - r * (GY0 - GTOP - 10);
const effect = (logd: number, half: number, top = 1) => top / (1 + Math.exp(-2.2 * (logd - half)));
const dosePts = (half: number, top = 1): [number, number][] => Array.from({ length: 31 }, (_, i) => -3 + i * 0.2).map((v) => [DX(v), DY(effect(v, half, top))]);

function DoseResponse({ start = "potency" }: { start?: DoseShow }) {
  const [show, setShow] = React.useState<DoseShow>(start);
  const [ec, setEc] = React.useState(-0.7);
  const [top, setTop] = React.useState(45);
  const [block, setBlock] = React.useState(50);
  const [dose, setDose] = React.useState(50);
  const [gap, setGap] = React.useState(1.6);
  const shift = (block / 100) * 2;
  const at = -3 + (dose / 100) * 6;
  const good = effect(at, -0.9);
  const bad = effect(at, -0.9 + gap);
  const pc = (v: number) => `${Math.round(v * 100)}%`;
  return (
    <>
      <Pick label="What to compare" options={DOSE_SHOW} value={show} onChange={setShow} />
      <div className="mt-3">
        <Chart name={`dose-${show}`} label={show === "harm" ? `At this dose, benefit ${pc(good)} and harm ${pc(bad)}` : `Dose-response curves: ${DOSE_SHOW.find((x) => x.id === show)!.name}`}>
          <L k="dy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 6} sw={2} />
          <L k="full" x1={GX0} x2={GX1} y1={DY(1)} y2={DY(1)} stroke={C.soft} sw={1} single dash="3 5" />
          {show === "harm" ? (
            <>
              <Cv k="good" pts={dosePts(-0.9)} stroke={C.blue} sw={2.6} single rough={0.4} />
              <Cv k={`bad-${gap}`} pts={dosePts(-0.9 + gap)} stroke={C.red} sw={2.6} single rough={0.4} />
              <L k={`dose-${dose}`} x1={DX(at)} x2={DX(at)} y1={GTOP + 4} y2={GY0} sw={2} single rough={0.3} dash="6 4" />
              <circle cx={DX(at)} cy={DY(good)} r={5} fill={C.blue} />
              <circle cx={DX(at)} cy={DY(bad)} r={5} fill={C.red} />
              <Label x={GX0 + 8} y={GTOP - 8} size={16} color={C.blue}>benefit</Label>
              <Label x={GX1} y={GTOP - 8} size={16} anchor="end" color={C.red}>harm</Label>
            </>
          ) : (
            <>
              <Cv k="ref" pts={dosePts(0)} sw={2.2} single rough={0.4} dash="7 5" />
              <Cv k={`yours-${show}-${ec}-${top}-${block}`} pts={show === "potency" ? dosePts(ec) : show === "partial" ? dosePts(0, top / 100) : dosePts(shift)} stroke={C.blue} sw={2.6} single rough={0.4} />
              <Label x={GX0 + 8} y={DY(1) - 8} size={16}>100% effect</Label>
            </>
          )}
          <Label x={GX0} y={GY0 + 24} size={14} bold={false}>low dose</Label>
          <Label x={GX1} y={GY0 + 24} size={14} anchor="end" bold={false}>{"high dose (log scale) \u2192"}</Label>
        </Chart>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {show === "potency" ? <Slider label="Potency" value={ec} min={-1.5} max={1.5} step={0.05} onChange={setEc} fmt={(v) => (v < -0.1 ? "more potent" : v > 0.1 ? "less potent" : "same")} /> : null}
        {show === "partial" ? <Slider label="How far it can switch the receptor on" value={top} min={10} max={90} step={5} onChange={setTop} fmt={(v) => `${v}%`} /> : null}
        {show === "antagonist" ? <Slider label="Amount of blocker" value={block} min={0} max={100} step={5} onChange={setBlock} fmt={(v) => (v === 0 ? "none" : v < 40 ? "a little" : v < 75 ? "more" : "a lot")} /> : null}
        {show === "harm" ? <Slider label="Dose" value={dose} min={0} max={100} step={1} onChange={setDose} fmt={(v) => (v < 35 ? "low" : v < 65 ? "middle" : "high")} /> : null}
        {show === "harm" ? <Slider label="Distance between the curves" value={gap} min={0.4} max={2.8} step={0.1} onChange={setGap} fmt={(v) => (v < 1.1 ? "narrow window" : v > 2 ? "wide window" : "medium")} /> : null}
      </div>
      <Said>
        {show === "harm" ? (
          <>Benefit <strong className="tabular-nums">{pc(good)}</strong>, harm <strong className="tabular-nums">{pc(bad)}</strong>. {good > 0.85 && bad > 0.35 ? "Past here a bigger dose adds little benefit and a lot of harm." : gap < 1.1 ? "The curves sit close together, so there is little room for error: this is why some medicines need blood levels." : "The best dose sits where benefit is high and harm is still low."}</>
        ) : (
          <>Dashed: a full agonist alone. {show === "potency" ? (ec < -0.1 ? "Blue reaches the same effect at a lower dose: more potent, not better." : ec > 0.1 ? "Blue needs a higher dose for the same effect: less potent, but it still gets there." : "Same potency.") : show === "partial" ? `Blue levels off at ${top}%: a ceiling. No dose goes past it. That is lower efficacy, which is a different thing from potency.` : block === 0 ? "No blocker yet, so the curves are the same." : "With a blocker on the same receptor (a competitive antagonist) the curve slides right: more agonist is needed for the same effect, but enough of it still wins."}</>
        )}
      </Said>
    </>
  );
}

function HalfLife({ d }: { d: CurveData }) {
  const own = d.halfLife !== undefined || d.every !== undefined;
  const [med, setMed] = React.useState(LEVEL_MEDS[0].id);
  const m = LEVEL_MEDS.find((x) => x.id === med) ?? LEVEL_MEDS[0];
  const start = own ? (d.halfLife ?? 24) : m.h;
  const every = own ? (d.every ?? 24) : m.every;
  const [h, setH] = React.useState(start);
  const [plan, setPlan] = React.useState<DosePlan>(d.plan ?? "steady");
  const plot = levelPlot(h, every, plan, start);
  const { unit, ticks } = timeTicks(plot.span);
  const X = (t: number) => GX0 + (t / plot.span) * (GX1 - GX0);
  const Y = (c: number) => GY0 - (c / plot.top) * (GY0 - GTOP);
  const settle = 5 * h;
  const step = start >= 96 ? 12 : start >= 12 ? 1 : 0.5;
  return (
    <>
      {own ? null : <Pick label="Medicine" options={LEVEL_MEDS} value={med} onChange={(id) => { setMed(id); setH(LEVEL_MEDS.find((x) => x.id === id)!.h); }} />}
      <div className="mt-3">
        <Chart name="half-life" label={`Half-life ${timeWords(h)}, a dose every ${timeWords(every)}: ${DOSE_PLANS.find((x) => x.id === plan)!.name}`}>
          <L k="hy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 14} sw={2} />
          <Label x={GX0 + 8} y={GTOP - 12} size={15}>level in the blood</Label>
          {(plan === "steady" || plan === "load") && settle < plot.span * 0.94 ? (
            <>
              <L k={`ss-${settle}`} x1={X(settle)} x2={X(settle)} y1={GTOP + 18} y2={GY0} stroke={C.red} sw={1.8} single rough={0.3} dash="5 4" />
              <Label x={Math.min(X(settle) + 6, GX1 - labelWidth("settled", 14))} y={GTOP + 16} size={14} color={C.red}>{plan === "load" ? "settled anyway" : "settled"}</Label>
            </>
          ) : null}
          {plot.at !== null ? (
            <>
              <L k={`ev-${plot.at}`} x1={X(plot.at)} x2={X(plot.at)} y1={GTOP + 18} y2={GY0} stroke={C.red} sw={1.8} single rough={0.3} dash="5 4" />
              <Label x={X(plot.at) + 6} y={GTOP + 16} size={14} color={C.red}>{plan === "miss" ? "missed" : "stopped"}</Label>
            </>
          ) : null}
          <P k={`hl-${h}-${every}-${plan}`} d={path(plot.pts.map(([t, c]) => [X(t), Y(c)]))} stroke={C.blue} sw={plot.doses.length > 40 ? 1.5 : 2.2} single rough={0.2} />
          {ticks.map((t) => <Label key={t.n} x={X(t.t)} y={GY0 + 20} size={13} anchor="middle" bold={false}>{String(t.n)}</Label>)}
          <Label x={GX1} y={GY0 + 40} size={14} anchor="end" bold={false}>{`${unit}, one dose ${every === 24 ? "a day" : `every ${timeWords(every)}`}`}</Label>
        </Chart>
      </div>
      {/* A loading dose is offered for one named medicine only where the text is about it. */}
      <Pick label="Doses" options={own && d.plan !== "load" ? DOSE_PLANS.filter((x) => x.id !== "load") : DOSE_PLANS} value={plan} onChange={setPlan} />
      <div className="mt-3"><Slider label="Half-life" value={h} min={Math.max(1, Math.round(start / 4))} max={Math.round(start * 2)} step={step} onChange={setH} fmt={timeWords} /></div>
      <SaidText text={levelWords(h, every, plan)} />
    </>
  );
}

export function Curve({ d }: { d: CurveData }) {
  const body = {
    normal: d.second !== undefined ? <TwoGroups start={d.second} /> : d.sample ? <SampleMeans /> : <NormalCurve />,
    sdt: <SdtCurve d={d} />,
    forgetting: <ForgettingCurve />,
    "inverted-u": <InvertedU />,
    "dose-response": <DoseResponse start={d.show} />,
    "half-life": <HalfLife d={d} />,
  }[d.kind];
  return (
    <figure className={card}>
      {d.title ? <p className={label}><Rich text={d.title} /></p> : null}
      <div className={cn("[&>*:first-child]:mt-0", d.title && "mt-3")}>{body}</div>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ---------------------------------------------------------------- layers */
type Band = { k: number; cx: number; top: number; bottom: number; room: (yTop: number, yBot: number) => number };

/** A layer's name inside its band when it fits (one or two lines), else its number. */
function BandLabel({ b, text }: { b: Band; text: string }) {
  const mid = (b.top + b.bottom) / 2;
  for (const size of [15, 13]) {
    for (const lines of [1, 2]) {
      const words = wrap(text, 1e4, size);
      const ls = lines === 1 ? words : wrap(text, Math.max(40, b.room(mid - size * 1.2, mid + size * 1.2) - 8), size);
      if (ls.length !== lines) continue;
      const h = (lines - 1) * size * 1.15;
      const y0 = mid - h / 2 + size * 0.32;
      const yt = y0 - size * 0.8;
      const yb = y0 + h + size * 0.28;
      if (yt < b.top + 2 || yb > b.bottom - 2) continue;
      const w = Math.max(...ls.map((l) => labelWidth(l, size)));
      if (w <= b.room(yt, yb) - 8) return <Label x={b.cx} y={y0} lines={ls} size={size} anchor="middle" />;
    }
  }
  const n = String(b.k + 1);
  return (
    <>
      <E k={`band-dot-${b.k}`} cx={b.cx} cy={mid} w={22} h={22} fill={C.lime} fillStyle="solid" sw={1.4} />
      <Label x={b.cx} y={mid + 5} size={14} anchor="middle" color="var(--sk-on-lime)">{n}</Label>
    </>
  );
}

const tone = (k: number) => (k % 2 ? C.wash : C.paper);

function PyramidArt({ labels }: { labels: string[] }) {
  const n = labels.length;
  const bh = n > 5 ? 40 : 50;
  const H = 16 + n * bh;
  const half = (y: number) => ((y - 8) / (n * bh)) * 172;
  const bands: Band[] = labels.map((_, k) => ({ k, cx: 180, top: 8 + k * bh, bottom: 8 + (k + 1) * bh, room: (yt) => 2 * half(yt) }));
  return (
    <Sheet name="layers-pyramid" w={360} h={H} label={`Pyramid, top to bottom: ${labels.join(", ")}`} className="mx-auto max-w-[26rem]">
      {bands.map((b) => (
        <Pg key={b.k} k={`pyr-${b.k}`} pts={[[180 - half(b.top), b.top], [180 + half(b.top), b.top], [180 + half(b.bottom), b.bottom], [180 - half(b.bottom), b.bottom]]} fill={tone(b.k)} fillStyle="solid" sw={2} />
      ))}
      {bands.map((b) => <BandLabel key={b.k} b={b} text={labels[b.k]} />)}
    </Sheet>
  );
}

function IcebergArt({ labels }: { labels: string[] }) {
  const n = labels.length;
  const water = 74;
  const H = n > 4 ? 300 : 260;
  const below = (H - 10 - water) / Math.max(1, n - 1);
  const half = (y: number) => (y <= water ? 34 + (y - 10) * 1.55 : Math.min(172, 133 + (y - water) * 0.22));
  const bands: Band[] = labels.map((_, k) => {
    const top = k === 0 ? 10 : water + (k - 1) * below;
    const bottom = k === 0 ? water : water + k * below;
    return { k, cx: 180, top, bottom, room: (yt, yb) => 2 * Math.min(half(Math.max(yt, top)), half(Math.min(yb, bottom))) };
  });
  return (
    <Sheet name="layers-iceberg" w={360} h={H} label={`Iceberg, top to bottom: ${labels.join(", ")}`} className="mx-auto max-w-[26rem]">
      <R k="sea" x={0} y={water} w={360} h={H - water} stroke="none" fill={C.blue} gap={9} fw={1} angle={-30} style={{ opacity: 0.35 }} />
      {bands.map((b) => (
        <Pg key={b.k} k={`ice-${b.k}`} pts={[[180 - half(b.top), b.top], [180 + half(b.top), b.top], [180 + half(b.bottom - 0.01), b.bottom], [180 - half(b.bottom - 0.01), b.bottom]]} fill={b.k === 0 ? C.paper : C.wash} fillStyle="solid" sw={2} />
      ))}
      <P k="waterline" d={`M0 ${water} q15 -5 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`} stroke={C.blue} sw={2} single rough={0.5} />
      {bands.map((b) => <BandLabel key={b.k} b={b} text={labels[b.k]} />)}
    </Sheet>
  );
}

function RingsArt({ labels }: { labels: string[] }) {
  const n = labels.length;
  const cx = 112;
  const r = (k: number) => (n === 1 ? 100 : 26 + (k * 78) / (n - 1));
  // Names sit in a column on the right, outermost ring at the top, each with a leader into its own ring.
  const rows = labels.map((t, k) => ({ k, lines: wrap(t, 120, 14).slice(0, 3) })).reverse();
  const heights = rows.map((x) => x.lines.length * 16 + 10);
  const total = heights.reduce((a, h) => a + h, 0);
  const H = Math.max(270, total + 24);
  const start = (H - total) / 2 + 14;
  const placed = rows.map((x, i) => ({ ...x, y: start + heights.slice(0, i).reduce((a, h) => a + h, 0) }));
  const cyy = H / 2;
  return (
    <Sheet name="layers-rings" w={360} h={H} label={`Rings, inside to outside: ${labels.join(", ")}`} className="mx-auto max-w-[26rem]">
      {[...labels.keys()].reverse().map((k) => (
        <E key={k} k={`ring-${k}`} cx={cx} cy={cyy} w={r(k) * 2} h={r(k) * 2} fill={tone(k)} fillStyle="solid" sw={2} />
      ))}
      {placed.map((x) => {
        const rm = x.k === 0 ? r(0) * 0.45 : (r(x.k) + r(x.k - 1)) / 2;
        const mid = x.y - 5 + ((x.lines.length - 1) * 16) / 2;
        const s = Math.max(-0.95, Math.min(0.95, (mid - cyy) / rm));
        const to: [number, number] = [cx + rm * Math.sqrt(1 - s * s), cyy + rm * s];
        return <Callout key={x.k} k={`ring-name-${x.k}`} x={228} y={x.y} lines={x.lines} size={14} to={to} />;
      })}
    </Sheet>
  );
}

/** A layered model (rings, pyramid, iceberg or stack): the hand-drawn picture, then every layer with its meaning. */
export function Layers({ d }: { d: LayersData }) {
  const n = d.layers.length;
  const labels = d.layers.map((ly) => plain(String(ly.label)));
  const art = d.shape === "rings" ? <RingsArt labels={labels} /> : d.shape === "pyramid" ? <PyramidArt labels={labels} /> : d.shape === "iceberg" ? <IcebergArt labels={labels} /> : null;
  const stack = d.shape === "stack";
  const links: Link[] = stack ? [] : [];
  return (
    <figure className={card}>
      {d.title ? <p className={label}><Rich text={d.title} /></p> : null}
      {art ? <div className={d.title ? "mt-3" : undefined}>{art}</div> : null}
      <SketchFrame links={links} salt={`layers-${labels[0] ?? ""}`} className={d.title || art ? "mt-3" : undefined}>
        <ol className={cn("flex flex-col", stack ? "gap-0" : "gap-2")} aria-label={stack ? `Layers, top to bottom` : undefined}>
          {d.layers.map((ly, k) => (
            <li
              key={k}
              data-sk="box"
              data-sk-id={`layer-${k}`}
              data-sk-tone={stack ? (k % 2 ? "wash" : "paper") : "paper"}
              className={cn(BOX, "min-w-0 px-3 py-2", stack && "-mt-0.5 first:mt-0")}
              style={stack ? { marginInline: `${(k * 6) / Math.max(1, n)}%` } : undefined}
            >
              <p className="flex items-baseline gap-2.5 leading-snug">
                <span data-sk="dot" data-sk-id={`layer-dot-${k}`} className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--sk-lime)] text-sm font-bold text-[var(--sk-on-lime)] group-data-drawn:bg-transparent" style={{ fontFamily: HAND }} aria-hidden>
                  {k + 1}
                </span>
                <span data-sk-label="" className="min-w-0 text-[1.05rem] font-bold [overflow-wrap:anywhere]" style={{ fontFamily: HAND }}><Rich text={ly.label} /></span>
              </p>
              {ly.detail ? <p className="mt-0.5 pl-[2.125rem] text-[0.92rem] leading-relaxed text-foreground/80 [overflow-wrap:anywhere]"><Rich text={ly.detail} /></p> : null}
            </li>
          ))}
        </ol>
      </SketchFrame>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* -------------------------------------------------------------- brainmap */
type Pt = [number, number];
/** The outside of the left half of the brain, front to the left, in sheet units (412 x 304). */
const OUTLINE: Pt[] = [[82, 152], [76, 122], [88, 90], [112, 64], [150, 46], [200, 38], [250, 42], [292, 58], [322, 86], [336, 120], [334, 152], [318, 174], [292, 186], [256, 194], [216, 200], [180, 200], [150, 194], [128, 182], [116, 168], [120, 157], [100, 156]];
const FISSURE: Pt[] = [[120, 156], [160, 146], [200, 140], [234, 136], [246, 128]];
const CENTRAL: Pt[] = [[206, 39], [196, 80], [186, 112], [180, 142]];

type Region = { id: string; name: string; spot: Pt; deep?: boolean; poly?: Pt[]; draw?: (k: string, o: { fill?: string; fillStyle?: "solid" | "hachure"; stroke?: string }) => React.ReactNode };
const REGIONS: Region[] = [
  { id: "frontal", name: "Frontal lobe", spot: [146, 88], poly: [[82, 152], [76, 122], [88, 90], [112, 64], [150, 46], [206, 39], [196, 80], [186, 112], [180, 142], [160, 146], [120, 156]] },
  { id: "prefrontal", name: "Prefrontal cortex", spot: [106, 112], poly: [[82, 152], [76, 122], [88, 90], [112, 64], [140, 50], [134, 100], [128, 153], [120, 156]] },
  { id: "motor", name: "Motor cortex", spot: [183, 94], poly: [[188, 40], [206, 39], [196, 80], [186, 112], [180, 142], [166, 144], [172, 112], [180, 78]] },
  { id: "sensory", name: "Somatosensory cortex", spot: [208, 70], poly: [[206, 39], [224, 40], [214, 80], [203, 112], [196, 141], [180, 142], [186, 112], [196, 80]] },
  { id: "parietal", name: "Parietal lobe", spot: [258, 96], poly: [[206, 39], [250, 42], [292, 58], [300, 62], [302, 120], [304, 150], [290, 152], [234, 136], [200, 140], [180, 142], [186, 112], [196, 80]] },
  { id: "occipital", name: "Occipital lobe", spot: [318, 124], poly: [[300, 62], [322, 86], [336, 120], [334, 152], [318, 174], [306, 177], [304, 150], [302, 120]] },
  { id: "temporal", name: "Temporal lobe", spot: [146, 180], poly: [[120, 156], [160, 146], [200, 140], [234, 136], [290, 152], [304, 150], [306, 177], [292, 186], [256, 194], [216, 200], [180, 200], [150, 194], [128, 182], [116, 168]] },
  { id: "broca", name: "Broca's area", spot: [146, 134], draw: (k, o) => <E k={k} cx={146} cy={134} w={22} h={16} sw={1.6} {...o} /> },
  { id: "wernicke", name: "Wernicke's area", spot: [254, 156], draw: (k, o) => <E k={k} cx={254} cy={156} w={24} h={16} sw={1.6} {...o} /> },
  { id: "cerebellum", name: "Cerebellum", spot: [300, 214], draw: (k, o) => <P k={k} d="M258 196 C268 184 312 180 334 190 C352 200 350 226 332 236 C310 246 274 240 262 226 C254 216 252 204 258 196 Z" sw={2} {...o} /> },
  { id: "brainstem", name: "Brainstem", spot: [236, 242], draw: (k, o) => <P k={k} d="M222 196 C224 222 226 248 228 274 L248 274 C248 248 250 222 252 196 Z" sw={2} {...o} /> },
  { id: "corpus-callosum", name: "Corpus callosum", deep: true, spot: [214, 92], draw: (k, o) => <P k={k} d="M140 112 C150 84 200 78 236 82 C268 86 284 100 280 112 C276 120 266 114 258 106 C240 96 196 94 166 104 C154 110 150 122 140 112 Z" sw={1.4} dash="5 4" {...o} /> },
  { id: "thalamus", name: "Thalamus", deep: true, spot: [228, 124], draw: (k, o) => <E k={k} cx={228} cy={124} w={34} h={20} sw={1.4} dash="5 4" {...o} /> },
  { id: "hypothalamus", name: "Hypothalamus", deep: true, spot: [200, 144], draw: (k, o) => <E k={k} cx={200} cy={144} w={20} h={14} sw={1.4} dash="5 4" {...o} /> },
  { id: "basal-ganglia", name: "Basal ganglia", deep: true, spot: [178, 116], draw: (k, o) => <E k={k} cx={178} cy={116} w={30} h={22} sw={1.4} dash="5 4" {...o} /> },
  { id: "amygdala", name: "Amygdala", deep: true, spot: [168, 164], draw: (k, o) => <E k={k} cx={168} cy={164} w={16} h={14} sw={1.4} dash="5 4" {...o} /> },
  { id: "hippocampus", name: "Hippocampus", deep: true, spot: [214, 170], draw: (k, o) => <P k={k} d="M176 166 C194 176 222 176 246 160" sw={4} single dash="5 4" {...o} /> },
];

const BM_W = 412;
const BM_H = 304;

function BrainMapArt({ focus, pick, onPick }: { focus: string[]; pick: string | null; onPick: (id: string) => void }) {
  const shown = REGIONS.filter((r) => !r.deep || focus.includes(r.id));
  const sel = REGIONS.find((r) => r.id === pick);
  const look = (r: Region) => (r.id === pick ? { fill: C.lime, fillStyle: "hachure" as const } : focus.includes(r.id) ? { fill: C.wash, fillStyle: "solid" as const } : {});
  const num = (id: string) => focus.indexOf(id) + 1;
  // The picked region is named in the top margin (or the bottom one, for the low parts), with a leader to its dot.
  const callout = sel
    ? (() => {
        const low = sel.spot[1] > 160;
        const w = labelWidth(sel.name);
        const x = Math.max(8, Math.min(BM_W - w - 8, sel.spot[0] - w / 2));
        return <Callout k={`bm-name-${sel.id}`} x={x} y={low ? BM_H - 12 : 22} lines={[sel.name]} to={[sel.spot[0], sel.spot[1] + (low ? 10 : -10)]} active />;
      })()
    : null;
  return (
    <Sheet name="brainmap" w={BM_W} h={BM_H} label={`Side view of the brain, front on the left${sel ? `, ${sel.name} picked` : ""}`} className="mx-auto max-w-[30rem]">
      {/* cerebellum and brainstem sit behind the cerebrum */}
      {shown.filter((r) => r.id === "cerebellum" || r.id === "brainstem").map((r) => <g key={r.id} onClick={() => onPick(r.id)} className={focus.includes(r.id) ? "cursor-pointer" : undefined}>{r.draw!(`bm-${r.id}-${r.id === pick ? "on" : focus.includes(r.id) ? "f" : "x"}`, { ...look(r), ...(r.id === pick || focus.includes(r.id) ? {} : { fill: C.paper, fillStyle: "solid" }) })}</g>)}
      <Cv k="bm-outline" pts={[...OUTLINE, OUTLINE[0]]} sw={2.4} fill={C.paper} fillStyle="solid" />
      {shown.filter((r) => r.poly && (r.id === pick || focus.includes(r.id))).sort((a, b) => Number(a.id === pick) - Number(b.id === pick)).map((r) => (
        <g key={r.id} onClick={() => onPick(r.id)} className="cursor-pointer">
          <Pg k={`bm-${r.id}-${r.id === pick ? "on" : "f"}`} pts={r.poly!} stroke="none" {...look(r)} gap={5} />
        </g>
      ))}
      <Cv k="bm-fissure" pts={FISSURE} sw={2} single rough={0.6} />
      <Cv k="bm-central" pts={CENTRAL} sw={1.8} single rough={0.6} />
      <P k="bm-po" d="M300 62 C302 90 302 124 306 176" stroke={C.soft} sw={1.3} single dash="4 5" />
      <P k="bm-folds" d="M120 90 C130 84 140 92 150 86 M100 128 C110 122 118 130 126 124 M232 70 C240 62 252 70 262 64 M262 116 C272 108 282 116 290 110 M150 178 C166 172 184 180 200 174 M226 186 C238 180 252 188 266 182 M312 100 C318 108 314 118 322 122" stroke={C.soft} sw={1.2} single rough={0.8} />
      {shown.filter((r) => r.draw && r.id !== "cerebellum" && r.id !== "brainstem").map((r) => (
        <g key={r.id} onClick={() => onPick(r.id)} className={focus.includes(r.id) ? "cursor-pointer" : undefined}>{r.draw!(`bm-${r.id}-${r.id === pick ? "on" : focus.includes(r.id) ? "f" : "x"}`, { ...look(r), stroke: r.id === pick ? C.blue : r.deep ? C.ink : undefined })}</g>
      ))}
      {focus.map((id) => {
        const r = REGIONS.find((x) => x.id === id);
        if (!r) return null;
        const on = id === pick;
        return (
          <g key={id} onClick={() => onPick(id)} className="cursor-pointer">
            <E k={`bm-dot-${id}-${on}`} cx={r.spot[0]} cy={r.spot[1]} w={23} h={23} fill={on ? C.blue : C.lime} fillStyle="solid" sw={1.4} />
            <Label x={r.spot[0]} y={r.spot[1] + 5} size={15} anchor="middle" color={on ? C.paper : "var(--sk-on-lime)"}>{String(num(id))}</Label>
          </g>
        );
      })}
      {callout}
      <Label x={14} y={206} size={13} bold={false} color={C.soft}>front</Label>
      <Arrow k="bm-front" from={[56, 214]} to={[14, 214]} stroke={C.soft} sw={1.2} />
    </Sheet>
  );
}

export function BrainMap({ d }: { d: BrainMapData }) {
  const focus = d.focus?.length ? d.focus : REGIONS.map((r) => r.id).filter((id) => d.notes?.[id]);
  const [pick, setPick] = React.useState<string | null>(focus[0] ?? null);
  const sel = REGIONS.find((r) => r.id === pick);
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : "The brain"}</p>
      <div className="mt-3">
        <BrainMapArt focus={focus.filter((id) => REGIONS.some((r) => r.id === id))} pick={pick} onPick={(id) => focus.includes(id) && setPick(id)} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Brain parts">
        {focus.map((id, k) => {
          const r = REGIONS.find((x) => x.id === id);
          return r ? (
            <button key={id} type="button" onClick={() => setPick(id)} aria-pressed={pick === id} className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-md border-2 px-2.5 py-1 text-sm font-semibold", pick === id ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card")}>
              <span className="tabular-nums opacity-70" aria-hidden>{k + 1}</span> {r.name}
            </button>
          ) : null;
        })}
      </div>
      <div className="mt-3 min-h-[3.5rem] rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" role="status" aria-live="polite">
        {sel ? (
          <p className="vibha-pop" key={sel.id}><span className="font-semibold">{sel.name}{sel.deep ? " (deep inside)" : ""}: </span>{d.notes?.[sel.id] ? <Rich text={d.notes[sel.id]} /> : null}</p>
        ) : null}
      </div>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
