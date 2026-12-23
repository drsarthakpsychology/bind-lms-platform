/**
 * Curves to explore, the same pictures and numbers as the website
 * (src/components/study/visuals.tsx): the normal curve, two groups, sample
 * means, test cut-offs, forgetting, arousal, dose and effect, and blood
 * levels over real days.
 */
import * as React from "react";
import { View } from "react-native";

import type { CurveData } from "@/api/contract";
import { Button } from "@/ds/button";
import { Chips } from "@/ds/parts";
import { Slider } from "@/ds/slider";
import { T } from "@/ds/text";
import { Seen, TraceInk } from "@/motion";
import { C, Cv, E, L, Label, P, Pg, SketchSheet, labelWidth, plain } from "@/sketch/ink";
import { space } from "@/theme";
import { StepText } from "./engine";
import { WidgetFrame } from "./frame";
import { DOSE_PLANS, FORGET_SPAN, LEVEL_MEDS, REVIEW_DAYS, forgettingPlot, levelPlot, levelWords, timeTicks, timeWords, type DosePlan } from "./visual-data";

type Pt = [number, number];
const GX0 = 34;
const GX1 = 366;
const GY0 = 204;
const GTOP = 36;
const erf = (x: number) => {
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  return Math.sign(x) * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
};
export const phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));
const pdf = (x: number, m = 0) => Math.exp(-0.5 * (x - m) ** 2) / Math.sqrt(2 * Math.PI);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const line = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const range = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));

function Chart({ name, label, children }: { name: string; label: string; children: React.ReactNode }) {
  return (
    <Seen>
      <SketchSheet name={`curve-${name}`} w={380} h={250} label={label}>
        <L k={`${name}-x`} x1={GX0 - 4} y1={GY0} x2={GX1 + 4} y2={GY0} sw={2} />
        {children}
      </SketchSheet>
    </Seen>
  );
}

function Area({ k, pts, fill }: { k: string; pts: Pt[]; fill: string }) {
  if (pts.length < 2) return null;
  return <Pg k={k} pts={[[pts[0]![0], GY0], ...pts, [pts[pts.length - 1]![0], GY0]]} stroke="none" fill={fill} gap={5} fw={1.4} />;
}

/** A slider with its name and value written above it. */
function Dial({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
        <T v="small" style={{ flex: 1 }}>{label}</T>
        <T v="small" tone="muted" num>{fmt(value)}</T>
      </View>
      <Slider value={value} min={min} max={max} step={step} onChange={onChange} label={label} format={fmt} />
    </View>
  );
}

const Tick = ({ x, children, y = 24, anchor = "middle" }: { x: number; children: string; y?: number; anchor?: "start" | "middle" | "end" }) => (
  <Label x={x} y={GY0 + y} size={14} anchor={anchor} bold={false}>
    {children}
  </Label>
);

const NX = (v: number) => GX0 + ((v + 3.5) / 7) * (GX1 - GX0);
const NY = (p: number) => GY0 - (p / 0.4) * (GY0 - GTOP - 6);
const NORMAL: Pt[] = range(71, (i) => -3.5 + i * 0.1).map((v) => [NX(v), NY(pdf(v))]);
const THIN = NORMAL.filter((_, i) => i % 2 === 0);
/** The steady lines draw themselves the first time they are on screen. */
const NORMAL_LINE = { t: "curve" as const, pts: THIN };
const NORMAL_INK = { sw: 2.4, single: true, rough: 0.4 };
const Z = [-3, -2, -1, 0, 1, 2, 3];

function Normal() {
  const [z, setZ] = React.useState(1);
  const [tails, setTails] = React.useState<"one" | "two">("one");
  const two = tails === "two";
  const left = phi(z);
  const both = 2 * (1 - phi(Math.abs(z)));
  const part = (from: number, to: number) => NORMAL.filter(([x]) => x >= NX(from) - 0.01 && x <= NX(to) + 0.01);
  const text = two ? `Area beyond plus or minus ${Math.abs(z).toFixed(2)} is **${(both * 100).toFixed(1)}%**: two-tailed p is about ${both.toFixed(3)}${both < 0.05 ? " (below .05)" : ""}.` : `Area below z = ${z.toFixed(2)} is **${(left * 100).toFixed(1)}%**: a score here beats about ${pct(left)} of people. As an IQ (mean 100, SD 15): **${Math.round(100 + 15 * z)}**.`;
  return (
    <>
      <Chart name="normal" label={plain(text)}>
        {two ? (
          <>
            <Area k={`nl-${z}`} pts={part(-3.5, -Math.abs(z))} fill={C.red} />
            <Area k={`nr-${z}`} pts={part(Math.abs(z), 3.5)} fill={C.red} />
          </>
        ) : (
          <Area k={`na-${z}`} pts={part(-3.5, z)} fill={C.blue} />
        )}
        <TraceInk k="normal" shape={NORMAL_LINE} o={NORMAL_INK} />
        <L k={`nz-${z}`} x1={NX(z)} x2={NX(z)} y1={GTOP - 4} y2={GY0} stroke={C.blue} sw={2.4} single rough={0.3} />
        <Label x={Math.min(GX1 - 40, Math.max(GX0 + 40, NX(z)))} y={GTOP - 12} size={16} anchor="middle" color={C.blue}>{`z = ${z.toFixed(2)}`}</Label>
        {Z.map((v) => <Tick key={v} x={NX(v)}>{String(v)}</Tick>)}
      </Chart>
      <Dial label="z-score" value={z} min={-3} max={3} step={0.05} onChange={(v) => setZ(Math.round(v * 100) / 100)} fmt={(v) => v.toFixed(2)} />
      <Chips label="Which area" options={[{ id: "one", name: "Below the score" }, { id: "two", name: "Both tails" }]} value={tails} onChange={setTails} />
      <StepText text={text} k="n" />
    </>
  );
}

function TwoGroups({ start }: { start: number }) {
  const [e, setE] = React.useState(start);
  const xs = range(71, (i) => -3.5 + i * 0.1);
  const text = `The average person in the blue group scores above **${pct(phi(e))}** of the other group (50% would mean no effect). The curves still overlap by ${pct(2 * phi(-e / 2))}. ${e < 0.35 ? "A small effect: real on average, hard to see in one person." : e < 0.65 ? "A medium effect." : "A large effect."}`;
  return (
    <>
      <Chart name="two-groups" label={plain(text)}>
        <Area k={`tg-${e}`} pts={xs.map((v): Pt => [NX(v), NY(Math.min(pdf(v), pdf(v, e)))])} fill={C.soft} />
        <Cv k="tg-a" pts={THIN} sw={2.4} single rough={0.4} dash="7 5" />
        <Cv k={`tg-b-${e}`} pts={xs.filter((_, i) => i % 2 === 0).map((v): Pt => [NX(v), NY(pdf(v, e))])} stroke={C.blue} sw={2.6} single rough={0.4} />
        <Label x={NX(0) - 10} y={GTOP - 12} size={16} anchor="end">without</Label>
        <Label x={NX(e) + 10} y={GTOP - 12} size={16} color={C.blue}>with</Label>
        {Z.map((v) => <Tick key={v} x={NX(v)}>{String(v)}</Tick>)}
      </Chart>
      <Dial label="Effect size (distance between the averages)" value={e} min={0} max={2} step={0.05} onChange={(v) => setE(Math.round(v * 100) / 100)} fmt={(v) => v.toFixed(2)} />
      <StepText text={text} k="g" />
    </>
  );
}

const SAMPLE_N = [1, 2, 4, 9, 16, 25, 36, 64, 100];
function SampleMeans() {
  const [k, setK] = React.useState(2);
  const n = SAMPLE_N[k]!;
  const se = 1 / Math.sqrt(n);
  const w = Math.min(3.5, 3.6 * se);
  const pts = range(41, (i) => -w + (i / 20) * w).map((v): Pt => [NX(v), NY(0.4 * Math.exp(-0.5 * (v / se) ** 2))]);
  const text = `${n === 1 ? "With one person in each sample, the averages spread just like single scores." : `95% of samples of ${n} give an average IQ between **${Math.round(100 - 29.4 * se)}** and **${Math.round(100 + 29.4 * se)}**.`} The spread of averages (standard error) is 15 \u00f7 \u221a${n} = ${(15 * se).toFixed(1)}. Four times as many people halves it.`;
  return (
    <>
      <Chart name="sample-means" label={plain(text)}>
        <Cv k="sm-p" pts={THIN} sw={2} single rough={0.4} dash="7 5" />
        <Area k={`sm-f-${n}`} pts={pts} fill={C.blue} />
        <Cv k={`sm-${n}`} pts={pts} stroke={C.blue} sw={2.6} single rough={0.3} />
        <Label x={GX0} y={GTOP - 12} size={15}>single people</Label>
        <Label x={GX1} y={GTOP - 12} size={15} anchor="end" color={C.blue}>{`averages of ${n}`}</Label>
        {Z.map((v) => <Tick key={v} x={NX(v)}>{String(100 + 15 * v)}</Tick>)}
      </Chart>
      <Dial label="People in each sample" value={k} min={0} max={SAMPLE_N.length - 1} step={1} onChange={setK} fmt={(v) => String(SAMPLE_N[v])} />
      <StepText text={text} k="s" />
      <T v="caption" tone="muted">Both curves are drawn to the same height, to compare their widths.</T>
    </>
  );
}

function Cutoff({ d }: { d: CurveData }) {
  const clinical = d.common !== undefined || !!d.groups || !!d.low;
  const [dp, setDp] = React.useState(1.5);
  const [c, setC] = React.useState(0);
  const [common, setCommon] = React.useState(d.common ?? 50);
  const [noise, signal] = d.groups ?? (clinical ? ["do not have it", "have it"] : ["noise only", "signal + noise"]);
  const low = !!d.low;
  const X = (v: number) => (low ? GX1 - ((v + 3.5) / 9) * (GX1 - GX0) : GX0 + ((v + 3.5) / 9) * (GX1 - GX0));
  const xs = range(46, (i) => -3.5 + i * 0.2);
  const xc = dp / 2 + c;
  const hit = 1 - phi(xc - dp);
  const fa = 1 - phi(xc);
  const p = common / 100;
  const size = d.common === undefined ? 1 : Math.min(1, Math.max(0.05, p / (1 - p)));
  const ill = Math.round(1000 * p);
  const right = Math.round(ill * hit);
  const wrong = Math.round((1000 - ill) * fa);
  const flagged = right + wrong;
  const yes = low ? "\u2190 say \u201cyes\u201d" : "say \u201cyes\u201d \u2192";
  const wS = labelWidth(signal, 15);
  const wN = labelWidth(noise, 15);
  const wY = labelWidth(yes, 16);
  const text =
    d.common !== undefined
      ? `Of 1,000 people, ${ill} have it. The test flags ${right} of them and also **${wrong}** who do not. So of everyone flagged, only **${flagged ? Math.round((100 * right) / flagged) : 0}%** have it. ${ill - right} with the condition are missed. The rarer the condition, the more of the alarms are false.`
      : `Hits **${pct(hit)}**, misses ${pct(1 - hit)}, false alarms **${pct(fa)}**, correct rejections ${pct(1 - fa)}. Moving the line trades one error for the other; only ${clinical ? "a better test" : "a bigger d\u2032"} improves both.`;
  return (
    <>
      <Chart name="sdt" label={plain(text)}>
        <Cv k="noise" pts={xs.map((v): Pt => [X(v), NY(pdf(v))])} sw={2.2} single rough={0.4} dash="7 5" />
        <Cv k={`signal-${dp}-${size}`} pts={xs.map((v): Pt => [X(v), NY(pdf(v, dp) * size)])} stroke={C.blue} sw={2.6} single rough={0.4} />
        <L k={`crit-${xc}`} x1={X(xc)} x2={X(xc)} y1={GTOP - 6} y2={GY0} stroke={C.red} sw={2.4} single rough={0.3} />
        <Label x={low ? Math.min(GX1 - wN, X(0) + 6) : Math.max(GX0 + wN, X(0) - 6)} y={GTOP - 12} size={15} anchor={low ? "start" : "end"}>{noise}</Label>
        <Label x={low ? Math.max(GX0 + wS, X(dp) - 6) : Math.min(GX1 - wS, X(dp) + 6)} y={GTOP - 12} size={15} anchor={low ? "end" : "start"} color={C.blue}>{signal}</Label>
        <Label x={low ? Math.max(X(xc) - 6, GX0 + wY) : Math.min(X(xc) + 6, GX1 - wY)} y={GY0 + 24} size={16} anchor={low ? "end" : "start"} color={C.red}>{yes}</Label>
        {clinical ? <Label x={GX0} y={GY0 + 39} size={13} bold={false}>low score</Label> : null}
        {clinical ? <Label x={GX1} y={GY0 + 39} size={13} bold={false} anchor="end">high score</Label> : null}
      </Chart>
      <Dial label={clinical ? "How well the test separates them (d\u2032)" : "Sensitivity d\u2032 (how far apart)"} value={dp} min={0} max={3.5} step={0.05} onChange={setDp} fmt={(v) => v.toFixed(2)} />
      <Dial label={clinical ? "Where the line is drawn" : "Criterion c (how cautious)"} value={c} min={-1.5} max={1.5} step={0.05} onChange={setC} fmt={(v) => (clinical ? (v < -0.3 ? "flag more people" : v > 0.3 ? "flag fewer people" : "in the middle") : (v > 0 ? "+" : "") + v.toFixed(2))} />
      {d.common !== undefined ? <Dial label="How common the condition is" value={common} min={1} max={50} step={1} onChange={setCommon} fmt={(v) => `${v} in 100`} /> : null}
      <StepText text={text} k="c" />
    </>
  );
}

const FORGET_LINE = { t: "path" as const, d: line(forgettingPlot(0).pts.map(([t, r]): Pt => [GX0 + (t / FORGET_SPAN) * (GX1 - GX0), GTOP + (1 - r) * (GY0 - GTOP)])) };
const FORGET_INK = { stroke: C.blue, sw: 2.6, single: true, rough: 0.3 };
function Forgetting() {
  const [n, setN] = React.useState(0);
  const { pts, end } = forgettingPlot(n);
  const X = (t: number) => GX0 + (t / FORGET_SPAN) * (GX1 - GX0);
  const Y = (r: number) => GTOP + (1 - r) * (GY0 - GTOP);
  const next = REVIEW_DAYS[n];
  const text = n === 0 ? `Most is lost in the first day; then the curve flattens. After a month about **${pct(end)}** is left. This is what Ebbinghaus measured on himself with nonsense syllables.` : `With ${n} spaced review${n === 1 ? "" : "s"}, about **${pct(end)}** is left on day ${FORGET_SPAN}. Each review makes the next fall slower, so the gaps can grow. (The size of this gain is an example; it differs between people and material.)`;
  return (
    <>
      <Chart name="forgetting" label={plain(text)}>
        <L k="fy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 6} sw={2} />
        {REVIEW_DAYS.slice(0, n).map((r) => <L key={r} k={`rev-${r}`} x1={X(r)} x2={X(r)} y1={GTOP} y2={GY0} stroke={C.soft} sw={1.2} single dash="4 4" />)}
        {n ? <P k="forget-0" d={line(forgettingPlot(0).pts.map(([t, r]): Pt => [X(t), Y(r)]))} stroke={C.soft} sw={1.6} dash="5 5" single rough={0.3} /> : null}
        {n ? <P k={`forget-${n}`} d={line(pts.map(([t, r]): Pt => [X(t), Y(r)]))} stroke={C.blue} sw={2.6} single rough={0.3} /> : <TraceInk k="forget-first" shape={FORGET_LINE} o={FORGET_INK} />}
        <Label x={GX0 + 8} y={GTOP - 12} size={16}>100% remembered</Label>
        <E k="f-end" cx={X(FORGET_SPAN)} cy={Y(end)} w={10} h={10} fill={C.blue} fillStyle="solid" stroke={C.blue} sw={1} />
        <Label x={GX1 - 2} y={Y(end) - 10} size={16} anchor="end" color={C.blue}>{pct(end)}</Label>
        {[0, 10, 20, 30].map((t) => <Tick key={t} x={X(t)} anchor={t === 0 ? "start" : t === 30 ? "end" : "middle"}>{`day ${t}`}</Tick>)}
      </Chart>
      <View style={{ flexDirection: "row", gap: space[3] }}>
        <Button full={false} label={next === undefined ? "All reviews done" : `Review on day ${next}`} disabled={next === undefined} onPress={() => setN((v) => v + 1)} style={{ flex: 1 }} testID="forget-review" />
        <Button kind="quiet" full={false} label="Reset" onPress={() => setN(0)} />
      </View>
      <StepText text={text} k={String(n)} />
    </>
  );
}

function Arousal() {
  const [a, setA] = React.useState(50);
  const X = (v: number) => GX0 + (v / 100) * (GX1 - GX0);
  const Y = (p: number) => GY0 - p * (GY0 - GTOP - 4);
  const perf = (v: number, peak: number, width: number) => Math.exp(-(((v - peak) / width) ** 2));
  const xs = range(26, (i) => i * 4);
  const text = `Simple task: **${pct(perf(a, 68, 38))}** of best. Complex task: **${pct(perf(a, 38, 26))}** of best. Complex tasks peak at lower arousal. This is an idealised picture; the real relationship varies by person and task.`;
  return (
    <>
      <Chart name="inverted-u" label={plain(text)}>
        <Cv k="simple" pts={xs.map((v): Pt => [X(v), Y(perf(v, 68, 38))])} sw={2.2} single rough={0.4} dash="7 5" />
        <Cv k="complex" pts={xs.map((v): Pt => [X(v), Y(perf(v, 38, 26))])} stroke={C.blue} sw={2.6} single rough={0.4} />
        <L k={`ar-${a}`} x1={X(a)} x2={X(a)} y1={GTOP - 6} y2={GY0} stroke={C.red} sw={2.4} single rough={0.3} />
        <Label x={X(68) + 4} y={GTOP - 12} size={16}>simple task</Label>
        <Label x={X(38) - 4} y={GTOP - 12} size={16} anchor="end" color={C.blue}>complex task</Label>
        <Tick x={GX0} anchor="start">calm</Tick>
        <Tick x={GX1} anchor="end">very aroused</Tick>
      </Chart>
      <Dial label="Arousal" value={a} min={0} max={100} step={1} onChange={setA} fmt={String} />
      <StepText text={text} k="a" />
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
const dosePts = (half: number, top = 1): Pt[] => range(31, (i) => -3 + i * 0.2).map((v) => [DX(v), DY(effect(v, half, top))]);

function Dose({ start = "potency" }: { start?: DoseShow }) {
  const [show, setShow] = React.useState<DoseShow>(start);
  const [ec, setEc] = React.useState(-0.7);
  const [top, setTop] = React.useState(45);
  const [block, setBlock] = React.useState(50);
  const [dose, setDose] = React.useState(50);
  const [gap, setGap] = React.useState(1.6);
  const at = -3 + (dose / 100) * 6;
  const good = effect(at, -0.9);
  const bad = effect(at, -0.9 + gap);
  const text =
    show === "harm"
      ? `Benefit **${pct(good)}**, harm **${pct(bad)}**. ${good > 0.85 && bad > 0.35 ? "Past here a bigger dose adds little benefit and a lot of harm." : gap < 1.1 ? "The curves sit close together, so there is little room for error: this is why some medicines need blood levels." : "The best dose sits where benefit is high and harm is still low."}`
      : `Dashed: a full agonist alone. ${show === "potency" ? (ec < -0.1 ? "Blue reaches the same effect at a lower dose: more potent, not better." : ec > 0.1 ? "Blue needs a higher dose for the same effect: less potent, but it still gets there." : "Same potency.") : show === "partial" ? `Blue levels off at ${top}%: a ceiling. No dose goes past it. That is lower efficacy, which is a different thing from potency.` : block === 0 ? "No blocker yet, so the curves are the same." : "With a blocker on the same receptor (a competitive antagonist) the curve slides right: more agonist is needed for the same effect, but enough of it still wins."}`;
  return (
    <>
      <Chips label="What to compare" options={DOSE_SHOW} value={show} onChange={setShow} />
      <Chart name={`dose-${show}`} label={plain(text)}>
        <L k="dy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 6} sw={2} />
        <L k="full" x1={GX0} x2={GX1} y1={DY(1)} y2={DY(1)} stroke={C.soft} sw={1} single dash="3 5" />
        {show === "harm" ? (
          <>
            <Cv k="good" pts={dosePts(-0.9)} stroke={C.blue} sw={2.6} single rough={0.4} />
            <Cv k={`bad-${gap}`} pts={dosePts(-0.9 + gap)} stroke={C.red} sw={2.6} single rough={0.4} />
            <L k={`dose-${dose}`} x1={DX(at)} x2={DX(at)} y1={GTOP + 4} y2={GY0} sw={2} single rough={0.3} dash="6 4" />
            <E k="g-dot" cx={DX(at)} cy={DY(good)} w={10} h={10} fill={C.blue} fillStyle="solid" stroke={C.blue} sw={1} />
            <E k="b-dot" cx={DX(at)} cy={DY(bad)} w={10} h={10} fill={C.red} fillStyle="solid" stroke={C.red} sw={1} />
            <Label x={GX0 + 8} y={GTOP - 8} size={16} color={C.blue}>benefit</Label>
            <Label x={GX1} y={GTOP - 8} size={16} anchor="end" color={C.red}>harm</Label>
          </>
        ) : (
          <>
            <Cv k="ref" pts={dosePts(0)} sw={2.2} single rough={0.4} dash="7 5" />
            <Cv k={`yours-${show}-${ec}-${top}-${block}`} pts={show === "potency" ? dosePts(ec) : show === "partial" ? dosePts(0, top / 100) : dosePts((block / 100) * 2)} stroke={C.blue} sw={2.6} single rough={0.4} />
            <Label x={GX0 + 8} y={DY(1) - 8} size={16}>100% effect</Label>
          </>
        )}
        <Tick x={GX0} anchor="start">low dose</Tick>
        <Tick x={GX1} anchor="end">{"high dose (log scale) \u2192"}</Tick>
      </Chart>
      {show === "potency" ? <Dial label="Potency" value={ec} min={-1.5} max={1.5} step={0.05} onChange={setEc} fmt={(v) => (v < -0.1 ? "more potent" : v > 0.1 ? "less potent" : "same")} /> : null}
      {show === "partial" ? <Dial label="How far it can switch the receptor on" value={top} min={10} max={90} step={5} onChange={setTop} fmt={(v) => `${v}%`} /> : null}
      {show === "antagonist" ? <Dial label="Amount of blocker" value={block} min={0} max={100} step={5} onChange={setBlock} fmt={(v) => (v === 0 ? "none" : v < 40 ? "a little" : v < 75 ? "more" : "a lot")} /> : null}
      {show === "harm" ? <Dial label="Dose" value={dose} min={0} max={100} step={1} onChange={setDose} fmt={(v) => (v < 35 ? "low" : v < 65 ? "middle" : "high")} /> : null}
      {show === "harm" ? <Dial label="Distance between the curves" value={gap} min={0.4} max={2.8} step={0.1} onChange={setGap} fmt={(v) => (v < 1.1 ? "narrow window" : v > 2 ? "wide window" : "medium")} /> : null}
      <StepText text={text} k={show} />
    </>
  );
}

function HalfLife({ d }: { d: CurveData }) {
  const own = d.halfLife !== undefined || d.every !== undefined;
  const [med, setMed] = React.useState(LEVEL_MEDS[0]!.id);
  const m = LEVEL_MEDS.find((x) => x.id === med) ?? LEVEL_MEDS[0]!;
  const start = own ? (d.halfLife ?? 24) : m.h;
  const every = own ? (d.every ?? 24) : m.every;
  const [h, setH] = React.useState(start);
  const [plan, setPlan] = React.useState<DosePlan>(d.plan ?? "steady");
  const plot = levelPlot(h, every, plan, start);
  const { unit, ticks } = timeTicks(plot.span);
  const X = (t: number) => GX0 + (t / plot.span) * (GX1 - GX0);
  const Y = (c: number) => GY0 - (c / plot.top) * (GY0 - GTOP);
  const settle = 5 * h;
  const mark = plot.at !== null ? { t: plot.at, word: plan === "miss" ? "missed" : "stopped" } : settle < plot.span * 0.94 ? { t: settle, word: plan === "load" ? "settled anyway" : "settled" } : null;
  const text = levelWords(h, every, plan);
  return (
    <>
      {own ? null : (
        <Chips
          label="Medicine"
          options={LEVEL_MEDS}
          value={med}
          onChange={(id) => {
            setMed(id);
            setH(LEVEL_MEDS.find((x) => x.id === id)!.h);
          }}
        />
      )}
      <Chart name="half-life" label={`Half-life ${timeWords(h)}, a dose every ${timeWords(every)}. ${plain(text)}`}>
        <L k="hy" x1={GX0} y1={GY0 + 4} x2={GX0} y2={GTOP - 14} sw={2} />
        <Label x={GX0 + 8} y={GTOP - 12} size={15}>level in the blood</Label>
        {mark ? (
          <>
            <L k={`ev-${mark.t}`} x1={X(mark.t)} x2={X(mark.t)} y1={GTOP + 18} y2={GY0} stroke={C.red} sw={1.8} single rough={0.3} dash="5 4" />
            <Label x={Math.min(X(mark.t) + 6, GX1 - labelWidth(mark.word, 14))} y={GTOP + 16} size={14} color={C.red}>{mark.word}</Label>
          </>
        ) : null}
        <P k={`hl-${h}-${every}-${plan}`} d={line(plot.pts.map(([t, c]): Pt => [X(t), Y(c)]))} stroke={C.blue} sw={plot.doses.length > 40 ? 1.5 : 2.2} single rough={0.2} />
        {ticks.map((t) => <Label key={t.n} x={X(t.t)} y={GY0 + 20} size={13} anchor="middle" bold={false}>{String(t.n)}</Label>)}
        <Label x={GX1} y={GY0 + 40} size={14} anchor="end" bold={false}>{`${unit}, one dose ${every === 24 ? "a day" : `every ${timeWords(every)}`}`}</Label>
      </Chart>
      <Chips label="Doses" options={own && d.plan !== "load" ? DOSE_PLANS.filter((x) => x.id !== "load") : DOSE_PLANS} value={plan} onChange={setPlan} />
      <Dial label="Half-life" value={h} min={Math.max(1, Math.round(start / 4))} max={Math.round(start * 2)} step={start >= 96 ? 12 : start >= 12 ? 1 : 0.5} onChange={setH} fmt={timeWords} />
      <StepText text={text} k={`${med}-${plan}`} />
    </>
  );
}

export function CurveWidget({ d }: { d: CurveData }) {
  return (
    <WidgetFrame label="Curve" title={d.title} caption={d.caption} testID="w-curve">
      {d.kind === "normal" ? d.second !== undefined ? <TwoGroups start={d.second} /> : d.sample ? <SampleMeans /> : <Normal /> : null}
      {d.kind === "sdt" ? <Cutoff d={d} /> : null}
      {d.kind === "forgetting" ? <Forgetting /> : null}
      {d.kind === "inverted-u" ? <Arousal /> : null}
      {d.kind === "dose-response" ? <Dose start={d.show} /> : null}
      {d.kind === "half-life" ? <HalfLife d={d} /> : null}
    </WidgetFrame>
  );
}
