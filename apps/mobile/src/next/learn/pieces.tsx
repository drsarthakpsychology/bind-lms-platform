import * as React from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Path, SvgXml } from "react-native-svg";

import type { BuildData, CompareData, DecideData, ExperimentData, FigureData, FlowData, GuessData, LayersData, LinkData, MoodlineData, RevealData, SortData, TimelineData, WidgetBlock, WidgetKind, WorkedData } from "@/api/contract";
import { useFigure } from "@/api/queries";
import { finite, safePath, safeSvgXml } from "@/lib/svg-safe";
import { haptic } from "@/lib/haptics";
import { Beside, Block, Card, Choices, Icon, Lines, Press, Quiet, Skeleton, T, Tick, useLook, useRoom, type IconName } from "@/next/kit";
import { plainText } from "@/study/inline";
import { optionOrder } from "@/study/option-order";
import { Verdict } from "./answers";
import type { Where } from "./blocks";
import { Drawn } from "./drawn";
import { Read } from "./reading";
import { Slide } from "./slide";

/**
 * The pieces inside a section that ask for a hand: guess, sort, decide, put in order. The same data and the same
 * rules as on the website, in the new look. Drawings that move (a synapse, the brain) are still today's (./drawn.tsx).
 */
const seedOf = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 1;
function shuffled(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function Frame({ icon, label, title, caption, children, testID }: { icon: IconName; label: string; title?: string; caption?: string; children: React.ReactNode; testID?: string }) {
  return (
    <Card gap={14} testID={testID}>
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Icon name={icon} size="small" tone="word" />
          <T v="label" tone="word" flex>
            {label}
          </T>
        </View>
        {title ? <T v="h3">{plainText(title)}</T> : null}
      </View>
      {children}
      {caption ? <Read text={caption} v="small" /> : null}
    </Card>
  );
}

function Guess({ d }: { d: GuessData }) {
  const step = d.step ?? 1;
  const snap = (f: number) => Math.min(d.max, Math.max(d.min, Math.round((d.min + f * (d.max - d.min)) / step) * step));
  const tidy = (n: number) => Number(n.toFixed(4));
  const [v, setV] = React.useState(() => tidy(snap(0.5)));
  const [shown, setShown] = React.useState(false);
  const ok = v >= d.answer[0] && v <= d.answer[1];
  const range = d.answer[0] === d.answer[1] ? `${d.answer[0]} ${d.unit}` : `${d.answer[0]} to ${d.answer[1]} ${d.unit}`;
  return (
    <Frame icon="help" label="Guess first" testID="p-guess">
      <Read text={d.prompt} v="bold" />
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <T v="num" tone="word" style={{ fontSize: 44, lineHeight: 48 }}>{`${v}`}</T>
        <T v="lead">{d.unit}</T>
      </View>
      <View style={{ flexDirection: "row" }}>
        <Slide at={(v - d.min) / Math.max(1e-9, d.max - d.min)} off={shown} step={step / Math.max(1e-9, d.max - d.min)} onMove={(f) => setV(tidy(snap(f)))} onChange={(f) => setV(tidy(snap(f)))} label="Your guess" said={`${v} ${d.unit}`} testID="guess-slide" />
      </View>
      {shown ? (
        <>
          <Verdict right={ok} title={ok ? `Yes, ${range}` : `It is ${range}`} why={d.reveal} />
          {d.clinician ? <Read text={d.clinician} v="small" /> : null}
        </>
      ) : (
        <Quiet onPress={() => setShown(true)} testID="guess-check">
          Check my guess
        </Quiet>
      )}
    </Frame>
  );
}

function Decide({ d }: { d: DecideData }) {
  const [pick, setPick] = React.useState<number | null>(null);
  const best = d.choices.findIndex((x) => x.verdict === "best");
  const got = pick === null ? null : d.choices[pick]!;
  const order = optionOrder(d.choices.map((x) => x.label), "", d.ask);
  return (
    <Frame icon="message" label="What would you do?" testID="p-decide">
      <Read text={d.scene} still />
      <Read text={d.ask} v="bold" />
      <Choices items={order.map((i) => plainText(d.choices[i]!.label))} on={pick === null ? null : order.indexOf(pick)} right={pick === null ? null : order.indexOf(best)} onChange={pick === null ? (at) => setPick(order[at]!) : undefined} />
      {got ? (
        <>
          <Verdict right={got.verdict === "best"} title={got.verdict === "best" ? "Best choice" : got.verdict === "ok" ? "Not wrong, not best" : "This could harm"} why={`${got.outcome} ${got.why}`} />
          <Quiet icon="refresh" onPress={() => setPick(null)}>
            Try again
          </Quiet>
        </>
      ) : null}
    </Frame>
  );
}

function Sort({ d }: { d: SortData }) {
  const order = React.useMemo(() => shuffled(d.items.length, seedOf(d.prompt)), [d]);
  const [placed, setPlaced] = React.useState<number[]>([]);
  const at = placed.length;
  const now = order[at];
  const right = placed.filter((b, i) => d.items[order[i]!]!.bucket === b).length;
  const last = at ? { item: d.items[order[at - 1]!]!, bucket: placed[at - 1]! } : null;
  return (
    <Frame icon="list" label="Sort" testID="p-sort">
      <Read text={d.prompt} v="body" />
      {now !== undefined ? (
        <>
          <Read text={d.items[now]!.text} v="h3" />
          <Beside min={7}>
            {d.buckets.map((b, i) => (
              <Quiet
                key={i}
                testID={`sort-${i}`}
                onPress={() => {
                  haptic.select();
                  setPlaced((p) => [...p, i]);
                }}
              >
                {plainText(b)}
              </Quiet>
            ))}
          </Beside>
        </>
      ) : (
        <T v="h3">{right === d.items.length ? "All sorted right" : `${right} of ${d.items.length} sorted right`}</T>
      )}
      {last ? <Verdict right={last.item.bucket === last.bucket} title={last.item.bucket === last.bucket ? "Right" : `It goes in ${plainText(d.buckets[last.item.bucket] ?? "")}`} why={last.item.why} /> : null}
      {now === undefined ? (
        <Quiet icon="refresh" onPress={() => setPlaced([])}>
          Sort again
        </Quiet>
      ) : null}
    </Frame>
  );
}

function Build({ d }: { d: BuildData }) {
  const [on, setOn] = React.useState<number[]>([]);
  const [checked, setChecked] = React.useState(false);
  const all = d.symptoms.every((s, i) => s.present === on.includes(i));
  return (
    <Frame icon="clinic" label="Build the diagnosis" testID="p-build">
      <Read text={d.vignette} still />
      <Read text={`Rule: ${d.rule}`} v="small" />
      <View style={{ gap: 8 }}>
        {d.symptoms.map((s, i) => {
          const picked = on.includes(i);
          const word = !checked ? undefined : s.present ? (picked ? "Yes, it is there" : "You missed this one") : picked ? "Not in this story" : undefined;
          return <Tick key={i} on={picked} title={plainText(s.label)} sub={word ? [word, s.why ? plainText(s.why) : ""].filter(Boolean).join(". ") : undefined} onPress={checked ? undefined : () => setOn((o) => (picked ? o.filter((x) => x !== i) : [...o, i]))} />;
        })}
      </View>
      {checked ? <Verdict right={all} title={all ? "You found them all" : "Look again at the marks"} why={d.verdict} /> : <Quiet onPress={() => setChecked(true)} off={!on.length}>Check</Quiet>}
    </Frame>
  );
}

function Moodline({ d }: { d: MoodlineData }) {
  const { c } = useLook();
  const [pick, setPick] = React.useState<number | null>(null);
  const order = optionOrder(d.options, "", d.prompt);
  const w = 320;
  const h = 130;
  const n = Math.max(2, d.series.length);
  const top = Math.max(1, ...d.series.map((x) => Math.abs(finite(x))));
  const pts = d.series.map((v, i) => [12 + (i * (w - 24)) / (n - 1), h / 2 - (finite(v) / top) * (h / 2 - 14)] as const);
  return (
    <Frame icon="map" label="Read the chart" testID="p-moodline">
      <Read text={d.prompt} v="bold" />
      <View accessible accessibilityRole="image" accessibilityLabel={`Mood over time: ${d.series.join(", ")}`}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <T v="small">High</T>
        </View>
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
          <Line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke={c.line} strokeWidth={2} strokeDasharray="4 5" />
          <Path d={safePath(`M${pts.map((p) => p.join(" ")).join("L")}`)} stroke={c.word} strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {pts.map((p, i) => (
            <Circle key={i} cx={p[0]} cy={p[1]} r={5} fill={c.word} />
          ))}
        </Svg>
        <T v="small">{d.labels?.length ? `Low. ${d.labels[0]} to ${d.labels[d.labels.length - 1]}` : "Low"}</T>
      </View>
      <Choices items={order.map((i) => plainText(d.options[i]!))} on={pick === null ? null : order.indexOf(pick)} right={pick === null ? null : order.indexOf(d.answer)} onChange={pick === null ? (at) => setPick(order[at]!) : undefined} />
      {pick !== null ? <Verdict right={pick === d.answer} why={d.why} /> : null}
    </Frame>
  );
}

function Worked({ d }: { d: WorkedData }) {
  const { c } = useLook();
  const [shown, setShown] = React.useState(0);
  const [mine, setMine] = React.useState(0);
  const turn = d.yourTurn ?? [];
  const all = shown >= d.steps.length;
  return (
    <Frame icon="pen" label="Worked example" title={d.title} testID="p-worked">
      {d.steps.slice(0, shown + 1).map((s, i) => (
        <View key={i} style={{ gap: 6, borderLeftWidth: 3, borderColor: i < shown ? c.word : c.line, paddingLeft: 12 }}>
          <Read text={`${i + 1}. ${s.q}`} v="bold" />
          {i < shown ? <Read text={s.a} v="body" /> : null}
        </View>
      ))}
      {all ? null : <Quiet onPress={() => setShown((n) => n + 1)}>{shown === d.steps.length - 1 ? "Show the answer" : "Show this step"}</Quiet>}
      {all && turn.length ? (
        <View style={{ gap: 12 }}>
          <T v="h3">Your turn</T>
          {turn.slice(0, mine + 1).map((s, i) => (
            <View key={i} style={{ gap: 6 }}>
              <Read text={s.q} v="bold" />
              {i < mine ? <Read text={s.a} v="body" /> : <Quiet onPress={() => setMine((n) => n + 1)}>Show the answer</Quiet>}
            </View>
          ))}
        </View>
      ) : null}
    </Frame>
  );
}

function Reveal({ d }: { d: RevealData }) {
  const [on, setOn] = React.useState(false);
  return (
    <Frame icon="mic" label="Say it first" testID="p-reveal">
      <Read text={d.prompt} v="bold" />
      {on ? <Read text={d.answer} still /> : <Quiet onPress={() => setOn(true)}>Show the answer</Quiet>}
    </Frame>
  );
}

function Order({ d }: { d: TimelineData }) {
  const order = React.useMemo(() => shuffled(d.events.length, seedOf(d.prompt)), [d]);
  const [seq, setSeq] = React.useState<number[]>([]);
  const done = seq.length === d.events.length;
  const right = done && seq.every((v, i) => v === i);
  return (
    <Frame icon="clock" label="Put in order" testID="p-order">
      <Read text={d.prompt} v="bold" />
      <T v="small">Tap them from first to last.</T>
      <View style={{ gap: 8 }}>
        {(done ? d.events.map((_, i) => i) : order).map((i) => {
          const at = seq.indexOf(i);
          const e = d.events[i]!;
          return (
            <Press key={i} onPress={at < 0 ? () => { haptic.select(); setSeq((s) => [...s, i]); } : undefined} label={`${plainText(e.label)}${at >= 0 ? `, number ${at + 1}` : ""}`} state={{ selected: at >= 0 }} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 }}>
              <Block tone={at >= 0 ? "full" : "empty"}>{at >= 0 ? at + 1 : ""}</Block>
              <View style={{ flex: 1 }}>
                <Read text={e.label} v="bold" />
                {done && e.when ? <T v="small">{e.when}</T> : null}
              </View>
              {done ? <Icon name={seq[i] === i ? "check" : "cross"} tone={seq[i] === i ? "good" : "careful"} label={seq[i] === i ? "Right place" : "Another place"} /> : null}
            </Press>
          );
        })}
      </View>
      {done ? <Verdict right={right} title={right ? "That is the order" : "This is the right order"} why={d.why} /> : null}
      {seq.length ? (
        <Quiet icon="refresh" onPress={() => setSeq([])}>
          Start again
        </Quiet>
      ) : null}
    </Frame>
  );
}

/** Point against point while there is room, else one thing after the other. */
function Compare({ d }: { d: CompareData }) {
  const { c, rem } = useLook();
  const room = useRoom();
  const side = room - 32 > 17.5 * rem;
  const col = (x: CompareData["a"], full: boolean) => (
    <View style={{ gap: 10 }}>
      <View style={{ backgroundColor: full ? c.blue : c.tint, borderRadius: 6, padding: 10 }}>
        <T v="bold" tone={full ? "white" : "word"}>
          {plainText(x.label)}
        </T>
      </View>
      <Lines items={x.points.map((p, i) => <Read key={i} text={p} v="body" />)} />
      {x.summary ? <Read text={x.summary} v="bold" /> : null}
    </View>
  );
  return (
    <Frame icon="eye" label="Compare" title={d.title} caption={d.caption} testID="p-compare">
      {side ? (
        <Beside min={8} gap={14}>
          {col(d.a, true)}
          {col(d.b, false)}
        </Beside>
      ) : (
        <View style={{ gap: 20 }}>
          {col(d.a, true)}
          {col(d.b, false)}
        </View>
      )}
    </Frame>
  );
}

function Experiment({ d }: { d: ExperimentData }) {
  const { c } = useLook();
  const max = Math.max(1, Math.round(d.max ?? Math.max(...d.conditions.map((x) => x.value)) * 1.25));
  const [guess, setGuess] = React.useState(() => d.conditions.map(() => Math.round(max / 2)));
  const [shown, setShown] = React.useState(false);
  return (
    <Frame icon="star" label="Predict the result" title={d.title} testID="p-experiment">
      <Read text={d.question} v="bold" />
      {d.conditions.map((x, i) => (
        <View key={i} style={{ gap: 4 }}>
          <Read text={x.label} v="body" />
          <T v="small">{shown ? `You said ${guess[i]}. It was ${x.value} ${d.unit}` : `${guess[i]} ${d.unit}`}</T>
          {shown ? (
            <View style={{ height: 14, borderRadius: 4, backgroundColor: c.rest }}>
              <View style={{ width: `${Math.min(100, (x.value / max) * 100)}%`, height: 14, borderRadius: 4, backgroundColor: c.word }} />
            </View>
          ) : (
            <View style={{ flexDirection: "row" }}>
              <Slide at={guess[i]! / max} label={`Your guess for ${plainText(x.label)}`} said={`${guess[i]} ${d.unit}`} onMove={(f) => setGuess((g) => g.map((o, j) => (j === i ? Math.round(f * max) : o)))} onChange={(f) => setGuess((g) => g.map((o, j) => (j === i ? Math.round(f * max) : o)))} />
            </View>
          )}
          {shown && x.note ? <Read text={x.note} v="small" /> : null}
        </View>
      ))}
      {shown ? d.why ? <Read text={d.why} still /> : null : <Quiet onPress={() => setShown(true)}>Show the real result</Quiet>}
    </Frame>
  );
}

/** Steps that lead to each other. A circle says so at its end; a tree sets its branches in. */
function Flow({ d }: { d: FlowData }) {
  const { c, rem } = useLook();
  const [on, setOn] = React.useState<string | null>(null);
  const depth = (id: string): number => {
    let n = 0;
    let at = d.nodes.find((x) => x.id === id);
    while (at?.parent && n < 5) {
      const up: string = at.parent;
      at = d.nodes.find((x) => x.id === up);
      n++;
    }
    return n;
  };
  // A tree is read branch by branch: each parent, then what hangs under it.
  const list = d.layout !== "tree" ? d.nodes : (function walk(parent: string | undefined): FlowData["nodes"] {
    return d.nodes.filter((x) => (x.parent && d.nodes.some((y) => y.id === x.parent) ? x.parent : undefined) === parent).flatMap((x) => [x, ...walk(x.id)]);
  })(undefined);
  const edge = (a: string, b: string) => d.edgeLabels?.[`${a}>${b}`] ?? d.edgeLabels?.[`${a}-${b}`] ?? d.edgeLabels?.[b];
  return (
    <Frame icon={d.layout === "cycle" ? "refresh" : "next"} label={d.layout === "cycle" ? "A circle" : d.layout === "tree" ? "How it branches" : "Step by step"} title={d.title} caption={d.caption} testID="p-flow">
      <View>
        {list.map((n, i) => {
          const open = on === n.id;
          const inset = d.layout === "tree" ? depth(n.id) * 20 : 0;
          const between = i ? edge(list[i - 1]!.id, n.id) : undefined;
          return (
            <View key={n.id} style={{ paddingLeft: inset }}>
              {i ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 16, paddingLeft: 0.9 * rem }}>
                  <View style={{ width: 3, alignSelf: "stretch", minHeight: 16, backgroundColor: c.line }} />
                  {between ? <Read text={between} v="small" /> : null}
                </View>
              ) : null}
              <Press onPress={n.detail ? () => { haptic.select(); setOn(open ? null : n.id); } : undefined} label={plainText(n.label)} state={n.detail ? { expanded: open } : undefined} style={{ borderRadius: 8, padding: 12, gap: 6, backgroundColor: open ? c.blue : c.tint }}>
                <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                  <T v="bold" flex tone={open ? "white" : "ink"}>
                    {plainText(n.label)}
                  </T>
                  {n.detail ? <Icon name={open ? "up" : "down"} size="small" colour={open ? "#ffffff" : c.word} /> : null}
                </View>
                {open && n.detail ? <T tone="white">{plainText(n.detail)}</T> : null}
              </Press>
            </View>
          );
        })}
        {d.layout === "cycle" ? (
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingTop: 12, paddingLeft: 4 }}>
            <Icon name="undo" tone="word" />
            <T v="bold" tone="word" flex>{`And back to: ${plainText(d.nodes[0]?.label ?? "")}`}</T>
          </View>
        ) : null}
      </View>
    </Frame>
  );
}

function Layers({ d }: { d: LayersData }) {
  const { c } = useLook();
  const [on, setOn] = React.useState(0);
  const n = d.layers.length;
  const wide = (i: number) => (d.shape === "stack" ? 100 : d.shape === "rings" ? 100 - ((n - 1 - i) * 34) / Math.max(1, n - 1) : 62 + (i * 38) / Math.max(1, n - 1));
  return (
    <Frame icon="up" label="Layer by layer" title={d.title} caption={d.caption} testID="p-layers">
      <View style={{ gap: 5, alignItems: "center" }}>
        {d.layers.map((x, i) => (
          <View key={i} style={{ width: `${wide(i)}%` }}>
            <Press onPress={() => { haptic.select(); setOn(i); }} label={plainText(x.label)} state={{ selected: on === i }} style={{ backgroundColor: on === i ? c.blue : c.tint, borderRadius: 6, padding: 11, alignItems: "center", justifyContent: "center" }}>
              <T v="bold" center tone={on === i ? "white" : "ink"}>
                {plainText(x.label)}
              </T>
            </Press>
          </View>
        ))}
      </View>
      {d.layers[on] ? <Read text={d.layers[on].detail} v="body" /> : null}
    </Frame>
  );
}

/** A labelled drawing from the figure library. Tap a name and its part lights up; `quiz` hides the names first. */
export function Figure({ d }: { d: FigureData }) {
  const { c, dark } = useLook();
  const room = useRoom();
  const q = useFigure(d.id);
  const [on, setOn] = React.useState<string | null>(d.quiz ? null : (d.focus?.[0] ?? null));
  const [named, setNamed] = React.useState<string[]>([]);
  const raw = q.data ? (dark ? q.data.svg?.dark : q.data.svg?.light) : undefined;
  const xml = React.useMemo(() => {
    const lit = on ? (raw ?? "").replace(new RegExp(`data-(part|line)="${on.replace(/[^a-zA-Z0-9_-]/g, "")}"`, "g"), (m) => `${m} stroke="${c.word}" stroke-width="3.5"`) : (raw ?? "");
    return safeSvgXml(lit);
  }, [raw, on, c.word]);
  if (!q.data)
    return (
      <Frame icon="photo" label="Drawing" title={d.title}>
        {q.isError ? (
          <>
            <T tone="soft">Could not load the drawing.</T>
            <Quiet icon="refresh" onPress={() => void q.refetch()}>
              Try again
            </Quiet>
          </>
        ) : (
          <Skeleton kind="card" n={1} />
        )}
      </Frame>
    );
  const f = q.data;
  const box = String(f.viewBox ?? "").split(/\s+/).map(Number);
  const ratio = finite(box[2]) > 0 && finite(box[3]) > 0 ? box[2]! / box[3]! : 16 / 9;
  const labels = (Array.isArray(f.labels) ? f.labels : []).map((l, i) => ({ ...l, num: typeof l.n === "number" ? l.n : i + 1 })).sort((a, b) => a.num - b.num);
  const now = labels.find((l) => l.id === on);
  return (
    <Frame icon="photo" label={d.quiz ? "Name the parts" : "Drawing"} title={d.title ?? f.title} caption={d.caption ?? f.summary} testID="p-figure">
      <View accessible accessibilityRole="image" accessibilityLabel={`${f.title}. ${d.quiz ? "" : labels.map((l) => l.name).join(", ")}`} style={{ width: "100%", aspectRatio: ratio, maxHeight: room * 1.1 }}>
        {xml ? <SvgXml xml={xml} width="100%" height="100%" /> : null}
      </View>
      {now ? <Read text={`**${now.name}.** ${now.about}`} v="body" /> : null}
      <View style={{ gap: 6 }}>
        {labels.map((l) => {
          const hidden = !!d.quiz && !named.includes(l.id);
          return (
            <Press
              key={l.id}
              onPress={() => {
                haptic.select();
                setOn(on === l.id && !d.quiz ? null : l.id);
                if (hidden) setNamed((x) => [...x, l.id]);
              }}
              label={hidden ? `Part ${l.num}. Tap to see its name` : `${l.num}. ${l.name}`}
              state={{ selected: on === l.id }}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 10, borderRadius: 6, backgroundColor: on === l.id ? c.tint : undefined }}
            >
              <T v="bold" tone="word">{`${l.num}`}</T>
              <T flex tone={hidden ? "soft" : "ink"}>
                {hidden ? "Tap to see its name" : l.name}
              </T>
            </Press>
          );
        })}
      </View>
    </Frame>
  );
}

/** A picture that lives somewhere else in the course: one closed line that opens the same picture here. */
function Same({ d, at }: { d: LinkData; at: Where }) {
  const [on, setOn] = React.useState(false);
  if (!d.pic) return null;
  const own = (d.pic.data as { title?: unknown } | null)?.title;
  const name = d.title ?? (typeof own === "string" ? own : undefined);
  return (
    <View style={{ gap: 12 }}>
      {d.note ? <Read text={d.note} /> : null}
      <Quiet icon="photo" end={on ? "up" : "down"} onPress={() => setOn((o) => !o)}>
        {name ? `Same picture: ${plainText(name)}` : "Same picture"}
      </Quiet>
      {on ? <PieceView block={{ t: "widget", kind: d.pic.kind, v: 1, data: d.pic.data } as WidgetBlock} at={at} /> : null}
    </View>
  );
}

const OURS: Partial<Record<WidgetKind, React.ComponentType<{ d: never; at: Where }>>> = { guess: Guess, decide: Decide, sort: Sort, build: Build, moodline: Moodline, worked: Worked, reveal: Reveal, timeline: Order, compare: Compare, experiment: Experiment, flow: Flow, layers: Layers, figure: Figure, link: Same };

/** One bad piece never breaks the page. */
class Guard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <T tone="soft">This piece could not be drawn. The text goes on below.</T> : this.props.children;
  }
}

export function PieceView({ block, at }: { block: WidgetBlock; at: Where }) {
  const Ours = block.v <= 1 ? (OURS[block.kind] as React.ComponentType<{ d: unknown; at: Where }> | undefined) : undefined;
  return <Guard>{Ours ? <Ours d={block.data} at={at} /> : <Drawn block={block} at={at} />}</Guard>;
}
