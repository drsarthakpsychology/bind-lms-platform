import * as React from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, G, Line, SvgXml, Text as SvgText } from "react-native-svg";

import { reasonOf } from "@/api/errors";
import type { Figure, FigureData, FlowData, LayersData, SynapseData } from "@/api/contract";
import { useFigure } from "@/api/queries";
import { Button } from "@/ds/button";
import { Skeleton } from "@/ds/parts";
import { T } from "@/ds/text";
import { haptic } from "@/lib/haptics";
import { finite, safeSvgXml } from "@/lib/svg-safe";
import { Press, Seen, TraceInk } from "@/motion";
import { Arrow, C, E, L, Label, P, R, SketchSheet, fit, plain, wrap } from "@/sketch/ink";
import { fonts, space, useTheme } from "@/theme";
import { Rich } from "../rich";
import { WidgetFrame } from "./frame";

/**
 * The hand-drawn study diagrams, drawn natively with the sketch kit
 * (src/sketch/ink.tsx: the website's rough.js generator, options and seeds),
 * so a diagram wobbles exactly as it does on the website.
 */

const W = 320;

/* --------------------------------------------------------------- moodline */

const ML_LINE = { stroke: C.blue, sw: 2.6, single: true, rough: 0.3 };

const ML_H = 176;
const ML_L = 82;
const mlX = (i: number, n: number) => ML_L + 10 + (i * (W - ML_L - 22)) / Math.max(1, n - 1);
const mlY = (v: number) => 4 + ((3 - v) / 6) * (ML_H - 28);
const moodPoints = (series: number[]): [number, number][] => series.map((v, i) => [mlX(i, series.length), mlY(Math.max(-3, Math.min(3, v)))]);
/** Each zone is named in the margin, so the line never runs through a word. */
const ZONES: { name: string[]; from: number; to: number; fill?: string }[] = [
  { name: ["mania"], from: 3, to: 2, fill: C.red },
  { name: ["hypomania"], from: 2, to: 1 },
  { name: ["usual self"], from: 1, to: -1 },
  { name: ["low mood"], from: -1, to: -2 },
  { name: ["major", "depression"], from: -2, to: -3, fill: C.soft },
];

export function Moodline({ series, labels }: { series: number[]; labels?: string[] }) {
  const h = ML_H;
  // Kept while the numbers are the same list, so the line that draws itself is not rebuilt.
  const pts = React.useMemo(() => moodPoints(series), [series]);
  // Straight from point to point: a smoothed line would show a mood nobody recorded.
  const line = React.useMemo(() => ({ t: "path" as const, d: pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") }), [pts]);
  return (
    <Seen>
    <SketchSheet name="moodline" w={W} h={h} label={`Mood over time, from minus 3 (very low) to plus 3 (very high): ${series.join(", ")}`}>
      {ZONES.map((z) => (
        <React.Fragment key={z.name[0]}>
          {z.fill ? <R k={`ml-z-${z.name[0]}`} x={ML_L + 2} y={mlY(z.from) + 1} w={W - ML_L - 6} h={mlY(z.to) - mlY(z.from) - 2} stroke="none" fill={z.fill} gap={8} fw={0.8} /> : null}
          <Label x={ML_L - 6} y={(mlY(z.from) + mlY(z.to)) / 2 + 4 - (z.name.length - 1) * 6.5} size={12} lines={z.name} anchor="end" />
        </React.Fragment>
      ))}
      <L k="ml-y" x1={ML_L} y1={mlY(3)} x2={ML_L} y2={mlY(-3)} sw={1.4} />
      <L k="ml-axis" x1={ML_L} y1={mlY(0)} x2={W - 6} y2={mlY(0)} stroke={C.soft} sw={1.2} dash="4 4" single />
      {/* The mood line draws itself left to right the first time it is on screen. */}
      <TraceInk k="ml-line" shape={line} o={ML_LINE} />
      {pts.map(([px, py], i) => (
        <E key={i} k={`ml-p${i}`} cx={px} cy={py} w={6} h={6} fill={C.ink} fillStyle="solid" stroke={C.ink} sw={1} />
      ))}
      {(labels ?? []).map((l, i, all) => <Label key={l + i} x={ML_L + 10 + (i * (W - ML_L - 22)) / Math.max(1, all.length - 1)} y={h - 7} size={12} anchor={i === 0 ? "start" : i === all.length - 1 ? "end" : "middle"} bold={false} color={C.soft}>{l}</Label>)}
    </SketchSheet>
    </Seen>
  );
}

/* ------------------------------------------------------------------- flow */

type Placed = { id: string; label: string; detail?: string; x: number; y: number; w: number; h: number; lines: string[]; size: number };

function box(label: string, maxW: number): { lines: string[]; size: number; w: number; h: number } {
  const f = fit(label, maxW - 20, 3, [15, 13]) ?? { lines: wrap(label, maxW - 20, 13), size: 13 };
  return { ...f, w: maxW, h: 20 + f.lines.length * Math.round(f.size * 1.15) };
}

export function layoutFlow(d: FlowData): { nodes: Placed[]; h: number; edges: [string, string][] } {
  if (d.layout === "cycle") {
    const n = d.nodes.length;
    const cx = W / 2;
    const r = 96;
    const cy = r + 50;
    const nodes = d.nodes.map((nd, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const b = box(plain(nd.label), 112);
      return { id: nd.id, label: nd.label, detail: nd.detail, x: cx + r * Math.cos(a) - b.w / 2, y: cy + r * Math.sin(a) - b.h / 2, ...b };
    });
    return { nodes, h: cy + r + 56, edges: d.nodes.map((nd, i) => [nd.id, d.nodes[(i + 1) % n]!.id]) };
  }
  if (d.layout === "tree") {
    const depth = new Map<string, number>();
    const of = (id: string, seen = 0): number => {
      if (depth.has(id)) return depth.get(id)!;
      const nd = d.nodes.find((x) => x.id === id);
      // A parent loop in the data must not recurse forever.
      const v = nd?.parent && seen < d.nodes.length ? of(nd.parent, seen + 1) + 1 : 0;
      depth.set(id, v);
      return v;
    };
    d.nodes.forEach((n) => of(n.id));
    const levels: string[][] = [];
    d.nodes.forEach((n) => (levels[depth.get(n.id)!] ??= []).push(n.id));
    const nodes: Placed[] = [];
    let y = 12;
    levels.forEach((ids) => {
      const each = (W - 16) / ids.length;
      const placed = ids.map((id, i) => {
        const nd = d.nodes.find((x) => x.id === id)!;
        const b = box(plain(nd.label), Math.min(150, each - 8));
        return { id, label: nd.label, detail: nd.detail, x: 8 + each * i + (each - b.w) / 2, y, ...b };
      });
      nodes.push(...placed);
      y += Math.max(...placed.map((p) => p.h)) + 40;
    });
    return { nodes, h: y - 24, edges: d.nodes.filter((n) => n.parent).map((n) => [n.parent!, n.id]) };
  }
  // chain: one column, top to bottom (a phone is narrow).
  let y = 12;
  const nodes = d.nodes.map((nd) => {
    const b = box(plain(nd.label), 240);
    const p = { id: nd.id, label: nd.label, detail: nd.detail, x: (W - b.w) / 2, y, ...b };
    y += b.h + 34;
    return p;
  });
  return { nodes, h: y - 20, edges: d.nodes.slice(1).map((nd, i) => [d.nodes[i]!.id, nd.id]) };
}

export function FlowWidget({ d }: { d: FlowData }) {
  const { nodes, h, edges } = React.useMemo(() => layoutFlow(d), [d]);
  const [on, setOn] = React.useState<string | null>(null);
  const at = (id: string) => nodes.find((n) => n.id === id)!;
  const current = on ? at(on) : null;
  return (
    <WidgetFrame label="Diagram" title={d.title} caption={d.caption} testID="w-flow">
      <SketchSheet name="flow" w={W} h={h} label={`${d.title ? plain(d.title) + ". " : ""}${nodes.map((n) => plain(n.label)).join(", then ")}`}>
        {edges.map(([a, b], i) => {
          const A = at(a);
          const B = at(b);
          if (!A || !B) return null;
          const from: [number, number] = d.layout === "chain" || d.layout === "tree" ? [A.x + A.w / 2, A.y + A.h + 2] : [A.x + A.w / 2, A.y + A.h / 2];
          const to: [number, number] = d.layout === "chain" || d.layout === "tree" ? [B.x + B.w / 2, B.y - 4] : [B.x + B.w / 2, B.y + B.h / 2];
          if (d.layout === "cycle") {
            // Shorten the arrow so it starts and ends at the box edges.
            const dx = to[0] - from[0];
            const dy = to[1] - from[1];
            const len = Math.hypot(dx, dy) || 1;
            const cut = 40 / len;
            return <Arrow key={i} k={`fl-e${a}-${b}`} from={[from[0] + dx * cut, from[1] + dy * cut]} to={[to[0] - dx * cut, to[1] - dy * cut]} bend={0.18} stroke={C.soft} />;
          }
          return <Arrow key={i} k={`fl-e${a}-${b}`} from={from} to={to} stroke={C.soft} />;
        })}
        {nodes.map((n) => {
          const active = n.id === on;
          return (
            <G
              key={n.id}
              onPress={() => {
                setOn(active ? null : n.id);
              }}
            >
              <R k={`fl-${n.id}`} x={n.x} y={n.y} w={n.w} h={n.h} fill={active ? C.lime : C.paper} fillStyle="solid" sw={1.8} />
              <Label x={n.x + n.w / 2} y={n.y + 14 + n.size * 0.6} lines={n.lines} size={n.size} anchor="middle" color={active ? C.onLime : C.ink} />
            </G>
          );
        })}
      </SketchSheet>
      {current?.detail ? <Rich text={current.detail} v="reading" /> : nodes.some((n) => n.detail) ? <T v="small" tone="muted">Tap a box to read about it.</T> : null}
    </WidgetFrame>
  );
}

/* ----------------------------------------------------------------- layers */

export function LayersWidget({ d }: { d: LayersData }) {
  const [on, setOn] = React.useState<number | null>(null);
  const n = d.layers.length;
  const h = d.shape === "rings" ? 260 : 40 + n * 52;
  const shapes = d.layers.map((l, i) => {
    const label = plain(l.label);
    if (d.shape === "pyramid") {
      // Index 0 is the top (narrowest).
      const top = 20 + i * 52;
      const wTop = 40 + i * ((W - 80) / n);
      const wBot = 40 + (i + 1) * ((W - 80) / n);
      return { label, path: `M${W / 2 - wTop / 2} ${top} L${W / 2 + wTop / 2} ${top} L${W / 2 + wBot / 2} ${top + 48} L${W / 2 - wBot / 2} ${top + 48} Z`, tx: W / 2, ty: top + 30 };
    }
    if (d.shape === "rings") {
      const r = 120 - i * (100 / n);
      return { label, ellipse: { cx: W / 2, cy: 130, w: r * 2.4, h: r * 2 }, tx: W / 2, ty: 130 - r + 24 };
    }
    if (d.shape === "iceberg") {
      const top = 20 + i * 52;
      return { label, path: `M${60 + i * 6} ${top} L${W - 60 - i * 6} ${top} L${W - 50 - i * 10} ${top + 48} L${50 + i * 10} ${top + 48} Z`, tx: W / 2, ty: top + 30 };
    }
    const top = 20 + i * 52;
    return { label, path: `M24 ${top} L${W - 24} ${top} L${W - 24} ${top + 46} L24 ${top + 46} Z`, tx: W / 2, ty: top + 29 };
  });
  return (
    <WidgetFrame label="Diagram" title={d.title} caption={d.caption} testID="w-layers">
      <SketchSheet name="layers" w={W} h={h} label={`${d.title ? plain(d.title) + ": " : ""}${shapes.map((s) => s.label).join(", ")}`}>
        {d.shape === "iceberg" ? <P k="ice-water" d={`M8 ${20 + 52 - 4} Q 80 ${20 + 52 - 12} 160 ${20 + 52 - 4} T ${W - 8} ${20 + 52 - 4}`} stroke={C.blue} sw={1.6} single /> : null}
        {shapes.map((s, i) => {
          const active = on === i;
          const fill = active ? C.lime : d.shape === "iceberg" && i > 0 ? C.wash : C.paper;
          return (
            <G
              key={i}
              onPress={() => {
                setOn(active ? null : i);
              }}
            >
              {"ellipse" in s && s.ellipse ? <E k={`ly-${i}`} cx={s.ellipse.cx} cy={s.ellipse.cy} w={s.ellipse.w} h={s.ellipse.h} fill={fill} fillStyle="solid" sw={1.8} /> : <P k={`ly-${i}`} d={(s as { path: string }).path} fill={fill} fillStyle="solid" sw={1.8} />}
              <Label x={s.tx} y={s.ty} size={17} anchor="middle" color={active ? C.onLime : C.ink}>
                {s.label}
              </Label>
            </G>
          );
        })}
      </SketchSheet>
      {on !== null ? <Rich text={d.layers[on]!.detail} v="reading" /> : <T v="small" tone="muted">Tap a layer to read about it.</T>}
    </WidgetFrame>
  );
}

/* ---------------------------------------------------------------- synapse */

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function Transmitter({ x, t, color }: { x: number; t: SharedValue<number>; color: string }) {
  const props = useAnimatedProps(() => ({ cy: 92 + t.value * 64, opacity: t.value > 0 && t.value < 1 ? 1 : 0.0001 }));
  return <AnimatedCircle cx={x} r={4} fill={color} animatedProps={props} />;
}

const DRUG: Record<SynapseData["drug"], { name: string; what: string }> = {
  none: { name: "No medicine", what: "Serotonin is released, binds, then is pumped back into the first cell and broken down." },
  ssri: { name: "SSRI", what: "The reuptake pump is blocked, so serotonin stays in the gap longer and keeps binding." },
  snri: { name: "SNRI", what: "Serotonin and noradrenaline pumps are both blocked, so both stay in the gap longer." },
  maoi: { name: "MAOI", what: "The enzyme that breaks serotonin down is blocked, so more is stored and released." },
};

export function SynapseWidget({ d }: { d: SynapseData }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  const [fired, setFired] = React.useState(0);
  const fire = () => {
    haptic.select();
    t.set(0);
    t.set(withTiming(1, { duration: reduce ? 0 : 1400, easing: Easing.inOut(Easing.quad) }));
    setFired((n) => n + 1);
  };
  const drug = DRUG[d.drug] ?? DRUG.none;
  const blockPump = d.drug === "ssri" || d.drug === "snri";
  return (
    <WidgetFrame label="Synapse" title={`What ${drug.name === "No medicine" ? "happens at a synapse" : `an ${drug.name} does`}`} caption={d.caption} testID="w-synapse">
      <SketchSheet name={`synapse-${d.drug}`} w={W} h={230} label={`A synapse. ${drug.what}`}>
        <P k="syn-pre" d="M40 20 L280 20 L280 70 Q160 110 40 70 Z" fill={C.wash} fillStyle="solid" sw={2} />
        <P k="syn-post" d="M40 210 L280 210 L280 168 Q160 140 40 168 Z" fill={C.wash} fillStyle="solid" sw={2} />
        {[100, 140, 180, 220].map((x, i) => (
          <E key={x} k={`syn-v${i}`} cx={x} cy={52} w={22} h={22} fill={C.paper} fillStyle="solid" sw={1.4} />
        ))}
        {[110, 160, 210].map((x, i) => (
          <R key={x} k={`syn-r${i}`} x={x - 8} y={150} w={16} h={12} fill={C.blue} fillStyle="solid" sw={1.2} />
        ))}
        <R k="syn-pump" x={262} y={70} w={18} h={22} fill={blockPump ? C.red : C.lime} fillStyle="solid" sw={1.4} />
        {blockPump ? <L k="syn-pump-x" x1={256} y1={66} x2={286} y2={96} stroke={C.ink} sw={2.4} /> : null}
        {d.drug === "maoi" ? (
          <>
            <E k="syn-mao" cx={64} cy={44} w={26} h={18} fill={C.red} fillStyle="solid" sw={1.2} />
            <L k="syn-mao-x" x1={52} y1={34} x2={76} y2={54} stroke={C.ink} sw={2.4} />
          </>
        ) : null}
        <Label x={160} y={16} size={12} anchor="middle" bold={false} color={C.soft}>
          first cell
        </Label>
        <Label x={160} y={226} size={12} anchor="middle" bold={false} color={C.soft}>
          next cell
        </Label>
        {[112, 136, 160, 184, 208].map((x) => (
          <Transmitter key={x} x={x} t={t} color={c.sk.blue} />
        ))}
      </SketchSheet>
      <T>{drug.what}</T>
      <Button kind="quiet" label={fired ? "Send another signal" : "Send a signal"} onPress={fire} testID="synapse-fire" />
    </WidgetFrame>
  );
}

/* ----------------------------------------------------------------- figure */

/** Light up one part of the server's figure SVG: shapes and lines that carry its id. */
export function highlight(svg: string, id: string | null, color: string): string {
  if (!id) return svg;
  return svg.replace(new RegExp(`data-(part|line)="${id.replace(/[^a-zA-Z0-9_-]/g, "")}"`, "g"), (m) => `${m} stroke="${color}" stroke-width="3.5"`);
}

/** The numbers beside the drawing, each with a line to its part, laid out by the server exactly as on the website. */
function Numbers({ m, labels, on, onPick }: { m: NonNullable<Figure["margin"]>; labels: Figure["labels"]; on: string | null; onPick: (id: string) => void }) {
  const c = useTheme();
  const r = 12 * m.px;
  const [vx, , vw] = m.viewBox;
  return (
    <Svg width="100%" height="100%" viewBox={m.viewBox.join(" ")} style={{ position: "absolute" }}>
      {m.at.map((p) => {
        const l = labels.find((x) => x.id === p.id);
        if (!l || !Number.isFinite(l.x) || !Number.isFinite(l.y)) return null;
        const hot = on === p.id;
        const cx = p.side === "left" ? m.left - r : m.right + r;
        const line = hot ? c.sk.blue : c.sk.ink;
        return (
          <G key={p.id} onPress={() => onPick(p.id)}>
            <Line x1={p.side === "left" ? cx + r : cx - r} y1={p.y} x2={l.x} y2={l.y} stroke={line} strokeOpacity={hot ? 1 : on ? 0.25 : 0.6} strokeWidth={(hot ? 2.2 : 1.1) * m.px} />
            <Circle cx={l.x} cy={l.y} r={(hot ? 4 : 2.6) * m.px} fill={line} stroke={c.sk.paper} strokeWidth={m.px} />
            <Circle cx={p.side === "left" ? (vx + cx) / 2 : (vx + vw + cx) / 2} cy={p.y} r={20 * m.px} fill="transparent" />
            <Circle cx={cx} cy={p.y} r={r} fill={hot ? c.sk.lime : c.sk.paper} stroke={c.sk.ink} strokeWidth={1.6 * m.px} />
            <SvgText x={cx} y={p.y + 4 * m.px} textAnchor="middle" fontSize={11 * m.px} fontFamily={fonts.semibold} fill={hot ? c.onLime : c.sk.ink}>
              {String(p.n)}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

export function FigureWidget({ d }: { d: FigureData }) {
  const c = useTheme();
  const q = useFigure(d.id);
  const [on, setOn] = React.useState<string | null>(d.quiz ? null : (d.focus?.[0] ?? null));
  const [shown, setShown] = React.useState<Set<string>>(new Set());
  const raw = q.data ? (c.dark ? q.data.svg?.dark : q.data.svg?.light) : undefined;
  // safeSvgXml: some valid SVG (marker orient, pointer-events) closes the app on Android.
  const xml = React.useMemo(() => safeSvgXml(highlight(raw ?? "", on, c.sk.blue)), [raw, on, c.sk.blue]);
  if (!q.data) {
    return (
      <WidgetFrame label="Figure" title={d.title} testID="w-figure">
        {q.isError ? <T tone="muted">{`The drawing could not load. ${reasonOf(q.error)}`}</T> : <Skeleton h={180} r={12} />}
      </WidgetFrame>
    );
  }
  const f = q.data;
  const [ax, ay, vw, vh] = String(f.viewBox ?? "").split(/\s+/).map(Number);
  // The server sends each label's website number (n); sort by it so web and app agree. Older answers have no n: keep their order.
  const labels = (Array.isArray(f.labels) ? f.labels.filter((l) => l && typeof l.id === "string") : [])
    .map((l, i) => ({ ...l, num: typeof l.n === "number" && Number.isFinite(l.n) ? l.n : i + 1 }))
    .sort((a, b) => a.num - b.num);
  const m = f.margin && f.margin.viewBox.length === 4 && f.margin.viewBox.every(Number.isFinite) && f.margin.viewBox[2] > 0 && f.margin.viewBox[3] > 0 ? f.margin : null;
  const ratio = m ? m.viewBox[2] / m.viewBox[3] : finite(vw) > 0 && finite(vh) > 0 ? vw! / vh! : 320 / 180;
  const part = (n: number, of: number) => `${(100 * n) / of}%` as const;
  const art = m ? { position: "absolute" as const, left: part(finite(ax) - m.viewBox[0], m.viewBox[2]), top: part(finite(ay) - m.viewBox[1], m.viewBox[3]), width: part(finite(vw), m.viewBox[2]), height: part(finite(vh), m.viewBox[3]) } : { width: "100%" as const, height: "100%" as const };
  const pick = (id: string) => {
    haptic.select();
    setOn((o) => (o === id && !d.quiz ? null : id));
    if (d.quiz) setShown((s) => new Set(s).add(id));
  };
  const cur = labels.find((l) => l.id === on);
  return (
    <WidgetFrame label={d.quiz ? "Name the parts" : "Figure"} title={d.title ?? f.title} caption={d.caption ?? f.summary} testID="w-figure">
      <View accessible={!m} accessibilityRole="image" accessibilityLabel={`${f.title}. ${d.quiz ? "" : labels.map((l) => l.name).join(", ")}`} style={{ width: "100%", aspectRatio: ratio, backgroundColor: c.sk.paper, borderRadius: 12, overflow: "hidden" }}>
        <View style={art}>{xml ? <SvgXml xml={xml} width="100%" height="100%" /> : null}</View>
        {m ? <Numbers m={m} labels={f.labels} on={on} onPick={pick} /> : null}
      </View>
      {cur ? <Rich text={`**${cur.name}.** ${cur.about}`} v="reading" /> : null}
      {/* Names as chips in two columns, so the picture stays near while a student taps through them. */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {labels.map((l) => {
          const hidden = d.quiz && !shown.has(l.id);
          const active = on === l.id;
          return (
            <Press
              key={l.id}
              style={{ width: "48%", flexGrow: 1 }}
              accessibilityRole="button"
              accessibilityLabel={hidden ? `Part ${l.num}: tap to name it` : `${l.num}. ${l.name}`}
              accessibilityState={{ selected: active }}
              onPress={() => pick(l.id)}
              innerStyle={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[2], paddingVertical: space[1], borderRadius: 10, borderWidth: 1.5, borderColor: active ? c.ink : c.cardLine, backgroundColor: active ? c.sk.lime : c.card }}
              testID={`part-${l.id}`}
            >
              <T v="small" num style={{ fontFamily: fonts.semibold, ...(active ? { color: c.onLime } : {}) }}>
                {l.num}
              </T>
              <T v="small" style={{ flex: 1, ...(active ? { color: c.onLime } : {}) }}>
                {hidden ? "Tap to name it" : l.name}
              </T>
            </Press>
          );
        })}
      </View>
    </WidgetFrame>
  );
}
