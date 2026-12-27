import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";
import { Circle, G, Line, Rect, Svg, SvgXml, Text as SvgText } from "react-native-svg";

import type { Figure } from "@/api/contract";
import { keys } from "@/api/queries";
import { api } from "@/auth";
import { haptic } from "@/lib/haptics";
import { finite, safeSvgXml } from "@/lib/svg-safe";
import { NERVOUS_STEPS, neuronWords, spikesFor } from "@/library/drawing-words";
import { bestView, BRAIN_PART, isDeep, partName, partsInPlay } from "@/models3d/shared/brain-parts";
import type { BrainViewId, RegionId } from "@/models3d/shared/brain-info";
import { DOPAMINE_3D } from "@/models3d/shared/brain-paths";
import { DA_PATHS, DOPAMINE_DRUGS, pathsLook, pathwaySay, type DopamineDrug, type PathId } from "@/models3d/shared/dopamine";
import { Button, ErrorBox, Link, Press, Row, Segmented, Skeleton, Slider, T, Tabs, useLook } from "@/next/kit";
import { font, radius } from "@/next/kit/tokens";
import type { MedDiagram } from "@/practise/contract";
import { Steps } from "./curves";
import { Art, Drawing, Line2, Rich, W } from "./frame";
import { BrainStill, Model, Still } from "./model";

type Of<K extends MedDiagram["kind"]> = Extract<MedDiagram, { kind: K }>;

/* ------------------------------------------------------------ the 3D brain */
const VIEWS: { id: BrainViewId; title: string }[] = [
  { id: "side", title: "Side" },
  { id: "inside", title: "Inside" },
  { id: "middle", title: "Cut in half" },
  { id: "below", title: "Below" },
];
export function BrainMap({ d }: { d: Of<"brainmap"> }) {
  const focus = partsInPlay(d);
  const [pick, setPick] = React.useState<string | null>(focus[0] ?? null);
  const [view, setView] = React.useState<BrainViewId>(bestView(focus[0] ?? null));
  const [hurt, setHurt] = React.useState(false);
  const name = pick ? partName(pick) : null;
  const choose = (id: string) => {
    if (!(focus as string[]).includes(id)) return;
    setPick(id);
    setHurt(false);
    setView((v) => (isDeep(id) ? (v === "inside" || v === "middle" ? v : "inside") : v === "inside" ? bestView(id) : v));
  };
  const wrong = pick ? BRAIN_PART[pick as RegionId]?.hurt : undefined;
  return (
    <Drawing title={d.title} caption={d.caption} testID="d-brain">
      <Model kind="brain" state={{ focus, pick: pick as RegionId | null, view, marks: focus.length > 1, name: name ?? undefined }} onPick={choose} label={`The brain in 3D${name ? `, ${name} picked` : ""}`} flat={<BrainStill focus={focus} pick={pick} inside={view === "inside" || view === "middle"} onPick={choose} label="The brain from the left side" />} />
      <Tabs items={VIEWS} on={view} onChange={(v) => setView(v as BrainViewId)} />
      {focus.map((id, k) => (
        <Row key={id} flat lead={<T v="num">{String(k + 1)}</T>} title={partName(id)} sub={d.notes?.[id]} picked={id === pick ? true : undefined} onPress={() => choose(id)} />
      ))}
      {wrong ? (
        <>
          <Link onPress={() => setHurt(!hurt)} testID="brain-hurt">
            {hurt ? "Hide what goes wrong" : `What if the ${name!.toLowerCase()} is hurt?`}
          </Link>
          {hurt ? <T v="read">{wrong}</T> : null}
        </>
      ) : null}
    </Drawing>
  );
}

export function Pathways({ d }: { d: Of<"pathways"> }) {
  const [pick, setPick] = React.useState<PathId>(d.focus ?? "mesolimbic");
  const [drug, setDrug] = React.useState<DopamineDrug>(d.partial ? "partial" : d.atypical ? "d2-2a" : "d2");
  const p = DA_PATHS.find((x) => x.id === pick)!;
  return (
    <Drawing title={d.focus ? "What an antipsychotic does on the dopamine pathways" : `What ${d.medName} does in the dopamine pathways`} caption={d.caption} testID="d-pathways">
      <Model kind="brain" state={pathsLook(pick, drug, DOPAMINE_3D)} onPick={(id) => DA_PATHS.some((x) => x.id === id) && setPick(id as PathId)} label={`A see-through brain, front to the left, with the four dopamine paths; ${p.name} picked`} flat={<Still name={`path-${pick}`} label={`${p.name} path`} />} />
      <Tabs items={DA_PATHS.map((x) => ({ id: x.id, title: x.name }))} on={pick} onChange={(id) => setPick(id as PathId)} />
      <Rich v="read" live>
        {`**${p.name}:** ${p.role}.${drug === "none" ? "" : ` ${pathwaySay(pick, drug)}`}`}
      </Rich>
      <T v="label">Medicine</T>
      {DOPAMINE_DRUGS.map((x) => (
        <Row key={x.id} flat title={x.name} picked={x.id === drug ? true : undefined} onPress={() => (haptic.select(), setDrug(x.id))} />
      ))}
    </Drawing>
  );
}

/* ----------------------------------------------------------- one nerve cell */
export function Neuron({ title, caption }: { title: string; caption?: string | null }) {
  const { c } = useLook();
  const [push, setPush] = React.useState(30);
  const [myelin, setMyelin] = React.useState(true);
  const [held, setHeld] = React.useState<{ n: number; push: number; shot: number } | null>(null);
  const n = held?.n ?? 0;
  const word = (v: number) => (v < 34 ? "weak" : v < 67 ? "medium" : "strong");
  const X = (t: number) => 6 + t * 328;
  const Y = (mv: number) => 10 + ((40 - mv) / 125) * 88;
  const d = [`M ${X(0)} ${Y(-70)}`];
  if (held && !n) {
    const top = -70 + (held.push / 50) * 14;
    d.push(`L ${X(0.12)} ${Y(-70)} L ${X(0.2)} ${Y(top)} L ${X(0.7)} ${Y(top)} L ${X(0.8)} ${Y(-70)} L ${X(1)} ${Y(-70)}`);
  } else if (n) {
    const gap = 0.78 / n;
    for (let i = 0; i < n; i++) {
      const t = 0.08 + i * gap;
      d.push(`L ${X(t)} ${Y(-62)} L ${X(t + 0.014)} ${Y(32)} L ${X(t + 0.034)} ${Y(-80)} L ${X(t + Math.min(gap * 0.8, 0.09))} ${Y(-70)}`);
    }
    d.push(`L ${X(1)} ${Y(-70)}`);
  }
  return (
    <Drawing title={title} caption={caption} testID="d-neuron">
      <Model kind="neuron" state={{ myelin, shot: held?.shot ?? 0, weak: !n, count: Math.max(1, n), gap: 3200 / Math.max(1, n) }} label={`A neuron ${myelin ? "with" : "without"} myelin`} flat={<Still name={myelin ? "neuron-myelin" : "neuron-bare"} label="A neuron" />} />
      <Segmented items={["With myelin", "Without myelin"]} on={myelin ? 0 : 1} onChange={(i) => setMyelin(i === 0)} label="Myelin" />
      <Slider label="How strong is the push?" value={push} min={0} max={100} onChange={setPush} words={word} ends={["weak", "strong"]} testID="push" />
      <Button soft onPress={() => (haptic.select(), setHeld((h) => ({ n: spikesFor(push), push, shot: (h?.shot ?? 0) + 1 })))} testID="push-hold">
        Hold the push
      </Button>
      {held ? (
        <Art w={340} h={110} label={n ? `${n} spikes, all the same height` : "A small bump that stays below the firing line"}>
          <Line2 d={`M 6 ${Y(-55)} H 334`} colour={c.brickword} wide={1.8} dash="6 5" />
          <W x={334} y={Y(-55) - 6} anchor="end" size={13} colour={c.brickword}>
            firing line
          </W>
          <Line2 d={d.join(" ")} colour={c.word} />
        </Art>
      ) : null}
      <Rich v="read" live>
        {neuronWords(held ? n : null, myelin)}
      </Rich>
    </Drawing>
  );
}

/* ------------------------------------------------------- the nervous system */
const PLACE: Record<string, [string, number, number, number]> = {
  ns: ["Nervous system", 92, 4, 156],
  cns: ["Brain and spinal cord", 0, 74, 164],
  pns: ["Nerves", 212, 74, 100],
  somatic: ["Voluntary", 128, 144, 100],
  auto: ["Automatic", 240, 144, 100],
  symp: ["Fight or flight", 80, 214, 122],
  para: ["Rest and digest", 212, 214, 128],
};
const LINKS = [["ns", "cns"], ["ns", "pns"], ["pns", "somatic"], ["pns", "auto"], ["auto", "symp"], ["auto", "para"]] as const;
export function Nervous({ title, caption }: { title: string; caption?: string | null }) {
  const { c } = useLook();
  const [i, setI] = React.useState(0);
  const s = NERVOUS_STEPS[i]!;
  return (
    <Drawing title={title} caption={caption} testID="d-nervous">
      <Art w={340} h={256} label={`${s.name}. ${s.text}`}>
        {LINKS.map(([a, b]) => {
          const [, ax, ay, aw] = PLACE[a]!;
          const [, bx, by, bw] = PLACE[b]!;
          const on = s.flow.some(([p, q]) => p === a && q === b);
          return <Line key={b} x1={ax + aw / 2} y1={ay + 38} x2={bx + bw / 2} y2={by} stroke={on ? c.word : c.rest} strokeWidth={on ? 4 : 3} />;
        })}
        {Object.entries(PLACE).map(([id, [name, x, y, w]]) => {
          const on = s.on.includes(id);
          return (
            <G key={id}>
              <Rect x={x} y={y} width={w} height={38} rx={6} fill={on ? c.blue : c.rest} />
              <W x={x + w / 2} y={y + 24} anchor="middle" size={14} colour={on ? "#ffffff" : c.ink}>
                {name}
              </W>
            </G>
          );
        })}
      </Art>
      <T v="h3">{s.name}</T>
      <T v="read" accessibilityLiveRegion="polite">
        {s.text}
      </T>
      <Steps at={i} of={NERVOUS_STEPS.length} onChange={setI} />
    </Drawing>
  );
}

/* -------------------------------------------------- a labelled study figure */
const useFigure = (id: string) => useQuery({ queryKey: keys.figure(id), queryFn: () => api.get<Figure>(`/study/figures/${encodeURIComponent(id)}`), staleTime: 24 * 60 * 60_000 });
/** The website's drawing in the colours of the new look; the picked part in blue. */
function figureXml(svg: string, on: string | null, c: ReturnType<typeof useLook>["c"]): string {
  const map: Record<string, string> = { "#1d44d8": c.word, "#6f8cff": c.word, "#cdf24b": c.hi, "#111111": c.ink, "#c4271b": c.brickword, "#ff6b5e": c.brickword, "#4d4d4d": c.soft, "#b5b5b5": c.soft, "#f0f0f0": c.rest, "#1e1e1e": c.rest, "#e2e2e2": c.line, "#2a2a2a": c.line, "#181818": c.card, ...(c.dark ? { "#ffffff": c.ink } : null) };
  const drawn = svg.replace(/<svg /, `<svg font-family="${font.medium}" `).replace(/#[0-9a-fA-F]{6}\b/g, (h) => map[h.toLowerCase()] ?? h);
  if (!on) return safeSvgXml(drawn);
  return safeSvgXml(drawn.replace(new RegExp(`data-(part|line)="${on.replace(/[^a-zA-Z0-9_-]/g, "")}"`, "g"), (m) => `${m} stroke="${c.word}" stroke-width="3.5"`));
}
export function StudyFigure({ id, title }: { id: string; title?: string | null }) {
  const { c, dark, scale } = useLook();
  const q = useFigure(id);
  const [on, setOn] = React.useState<string | null>(null);
  const raw = q.data ? (dark ? q.data.svg?.dark : q.data.svg?.light) : null;
  const xml = React.useMemo(() => (raw ? figureXml(raw, on, c) : ""), [raw, on, c]);
  if (!q.data) return q.isError ? <ErrorBox what="the drawing" error={q.error} onRetry={() => q.refetch()} /> : <Skeleton kind="card" />;
  const f = q.data;
  const [ax = 0, ay = 0, vw = 320, vh = 180] = String(f.viewBox ?? "").split(/\s+/).map((n) => finite(Number(n)));
  const labels = (f.labels ?? []).map((l, i) => ({ ...l, num: typeof l.n === "number" ? l.n : i + 1 })).sort((a, b) => a.num - b.num);
  const m = f.margin && f.margin.viewBox[2] > 0 && f.margin.viewBox[3] > 0 ? f.margin : null;
  const pc = (n: number, of: number) => `${(100 * n) / of}%` as const;
  const pick = (x: string) => {
    haptic.select();
    setOn((o) => (o === x ? null : x));
  };
  const r = m ? 13 * m.px * Math.min(1.2, scale) : 0;
  return (
    <Drawing title={title ?? f.title} caption={f.summary} testID={`d-figure-${id}`}>
      <View style={{ width: "100%", maxWidth: 520, alignSelf: "center", aspectRatio: m ? m.viewBox[2] / m.viewBox[3] : vw / vh }} accessible={!m} accessibilityRole="image" accessibilityLabel={`${f.title}. ${labels.map((l) => l.name).join(", ")}`}>
        <View style={m ? { position: "absolute", left: pc(ax - m.viewBox[0], m.viewBox[2]), top: pc(ay - m.viewBox[1], m.viewBox[3]), width: pc(vw, m.viewBox[2]), height: pc(vh, m.viewBox[3]) } : { width: "100%", height: "100%" }}>{xml ? <SvgXml xml={xml} width="100%" height="100%" /> : null}</View>
        {m ? (
          <Svg width="100%" height="100%" viewBox={m.viewBox.join(" ")} style={{ position: "absolute" }}>
            {m.at.map((p) => {
              const l = labels.find((x) => x.id === p.id);
              if (!l || !Number.isFinite(l.x) || !Number.isFinite(l.y)) return null;
              const hot = on === p.id;
              const left = p.side === "left";
              const cx = left ? m.left - r : m.right + r;
              const line = hot ? c.word : c.ink;
              return (
                <G key={p.id} onPress={() => pick(p.id)}>
                  <Line x1={left ? cx + r : cx - r} y1={p.y} x2={l.x} y2={l.y} stroke={line} strokeOpacity={hot ? 1 : on ? 0.25 : 0.55} strokeWidth={(hot ? 2.4 : 1.2) * m.px} />
                  <Circle cx={l.x} cy={l.y} r={(hot ? 4.5 : 3) * m.px} fill={line} stroke={c.card} strokeWidth={m.px} />
                  <Rect x={cx - r} y={p.y - r} width={2 * r} height={2 * r} rx={5 * m.px} fill={hot ? c.blue : c.rest} />
                  <SvgText x={cx} y={p.y + 5 * m.px} textAnchor="middle" fontSize={14 * m.px * Math.min(1.2, scale)} fontFamily={font.bold} fill={hot ? "#ffffff" : c.ink}>
                    {String(p.n)}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        ) : null}
      </View>
      <View style={{ gap: 2 }}>
        {labels.map((l) => {
          const open = on === l.id;
          return (
            <Press key={l.id} onPress={() => pick(l.id)} label={`${l.num}. ${l.name}`} state={{ expanded: open }} testID={`part-${l.id}`} style={{ flexDirection: "row", gap: 12, paddingVertical: 9, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: radius, backgroundColor: open ? c.tint : "transparent" }}>
              <T v="bold" tone={open ? "word" : "soft"} style={{ minWidth: 18 }}>
                {String(l.num)}
              </T>
              <View style={{ flex: 1, gap: 3 }}>
                <T v="bold" tone={open ? "word" : "ink"}>
                  {l.name}
                </T>
                {open ? <Rich>{l.about}</Rich> : null}
              </View>
            </Press>
          );
        })}
      </View>
    </Drawing>
  );
}
