import type { FigureDef } from "./types";

/**
 * Where a label's line meets its part, when the point written in the drawing
 * would run the line through words. Each entry moves the point to the edge of
 * the same part (or to a gap between words), or puts the number in the other
 * margin. audit.test.tsx fails when a line crosses any word.
 */
type Nudge = { x?: number; y?: number; side?: "left" | "right" };
const right = (ids: string[], x?: number): Record<string, Nudge> => Object.fromEntries(ids.map((id) => [id, { side: "right" as const, ...(x === undefined ? {} : { x }) }]));

const LEADERS: Record<string, Record<string, Nudge>> = {
  "brain-medial": { cingulate: { side: "right" } },
  "neuron-types": { central: { x: 466, y: 249, side: "left" } },
  myelin: { spiral: { x: 204, y: 267 } },
  "two-process-sleep": { s: { side: "left" }, temp: { y: 170 }, mel: { y: 172, side: "left" }, h2: { y: 184 }, h3: { y: 184 }, h4: { y: 184 }, h5: { side: "right", y: 182 } },
  "spinal-cord": { acst: { x: 272, y: 316 } },
  "reflex-arc": { inhibit: { side: "left" }, hammer: { x: 410, y: 212 } },
  "visual-pathway": { radiation: { x: 408, y: 386 } },
  taste: { pore: { x: 550, y: 116 } },
  brodmann: { ba946: { x: 162, y: 134 }, ba17: { x: 553, y: 238 }, ba4: { x: 293, y: 103 }, ba44: { x: 219, y: 216 }, ba39: { x: 455, y: 201 } },
  "gpcr-scene": { galpha: { x: 116, y: 212 } },
  "ssri-synapse": { cleft: { side: "left" } },
  "partial-agonist": { ant: { side: "right" } },
  "nmda-receptor": { mg: { x: 110, y: 98 } },
  "lithium-neuron": { li: { x: 64, y: 20 } },
  "stimulant-synapse": { cleft: { x: 136, y: 160 } },
  "eeg-rhythms": { ...right(["beta", "alpha", "theta"], 392), delta: { x: 384, y: 262, side: "right" } },
  "sleep-stage-eeg": { eog: { x: 228, y: 284 } },
  "spike-wave": { bg: { x: 86, y: 38 } },
  hypnogram: { rem1: { y: 64 }, onset: { x: 63, y: 107 }, deep: { x: 75, y: 154 } },
  "roc-curve": { perfect: { y: 47 } },
  "factorial-interaction": { cell: { x: 104, y: 130, side: "left" } },
  "forgetting-curve": { savings: { x: 52, y: 34 }, steep: { x: 121, y: 114 } },
  "milgram-setup": { s300: { x: 273, y: 207 } },
  "stroop-card": { cong: { x: 24 }, auto: { x: 228 }, inc: { x: 228 }, int: { x: 238 } },
  "multi-store-model": { loss: { side: "left" } },
  "eysenck-circle": { mel: { x: 100, y: 88 }, phl: { x: 100, y: 175 }, galen: { x: 97, y: 198 }, cho: { x: 160, y: 88 }, san: { x: 160, y: 175 } },
  "copy-and-clock": { bunched: { x: 201, y: 171 }, clock: { x: 60, y: 176 } },
  "life-chart-bipolar": { well: { x: 174, y: 115 }, relapse: { side: "left" } },
  "life-chart-depression": { maint: { x: 209, y: 61 } },
  "error-types-grid": { t1: { x: 100, y: 38 }, ok: { x: 100, y: 109 }, pow: { x: 284 }, t2: { x: 284 }, trade: { x: 254 } },
  "test-choice-tree": { start: { x: 220 }, scores: { x: 4 }, ranks: { y: 92, side: "right" }, counts: { x: 286, y: 70 }, same: { x: 282 }, many: { x: 8 } },
  "action-potential": { depol: { x: 120, y: 74 }, rest: { side: "right" } },
  "erikson-ladder": right(["integrity", "generativity", "intimacy", "identity", "industry", "initiative", "autonomy", "trust"], 274),
  "kohlberg-ladder": right(["s1", "s2", "s3", "s4", "s5", "s6"]),
  "kelley-covariation": { consensus: { x: 8 }, distinct: { x: 8 }, consistency: { x: 8 }, person: { y: 96, side: "right" }, situation: { x: 274 }, naive: { x: 242 } },
  "emotion-theories": { jl: { x: 8, side: "left" }, cb: { x: 8, side: "left" }, ss: { x: 8, side: "left" }, lz: { x: 8, side: "left" }, label: { x: 200, y: 125 } },
};

export function withLeaders(f: FigureDef): FigureDef {
  const n = LEADERS[f.id];
  return n ? { ...f, labels: f.labels.map((l) => (n[l.id] ? { ...l, ...n[l.id] } : l)) } : f;
}
