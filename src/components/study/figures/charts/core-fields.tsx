import type { FigureDef } from "../types";
import { Axes, FILL, L, Line, P, T } from "./kit";

/* Core psychology fields: the spike, stage ladders, attribution and emotion theories, and the five sheaths. */

/* ---------- 1. The action potential ---------- */
// Checked: resting potential about -70 mV, threshold about -55 mV, peak about +30 to +40 mV, brief undershoot below rest
// (standard neurophysiology; Hodgkin and Huxley 1952).
const AY = (mv: number) => 30 + (40 - mv) * 1.25; // +40 mV at y 30, -80 mV at y 180
const AP_PATH = `M44,${AY(-70)} L96,${AY(-70)} Q110,${AY(-70)} 116,${AY(-55)} L126,${AY(35)} Q130,${AY(38)} 134,${AY(30)} L150,${AY(-70)} Q156,${AY(-80)} 168,${AY(-77)} Q190,${AY(-72)} 214,${AY(-70)} L266,${AY(-70)}`;
const actionPotential: FigureDef = {
  id: "action-potential",
  title: "One action potential",
  viewBox: "0 0 280 214",
  summary: "The voltage inside a neuron over a few milliseconds: resting near minus 70, rising to threshold, shooting up as sodium enters, falling as potassium leaves, dipping below rest, then settling.",
  art: (
    <g>
      <Axes x={44} y={190} w={228} h={170} xl="time (a few milliseconds)" yl="voltage inside (mV)" xlGap={18} ylGap={30} />
      <Line x1={44} y1={AY(-55)} x2={266} y2={AY(-55)} tone="grey" dash w={1} />
      <Line x1={44} y1={AY(0)} x2={266} y2={AY(0)} tone="grey" w={0.8} />
      <rect x={126} y={40} width={42} height={142} className={FILL.d} opacity={0.6} />
      <T x={40} y={AY(30) + 3} size={9} anchor="end" muted>+30</T>
      <T x={40} y={AY(0) + 3} size={9} anchor="end" muted>0</T>
      <T x={40} y={AY(-55) + 3} size={9} anchor="end" muted>-55</T>
      <T x={40} y={AY(-70) + 8} size={9} anchor="end" muted>-70</T>
      <P d={AP_PATH} tone="acc" w={2.6} />
    </g>
  ),
  labels: [
    L("rest", "Resting potential", 70, AY(-70), "About minus 70 mV. The sodium potassium pump keeps the inside negative, with more potassium inside and more sodium outside."),
    L("threshold", "Threshold", 112, AY(-60), "About minus 55 mV. Inputs add up to this point at the axon hillock, and voltage gated sodium channels open. Below it nothing travels."),
    L("depol", "Depolarisation: sodium in", 121, AY(0), "Sodium rushes in and the inside swings positive within a fraction of a millisecond. The spike is all or none: it is the same size every time."),
    L("repol", "Repolarisation: potassium out", 142, AY(-30), "Sodium channels shut and potassium channels open. Potassium flows out and the inside turns negative again."),
    L("hyper", "Hyperpolarisation", 162, AY(-78), "A brief dip below resting while the slow potassium channels close. Firing is harder for a moment."),
    L("refractory", "Refractory period", 147, 46, "The shaded time. At first no new spike is possible at all (absolute); then only a stronger input can fire one (relative). This caps how fast a neuron can fire and keeps spikes moving one way."),
  ],
};

export const CORE_FIELD_CHARTS: FigureDef[] = [actionPotential];
