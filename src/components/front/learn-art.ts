import { Cast } from "../../../public/front/people.js";
import { Pen } from "../../../public/front/pen.js";
import { Kit } from "../../../public/front/rooms.js";

/**
 * The small drawings of the part "What will I learn?": one for each module
 * (m-1 to m-18), one invented person for each disorder (d-...), and the faces
 * of the practice question. Same pen and same people as the rest of the page.
 */
const K = Kit;
const S = Cast.S as (d: string, fill: string, w?: number) => string;
const L = Cast.L as (d: string, color?: string, w?: number, o?: number) => string;
const INK = "#10131f";
const BLUE = "#1f35e0";
const P = Cast.PEOPLE as unknown as Record<string, Record<string, unknown>>;
export type Drawn = { box: string; draw: () => string };

/** People who are not in the clinic's own cast. All invented, all in ordinary clothes. */
export const MORE: Record<string, Record<string, unknown>> = {
  farid: { ...P.imran, wear: ["sweater", "#7f8db8", "#65739f", "#7f8db8"] },
  nila: { ...P.rupa, wear: ["kurta", "#3fa57f", "#2f8a68", "#fff"], ear: 1 },
  jaya: { ...P.leela, wear: ["sweater", "#f0a63a", "#d78a1c", "#f0a63a"] },
  om: { ...P.dev, glass: 0, beard: 1, wear: ["check", "#b9c4ff", "#8d9cf0", "#b9c4ff"] },
  noor: { ...P.sana, h: "#8a7adf", hi: "#b3a7f0", wear: ["sweater", "#fff", "#dfe3f2", "#fff"] },
  esha: { ...P.mira, phones: 0, wear: ["kurta", "#e2674a", "#c04e34", "#fff"] },
  raju: { ...P.patient, wear: ["shirt", "#e8c27a", "#c99f4f", "#e8c27a"] },
  chintu: { ...P.dev, glass: 0, w: 90, j: 58, c: 96, sw: 128, th: 8, wear: ["sweater", "#ffd35c", "#e0ae2b", "#ffd35c"] },
  gurdeep: { ...P.harjit, h: "#c0492f", wear: ["shirt", "#c3d9ff", "#8fb1ee", "#c3d9ff"] },
  ila: { ...P.asha, hair: "bob", h: "#2a1c1c", hi: "#543b36", wear: ["hoodie", "#8fc0b2", "#5d9787", "#8fc0b2"], ear: 0 },
  dada: { ...P.rao, wear: ["shirt", "#fff", "#dfe3f2", "#fff"] },
};
type Pose = Record<string, number>;
const who = (name: string, face: string, x: number, y: number, s: number, pose?: Pose) => Cast.markup(name, { face, pose, x, y, s, arms: [] });
const bg = (c: string, low?: string) => K.R(-10, -10, 400, 300, c) + (low ? K.R(-10, 150, 400, 160, low) : "");
const dot = (x: number, y: number, r: number, f: string, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const box = (x: number, y: number, w: number, h: number, f: string, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="5"/>`;
const say = (x: number, y: number, w: number, h: number, f = "#fff") => S(`M${x + 14},${y}h${w - 28}q14,0 14,14v${h - 28}q0,14 -14,14h${-(w - 62)}l-20,20v-20h-14q-14,0 -14,-14v${-(h - 28)}q0,-14 14,-14Z`, f);
const chair = (x: number, d: 1 | -1, c: string) => `<g transform="translate(${x},0) scale(${d},1)">${L("M-24,140V178M24,140V178", INK, 11)}${S("M-34,64q0,-14 14,-14h6q12,0 12,14v44h30q12,0 12,12v22h-74Z", c)}</g>`;

/** 240 by 200, one for each module, in the order of the programme. */
const TILES: (() => string)[] = [
  () => bg("#ffd9bd", "#f7c39c") + chair(66, 1, BLUE) + chair(176, -1, "#3fa57f") + L("M121,128V176M104,178H138", INK, 7) + S("M94,120h54v13h-54Z", "#fff") + `<g transform="translate(118 122) scale(.5)">${K.mug(0, 0, "#ffc9c4")}</g>`,
  () => bg(BLUE, "#1828b8") + who("asha", "talk", 74, 118, 0.62, { turn: 0.5, gx: 5 }) + say(136, 26, 88, 62) + L("M154,48h52M154,64h34", "#9aa6c8", 7),
  () => bg("#c3e4d8", "#a5d3c2") + S("M120,20l66,22v50c0,44 -30,72 -66,88c-36,-16 -66,-44 -66,-88V42Z", "#fff") + S("M120,44l44,15v35c0,30 -20,50 -44,62Z", "#3fa57f") + L("M8,60l32,14M6,108h30M12,154l28,-14", "#e2674a", 8) + L("M40,74l-15,1M40,74l-9,-12M36,108l-12,-9M36,108l-12,9M40,140l-9,13M40,140l-15,-1", "#e2674a", 7),
  () => bg("#ffe6a8", "#f6d27a") + box(62, 30, 116, 150, "#fff", 8) + box(94, 18, 52, 24, "#c0b4fb", 8) + [66, 98, 130].map((y) => box(78, y, 20, 20, "#e9ecff", 4) + L(`M112,${y + 10}h46`, "#aab2c8", 8)).join("") + L("M82,76l6,7l14,-18M82,108l6,7l14,-18", BLUE, 7),
  () => bg("#c5d0ff", "#a9b8fb") + dot(172, 56, 30, "#ffd35c") + L("M172,12v-8M216,56h10M203,25l8,-8", INK, 6) + S("M58,132c-34,0 -36,-44 -4,-48c0,-40 56,-48 68,-14c26,-14 54,8 44,32c26,4 22,30 -2,30Z", "#fff") + L("M66,150l-8,22M100,150l-8,22M134,150l-8,22", BLUE, 8),
  () => bg("#101a7a", "#1828b8") + dot(58, 66, 28, "#ffd35c") + S("M196,42c-34,0 -46,44 -18,64c-40,2 -58,-50 -26,-74c14,-10 32,-8 44,10Z", "#e9ecff") + L("M14,150C34,96 62,96 82,146S128,196 150,146S198,98 226,150", INK, 20) + L("M14,150C34,96 62,96 82,146S128,196 150,146S198,98 226,150", "#ff9d86", 10),
  () => bg("#ffc9c4", "#f9b0aa") + `<g transform="rotate(-28 96 92)">${S("M44,66h52v52h-52a26,26 0 0 1 0,-52Z", BLUE)}${S("M96,66h52a26,26 0 0 1 0,52h-52Z", "#fff")}${L("M52,80h28", "#8fa3f7", 7)}</g>` + dot(176, 142, 30, "#ffe6a8") + L("M158,142h36", INK, 5) + dot(82, 160, 18, "#c3e4d8"),
  () => bg("#d8d0ff", "#c0b4fb") + L("M36,100h36M72,100l42,-46M72,100l42,46M114,54h40M114,146h40", INK, 6) + dot(34, 100, 14, "#fff") + dot(160, 146, 14, "#fff") + L("M176,82l38,44", INK, 20) + L("M178,84l34,40", "#e2674a", 9) + `<circle cx="148" cy="54" r="38" fill="#e8f3ff" fill-opacity=".85" stroke="${INK}" stroke-width="7"/>` + dot(148, 54, 15, BLUE),
  () => bg("#c3e4d8", "#a5d3c2") + S("M20,180V150h46v-32h46v-32h46v-32h64v126Z", "#fff") + L("M66,150v30M112,118v62M158,86v94", "#c9d2ea", 5) + L("M196,54V14", INK, 6) + S("M196,12l34,12l-34,14Z", "#e2674a") + dot(90, 78, 14, "#c4875c") + S("M72,116q0,-22 18,-22q18,0 18,22Z", BLUE),
  () => bg("#ffd9bd", "#f7c39c") + S("M52,34h62v16a12,12 0 1 1 0,24v26h-24a12,12 0 1 0 -24,0h-14Z", BLUE) + S("M126,34h62v66h-20a12,12 0 1 1 -24,0h-18v-24a12,12 0 1 0 0,-22Z", "#fff") + S("M52,112h16a12,12 0 1 0 22,0h24v24a12,12 0 1 0 0,22v20h-62Z", "#ffd35c") + `<g transform="rotate(10 160 150)">${S("M130,116h20a12,12 0 1 0 22,0h22v66h-64v-20a12,12 0 1 1 0,-24Z", "#3fa57f")}</g>`,
  () => bg("#d8d0ff", "#c0b4fb") + who("esha", "frown", 74, 112, 0.56, { turn: -0.4, gx: -5 }) + who("esha", "smile", 170, 112, 0.56, { turn: 0.4, gx: 5 }) + L("M121,14V190", "#fff", 7),
  () => bg("#ffe6a8", "#f6d27a") + who("raju", "calm", 62, 92, 0.5, { turn: 0.4, gx: 4 }) + who("nila", "listening", 180, 96, 0.5, { turn: -0.4, gx: -4 }) + who("chintu", "smile", 121, 134, 0.42),
  () => bg("#c5d0ff", "#a9b8fb") + dot(180, 58, 40, "#fff", 6) + L("M180,58V32M180,58l18,12", INK, 7) + who("dada", "unsure", 80, 118, 0.6, { turn: 0.4, gx: 4, gy: -2 }),
  () => bg("#c9e6ff", "#a5d3c2") + L("M186,74C170,110 206,128 168,150C150,160 148,170 138,176", INK, 4) + S("M190,10l32,30l-36,36l-28,-34Z", "#e2674a") + L("M190,10l-4,66M158,42l64,-2", INK, 4) + who("chintu", "relieved", 78, 116, 0.58, { turn: 0.5, gx: 5, gy: -5 }),
  () => bg("#ffd9bd", "#f7c39c") + S("M44,74h152c0,56 -28,88 -52,94v12H96v-12c-24,-6 -52,-38 -52,-94Z", "#3fa57f") + L("M96,76l14,30l-16,24l18,36M110,106l36,-6l22,-22M146,100l8,32", "#ffd35c", 8) + L("M120,52c-12,-16 -30,-8 -24,8c4,8 14,12 24,18c10,-6 20,-10 24,-18c6,-16 -12,-24 -24,-8Z", INK, 5) + S("M120,46c-12,-16 -32,-8 -26,8c4,8 16,14 26,20c10,-6 22,-12 26,-20c6,-16 -14,-24 -26,-8Z", "#ff9d86", 5),
  () => bg(BLUE, "#1828b8") + `<g transform="rotate(-5 110 100)">${box(50, 24, 116, 152, "#fff", 5)}${L("M68,54h62M68,78h80M68,102h72M68,126h44", "#9aa6c8", 7)}</g>` + `<g transform="rotate(38 172 120)">${box(160, 52, 24, 84, "#ffd35c", 3)}${S("M160,136h24l-12,28Z", "#ffe9cf")}${box(160, 40, 24, 16, "#ff9d86", 3)}</g>`,
  () => bg("#c3e4d8", "#a5d3c2") + K.plant(42, 152, 0.36, "#fff") + K.plant(108, 144, 0.6, "#ffd35c") + K.plant(192, 132, 0.86, "#e2674a"),
  () => bg("#ffc9c4", "#f9b0aa") + L("M120,30V170M82,174H158", INK, 12) + L("M46,60L194,48", INK, 10) + dot(120, 30, 11, "#ffd35c") + L("M46,60l-24,56M46,60l24,56M194,48l-24,56M194,48l24,56", INK, 4) + S("M16,116h60q-6,26 -30,26q-24,0 -30,-26Z", BLUE) + S("M164,104h60q-6,26 -30,26q-24,0 -30,-26Z", "#fff"),
];

/** 360 by 240. The face says a little of it; nobody is made to look strange. */
const PEOPLE: Record<string, () => string> = {
  depression: () => bg("#c5d0ff") + K.win(222, 22, 110, 110, "#dfe6ff") + who("om", "down", 150, 138, 0.82, { turn: -0.3, gx: -4 }),
  "anxiety-and-panic": () => bg("#ffd9bd") + L("M24,60h36l10,-26l16,56l14,-36l10,16h34", "#e2674a", 8) + who("noor", "nervous", 206, 140, 0.82, { turn: -0.2, gx: -5 }),
  "bipolar-disorder": () => bg("#ffe6a8") + `<g fill="#fff">${K.R(26, 28, 74, 52, "#fff", 4)}${K.R(258, 18, 78, 52, "#fff", 4)}${K.R(286, 88, 60, 44, "#fff", 4)}</g>` + L("M36,46h50M36,60h34M268,36h54M268,50h30M294,104h40", "#e8a93c", 6) + who("jaya", "proud", 180, 142, 0.8, { mo: 12, turn: 0.2 }),
  schizophrenia: () => bg("#d8d0ff") + K.R(0, 0, 66, 260, "#c0b4fb") + L("M66,0V240", "#fff", 8) + L("M92,74q12,14 0,28M108,60q22,28 0,56", "#7a68e8", 7) + who("farid", "worried", 218, 140, 0.82, { turn: -0.6, gx: -9 }),
  ocd: () => bg("#c3e4d8") + K.R(0, 188, 380, 70, "#fff") + dot(72, 146, 15, "#e8f3ff", 4) + dot(98, 116, 9, "#e8f3ff", 4) + dot(52, 108, 7, "#e8f3ff", 4) + box(44, 170, 54, 24, "#ffc9c4", 10) + who("nila", "unsure", 212, 138, 0.82, { turn: -0.4, gx: -6, gy: 4 }),
  "personality-disorders": () => bg("#ffc9c4") + box(250, 10, 90, 190, "#f08f86", 4) + dot(266, 112, 6, "#ffd35c", 4) + who("esha", "frown", 140, 140, 0.82, { turn: -0.5, gx: -6 }),
  addiction: () => bg("#a9c8ff") + K.glass(300, 196) + K.R(248, 194, 120, 70, "#fff") + who("raju", "calm", 142, 140, 0.8, { turn: 0.4, gx: 6, lid: 0.3 }),
  "adhd-and-autism": () => bg("#c9e6ff") + box(256, 150, 46, 46, "#e2674a") + box(304, 150, 46, 46, "#ffd35c") + box(280, 104, 46, 46, BLUE) + who("chintu", "smile", 138, 152, 0.8, { turn: 0.5, gx: 6, gy: 3 }),
  "ptsd-and-trauma": () => bg("#ffd9bd") + K.R(-10, 176, 400, 80, "#8d93a8") + L("M4,210h40M84,210h40M250,210h40M320,210h40", "#fff", 8) + who("gurdeep", "worried", 190, 134, 0.8, { turn: 0.5, gx: 8 }),
  "eating-disorders": () => bg("#ffe6a8") + K.R(-10, 196, 400, 70, "#fff") + `<ellipse cx="292" cy="200" rx="52" ry="15" fill="#e9ecff" stroke="${INK}" stroke-width="5"/>` + who("ila", "down", 146, 138, 0.82, { turn: 0.3, gx: 5, gy: 5 }),
  "dementia-and-delirium": () => bg("#c5d0ff") + dot(290, 74, 44, "#fff", 6) + L("M290,74V46M290,74l-20,12", INK, 7) + who("dada", "unsure", 148, 138, 0.82, { turn: 0.4, gx: 5, gy: -3 }),
};
const TRY: Record<string, () => string> = {
  ask: () => who("nila", "worried", 180, 138, 0.84, { gy: 1 }),
  good: () => who("nila", "relieved", 180, 138, 0.84),
  bad: () => who("nila", "nervous", 180, 138, 0.84, { gx: 5 }),
};

/** One case, step by step: the student, the man who came, then the paper and the paper with the psychiatrist's pen. */
const two = (student: string, man: string, s: Pose, m: Pose) => bg("#c3e4d8", "#a5d3c2") + K.win(140, 16, 80, 84, "#e9f6ff") + who("tara", student, 86, 134, 0.66, { turn: 0.6, gx: 6, ...s }) + who("om", man, 276, 134, 0.7, { turn: -0.5, gx: -5, ...m });
const RED = "#d8412a";
const hand = (text: string, x: number, y: number, color: string, size = 0.62, w = 4.6, r = 0) => Pen.write(text, { x, y, color, size, w, r }).svg;
const paper = (more = "") =>
  bg("#ffe6a8") + `<g transform="rotate(-1.2 180 120)">${box(26, 14, 308, 250, "#fff", 4)}` + L("M46,82h268M46,132h268M46,182h268", "#d5dbf7", 3) +
  hand("depression", 48, 74, BLUE) + hand("talk therapy", 48, 124, BLUE) + hand("come back soon", 48, 174, BLUE) + more + "</g>";
const CASE: Record<string, () => string> = {
  "1": () => two("talk", "down", {}, { gy: 6 }),
  "2": () => two("listening", "talk", { tilt: -5 }, { bi: 8 }),
  "3": () => two("reading", "down", { gx: 3, nod: 5 }, { gx: -2 }),
  "4": () => two("talk", "listening", {}, {}),
  "5": () => paper(),
  "6": () => paper(hand("moderate", 198, 72, RED, 0.54, 5, -3) + hand("small plans", 218, 122, RED, 0.42, 4.4, -3) + hand("check the thyroid", 48, 218, RED, 0.6, 5.2, -2) + L("M48,186C90,181 130,188 206,181", RED, 5) + L("M284,196l11,14l26,-38", RED, 8)),
};

export const LEARN_ART: Record<string, Drawn> = {
  ...Object.fromEntries(TILES.map((draw, i) => [`m-${i + 1}`, { box: "0 0 240 200", draw }])),
  ...Object.fromEntries(Object.entries(PEOPLE).map(([k, draw]) => [`d-${k}`, { box: "0 0 360 240", draw }])),
  ...Object.fromEntries(Object.entries(CASE).map(([k, draw]) => [`case-${k}`, { box: "0 0 360 240", draw }])),
  ...Object.fromEntries(Object.entries(TRY).map(([k, draw]) => [`try-${k}`, { box: "0 0 360 240", draw }])),
};
