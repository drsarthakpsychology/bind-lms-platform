/**
 * Learning by pairing, by reward and by relief, the memory stores and the
 * stress response: the website's pictures (src/components/study/animations2.tsx)
 * drawn natively. The words, the numbers and what each choice does come from
 * visual-data.ts, which is the same file on both sides.
 */
import { RotateCcw } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { ConditioningData, MemoryFlowData, StressData } from "@/api/contract";
import { Button } from "@/ds/button";
import { T } from "@/ds/text";
import { Arrow, C, E, Head, L, Label, P, R, SketchSheet, fit, plain, wrap } from "@/sketch/ink";
import { space, useTheme } from "@/theme";
import { StepPicker, StepText } from "./engine";
import { WidgetFrame } from "./frame";
import { DEFAULT_CASE, STRESS_EXAMPLE, STRESS_STOPS, memState, pairing, pairingWords, reliefRun, reliefWords, rewardRun, rewardWords, type LearnCase, type PairTrial, type ReliefChoice, type RewardRule } from "./visual-data";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A drawn box with its words, as big as they fit. */
function WordBox({ k, x, y, w, h, text, on = false, sub }: { k: string; x: number; y: number; w: number; h: number; text: string; on?: boolean; sub?: string }) {
  const f = fit(text, w - 12, sub ? 2 : 3, [15, 13, 11.5]) ?? { lines: wrap(text, w - 12, 11.5).slice(0, 3), size: 11.5 };
  const lh = Math.round(f.size * 1.15);
  const total = f.lines.length * lh + (sub ? 13 : 0);
  const y0 = y + h / 2 - total / 2 + f.size * 0.85;
  const color = on ? C.onLime : C.ink;
  return (
    <>
      <R k={`${k}-${on}`} x={x} y={y} w={w} h={h} sw={2} fill={on ? C.lime : C.paper} fillStyle="solid" />
      <Label x={x + w / 2} y={y0} size={f.size} lines={f.lines} anchor="middle" color={color} />
      {sub ? (
        <Label x={x + w / 2} y={y0 + f.lines.length * lh + 1} size={11.5} anchor="middle" bold={false} color={color}>
          {sub}
        </Label>
      ) : null}
    </>
  );
}

type Pressed = { id: string; label: string; onPress: () => void; disabled?: boolean; main?: boolean };
/** The choices under a picture, wrapping; the main one is filled. */
function Choices({ items, again }: { items: Pressed[]; again?: () => void }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
      {items.map((x) => (
        <Button key={x.id} small full={false} kind={x.main ? "primary" : "quiet"} label={x.label} disabled={x.disabled} onPress={x.onPress} testID={`choice-${x.id}`} />
      ))}
      {again ? <Button small full={false} kind="quiet" label="Start again" icon={<RotateCcw size={16} color={c.ink} />} onPress={again} testID="choice-again" /> : null}
    </View>
  );
}

const Told = ({ name, text, k }: { name: string; text: string; k: string }) => <StepText text={`**${name}:** ${text}`} k={k} />;

const PX = (n: number) => 52 + n * 26;
const PY = (v: number) => 222 - v * 76;
const MAX_TRIALS = 12;

function Pairing({ c }: { c: LearnCase }) {
  const [guess, setGuess] = React.useState<"cue" | "event" | null>(null);
  const [trials, setTrials] = React.useState<PairTrial[]>([]);
  const v = pairing(trials);
  const now = v[v.length - 1] ?? 0;
  const last = trials[trials.length - 1];
  const add = (t: PairTrial) => setTrials((x) => [...x, t]);
  const full = trials.length >= MAX_TRIALS;
  const told = pairingWords(trials, c);
  return (
    <>
      <SketchSheet name="conditioning-classical" w={380} h={262} label={`${c.cue}, ${c.event} and ${c.response}. The ${c.cue} alone brings ${Math.round(now * 100)}% of the full response.`}>
        <WordBox k="cl-cue" x={8} y={8} w={126} h={48} text={cap(c.cue)} sub="cue" on={last === "pair" || last === "cue"} />
        <WordBox k="cl-event" x={8} y={72} w={126} h={48} text={cap(c.event)} sub="event" on={last === "pair"} />
        <WordBox k="cl-resp" x={256} y={38} w={116} h={52} text={cap(c.response)} sub="response" on={last === "pair" || (last === "cue" && now > 0.25)} />
        {guess ? <Arrow k="cl-e-r" from={[137, 94]} to={[252, 74]} sw={2} /> : null}
        {guess ? <Label x={194} y={106} size={12} anchor="middle" bold={false}>by itself</Label> : null}
        {v.length ? <Arrow k={`cl-c-r-${Math.round(now * 10)}`} from={[137, 32]} to={[252, 54]} stroke={C.blue} sw={1 + now * 5} dash={now < 0.1 ? "4 5" : undefined} /> : null}
        {v.length ? <Label x={196} y={26} size={12} anchor="middle" bold={false} color={C.blue}>learned</Label> : null}
        <L k="cl-x" x1={36} y1={PY(0) + 2} x2={372} y2={PY(0) + 2} sw={1.6} />
        <L k="cl-y" x1={36} y1={PY(0) + 2} x2={36} y2={PY(1)} sw={1.6} />
        <Label x={8} y={138} size={12.5} bold={false}>response to the cue</Label>
        {v.map((x, k) => (k ? <L key={`l${k}`} k={`cl-l${k}-${Math.round(x * 50)}`} x1={PX(k - 1)} y1={PY(v[k - 1]!)} x2={PX(k)} y2={PY(x)} stroke={C.blue} sw={2} single rough={0.3} dash={trials[k] === "rest" ? "3 4" : undefined} /> : null))}
        {v.map((x, k) => (
          <E key={k} k={`cl-d${k}`} cx={PX(k)} cy={PY(x)} w={11} h={11} rough={0.2} fill={trials[k] === "pair" ? C.blue : trials[k] === "cue" ? C.paper : C.lime} fillStyle="solid" stroke={trials[k] === "rest" ? C.ink : C.blue} sw={2} single />
        ))}
        <Label x={372} y={252} size={12.5} anchor="end" bold={false}>{"trials \u2192"}</Label>
        {trials.length ? <Label x={36} y={252} size={12.5} bold={false}>filled: paired, open: cue alone</Label> : null}
      </SketchSheet>
      {!guess ? (
        <>
          <T v="bodyStrong">{`Before any learning, which one brings ${c.response} by itself?`}</T>
          <Choices items={[{ id: "guess-cue", label: cap(c.cue), onPress: () => setGuess("cue") }, { id: "guess-event", label: cap(c.event), onPress: () => setGuess("event") }]} />
        </>
      ) : (
        <>
          <Choices
            items={[
              { id: "pair", label: `${cap(c.cue)}, then ${c.event}`, main: true, disabled: full, onPress: () => add("pair") },
              { id: "cue", label: `${cap(c.cue)} alone`, disabled: full, onPress: () => add("cue") },
              { id: "rest", label: "Wait a day", disabled: full || !trials.includes("cue"), onPress: () => add("rest") },
            ]}
            again={trials.length ? () => setTrials([]) : undefined}
          />
          <Told name={trials.length ? told.name : guess === "event" ? "Yes" : `No, it is ${c.event}`} text={told.text} k={String(trials.length)} />
        </>
      )}
    </>
  );
}

const RX = (n: number) => 40 + n * 54;
const RY = (total: number) => 214 - (total / 170) * 138;
const MAX_RUNS = 6;
const RULE = { every: "always", some: "at times", none: "never" } as const;

function Rewards({ c }: { c: LearnCase }) {
  const [rules, setRules] = React.useState<RewardRule[]>([]);
  const run = rewardRun(rules);
  const totals = run.reduce<number[]>((a, r) => [...a, a[a.length - 1]! + r.presses], [0]);
  const last = rules[rules.length - 1];
  const now = run[run.length - 1];
  const told = rewardWords(rules, c);
  const add = (r: RewardRule) => setRules((x) => [...x, r]);
  const full = rules.length >= MAX_RUNS;
  return (
    <>
      <SketchSheet name="conditioning-operant" w={380} h={246} label={`${told.name}. Running total of ${c.response}: ${totals[totals.length - 1]}`}>
        <WordBox k="op-b" x={30} y={8} w={140} h={42} text={cap(c.response)} on={rules.length > 0} />
        <Arrow k={`op-a-${last === "none"}`} from={[174, 29]} to={[228, 29]} sw={2} dash={last === "none" ? "4 5" : undefined} stroke={last && last !== "none" ? C.blue : C.ink} />
        <WordBox k="op-e" x={232} y={8} w={140} h={42} text={last === "none" ? `no ${c.event}` : last === "some" ? `${c.event}, sometimes` : c.event} on={!!last && last !== "none"} />
        <L k="op-x" x1={36} y1={216} x2={372} y2={216} sw={1.6} />
        <L k="op-y" x1={36} y1={216} x2={36} y2={70} sw={1.6} />
        <Label x={42} y={76} size={12.5} bold={false}>running total</Label>
        {run.map((r, k) => {
          const [x0, x1, y0, y1] = [RX(k), RX(k + 1), RY(totals[k]!), RY(totals[k + 1]!)];
          const marks = Math.min(6, r.rewards);
          return (
            <React.Fragment key={k}>
              <L k={`op-l${k}-${r.presses}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.blue} sw={2.6} single rough={0.3} />
              {Array.from({ length: marks }, (_, j) => {
                const t = (j + 1) / (marks + 1);
                const [mx, my] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
                return <L key={j} k={`op-m${k}-${j}`} x1={mx} y1={my} x2={mx + 5} y2={my + 7} stroke={C.red} sw={2} single rough={0.2} />;
              })}
              <Label x={(x0 + x1) / 2} y={232} size={11.5} anchor="middle" bold={false}>{RULE[r.rule]}</Label>
            </React.Fragment>
          );
        })}
      </SketchSheet>
      <T v="small" tone="muted">{`Steeper line: it happens more often. Small red marks: ${c.event}.`}</T>
      <T v="bodyStrong">{`What should follow ${c.response}?`}</T>
      <Choices
        items={[
          { id: "every", label: `${cap(c.event)} every time`, disabled: full, main: last === "every", onPress: () => add("every") },
          { id: "some", label: "Only sometimes", disabled: full, main: last === "some", onPress: () => add("some") },
          { id: "none", label: "Nothing", disabled: full, main: last === "none", onPress: () => add("none") },
        ]}
        again={rules.length ? () => setRules([]) : undefined}
      />
      <Told name={now ? `${told.name} (${now.presses} in this stretch)` : told.name} text={told.text} k={String(rules.length)} />
    </>
  );
}

const EX0 = 40;
const EW = 55;
const EY = (v: number) => 172 - v * 132;

function Relief({ c }: { c: LearnCase }) {
  const [choices, setChoices] = React.useState<ReliefChoice[]>([]);
  const run = reliefRun(choices);
  const told = reliefWords(choices, c);
  const full = choices.length >= MAX_RUNS;
  const add = (x: ReliefChoice) => setChoices((p) => [...p, x]);
  const ev = fit(cap(c.event), 200, 1, [13.5, 12]) ?? { lines: wrap(cap(c.event), 200, 12).slice(0, 1), size: 12 };
  return (
    <>
      <SketchSheet name="conditioning-relief" w={380} h={256} label={`${told.name}. ${told.text}`}>
        <L k="rl-x" x1={36} y1={174} x2={372} y2={174} sw={1.6} />
        <L k="rl-y" x1={36} y1={174} x2={36} y2={30} sw={1.6} />
        <Label x={40} y={20} size={ev.size} lines={ev.lines} />
        {!run.length ? <P k="rl-first" d={`M${EX0} ${EY(0.05)} C${EX0 + 14} ${EY(0.1)} ${EX0 + 18} ${EY(0.8)} ${EX0 + 30} ${EY(0.8)}`} stroke={C.red} sw={2.6} single rough={0.3} /> : null}
        {!run.length ? <Label x={EX0 + 40} y={EY(0.8) + 6} size={13} bold={false}>the feeling climbs</Label> : null}
        {run.map((e, k) => {
          const x = EX0 + k * EW;
          const rise = `M${x} ${EY(0.05)} C${x + 7} ${EY(0.1)} ${x + 9} ${EY(e.peak)} ${x + 15} ${EY(e.peak)}`;
          const d = e.choice === "do" ? `${rise} L${x + 20} ${EY(e.end)} L${x + EW - 4} ${EY(0.05)}` : `${rise} C${x + 30} ${EY(e.peak * 0.85)} ${x + 36} ${EY(e.end)} ${x + EW - 4} ${EY(0.08)}`;
          return (
            <React.Fragment key={k}>
              <P k={`rl-${k}-${e.choice}`} d={d} stroke={e.choice === "do" ? C.red : C.blue} sw={2.6} single rough={0.3} />
              <Label x={x + 24} y={190} size={11.5} anchor="middle" bold={false}>{e.choice === "do" ? "gave in" : "stayed"}</Label>
              <R k={`rl-u-${k}-${Math.round(e.urge * 20)}`} x={x + 14} y={234 - e.urge * 34} w={20} h={Math.max(2, e.urge * 34)} sw={1.4} fill={C.lime} fillStyle="solid" />
            </React.Fragment>
          );
        })}
        <L k="rl-ux" x1={36} y1={235} x2={372} y2={235} sw={1.2} stroke={C.soft} />
        <Label x={372} y={250} size={12.5} anchor="end" bold={false}>urge the next time</Label>
      </SketchSheet>
      <T v="bodyStrong">{`${cap(c.cue)} comes${choices.length ? " again" : ""}. What does the person do?`}</T>
      <Choices
        items={[
          { id: "do", label: `Gives in: ${c.response}`, disabled: full, onPress: () => add("do") },
          { id: "stay", label: "Stays, and waits", disabled: full, onPress: () => add("stay") },
        ]}
        again={choices.length ? () => setChoices([]) : undefined}
      />
      <Told name={told.name} text={told.text} k={String(choices.length)} />
    </>
  );
}

const LEARN_TITLE = { classical: "Classical conditioning", operant: "Operant conditioning", relief: "Learning from relief" } as const;

export function ConditioningWidget({ d }: { d: ConditioningData }) {
  const base = DEFAULT_CASE[d.kind];
  const c: LearnCase = { cue: plain(d.cue ?? base.cue), event: plain(d.event ?? base.event), response: plain(d.response ?? base.response) };
  return (
    <WidgetFrame label="Conditioning" title={d.title ?? LEARN_TITLE[d.kind]} caption={d.caption} testID="w-conditioning">
      {d.kind === "classical" ? <Pairing c={c} /> : d.kind === "operant" ? <Rewards c={c} /> : <Relief c={c} />}
    </WidgetFrame>
  );
}

/* ----------------------------------------------------------------- memory */

const BOXES = [
  { id: "sensory", x: 4, name: "Sensory register", sub: "under 1 to 4 s" },
  { id: "working", x: 155, name: "Working memory", sub: "about 4 chunks, 15 to 30 s" },
  { id: "long", x: 306, name: "Long-term memory", sub: "no known limit" },
] as const;
const MEM_X = { sensory: 49, working: 200, long: 351, lost: 200 } as const;

export function MemoryFlowWidget({ d }: { d: MemoryFlowData }) {
  const [path, setPath] = React.useState<string[]>([]);
  const st = memState(path);
  const step = path[path.length - 1];
  const lost = st.place === "lost";
  const lostFrom = step === "miss" ? 49 : 200;
  const [cx, cy] = [lost ? lostFrom : MEM_X[st.place], lost ? 174 : 4];
  return (
    <WidgetFrame label="How memory works" title={d.title ?? "How a memory is stored"} caption={d.caption} testID="w-memoryflow">
      <SketchSheet name="memoryflow" w={400} h={216} label={`${st.name}. ${st.text}`}>
        {BOXES.map((b, k) => {
          const on = st.place === b.id;
          return (
            <React.Fragment key={b.id}>
              <R k={`mem-box-${k}-${on}`} x={b.x} y={36} w={90} h={96} sw={2} fill={on ? C.lime : C.paper} fillStyle="solid" />
              <Label x={b.x + 45} y={58} size={15} anchor="middle" lines={wrap(b.name, 82, 15)} color={on ? C.onLime : C.ink} />
              <Label x={b.x + 45} y={98} size={13} anchor="middle" bold={false} lines={wrap(b.sub, 82, 13, false)} color={on ? C.onLime : C.ink} />
            </React.Fragment>
          );
        })}
        <Arrow k={`m-att-${step === "attend"}`} from={[97, 88]} to={[152, 88]} stroke={step === "attend" ? C.blue : C.ink} />
        <Label x={125} y={80} size={13} anchor="middle" bold={false}>attention</Label>
        <Arrow k={`m-enc-${step === "link"}`} from={[248, 72]} to={[303, 72]} stroke={step === "link" ? C.blue : C.ink} />
        <Label x={276} y={64} size={13} anchor="middle" bold={false}>meaning</Label>
        <Arrow k={`m-ret-${step === "tomorrow"}`} from={[303, 104]} to={[248, 104]} stroke={step === "tomorrow" ? C.blue : C.ink} />
        <Label x={276} y={120} size={13} anchor="middle" bold={false}>recall</Label>
        {step === "repeat" ? (
          <>
            <P k="m-reh" d="M228 135 Q200 172 173 138" stroke={C.blue} sw={2} single />
            <Head k="m-reh-h" x={172} y={136} a={-2.2} stroke={C.blue} size={8} sw={2} />
            <Label x={200} y={176} size={14} anchor="middle" color={C.blue}>repeating keeps it here</Label>
          </>
        ) : null}
        {lost ? <Arrow k={`m-lost-${lostFrom}`} from={[lostFrom, 134]} to={[lostFrom, 168]} stroke={C.red} dash="4 4" /> : null}
        {lost ? <Label x={lostFrom + 44} y={194} size={15} color={C.red}>lost here</Label> : null}
        <R k="chip" x={cx - 28} y={cy} w={56} h={24} sw={1.8} fill={lost ? C.soft : C.lime} fillStyle="solid" />
        <Label x={cx} y={cy + 17} size={14} anchor="middle" color={C.onLime}>98210</Label>
      </SketchSheet>
      <Told name={st.name} text={st.text} k={step ?? "start"} />
      <Choices items={st.next.map((x) => ({ id: x.id, label: x.name, onPress: () => setPath((p) => [...p, x.id]) }))} again={path.length ? () => setPath([]) : undefined} />
    </WidgetFrame>
  );
}

/* ----------------------------------------------------------------- stress */

export function StressWidget({ d }: { d: StressData }) {
  const [i, setI] = React.useState(0);
  const cur = STRESS_STOPS[i]!;
  const fast = i === 1;
  const slow = i === 2 || i === 4;
  const broken = i === 4;
  const cortisol = STRESS_EXAMPLE.cortisol[i]!;
  const red = (on: boolean) => ({ stroke: on ? C.red : C.soft, sw: on ? 2.6 : 1.5 });
  const blue = (on: boolean) => ({ stroke: on ? C.blue : C.soft, sw: on ? 2.4 : 1.5 });
  return (
    <WidgetFrame label="The stress response" title={d.title ?? "What stress does inside you"} caption={d.caption} testID="w-stress">
      <SketchSheet name="stress" w={400} h={304} label={`${cur.name}: ${cur.text}`}>
        <WordBox k="s-amy" x={4} y={10} w={104} h={40} text="amygdala" on={i === 0 || fast} />
        <WordBox k="s-hyp" x={140} y={10} w={130} h={40} text="hypothalamus" on={i >= 1} />
        <WordBox k="s-pit" x={140} y={104} w={110} h={40} text="pituitary" on={slow} />
        <WordBox k="s-cor" x={112} y={206} w={120} h={54} text="outer part: cortex" sub="makes cortisol" on={slow || i === 3} />
        <WordBox k="s-med" x={232} y={206} w={122} h={54} text="inner part: medulla" sub="makes adrenaline" on={fast} />
        <Label x={233} y={280} size={15} anchor="middle">adrenal glands (above the kidneys)</Label>
        <Arrow k={`s-a-h-${i < 2}`} from={[110, 30]} to={[137, 30]} stroke={i < 2 ? C.blue : C.soft} />
        {/* the fast route: nerves to the heart and to the inner adrenal */}
        <P k={`s-nerve-${fast}`} d="M273 30 Q306 32 306 64 L306 200" {...red(fast)} single rough={0.4} />
        <Head k={`s-nerve-h-${fast}`} x={306} y={203} a={Math.PI / 2} {...red(fast)} />
        <Arrow k={`s-nerve-heart-${fast}`} from={[307, 84]} to={[334, 84]} {...red(fast)} />
        <Label x={299} y={174} size={13} bold={false} anchor="end" color={fast ? C.red : C.soft}>nerves</Label>
        <P k={`s-adr-${fast}`} d="M356 236 Q386 232 384 142" {...red(fast)} dash="5 4" single rough={0.4} />
        <Head k={`s-adr-h-${fast}`} x={384} y={140} a={-Math.PI / 2} {...red(fast)} />
        <Label x={378} y={186} size={13} bold={false} anchor="end" color={fast ? C.red : C.soft}>adrenaline</Label>
        {/* the slow route: hormones in the blood */}
        <Arrow k={`s-h-p-${slow}`} from={[195, 53]} to={[195, 101]} {...blue(slow)} />
        <Label x={204} y={82} size={14}>CRH</Label>
        <Arrow k={`s-p-a-${slow}`} from={[180, 147]} to={[180, 203]} {...blue(slow)} />
        <Label x={189} y={182} size={14}>ACTH</Label>
        {/* the brake: cortisol back to the brain, broken under lasting stress */}
        {broken ? (
          <>
            <P k="s-fb-low" d="M109 236 C90 232 86 206 86 180" stroke={C.red} sw={2.4} dash="5 5" single />
            <P k="s-fb-top" d="M86 122 C88 92 100 66 134 48" stroke={C.soft} sw={1.5} dash="3 6" single />
            <P k="s-fb-x" d="M77 142 L95 160 M95 142 L77 160" stroke={C.red} sw={3} single />
          </>
        ) : (
          <>
            <P k={`s-fb-${i === 3}`} d="M109 236 C76 226 74 96 134 50" stroke={i === 3 ? C.blue : C.soft} sw={i === 3 ? 2.8 : 1.4} dash={i === 3 ? undefined : "4 4"} single rough={0.4} />
            <Head k={`s-fb-h-${i === 3}`} x={136} y={49} a={-0.7} stroke={i === 3 ? C.blue : C.soft} size={9} />
          </>
        )}
        <Label x={broken ? 102 : 96} y={166} size={13.5} bold={false} color={broken ? C.red : i === 3 ? C.blue : C.soft}>{broken ? "weak" : "brake"}</Label>
        <P k={`heart-${fast}`} d="M364 108 C330 86 338 54 364 68 C390 54 398 86 364 108 Z" sw={2} fill={C.red} gap={fast ? 3 : 6} />
        <Label x={396} y={126} size={12.5} anchor="end" bold={false}>{`${STRESS_EXAMPLE.heart[i]} a minute`}</Label>
        <R k="gauge" x={12} y={92} w={32} h={96} sw={2} fill={C.paper} fillStyle="solid" />
        <R k={`gauge-${i}`} x={15} y={95 + 90 * (1 - cortisol)} w={26} h={90 * cortisol} stroke="none" rough={0} fill={C.blue} fillStyle="solid" />
        <Label x={4} y={206} size={13} bold={false} lines={["cortisol", "level"]} />
      </SketchSheet>
      <T v="caption" tone="muted">Heart rate and cortisol are examples.</T>
      <StepPicker steps={[...STRESS_STOPS]} i={i} onPick={setI} />
      <StepText text={cur.text} k={cur.id} />
    </WidgetFrame>
  );
}
