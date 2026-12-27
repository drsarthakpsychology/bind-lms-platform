import { Cast } from "../../../public/front/people.js";
import { Kit, Scenes } from "../../../public/front/rooms.js";
import { LEARN_ART, MORE } from "./learn-art";
import { TOPIC_ART } from "./topic-art";

/**
 * The drawings of the homepage below the first screen, made of the same drawn
 * people and rooms. They are sent as pictures of their own
 * (/api/front/art/[name]) and only when somebody scrolls there.
 * Everybody is invented. Faces are calm; patients sit level with the student.
 */
const K = Kit;
const P = Cast.PEOPLE as unknown as Record<string, Record<string, unknown>>;
/** Three more students and one more patient, in ordinary clothes. */
const more: Record<string, Record<string, unknown>> = {
  ...MORE,
  zoya: { ...P.sana, h: "#3f9d7c", hi: "#74c3a5", wear: ["sweater", "#ffd3c2", "#f0a78f", "#ffd3c2"] },
  kabir: { ...P.imran, sk: P.dev!.sk, beard: 0, wear: ["hoodie", "#5a9fd6", "#3f7fb4", "#5a9fd6"] },
  tara: { ...P.mira, phones: 0 },
  nani: { ...P.doc, glass: 0, h: "#6a6672", hi: "#97929f", wear: ["kurta", "#d9785a", "#b85b40", "#fff"] },
};

type Arm = { e: [number, number]; h: [number, number]; hand?: string; r?: number; m?: number };
const REST: Arm[] = [{ e: [-160, 306], h: [-56, 332], r: 8 }, { e: [164, 304], h: [62, 336], m: 1, r: 174 }];
const WRITE: Arm[] = [{ e: [-160, 306], h: [-58, 330], r: 6 }, { e: [172, 296], h: [152, 318], hand: "pen", m: 1, r: 160 }];
const POINT: Arm[] = [{ e: [-160, 306], h: [-60, 332], r: 12 }, { e: [170, 300], h: [104, 326], hand: "point", m: 1, r: 176 }];

type Seat = { who: string; x: number; y: number; s: number; face: string; pose?: object; arms?: Arm[] };
/** People behind a table: bodies first, then the table, then the hands on it. */
const seated = (list: Seat[], front: string) =>
  list.map((p) => Cast.markup(p.who, { face: p.face, pose: p.pose, x: p.x, y: p.y, s: p.s, arms: p.arms ?? [], armsOut: 1 })).join("") +
  front +
  list.filter((p) => p.arms).map((p) => `<g transform="translate(${p.x},${p.y}) scale(${p.s})">${Cast.reach(p.who, p.arms)}</g>`).join("");
const standing = (list: Seat[]) => list.map((p) => Cast.markup(p.who, { face: p.face, pose: p.pose, x: p.x, y: p.y, s: p.s, arms: p.arms ?? [] })).join("");

const sheet = (x: number, y: number, w: number) => K.flat(x, y, w, 120, -0.3, K.lines(22, 28, w - 50, 3, 30, "#9aa6c8", 8));

const ART: Record<string, { box: string; draw: () => string }> = {
  ...LEARN_ART,
  ...TOPIC_ART,
  "step-1": {
    box: "0 0 900 560",
    draw: () =>
      K.wall("#ffc9c4", "#f9b0aa", 430) + K.light(560, 240) + K.win(60, 50, 210, 190, "#ffe6b8") + K.shelf(610, 120, 240, "#ea8f88") + K.books(630, 120, [[20, 62, "#1f35e0"], [24, 50, "#fff"], [18, 68, "#8a7adf"], [24, 56, "#f0a63a"], [20, 64, "#2f8a68"]]) +
      standing([
        { who: "kabir", x: 300, y: 214, s: 0.94, face: "smile", pose: { turn: 0.3, gx: 3 } },
        { who: "tara", x: 612, y: 218, s: 0.94, face: "smile", pose: { turn: -0.4, gx: -4 } },
        { who: "zoya", x: 128, y: 286, s: 1.02, face: "listening", pose: { turn: 0.5, gx: 5, tilt: 4 } },
        { who: "dev", x: 782, y: 280, s: 1.02, face: "smile", pose: { turn: -0.5, gx: -5, tilt: -3 } },
        { who: "asha", x: 452, y: 282, s: 1.08, face: "relieved", pose: { turn: 0.1, gx: 0 } },
      ]),
  },
  "step-2": { box: "0 0 900 620", draw: () => Scenes.markup("consulting", true) },
  "step-3": {
    box: "0 0 900 560",
    draw: () =>
      K.wall("#c3e4d8", "#a5d3c2", 420) + K.light(700, 200) + K.R(300, 26, 300, 150, "#fff", 8) + K.lines(330, 62, 180, 3, 34, "#8fc0b2", 9) + `<path d="M536,96l14,14l26,-30" fill="none" stroke="#1f35e0" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` +
      seated(
        [
          { who: "kabir", x: 262, y: 226, s: 0.74, face: "listening", pose: { turn: 0.4, gx: 4, gy: 4, tilt: 0 } },
          { who: "tara", x: 634, y: 228, s: 0.74, face: "smile", pose: { turn: -0.4, gx: -4, gy: 4 } },
          { who: "zoya", x: 104, y: 262, s: 0.84, face: "talk", pose: { turn: 0.55, gx: 5, gy: 4 }, arms: POINT },
          { who: "asha", x: 446, y: 250, s: 0.88, face: "smile", pose: { turn: 0.1, gx: 0, gy: 5, nod: 4 }, arms: WRITE },
          { who: "dev", x: 798, y: 262, s: 0.84, face: "listening", pose: { turn: -0.55, gx: -5, gy: 4, tilt: -4 }, arms: REST },
        ],
        K.top(496, "#fff", "#3fa57f") + sheet(262, 512, 150) + sheet(560, 508, 130),
      ),
  },
  "step-4": { box: "0 0 900 620", draw: () => Scenes.markup("discussion", true) },
  "step-5": {
    box: "0 0 900 620",
    draw: () =>
      K.wall("#d8d0ff", "#c0b4fb", 430) + K.light(520, 230) + K.win(330, 60, 220, 200, "#e9ecff") + K.plantFar(824, 356, 1.1, "#8a7adf", "#fff") +
      seated(
        [
          { who: "tara", x: 214, y: 240, s: 1.02, face: "listening", pose: { turn: 0.7, gx: 5, tilt: 3 }, arms: WRITE },
          { who: "kabir", x: 454, y: 258, s: 0.78, face: "calm", pose: { turn: 0.5, gx: 5 } },
          { who: "nani", x: 690, y: 236, s: 1.02, face: "talk", pose: { turn: -0.7, gx: -6, mo: 7 }, arms: [{ e: [-170, 300], h: [-52, 330], r: 8 }, { e: [170, 300], h: [30, 336], m: 1, r: 176 }] },
        ],
        K.top(512, "#fff", "#7a68e8") + sheet(262, 552, 170) + K.glass(496, 588),
      ),
  },
  "w-home": { box: "0 0 900 620", draw: () => Scenes.markup("online", true) },
  /* no wall: the three stand on the colour of the page */
  safe: {
    box: "0 20 900 500",
    draw: () =>
      standing([
        { who: "zoya", x: 190, y: 256, s: 1.04, face: "smile", pose: { turn: 0.35, gx: 4 } },
        { who: "tara", x: 716, y: 250, s: 1.04, face: "relieved", pose: { turn: -0.35, gx: -4 } },
        { who: "asha", x: 452, y: 236, s: 1.14, face: "smile", pose: { turn: 0, gx: 0 } },
      ]),
  },
  close: {
    box: "0 10 900 500",
    draw: () =>
      standing([
        { who: "kabir", x: 176, y: 262, s: 0.98, face: "smile", pose: { turn: 0.3, gx: 5, gy: -2 } },
        { who: "dev", x: 712, y: 256, s: 1, face: "smile", pose: { turn: 0.3, gx: 5, gy: -2 } },
        { who: "tara", x: 446, y: 240, s: 1.08, face: "relieved", pose: { turn: 0.35, gx: 5, gy: -2 } },
      ]),
  },
};
export const ART_NAMES = Object.keys(ART);

/** One drawing as a picture file, or null for a name that is not there. */
export function artSvg(name: string): string | null {
  const a = Object.hasOwn(ART, name) ? ART[name]! : null;
  if (!a) return null;
  Object.assign(P, more);
  Cast.ids("a");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a.box}">${a.draw()}</svg>`;
  for (const k of Object.keys(more)) delete P[k];
  return svg;
}
/** width and height, so that nothing jumps while a picture is on its way. */
export function artSize(name: string): [number, number] {
  const [, , w = 900, h = 620] = ART[name]!.box.split(" ").map(Number);
  return [w, h];
}
