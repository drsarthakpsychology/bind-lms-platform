"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import type { CompareData, ConditioningData, MemoryFlowData, StressData, TimelineData } from "@/lib/study/types";
import { cn } from "@/lib/utils";
import { Rich } from "./rich";
import { trackLearn } from "@/lib/learn/track";
import { StepPicker, StickyPicture } from "./pacing";
import { DEFAULT_CASE, STRESS_EXAMPLE, STRESS_STOPS, memState, pairing, pairingWords, reliefRun, reliefWords, rewardRun, rewardWords, type LearnCase, type PairTrial, type ReliefChoice, type RewardRule } from "@/lib/study/visual-data";
import { Arrow, C, HAND, Head, L, Label, P, R, Sheet, fit, plain, wrap } from "@/components/sketch/ink";
import { BOX, SketchFrame } from "@/components/sketch/frame";

/**
 * Core psychology processes the student works, not watches: learning by
 * pairing, by reward and by relief, the memory stores, the stress response
 * (every step listed with its words, the picture staying in view), an
 * order-the-events task, and a point-by-point compare. Transform and opacity only, stops under
 * reduce-motion, and every state is written in words.
 */

const card = "rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5 shadow-[var(--shadow-hard-sm)]";
const label = "text-xs font-semibold tracking-wide uppercase text-link";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-foreground px-4 font-semibold";

/* --------------------------------------------------------- conditioning */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pill = (on = false) => cn("min-h-11 rounded-md border-2 px-3 py-1.5 text-left text-sm font-semibold", on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground bg-card active:translate-y-px");

/** A drawn box with its words, as big as they fit. */
function WordBox({ k, x, y, w, h, text, on = false, sub }: { k: string; x: number; y: number; w: number; h: number; text: string; on?: boolean; sub?: string }) {
  const f = fit(text, w - 12, sub ? 2 : 3, [15, 13, 11.5]) ?? { lines: wrap(text, w - 12, 11.5).slice(0, 3), size: 11.5 };
  const lh = Math.round(f.size * 1.15);
  const total = f.lines.length * lh + (sub ? 13 : 0);
  const y0 = y + h / 2 - total / 2 + f.size * 0.85;
  const color = on ? "var(--sk-on-lime)" : C.ink;
  return (
    <g>
      <R k={`${k}-${on}`} x={x} y={y} w={w} h={h} sw={2} fill={on ? C.lime : C.paper} fillStyle="solid" />
      <Label x={x + w / 2} y={y0} size={f.size} lines={f.lines} anchor="middle" color={color} />
      {sub ? <Label x={x + w / 2} y={y0 + f.lines.length * lh + 1} size={11.5} anchor="middle" bold={false} color={color}>{sub}</Label> : null}
    </g>
  );
}

function Told({ name, text }: { name: string; text: string }) {
  return (
    <p className="vibha-pop mt-3 rounded-xl bg-muted p-3 text-[0.95rem] leading-relaxed" key={name + text} role="status" aria-live="polite">
      <span className="font-semibold">{name}: </span>{text}
    </p>
  );
}

function Again({ onClick }: { onClick: () => void }) {
  return <button type="button" className={cn(btn, "bg-card px-3 text-sm")} onClick={onClick}><RotateCcw className="size-4" aria-hidden /> Start again</button>;
}

const PX = (n: number) => 52 + n * 26;
const PY = (v: number) => 222 - v * 76;
const MAX_TRIALS = 12;

/** Classical: the student pairs a cue with an event, then gives the cue alone, and sees the link grow and fade. */
function Pairing({ c }: { c: LearnCase }) {
  const [guess, setGuess] = React.useState<"cue" | "event" | null>(null);
  const [trials, setTrials] = React.useState<PairTrial[]>([]);
  const v = pairing(trials);
  const now = v[v.length - 1] ?? 0;
  const last = trials[trials.length - 1];
  const add = (t: PairTrial) => {
    if (!trials.length) trackLearn({ type: "widget", kind: "conditioning", item: "classical" });
    setTrials((x) => [...x, t]);
  };
  const full = trials.length >= MAX_TRIALS;
  const told = pairingWords(trials, c);
  return (
    <>
      <Sheet name="conditioning-classical" w={380} h={262} label={`${c.cue}, ${c.event} and ${c.response}. The ${c.cue} alone brings ${Math.round(now * 100)}% of the full response.`} className="mx-auto mt-3 max-w-[32rem]">
        <WordBox k="cl-cue" x={8} y={8} w={126} h={48} text={cap(c.cue)} sub="cue" on={last === "pair" || last === "cue"} />
        <WordBox k="cl-event" x={8} y={72} w={126} h={48} text={cap(c.event)} sub="event" on={last === "pair"} />
        <WordBox k="cl-resp" x={256} y={38} w={116} h={52} text={cap(c.response)} sub="response" on={last === "pair" || (last === "cue" && now > 0.25)} />
        {guess ? <Arrow k="cl-e-r" from={[137, 94]} to={[252, 74]} sw={2} /> : null}
        {guess ? <Label x={194} y={106} size={12} anchor="middle" bold={false}>by itself</Label> : null}
        {v.length ? <Arrow k={`cl-c-r-${Math.round(now * 10)}`} from={[137, 32]} to={[252, 54]} stroke={C.blue} sw={1 + now * 5} dash={now < 0.1 ? "4 5" : undefined} /> : null}
        {v.length ? <Label x={196} y={26} size={12} anchor="middle" bold={false} color={C.blue}>learned</Label> : null}
        <L k="cl-x" x1={36} y1={PY(0) + 2} x2={372} y2={PY(0) + 2} sw={1.6} />
        <L k="cl-y" x1={36} y1={PY(0) + 2} x2={36} y2={PY(1)} sw={1.6} />
        <Label x={8} y={138} size={12.5} bold={false}>{`response to the cue`}</Label>
        {v.map((x, k) => (k ? <L key={`l${k}`} k={`cl-l${k}-${Math.round(x * 50)}`} x1={PX(k - 1)} y1={PY(v[k - 1])} x2={PX(k)} y2={PY(x)} stroke={C.blue} sw={2} single rough={0.3} dash={trials[k] === "rest" ? "3 4" : undefined} /> : null))}
        {v.map((x, k) => <circle key={k} cx={PX(k)} cy={PY(x)} r={5} fill={trials[k] === "pair" ? C.blue : trials[k] === "cue" ? C.paper : C.lime} stroke={trials[k] === "rest" ? C.ink : C.blue} strokeWidth={2} />)}
        <Label x={372} y={252} size={12.5} anchor="end" bold={false}>{"trials \u2192"}</Label>
        {trials.length ? <Label x={36} y={252} size={12.5} bold={false}>filled: paired, open: cue alone</Label> : null}
      </Sheet>
      {!guess ? (
        <div className="mt-3">
          <p className="text-[0.95rem] font-semibold">Before any learning, which one brings {c.response} by itself?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={pill()} onClick={() => setGuess("cue")}>{cap(c.cue)}</button>
            <button type="button" className={pill()} onClick={() => setGuess("event")}>{cap(c.event)}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Next trial">
            <button type="button" disabled={full} className={cn(pill(true), "disabled:opacity-40")} onClick={() => add("pair")}>{cap(c.cue)}, then {c.event}</button>
            <button type="button" disabled={full} className={cn(pill(), "disabled:opacity-40")} onClick={() => add("cue")}>{cap(c.cue)} alone</button>
            <button type="button" disabled={full || !trials.includes("cue")} className={cn(pill(), "disabled:opacity-40")} onClick={() => add("rest")}>Wait a day</button>
            {trials.length ? <Again onClick={() => setTrials([])} /> : null}
          </div>
          <Told name={trials.length ? told.name : guess === "event" ? "Yes" : `No, it is ${c.event}`} text={told.text} />
        </>
      )}
    </>
  );
}

const RX = (n: number) => 40 + n * 54;
const RY = (total: number) => 214 - (total / 170) * 138;
const MAX_RUNS = 6;

/** Operant: the student decides what follows the behaviour, and reads the cumulative line: steeper means faster. */
function Rewards({ c }: { c: LearnCase }) {
  const [rules, setRules] = React.useState<RewardRule[]>([]);
  const run = rewardRun(rules);
  const totals = run.reduce<number[]>((a, r) => [...a, a[a.length - 1] + r.presses], [0]);
  const last = rules[rules.length - 1];
  const told = rewardWords(rules, c);
  const add = (r: RewardRule) => {
    if (!rules.length) trackLearn({ type: "widget", kind: "conditioning", item: "operant" });
    setRules((x) => [...x, r]);
  };
  const full = rules.length >= MAX_RUNS;
  const now = run[run.length - 1];
  return (
    <>
      <Sheet name="conditioning-operant" w={380} h={246} label={`${told.name}. Running total of ${c.response}: ${totals[totals.length - 1]}`} className="mx-auto mt-3 max-w-[32rem]">
        <WordBox k="op-b" x={30} y={8} w={140} h={42} text={cap(c.response)} on={rules.length > 0} />
        <Arrow k={`op-a-${last === "none"}`} from={[174, 29]} to={[228, 29]} sw={2} dash={last === "none" ? "4 5" : undefined} stroke={last && last !== "none" ? C.blue : C.ink} />
        <WordBox k="op-e" x={232} y={8} w={140} h={42} text={last === "none" ? `no ${c.event}` : last === "some" ? `${c.event}, sometimes` : c.event} on={!!last && last !== "none"} />
        <L k="op-x" x1={36} y1={216} x2={372} y2={216} sw={1.6} />
        <L k="op-y" x1={36} y1={216} x2={36} y2={70} sw={1.6} />
        <Label x={42} y={76} size={12.5} bold={false}>running total</Label>
        {run.map((r, k) => {
          const [x0, x1, y0, y1] = [RX(k), RX(k + 1), RY(totals[k]), RY(totals[k + 1])];
          return (
            <g key={k}>
              <L k={`op-l${k}-${r.presses}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.blue} sw={2.6} single rough={0.3} />
              {Array.from({ length: Math.min(6, r.rewards) }, (_, j) => {
                const t = (j + 1) / (Math.min(6, r.rewards) + 1);
                return <line key={j} x1={x0 + (x1 - x0) * t} y1={y0 + (y1 - y0) * t} x2={x0 + (x1 - x0) * t + 5} y2={y0 + (y1 - y0) * t + 7} stroke={C.red} strokeWidth={2} strokeLinecap="round" />;
              })}
              <Label x={(x0 + x1) / 2} y={232} size={11.5} anchor="middle" bold={false}>{{ every: "always", some: "at times", none: "never" }[r.rule]}</Label>
            </g>
          );
        })}
      </Sheet>
      <p className="mt-2 text-sm text-muted-foreground">Steeper line: it happens more often. Small red marks: {c.event}.</p>
      <p className="mt-2 text-[0.95rem] font-semibold">What should follow {c.response}?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`What follows ${c.response}`}>
        <button type="button" disabled={full} className={cn(pill(last === "every"), "disabled:opacity-40")} onClick={() => add("every")}>{cap(c.event)} every time</button>
        <button type="button" disabled={full} className={cn(pill(last === "some"), "disabled:opacity-40")} onClick={() => add("some")}>Only sometimes</button>
        <button type="button" disabled={full} className={cn(pill(last === "none"), "disabled:opacity-40")} onClick={() => add("none")}>Nothing</button>
        {rules.length ? <Again onClick={() => setRules([])} /> : null}
      </div>
      <Told name={now ? `${told.name} (${now.presses} in this stretch)` : told.name} text={told.text} />
    </>
  );
}

const EX0 = 40;
const EW = 55;
const EY = (v: number) => 172 - v * 132;

/** Relief: the student gives in or stays, and sees the feeling fall and the urge grow or weaken. */
function Relief({ c }: { c: LearnCase }) {
  const [choices, setChoices] = React.useState<ReliefChoice[]>([]);
  const run = reliefRun(choices);
  const told = reliefWords(choices, c);
  const full = choices.length >= MAX_RUNS;
  const add = (x: ReliefChoice) => {
    if (!choices.length) trackLearn({ type: "widget", kind: "conditioning", item: "relief" });
    setChoices((p) => [...p, x]);
  };
  const eventName = fit(cap(c.event), 200, 1, [13.5, 12]) ?? { lines: wrap(cap(c.event), 200, 12).slice(0, 1), size: 12 };
  return (
    <>
      <Sheet name="conditioning-relief" w={380} h={256} label={`${told.name}. ${told.text}`} className="mx-auto mt-3 max-w-[32rem]">
        <L k="rl-x" x1={36} y1={174} x2={372} y2={174} sw={1.6} />
        <L k="rl-y" x1={36} y1={174} x2={36} y2={30} sw={1.6} />
        <Label x={40} y={20} size={eventName.size} lines={eventName.lines} />
        {!run.length ? <P k="rl-first" d={`M${EX0} ${EY(0.05)} C${EX0 + 14} ${EY(0.1)} ${EX0 + 18} ${EY(0.8)} ${EX0 + 30} ${EY(0.8)}`} stroke={C.red} sw={2.6} single rough={0.3} /> : null}
        {!run.length ? <Label x={EX0 + 40} y={EY(0.8) + 6} size={13} bold={false}>the feeling climbs</Label> : null}
        {run.map((e, k) => {
          const x = EX0 + k * EW;
          const d = e.choice === "do"
            ? `M${x} ${EY(0.05)} C${x + 7} ${EY(0.1)} ${x + 9} ${EY(e.peak)} ${x + 15} ${EY(e.peak)} L${x + 20} ${EY(e.end)} L${x + EW - 4} ${EY(0.05)}`
            : `M${x} ${EY(0.05)} C${x + 7} ${EY(0.1)} ${x + 9} ${EY(e.peak)} ${x + 15} ${EY(e.peak)} C${x + 30} ${EY(e.peak * 0.85)} ${x + 36} ${EY(e.end)} ${x + EW - 4} ${EY(0.08)}`;
          return (
            <g key={k}>
              <P k={`rl-${k}-${e.choice}`} d={d} stroke={e.choice === "do" ? C.red : C.blue} sw={2.6} single rough={0.3} />
              <Label x={x + 24} y={190} size={11.5} anchor="middle" bold={false}>{e.choice === "do" ? "gave in" : "stayed"}</Label>
              <R k={`rl-u-${k}-${Math.round(e.urge * 20)}`} x={x + 14} y={234 - e.urge * 34} w={20} h={Math.max(2, e.urge * 34)} sw={1.4} fill={C.lime} fillStyle="solid" />
            </g>
          );
        })}
        <L k="rl-ux" x1={36} y1={235} x2={372} y2={235} sw={1.2} stroke={C.soft} />
        <Label x={372} y={250} size={12.5} anchor="end" bold={false}>urge the next time</Label>
      </Sheet>
      <p className="mt-3 text-[0.95rem] font-semibold">{cap(c.cue)} comes{choices.length ? " again" : ""}. What does the person do?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="What the person does">
        <button type="button" disabled={full} className={cn(pill(), "disabled:opacity-40")} onClick={() => add("do")}>Gives in: {c.response}</button>
        <button type="button" disabled={full} className={cn(pill(), "disabled:opacity-40")} onClick={() => add("stay")}>Stays, and waits</button>
        {choices.length ? <Again onClick={() => setChoices([])} /> : null}
      </div>
      <Told {...told} />
    </>
  );
}

const LEARN_TITLE = { classical: "Classical conditioning", operant: "Operant conditioning", relief: "Learning from relief" } as const;

export function Conditioning({ d }: { d: ConditioningData }) {
  const base = DEFAULT_CASE[d.kind];
  const c: LearnCase = { cue: plain(d.cue ?? base.cue), event: plain(d.event ?? base.event), response: plain(d.response ?? base.response) };
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : LEARN_TITLE[d.kind]}</p>
      {d.kind === "classical" ? <Pairing c={c} /> : d.kind === "operant" ? <Rewards c={c} /> : <Relief c={c} />}
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------- memory */
const MEM_X = { sensory: 49, working: 200, long: 351, lost: 200 } as const;

export function MemoryFlow({ d }: { d: MemoryFlowData }) {
  const [path, setPath] = React.useState<string[]>([]);
  const st = memState(path);
  const step = path[path.length - 1];
  const boxes = [
    { id: "sensory", x: 4, name: "Sensory register", sub: "under 1 to 4 s" },
    { id: "working", x: 155, name: "Working memory", sub: "about 4 chunks, 15 to 30 s" },
    { id: "long", x: 306, name: "Long-term memory", sub: "no known limit" },
  ];
  const lostFrom = step === "miss" ? 49 : 200;
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : "How a memory is stored"}</p>
      <Sheet name="memoryflow" w={400} h={216} label={`${st.name}. ${st.text}`} className="mx-auto mt-3 max-w-[32rem]">
        {boxes.map((b, k) => {
          const on = st.place === b.id;
          return (
            <g key={b.name}>
              <R k={`mem-box-${k}-${on}`} x={b.x} y={36} w={90} h={96} sw={2} fill={on ? C.lime : C.paper} fillStyle="solid" />
              <Label x={b.x + 45} y={58} size={15} anchor="middle" lines={wrap(b.name, 82, 15)} color={on ? "var(--sk-on-lime)" : C.ink} />
              <Label x={b.x + 45} y={98} size={13} anchor="middle" bold={false} lines={wrap(b.sub, 82, 13, false)} color={on ? "var(--sk-on-lime)" : C.ink} />
            </g>
          );
        })}
        <Arrow k={`m-att-${step === "attend"}`} from={[97, 88]} to={[152, 88]} stroke={step === "attend" ? C.blue : C.ink} />
        <Label x={125} y={80} size={13} anchor="middle" bold={false}>attention</Label>
        <Arrow k={`m-enc-${step === "link"}`} from={[248, 72]} to={[303, 72]} stroke={step === "link" ? C.blue : C.ink} />
        <Label x={276} y={64} size={13} anchor="middle" bold={false}>meaning</Label>
        <Arrow k={`m-ret-${step === "tomorrow"}`} from={[303, 104]} to={[248, 104]} stroke={step === "tomorrow" ? C.blue : C.ink} />
        <Label x={276} y={120} size={13} anchor="middle" bold={false}>recall</Label>
        {step === "repeat" ? <P k="m-reh" d="M228 135 Q200 172 173 138" stroke={C.blue} sw={2} single /> : null}
        {step === "repeat" ? <Head k="m-reh-h" x={172} y={136} a={-2.2} stroke={C.blue} size={8} sw={2} /> : null}
        {step === "repeat" ? <Label x={200} y={176} size={14} anchor="middle" color={C.blue}>repeating keeps it here</Label> : null}
        {st.place === "lost" ? <Arrow k={`m-lost-${lostFrom}`} from={[lostFrom, 134]} to={[lostFrom, 168]} stroke={C.red} dash="4 4" /> : null}
        {st.place === "lost" ? <Label x={lostFrom + 44} y={194} size={15} color={C.red}>lost here</Label> : null}
        {/* the number being remembered */}
        <g style={{ transform: `translate(${(st.place === "lost" ? lostFrom : MEM_X[st.place]) - 40}px, ${st.place === "lost" ? 170 : 0}px)`, opacity: st.place === "lost" ? 0.55 : 1, transition: "transform 800ms var(--ease-out-expo), opacity 500ms" }}>
          <R k="chip" x={12} y={4} w={56} h={24} sw={1.8} fill={C.lime} fillStyle="solid" />
          <text x={40} y={21} fontSize={14} fontWeight={700} textAnchor="middle" fill="var(--sk-on-lime)">98210</text>
        </g>
      </Sheet>
      <Told name={st.name} text={st.text} />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="What happens next">
        {st.next.map((n) => (
          <button key={n.id} type="button" className={pill()} onClick={() => { if (!path.length) trackLearn({ type: "widget", kind: "memoryflow", item: n.id }); setPath((p) => [...p, n.id]); }}>{n.name}</button>
        ))}
        {path.length ? <Again onClick={() => setPath([])} /> : null}
      </div>
      {d.caption ? <figcaption className="mt-3 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* -------------------------------------------------------------- stress */
export function StressResponse({ d }: { d: StressData }) {
  const [i, setI] = React.useState(0);
  const cur = STRESS_STOPS[i];
  const fast = i === 1;
  const slow = i === 2 || i === 4;
  const broken = i === 4;
  const hr = STRESS_EXAMPLE.heart[i];
  const cortisol = STRESS_EXAMPLE.cortisol[i];
  const red = (on: boolean) => ({ stroke: on ? C.red : C.soft, sw: on ? 2.6 : 1.5 });
  return (
    <figure className={card}>
      <p className={label}>{d.title ? <Rich text={d.title} /> : "What stress does inside you"}</p>
      <StickyPicture>
        <Sheet name="stress" w={400} h={304} label={`${cur.name}: ${cur.text}`} className="mx-auto max-w-[32rem]">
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
          <Arrow k={`s-h-p-${slow}`} from={[195, 53]} to={[195, 101]} stroke={slow ? C.blue : C.soft} sw={slow ? 2.4 : 1.5} />
          <Label x={204} y={82} size={14}>CRH</Label>
          <Arrow k={`s-p-a-${slow}`} from={[180, 147]} to={[180, 203]} stroke={slow ? C.blue : C.soft} sw={slow ? 2.4 : 1.5} />
          <Label x={189} y={182} size={14}>ACTH</Label>
          {/* the brake: cortisol back to the brain, broken under lasting stress */}
          {broken ? (
            <>
              <P k="s-fb-low" d="M109 236 C90 232 86 206 86 180" stroke={C.red} sw={2.4} dash="5 5" single />
              <P k="s-fb-top" d="M86 122 C88 92 100 66 134 48" stroke={C.soft} sw={1.5} dash="3 6" single />
              <P k="s-fb-x" d="M77 142 l18 18 M95 142 l-18 18" stroke={C.red} sw={3} single />
            </>
          ) : (
            <>
              <P k={`s-fb-${i === 3}`} d="M109 236 C76 226 74 96 134 50" stroke={i === 3 ? C.blue : C.soft} sw={i === 3 ? 2.8 : 1.4} dash={i === 3 ? undefined : "4 4"} single rough={0.4} />
              <Head k={`s-fb-h-${i === 3}`} x={136} y={49} a={-0.7} stroke={i === 3 ? C.blue : C.soft} size={9} />
            </>
          )}
          <Label x={broken ? 102 : 96} y={166} size={13.5} bold={false} color={broken ? C.red : i === 3 ? C.blue : C.soft}>{broken ? "weak" : "brake"}</Label>
          {/* heart */}
          <g key={i} style={{ transformOrigin: "364px 86px", animationIterationCount: 3 }} className={hr > 90 ? "vibha-beat" : undefined}>
            <P k={`heart-${fast}`} d="M364 108 C330 86 338 54 364 68 C390 54 398 86 364 108 Z" sw={2} fill={C.red} gap={fast ? 3 : 6} />
          </g>
          <Label x={396} y={126} size={12.5} anchor="end" bold={false}>{`${hr} a minute`}</Label>
          {/* cortisol level */}
          <R k="gauge" x={12} y={92} w={32} h={96} sw={2} fill={C.paper} fillStyle="solid" />
          <rect x={15} y={95} width={26} height={90} fill={C.blue} style={{ transform: `scaleY(${cortisol})`, transformBox: "fill-box", transformOrigin: "50% 100%", transition: "transform 800ms var(--ease-out-expo)" }} />
          <Label x={4} y={206} size={13} bold={false} lines={["cortisol", "level"]} />
        </Sheet>
        <p className="mt-1 text-center text-xs text-muted-foreground">Heart rate and cortisol are examples.</p>
      </StickyPicture>
      <StepPicker steps={[...STRESS_STOPS]} i={i} onPick={setI} kind="stress" />
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}

/* ------------------------------------------------------------- timeline */
/** A fixed shuffle of 0..n-1 that never comes out in the correct order (so there is always something to sort). */
export function shuffleOrder(n: number, seed: number): number[] {
  const out = Array.from({ length: n }, (_, i) => i).sort((a, b) => (((a + 1) * (seed | 1)) % 23) - (((b + 1) * (seed | 1)) % 23));
  if (n > 1 && out.every((v, i) => v === i)) out.push(out.shift()!);
  return out;
}
/** Place events in order (tap a card, then tap a slot), then check. Sorting is the learning, so this one stays a task. */
export function Timeline({ d }: { d: TimelineData }) {
  const seed = d.prompt.length;
  const order = React.useMemo(() => shuffleOrder(d.events.length, seed), [d.events.length, seed]);
  const [slots, setSlots] = React.useState<(number | null)[]>(() => d.events.map(() => null));
  const [held, setHeld] = React.useState<number | null>(null);
  const [checked, setChecked] = React.useState(false);
  const placed = new Set(slots.filter((x): x is number => x !== null));
  const right = slots.filter((v, i) => v === i).length;
  const place = (slot: number) => {
    if (held === null || checked) return;
    setSlots((s) => {
      const n = s.map((v) => (v === held ? null : v));
      n[slot] = held;
      return n;
    });
    setHeld(null);
  };
  return (
    <figure className={card}>
      <p className={label}>Put it in order</p>
      <p className="mt-2 font-semibold"><Rich text={d.prompt} /></p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Cards">
        {order.filter((i) => !placed.has(i)).map((i) => (
          <button key={i} type="button" aria-pressed={held === i} onClick={() => setHeld(held === i ? null : i)} className={cn("min-h-11 rounded-md border-2 px-3 py-2 text-left text-[0.95rem] transition-transform duration-fast", held === i ? "-translate-y-0.5 border-foreground bg-primary text-primary-foreground shadow-[var(--shadow-hard-xs)]" : "border-foreground bg-card")}>
            <Rich text={d.events[i].label} />
          </button>
        ))}
      </div>
      <ol className="relative mt-5 space-y-2 border-l-4 border-foreground pl-4">
        {slots.map((v, k) => (
          <li key={k} className="relative">
            <span aria-hidden className={cn("absolute -left-[1.45rem] top-3 size-4 rounded-full border-2 border-foreground", v !== null ? "bg-brand" : "bg-card")} />
            <div
              role="button"
              tabIndex={0}
              onClick={() => place(k)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && place(k)}
              aria-label={`Slot ${k + 1}${d.events[k].when ? `, ${d.events[k].when}` : ""}`}
              className={cn("flex min-h-12 items-center gap-3 rounded-md border-2 border-dashed px-3 py-2", held !== null ? "border-foreground bg-muted" : "border-foreground/40", checked && v !== null && (v === k ? "border-solid border-status-success-fg bg-status-success-bg" : "border-solid border-status-alert-fg bg-status-alert-bg"))}
            >
              {d.events[k].when ? <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">{d.events[k].when}</span> : <span className="shrink-0 text-xs font-bold text-muted-foreground">{k + 1}.</span>}
              {v !== null ? (
                <button
                  type="button"
                  disabled={checked}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlots((s) => s.map((x, i) => (i === k ? null : x)));
                  }}
                  className="text-left text-[0.95rem] font-semibold"
                >
                  <Rich text={d.events[v].label} />
                  {checked && v !== k ? <span className="block text-xs font-normal">Should be: <Rich text={d.events[k].label} /></span> : null}
                </button>
              ) : (
                <span className="text-sm text-muted-foreground">empty</span>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!checked ? (
          <button type="button" disabled={placed.size !== d.events.length} onClick={() => { setChecked(true); trackLearn({ type: "widget", kind: "timeline", ok: right === d.events.length, score: right / d.events.length, prompt: d.prompt }); }} className={cn(btn, "bg-foreground text-background disabled:opacity-40")}>Check the order</button>
        ) : (
          <>
            <p className="font-bold tabular-nums" role="status">{right} of {d.events.length} in the right place</p>
            <button type="button" onClick={() => { setSlots(d.events.map(() => null)); setChecked(false); }} className={cn(btn, "bg-card")}><RotateCcw className="size-4" aria-hidden /> Again</button>
          </>
        )}
      </div>
      {checked && d.why ? <p className="vibha-pop mt-3 rounded-xl bg-muted p-3 text-[0.95rem]"><Rich text={d.why} /></p> : null}
    </figure>
  );
}

/* -------------------------------------------------------------- compare */
/** Two things side by side, point against point, so the eye compares like with like. Hand-drawn boxes round real text. */
export function Compare({ d }: { d: CompareData }) {
  const rows = Math.max(d.a.points.length, d.b.points.length);
  const cell = "min-w-0 px-2.5 py-2 text-[0.92rem] leading-snug [overflow-wrap:anywhere] sm:px-3 sm:text-[0.95rem]";
  const head = (x: CompareData["a"], id: string) => (
    <p id={`cmp-h-${id}`} className={cn(cell, "pt-3 font-bold")}>
      <span data-sk="mark" data-sk-id={`cmp-mark-${id}`} data-sk-label="" className="text-[1.05rem] text-[var(--sk-ink)] group-data-drawn:text-[var(--sk-on-lime)]" style={{ fontFamily: HAND }}><Rich text={x.label} /></span>
    </p>
  );
  return (
    <figure className={card}>
      {d.title ? <p className={label}><Rich text={d.title} /></p> : null}
      <SketchFrame salt={`cmp-${d.a.label.slice(0, 12)}`} className={d.title ? "mt-3" : undefined}>
        <div data-sk="box" data-sk-id="cmp-all" className={cn(BOX, "relative overflow-hidden")}>
          <span aria-hidden className="absolute inset-y-0 left-1/2 border-l-2 border-[var(--sk-ink)]" />
          <div className="grid grid-cols-2">{head(d.a, "a")}{head(d.b, "b")}</div>
          <ul>
            {Array.from({ length: rows }, (_, i) => (
              <li key={i} className="grid grid-cols-2 border-t border-foreground/20">
                {[d.a, d.b].map((x, k) => (
                  <div key={k} className={cell}>
                    {x.points[i] ? <><span className="sr-only"><Rich text={x.label} />: </span><Rich text={x.points[i]} /></> : null}
                  </div>
                ))}
              </li>
            ))}
          </ul>
          {d.a.summary || d.b.summary ? (
            <div className="grid grid-cols-2 border-t-2 border-foreground bg-[var(--sk-wash)] font-semibold">
              <p className={cell}><Rich text={d.a.summary} /></p>
              <p className={cell}><Rich text={d.b.summary} /></p>
            </div>
          ) : null}
        </div>
      </SketchFrame>
      {d.caption ? <figcaption className="mt-2 text-sm text-muted-foreground"><Rich text={d.caption} /></figcaption> : null}
    </figure>
  );
}
