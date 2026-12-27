import { INK, BLUE, bg, box, dot, L, S, say, who, type Drawn } from "./learn-kit";

/** One small picture for each topic of the website (./topics.ts), 240 by 200. Same pen as the module tiles. */
const PICTURES: Record<string, () => string> = {
  // the clinic: a round tower with gardens
  clinic: () => bg("#c5d0ff", "#a5d3c2") + S("M78,176V58q0,-18 42,-18q42,0 42,18V176Z", "#fff") + S("M70,62q0,-24 50,-24q50,0 50,24q-50,16 -100,0Z", "#3fa57f") + S("M68,112q52,18 104,0v14q-52,18 -104,0Z", "#3fa57f") + box(106, 142, 28, 40, BLUE, 12) + dot(100, 92, 9, "#ffd35c") + dot(140, 92, 9, "#ffd35c") + S("M200,176v-30", "#fff") + dot(200, 136, 20, "#3fa57f") + dot(38, 144, 16, "#3fa57f") + L("M38,160v18", INK, 6),
  learn: () => bg("#ffd9bd", "#f7c39c") + S("M120,64C96,46 62,44 30,52V156c32,-8 66,-6 90,12c24,-18 58,-20 90,-12V52c-32,-8 -66,-6 -90,12Z", "#fff") + L("M120,64V168", INK, 5) + L("M48,78c18,-3 36,-1 54,6M48,102c18,-3 36,-1 54,6M48,126c18,-3 36,-1 54,6", "#aab2c8", 7) + L("M138,84c18,-7 36,-9 54,-6M138,108c18,-7 36,-9 54,-6", "#aab2c8", 7) + S("M150,20h30v52l-15,-12l-15,12Z", "#e2674a"),
  week: () => bg("#ffe6a8", "#f6d27a") + box(38, 40, 164, 132, "#fff", 12) + S("M38,72V52q0,-12 12,-12h140q12,0 12,12v20Z", BLUE) + L("M78,28v24M162,28v24", INK, 8) + [0, 1, 2, 3].map((i) => box(56 + i * 34, 88, 24, 24, i === 2 ? "#c9f04d" : "#e9ecff", 5)).join("") + [0, 1, 2, 3].map((i) => box(56 + i * 34, 126, 24, 24, i > 1 ? BLUE : "#e9ecff", 5)).join(""),
  online: () => bg("#ffc9c4", "#f7a8a0") + box(46, 44, 148, 102, BLUE, 10) + who("tara", "smile", 120, 104, 0.4, { gy: 0 }) + S("M24,150h192l-10,20q-2,4 -8,4H42q-6,0 -8,-4Z", "#fff") + L("M100,160h40", "#aab2c8", 6),
  fees: () => bg("#c3e4d8", "#a5d3c2") + `<g transform="rotate(-8 120 104)">` + S("M34,62h172v26a16,16 0 0 0 0,32v26H34v-26a16,16 0 0 0 0,-32Z", "#fff") + L("M146,70v68", "#aab2c8", 6) + L("M58,88h62M58,108h44", BLUE, 9) + dot(176, 104, 14, "#c9f04d") + "</g>",
  certificate: () => bg("#d8d0ff", "#c0b4fb") + box(44, 34, 152, 124, "#fff", 6) + L("M66,62h108M66,84h108M66,106h54", "#aab2c8", 8) + S("M146,132l-6,46l22,-14l22,14l-6,-46Z", "#e2674a") + dot(162, 122, 24, "#ffd35c") + L("M152,122l8,8l14,-16", INK, 6),
  doctors: () => bg("#a9c8ff", "#83acf0") + who("doc", "smile", 120, 112, 0.66, { turn: 0.1, gx: 1 }),
  safety: () => bg("#c3e4d8", "#a5d3c2") + S("M120,34q-58,0 -72,48q-6,34 26,40q12,18 46,18q34,0 46,-18q32,-6 26,-40q-14,-48 -72,-48Z", "#3fa57f") + S("M108,132h24v40h-24Z", "#c98d58") + L("M58,176h124M70,176v14M170,176v14", INK, 8),
  try: () => bg("#ffe6a8", "#f6d27a") + `<g transform="rotate(-9 90 104)">${box(40, 44, 92, 118, "#fff", 12)}${L("M66,100l16,16l28,-34", BLUE, 11)}</g><g transform="rotate(8 156 108)">${box(112, 50, 88, 112, "#e2674a", 12)}${dot(138, 80, 7, "#fff", 0)}${dot(174, 80, 7, "#fff", 0)}${dot(156, 106, 7, "#fff", 0)}${dot(138, 132, 7, "#fff", 0)}${dot(174, 132, 7, "#fff", 0)}</g>`,
  questions: () => bg(BLUE, "#1828b8") + say(52, 28, 136, 120) + L("M98,74q0,-22 22,-22q22,0 22,20q0,13 -14,20q-8,4 -8,14", BLUE, 13) + dot(120, 124, 8, BLUE, 0),
  contact: () => bg("#ffd9bd", "#f7c39c") + box(74, 24, 92, 154, "#e2674a", 14) + box(88, 44, 64, 92, "#e9f6ff", 8) + S("M104,76q16,-14 32,0l-4,12h-8l-2,-7h-4l-2,7h-8Z", BLUE) + L("M104,112h32", INK, 6) + L("M92,156h56", "#fff", 7),
};
export const TOPIC_ART: Record<string, Drawn> = Object.fromEntries(Object.entries(PICTURES).map(([k, draw]) => [`t-${k}`, { box: "0 0 240 200", draw }]));
