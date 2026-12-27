import * as React from "react";
import { Circle, G, Line, Path, Rect } from "react-native-svg";

import type { MedDiagram } from "@/practise/contract";
import { SAY_DOSE, SLEEP, STAGE_TEXT, type DoseShape } from "@/library/drawing-words";
import { safePath } from "@/lib/svg-safe";
import { Beside, Quiet, Segmented, Slider, T, useLook } from "@/next/kit";
import { DOSE_PLANS, levelPlot, levelWords, timeTicks, timeWords, type DosePlan } from "@/study/widgets/visual-data";
import { Art, Drawing, Line2, Rich, through, W } from "./frame";

type Of<K extends MedDiagram["kind"]> = Extract<MedDiagram, { kind: K }>;

/* ------------------------------------------------------------ half-life */
const L = 14;
const R = 332;
const BASE = 176;
const TOP = 34;
/** The level in the blood over real days: every day, one missed, or stopped. */
export function HalfLife({ d }: { d: Of<"halfLife"> }) {
  const { c } = useLook();
  const [plan, setPlan] = React.useState<DosePlan>("steady");
  const words = (
    <T v="read">
      {`Half-life: ${d.hl}. ${d.meaning}`}
    </T>
  );
  if (!d.h || !d.every)
    return (
      <Drawing title={d.title} testID="d-half-life">
        {words}
      </Drawing>
    );
  const p = levelPlot(d.h, d.every, plan, d.h);
  const X = (t: number) => L + (t / p.span) * (R - L);
  const Y = (v: number) => BASE - (v / p.top) * (BASE - TOP);
  const { unit, ticks } = timeTicks(p.span);
  const settle = 5 * d.h;
  const mark = p.at !== null ? { t: p.at, word: plan === "miss" ? "missed" : "stopped" } : settle < p.span * 0.94 ? { t: settle, word: "settled" } : null;
  const line = through(p.pts.map(([t, v]): [number, number] => [X(t), Y(v)]));
  const plans = DOSE_PLANS.filter((x) => x.id !== "load");
  return (
    <Drawing title={d.title} testID="d-half-life">
      <Art w={340} h={214} label={`${d.title}. ${levelWords(d.h, d.every, plan).replace(/\*/g, "")}`}>
        <Path d={safePath(`${line} L ${X(p.span)} ${BASE} L ${L} ${BASE} Z`)} fill={c.tint} />
        <Line x1={L} x2={R} y1={BASE} y2={BASE} stroke={c.ink} strokeWidth={2} />
        {mark ? (
          <>
            <Line2 d={`M ${X(mark.t)} ${TOP - 6} V ${BASE}`} colour={plan === "steady" ? c.leaf : c.brickword} dash="5 5" wide={2} />
            <W x={Math.min(X(mark.t) + 6, 270)} y={TOP + 2} colour={plan === "steady" ? c.leaf : c.brickword}>
              {mark.word}
            </W>
          </>
        ) : null}
        <Line2 d={line} colour={c.word} wide={p.doses.length > 40 ? 1.6 : 2.6} />
        <W x={L} y={16} plain>
          level in the blood
        </W>
        {ticks.map((t) => (
          <W key={t.n} x={X(t.t)} y={BASE + 18} anchor={t.n ? "middle" : "start"} size={13} plain>
            {String(t.n)}
          </W>
        ))}
        <W x={R} y={BASE + 36} anchor="end" size={13} plain>
          {unit}
        </W>
      </Art>
      <Segmented items={plans.map((x) => x.name)} on={plans.findIndex((x) => x.id === plan)} onChange={(i) => setPlan(plans[i]!.id)} label="Doses" />
      <Rich v="read" live>
        {levelWords(d.h, d.every, plan)}
      </Rich>
      {words}
      <T v="small" tone="soft">
        {`One dose ${d.every === 24 ? "a day" : `every ${timeWords(d.every)}`} in this picture.`}
      </T>
    </Drawing>
  );
}

/* ---------------------------------------------------- dose and what it does */
const X0 = 18;
const X1 = 328;
const Y0 = 190;
const rise = (a: number, b: number, top: number, from = X0): string => {
  const pts: [number, number][] = [];
  for (let x = from; x <= X1 + 0.1; x += 6) {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    pts.push([x, Y0 - t * t * (3 - 2 * t) * top * 145]);
  }
  return through(pts);
};
const lv = (v: number) => X0 + v * 150;
export function DoseCurve({ title, shape, caption }: { title: string; shape: DoseShape; caption?: string | null }) {
  const { c } = useLook();
  return (
    <Drawing title={title} caption={caption} testID={`d-dose-${shape}`}>
      <Art w={340} h={236} label={`${title}. ${SAY_DOSE[shape]}`}>
        {shape === "window" ? (
          <>
            <Rect x={lv(0.6)} y={34} width={lv(0.8) - lv(0.6)} height={Y0 - 34} fill={c.leafbg} />
            <Rect x={lv(1.5)} y={34} width={lv(2) - lv(1.5)} height={Y0 - 34} fill={c.brickbg} />
            <Line2 d={rise(lv(0.3), lv(0.9), 0.85)} colour={c.word} wide={3} />
            <Line2 d={rise(lv(1), lv(1.8), 1, lv(0.8))} colour={c.brickword} wide={3} />
            {[0.6, 0.8, 1, 1.5, 2].map((v) => (
              <W key={v} x={lv(v)} y={Y0 + 18} size={13} anchor="middle" plain>
                {v.toFixed(1)}
              </W>
            ))}
            <W x={lv(0.7)} y={26} anchor="middle" colour={c.leaf}>
              usual
            </W>
            <W x={lv(1.75)} y={26} anchor="middle" colour={c.brickword}>
              toxic
            </W>
            <W x={X1} y={230} anchor="end" size={13} plain>
              blood level, mmol/L
            </W>
          </>
        ) : shape === "targets" ? (
          <>
            <Line2 d={rise(X0 + 10, 150, 0.9)} colour={c.word} wide={3} />
            <Line2 d={rise(196, 322, 0.72)} colour={c.ink} wide={3} dash="9 6" />
            <W x={X1} y={42} anchor="end" colour={c.word}>
              sleep
            </W>
            <W x={X1} y={114} anchor="end">
              mood
            </W>
            {([[25, 60], [50, 108], [100, 166], [150, 210], [300, 318]] as const).map(([mg, x]) => (
              <W key={mg} x={x} y={Y0 + 18} size={13} anchor="middle" plain>
                {String(mg)}
              </W>
            ))}
            <W x={X1} y={230} anchor="end" size={13} plain>
              dose, mg
            </W>
          </>
        ) : (
          <>
            <Line2 d={rise(50, 310, 1)} colour={c.brickword} wide={3} dash="9 6" />
            <Line2 d={rise(40, 200, 0.42)} colour={c.word} wide={3} />
            <W x={X0 + 6} y={48} colour={c.brickword}>
              full agonist (methadone)
            </W>
            <W x={X1} y={Y0 - 0.42 * 145 + 24} anchor="end" colour={c.word}>
              buprenorphine: a ceiling
            </W>
            <W x={X1} y={230} anchor="end" size={13} plain>
              dose
            </W>
          </>
        )}
        <Line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={c.ink} strokeWidth={2} />
        <Line x1={X0} x2={X0} y1={Y0} y2={30} stroke={c.ink} strokeWidth={2} />
      </Art>
      <T v="read">{SAY_DOSE[shape]}</T>
    </Drawing>
  );
}

/* ------------------------------------------------------------- one receptor */
const PICKS = ["Inverse agonist", "Antagonist", "Partial agonist", "Full agonist"] as const;
/**
 * How much signal comes out, as on the website (signalOf in src/lib/models/receptors.ts): a blocker leaves the small
 * background signal, an inverse agonist goes below it.
 */
export const FILL = [0.03, 0.15, 0.5, 1] as const;
/** How far the receptor is switched on: four steps, and where this medicine stands. */
export function ReceptorScale({ who, receptor, pick, note }: { who: string; receptor: string; pick: (typeof PICKS)[number]; note: string }) {
  const { c, fit } = useLook();
  const at = PICKS.indexOf(pick);
  return (
    <Drawing title={`${who} at ${receptor}: ${pick.toLowerCase()}`} testID="d-receptor">
      <Art w={340} h={190} label={`${receptor}: ${pick}. From below normal activity to fully on.`}>
        {PICKS.map((p, i) => {
          const x = 4 + i * 85;
          const mine = i === at;
          const line = mine ? c.word : c.soft;
          return (
            <G key={p}>
              {/* the receptor: a cup in the cell's wall */}
              <Path d={`M ${x + 10} 74 v 26 a 12 12 0 0 0 12 12 h 33 a 12 12 0 0 0 12 -12 v -26 h -14 v 14 a 8 8 0 0 1 -8 8 h -13 a 8 8 0 0 1 -8 -8 v -14 Z`} fill={mine ? c.tint : c.rest} stroke={line} strokeWidth={2.2} strokeLinejoin="round" />
              {/* what sits in it */}
              <Rect x={x + 26} y={mine ? 62 : 40} width={25} height={25} rx={5} fill={mine ? c.hi : c.card} stroke={line} strokeWidth={2.2} strokeDasharray={mine ? undefined : "4 4"} />
              {/* the signal that comes out below */}
              <Rect x={x + 12} y={128} width={53} height={12} rx={4} fill={c.rest} />
              <Rect x={x + 12} y={128} width={53 * FILL[i]!} height={12} rx={Math.min(4, (53 * FILL[i]!) / 2)} fill={i === 0 ? c.brickword : mine ? c.word : c.soft} />
              {p.split(" ").map((word, k) => (
                <W key={word} x={x + 38} y={162 + k * 16} anchor="middle" size={fit === "wide" ? 14 : 13} colour={line} plain={!mine}>
                  {word}
                </W>
              ))}
            </G>
          );
        })}
        <W x={4} y={18} size={13} plain colour={c.soft}>
          turns it below normal
        </W>
        <W x={336} y={18} size={13} anchor="end" plain colour={c.soft}>
          turns it fully on
        </W>
      </Art>
      <T v="read">{note}</T>
    </Drawing>
  );
}

/* --------------------------------------------------------- a night of sleep */
const ROWS = ["W", "REM", "N1", "N2", "N3"] as const;
const rowY = (s: (typeof ROWS)[number]) => 20 + ROWS.indexOf(s) * 30;
const TOTAL = SLEEP.reduce((n, x) => n + x.mins, 0);
export function Night({ d }: { d: Of<"hypnogram"> }) {
  const { c } = useLook();
  const [at, setAt] = React.useState(60);
  const x = (m: number) => 42 + (m / TOTAL) * 292;
  const pts: [number, number][] = [];
  let sum = 0;
  let now: (typeof SLEEP)[number] = SLEEP[0]!;
  for (const s of SLEEP) {
    if (at >= sum) now = s;
    pts.push([x(sum), rowY(s.stage)]);
    sum += s.mins;
    pts.push([x(sum), rowY(s.stage)]);
  }
  const words = (m: number) => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min after bedtime`;
  return (
    <Drawing title={d.title} caption={d.caption} testID="d-night">
      <Art w={340} h={162} label={`${words(at)}: ${STAGE_TEXT[now.stage]}`}>
        {ROWS.map((s) => (
          <G key={s}>
            <Line x1={42} x2={334} y1={rowY(s)} y2={rowY(s)} stroke={c.line} strokeWidth={1.5} />
            <W x={2} y={rowY(s) + 5} size={13} colour={s === now.stage ? c.word : c.soft}>
              {s}
            </W>
          </G>
        ))}
        <Line2 d={through(pts)} colour={c.word} wide={2.8} />
        <Line2 d={`M ${x(at)} 6 V 154`} colour={c.ink} wide={1.6} dash="4 4" />
        <Circle cx={x(at)} cy={rowY(now.stage)} r={7} fill={c.hi} stroke={c.ink} strokeWidth={2} />
      </Art>
      <Slider label="Time of night" value={at} min={0} max={TOTAL} step={5} onChange={setAt} words={words} ends={["bedtime", "morning"]} testID="night-slider" />
      <T v="read" accessibilityLiveRegion="polite">
        {STAGE_TEXT[now.stage]}
      </T>
    </Drawing>
  );
}

/** Next and back through the steps of a picture. */
export function Steps({ at, of, onChange }: { at: number; of: number; onChange: (i: number) => void }) {
  return (
    <Beside min={6.5}>
      <Quiet icon="back" off={at === 0} onPress={() => onChange(at - 1)}>
        Before
      </Quiet>
      <Quiet end="next" off={at >= of - 1} onPress={() => onChange(at + 1)}>
        Next
      </Quiet>
    </Beside>
  );
}
