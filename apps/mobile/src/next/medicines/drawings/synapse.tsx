import * as React from "react";
import { G, Path, Rect, Circle } from "react-native-svg";

import { SAY, SAY_TWO, type SynapseAction, type SynapseSide } from "@/library/drawing-words";
import { haptic } from "@/lib/haptics";
import { Segmented, T, useLook } from "@/next/kit";
import { Art, Drawing, Line2, Rich, W } from "./frame";

/** Two nerve cells and the gap between them, without and with the medicine. */
const arrow = (x1: number, y1: number, x2: number, y2: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (o: number) => `L ${(x2 - 9 * Math.cos(a + o)).toFixed(1)} ${(y2 - 9 * Math.sin(a + o)).toFixed(1)}`;
  return `M ${x1} ${y1} L ${x2} ${y2} ${p(0.5)} M ${x2} ${y2} ${p(-0.5)}`;
};
const BUBBLES = [[132, 58], [170, 46], [208, 58], [150, 88], [190, 88]] as const;
const spread = (n: number) => Array.from({ length: n }, (_, i): [number, number] => [104 + (i * 132) / Math.max(1, n - 1), 130 + ((i * 11) % 25)]);

export function Synapse({ medName, action, transmitter, title, caption, also }: { medName: string; action: SynapseAction; transmitter: string; title: string; caption?: string | null; also?: string }) {
  const { c } = useLook();
  const [side, setSide] = React.useState<SynapseSide>("with");
  const w = side === "with";
  const pump = action === "reuptake";
  const channel = action === "gaba" || action === "nmda";
  const messenger = action === "gaba" ? "GABA" : action === "enzyme" ? "acetylcholine" : pump ? transmitter : "glutamate";
  const many = pump || action === "enzyme" ? (w ? 13 : 5) : action === "calcium" || action === "glutamate" ? (w ? 5 : 12) : 7;
  const second = also ? c.amber : c.word;
  const busy = w && (pump || action === "enzyme");
  const receptor = (x: number, on: boolean) => <Path key={x} d={`M ${x - 13} 164 v 16 h 26 v -16 h -8 v 7 h -10 v -7 Z`} fill={on ? c.word : c.rest} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" />;
  const side1 = `Without ${medName.toLowerCase()}`;
  const side2 = `With ${medName.toLowerCase()}`;
  return (
    <Drawing title={title} caption={caption} testID={`d-synapse-${action}`}>
      <Art w={340} h={262} label={`${title}. ${w ? side2 : side1}. ${also && pump ? SAY_TWO[side] : SAY[action][side]}`}>
        <Path d="M146 0 C146 22 92 24 90 62 C88 102 122 116 170 116 C218 116 252 102 250 62 C248 24 194 22 194 0" fill={c.tint} stroke={c.ink} strokeWidth={2.4} />
        <Path d="M42 262 V200 C42 186 52 180 66 180 H274 C288 180 298 186 298 200 V262" fill={c.tint} stroke={c.ink} strokeWidth={2.4} />
        {BUBBLES.map(([x, y], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={13} fill={c.card} stroke={c.ink} strokeWidth={1.8} />
            <Circle cx={x - 3.5} cy={y + 2} r={3.2} fill={c.word} />
            <Circle cx={x + 4} cy={y - 3} r={3.2} fill={also && i % 2 ? second : c.word} />
          </G>
        ))}
        {receptor(112, busy)}
        {receptor(228, busy)}
        {channel ? (
          <>
            <Rect x={150} y={158} width={14} height={40} rx={4} fill={c.word} stroke={c.ink} strokeWidth={1.8} />
            <Rect x={176} y={158} width={14} height={40} rx={4} fill={c.word} stroke={c.ink} strokeWidth={1.8} />
            {action === "gaba" ? <Path d="M190 166 h 8 a 7 7 0 0 1 0 14 h -8 Z" fill={w ? c.hi : c.card} stroke={c.ink} strokeWidth={1.8} /> : null}
            {action === "nmda" && w ? <Rect x={164} y={162} width={12} height={20} rx={4} fill={c.hi} stroke={c.ink} strokeWidth={1.8} /> : null}
            {(action === "gaba" ? (w ? [-9, 0, 9] : [0]) : w ? [] : [-9, 0, 9]).map((d) => (
              <Line2 key={d} d={arrow(170 + d * 0.4, 202, 170 + d * 1.8, 236)} colour={action === "gaba" ? c.word : c.brickword} />
            ))}
          </>
        ) : (
          receptor(170, busy || (action === "glutamate" && !w))
        )}
        {spread(many).map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={4.2} fill={also && i % 2 ? second : c.word} />
        ))}
        {pump ? <Pump x={240} on={w} colour={c.word} /> : null}
        {pump && also ? <Pump x={86} on={w} colour={second} /> : null}
        {action === "calcium" ? (
          <>
            <Rect x={82} y={84} width={20} height={20} rx={4} fill={w ? c.hi : c.card} stroke={c.ink} strokeWidth={1.8} />
            {(w ? [0] : [-10, 0, 10]).map((d) => (
              <Line2 key={d} d={arrow(64 + d, 126, 88 + d * 0.5, 74)} colour={c.brickword} />
            ))}
          </>
        ) : null}
        {action === "enzyme" ? (
          <>
            <Path d="M276 132 a 15 15 0 1 0 0 24 l -12 -12 Z" fill={w ? c.rest : c.brickword} stroke={c.ink} strokeWidth={1.8} strokeLinejoin="round" />
            {w ? <Rect x={264} y={136} width={14} height={16} rx={4} fill={c.hi} stroke={c.ink} strokeWidth={1.8} /> : null}
          </>
        ) : null}
        <W x={2} y={18} plain>
          nerve ending
        </W>
        <W x={62} y={250} plain>
          next cell
        </W>
        <W x={pump && also ? 2 : 2} y={150} colour={c.word}>
          {messenger}
        </W>
        {also ? (
          <W x={2} y={170} colour={second}>
            {also}
          </W>
        ) : null}
        {pump ? (
          <W x={270} y={99}>
            pump
          </W>
        ) : null}
        {pump && also ? (
          <W x={34} y={98} anchor="start">
            pump
          </W>
        ) : null}
        {action === "calcium" ? (
          <W x={2} y={64}>
            calcium
          </W>
        ) : null}
        {action === "enzyme" ? (
          <W x={338} y={122} anchor="end">
            enzyme
          </W>
        ) : null}
        {action === "gaba" ? (
          <W x={214} y={222}>
            chloride in
          </W>
        ) : action === "nmda" ? (
          <W x={214} y={222}>
            {w ? "less calcium in" : "calcium in"}
          </W>
        ) : (
          <W x={338} y={222} anchor="end" plain>
            {" "}
          </W>
        )}
      </Art>
      <Segmented items={["Without it", side2]} on={w ? 1 : 0} label="Without or with the medicine" testID="synapse-side" onChange={(i) => (haptic.select(), setSide(i ? "with" : "without"))} />
      <Rich v="read" live>
        {also && pump ? SAY_TWO[side] : SAY[action][side]}
      </Rich>
      {/* Acamprosate has no piece in the drawing: how it works is not known. */}
      {w && action !== "glutamate" ? (
        <T v="small" tone="soft">
          The green piece is the medicine.
        </T>
      ) : null}
    </Drawing>
  );
}

/** The pump that takes the messenger back in. With the medicine a green piece stops it up. */
function Pump({ x, on, colour }: { x: number; on: boolean; colour: string }) {
  const { c } = useLook();
  return (
    <>
      <Rect x={x - 4} y={82} width={24} height={24} rx={4} fill={on ? c.hi : c.card} stroke={c.ink} strokeWidth={2} />
      {on ? <Line2 d={`M ${x + 3} 89 l 10 10 m 0 -10 l -10 10`} colour={c.ink} /> : <Line2 d={arrow(x + 8, 134, x + 8, 72)} colour={colour} />}
    </>
  );
}
