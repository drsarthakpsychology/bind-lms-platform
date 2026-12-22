/**
 * Soch, VIBHA's own character: a round, relaxed brain in headphones.
 *
 * This file is the ONLY source of his shapes, poses and small loops. It has no
 * imports, no React and no platform code, so the website and the Android app
 * read the same numbers. The app keeps an exact copy at
 * apps/mobile/src/soch/rig.ts; src/lib/soch/rig.test.ts fails if they differ.
 *
 * How it works: a tree of parts drawn on a 240 x 240 board. A state only moves,
 * turns, scales or fades parts, so going from one state to another is always a
 * smooth blend and never a new drawing.
 */

export type SochInk = "blue" | "lime" | "ink" | "white" | "grey";
export const SOCH_COLORS: Record<SochInk, string> = { blue: "#2a37e8", lime: "#cdf24b", ink: "#111111", white: "#ffffff", grey: "#d9dce6" };

/** One path: fill, line colour, line width. */
export type SochShape = { d: string; f?: SochInk; s?: SochInk; w?: number };
/** One place a part can be: moved by x and y, turned by r (degrees), scaled by s, faded by o. */
export type SochPose = { x?: number; y?: number; r?: number; s?: number; o?: number };
export type SochLoop = "blink" | "bob" | "nod" | "float" | "pulse" | "tap" | "wave" | "flicker";
export type SochPart = {
  id: string;
  /** The point it turns and scales around. */
  p: [number, number];
  shapes?: SochShape[];
  /** The white sticker edge behind it (drawn under everything): path and width. */
  edge?: SochShape[];
  kids?: SochPart[];
  /** Hidden unless a state shows it. */
  off?: true;
  /** Where it always sits before a state moves it. */
  base?: SochPose;
  loop?: SochLoop;
  /** Part of a loop's length to start at, so twins do not move together. */
  lag?: number;
};

const LINE = 7;
const EDGE = 9;

const oval = (x: number, y: number, a: number, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const solid = (d: string, f: SochInk, w = LINE): SochShape => ({ d, f, s: "ink", w });
const line = (d: string, s: SochInk, w: number): SochShape => ({ d, s, w });
const edgeOf = (d: string, w: number): SochShape => ({ d, f: "white", s: "white", w: w + EDGE * 2 });
const edgeLine = (d: string, w: number): SochShape => ({ d, s: "white", w: w + EDGE * 2 });

// ---- body -----------------------------------------------------------------
const BODY =
  "M120 61A28 29 0 0 1 171 54A30 30 0 0 1 199 99A27 27 0 0 1 192 143A44 40 0 0 1 150 171Q120 177 90 171A44 40 0 0 1 48 143A27 27 0 0 1 41 99A30 30 0 0 1 69 54A28 29 0 0 1 120 61Z";
const BAND = "M37 112C30 2 210 2 203 112";
const FOLDS =
  "M120 61C112 72 128 82 121 96M171 54C152 55 138 64 141 78C144 91 160 90 162 78M69 54C84 53 98 61 98 73C98 83 88 88 80 83M186 82C177 84 173 91 175 100M54 82C63 84 67 91 65 100";
const CUP_R = "M202 90h4a14 14 0 0 1 14 14v18a14 14 0 0 1 -14 14h-4a9 9 0 0 1 -9 -9v-28a9 9 0 0 1 9 -9Z";
const CUP_L = "M38 90h-4a14 14 0 0 0 -14 14v18a14 14 0 0 0 14 14h4a9 9 0 0 0 9 -9v-28a9 9 0 0 0 -9 -9Z";

// ---- legs -----------------------------------------------------------------
function leg(id: string, m: 1 | -1): SochPart {
  const x = 120 + 20 * m;
  const d = `M${x} 168V203`;
  const shoe = `M${x - 12 * m} 217V206q0 -9 10 -9q8 0 14 4q16 1 18 11q0 5 -5 5Z`.replace(/q([^Z]*)/, (t) => (m === 1 ? t : flip(t)));
  return { id, p: [x, 170], edge: [edgeLine(d, 10), edgeOf(shoe, LINE)], shapes: [line(d, "ink", 10), solid(shoe, "lime"), line(`M${x - 11 * m} 212H${x + 28 * m}`, "white", 4)] };
}
/** Mirrors the x of a run of relative path numbers. */
function flip(t: string): string {
  let i = 0;
  return t.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 === 0 ? String(-Number(n)) : n));
}

// ---- arms -----------------------------------------------------------------
const UPPER = 25;
const FORE = 23;
export const SOCH_SHOULDER = { l: [55, 149], r: [185, 149] } as const;
type HandKind = "mitt" | "thumb" | "peace" | "open";

/** A hand, fingers pointing up from the wrist; `m` mirrors it. */
function hand(side: "l" | "r", kind: HandKind, wx: number, wy: number, m: 1 | -1): SochPart {
  const cy = wy - 7;
  const palm = `M${wx - 3} ${cy}h6`;
  const f = (dx: number, dy: number) => `M${wx} ${cy}l${dx * m} ${dy}`;
  const fingers = {
    mitt: f(-12, -5),
    thumb: `M${wx - 4 * m} ${cy}v-17`,
    peace: `M${wx - 3} ${cy}l-5 -21M${wx + 3} ${cy}l6 -20`,
    open: f(-15, -5) + `M${wx - 3} ${cy}l-4 -17M${wx} ${cy}l4 -19M${wx + 3} ${cy}l12 -13`,
  }[kind];
  const w = kind === "open" ? 6 : 7;
  return {
    id: `${kind}${side.toUpperCase()}`, p: [wx, wy], off: true,
    edge: [edgeLine(fingers, w + 10), edgeLine(palm, 26)],
    shapes: [line(fingers, "ink", w + 10), line(palm, "ink", 26), line(fingers, "blue", w), line(palm, "blue", 15)],
  };
}
function arm(side: "l" | "r", m: 1 | -1): SochPart {
  const [x, y] = SOCH_SHOULDER[side];
  const S = side.toUpperCase();
  const a = `M${x} ${y}v${UPPER}`;
  const b = `M${x} ${y + UPPER}v${FORE}`;
  const wy = y + UPPER + FORE;
  return {
    id: `arm${S}`, p: [x, y], edge: [edgeLine(a, 10)], shapes: [line(a, "ink", 10)],
    kids: [{
      id: `fore${S}`, p: [x, y + UPPER], edge: [edgeLine(b, 10)], shapes: [line(b, "ink", 10)],
      kids: [{ id: `hand${S}`, p: [x, wy], kids: (["mitt", "thumb", "peace", "open"] as const).map((k) => hand(side, k, x, wy, m)) }],
    }],
  };
}

// ---- face -----------------------------------------------------------------
const EY = 119;
const LX = 94;
const RX = 146;
const cool = (id: string, x: number): SochPart => ({
  id, p: [x, EY], loop: "blink", shapes: [solid(oval(x, EY, 19, 18), "white", 6)],
  kids: [
    { id: `${id}Eye`, p: [x, EY], shapes: [{ d: `M${x - 8} ${EY - 1}h18v2c0 15 -18 15 -18 0Z`, f: "ink" }] },
    { id: `${id}Lid`, p: [x, EY], shapes: [solid(`M${x - 19} ${EY - 1}a19 18 0 0 1 38 0Z`, "blue", 6)] },
  ],
});
const joy = (id: string, x: number): SochPart => ({ id, p: [x, EY], off: true, shapes: [line(`M${x - 14} ${EY + 5}q14 -19 28 0`, "ink", LINE + 7), line(`M${x - 14} ${EY + 5}q14 -19 28 0`, "white", LINE)] });
const FACE: SochPart = {
  id: "face", p: [120, 125],
  kids: [
    cool("coolL", LX),
    cool("coolR", RX),
    joy("joyL", LX),
    joy("joyR", RX),
    { id: "sleep", p: [120, EY], off: true, shapes: [line(`M${LX - 14} ${EY}q14 13 28 0M${RX - 14} ${EY}q14 13 28 0`, "white", LINE)] },
    {
      id: "open", p: [120, EY], off: true, loop: "blink", shapes: [solid(oval(LX, EY, 17, 18), "white", 6), solid(oval(RX, EY, 17, 18), "white", 6)],
      kids: [{ id: "openEye", p: [120, EY], shapes: [{ d: oval(LX + 2, EY, 9) + oval(RX - 2, EY, 9), f: "ink" }, { d: oval(LX + 5, EY - 4, 3) + oval(RX + 1, EY - 4, 3), f: "white" }] }],
    },
    {
      id: "shades", p: [120, EY], off: true,
      shapes: [
        solid(`M66 ${EY - 14}H174L170 ${EY + 6}Q168 ${EY + 15} 158 ${EY + 15}H140Q131 ${EY + 15} 128 ${EY + 6}L125 ${EY - 2}H115L112 ${EY + 6}Q109 ${EY + 15} 100 ${EY + 15}H82Q72 ${EY + 15} 70 ${EY + 6}Z`, "ink", 6),
        line(`M84 ${EY + 5}l9 -11M96 ${EY + 5}l5 -6M144 ${EY + 5}l9 -11M156 ${EY + 5}l5 -6`, "white", 5),
      ],
    },
    { id: "smirk", p: [122, 148], shapes: [line("M104 149Q122 157 139 144M136 138Q142 139 143 146", "white", 6)] },
    { id: "grin", p: [122, 150], off: true, shapes: [solid("M101 143Q122 149 144 138Q145 162 124 163Q105 163 101 143Z", "white", 6)] },
    { id: "soft", p: [120, 149], off: true, shapes: [line("M107 147Q120 157 133 147", "white", 6)] },
    { id: "hmm", p: [122, 149], off: true, shapes: [line("M111 151Q121 145 133 149", "white", 6)] },
    { id: "oh", p: [120, 150], off: true, shapes: [solid(oval(120, 150, 6, 7), "white", 5)] },
  ],
};

// ---- things he holds ------------------------------------------------------
const BOOK = "M120 160C106 150 88 150 74 154V194C88 190 106 190 120 200C134 190 152 190 166 194V154C152 150 134 150 120 160Z";
const BOX = "M80 172H160L155 209H85Z";
const FLAPS = "M80 172L62 184L70 195L83 186ZM160 172L178 184L170 195L157 186Z";
const FLAME = "M232 134C214 132 208 118 215 105C219 98 225 94 224 82C236 87 241 95 240 103C244 101 245 97 245 93C257 107 254 133 232 134Z";
const CORD_A = "M34 136C30 168 48 200 84 189";
const CORD_B = "M156 189C186 194 188 214 214 218Q228 219 238 214";
const PLUG = "M84 181h14v16h-14Z";
const SOCKET = "M142 180h14v18h-14Z";
const HELD: SochPart[] = [
  { id: "book", p: [120, 176], off: true, edge: [edgeOf(BOOK, LINE)], shapes: [solid(BOOK, "white"), line("M120 162V198", "ink", 5), line("M96 166Q103 166 109 169M94 178Q102 177 109 181", "blue", 5), line("M131 169Q138 166 146 166", "blue", 5), line("M131 181Q138 178 146 178", "lime", 7)] },
  { id: "box", p: [120, 188], off: true, edge: [edgeOf(BOX, LINE), edgeOf(FLAPS, LINE), edgeOf("M80 172L92 161H148L160 172Z", LINE)], shapes: [solid("M80 172L92 161H148L160 172Z", "ink"), solid(BOX, "white"), solid(FLAPS, "grey"), line("M108 190H132", "lime", 7)] },
  { id: "flame", p: [232, 134], off: true, loop: "flicker", edge: [edgeOf(FLAME, LINE)], shapes: [solid(FLAME, "lime"), { d: "M232 126C224 125 223 117 227 112L232 105C238 111 241 125 232 126Z", f: "white" }] },
  {
    id: "cord", p: [120, 190], off: true, edge: [edgeLine(CORD_A, 7), edgeLine(CORD_B, 7), edgeOf(PLUG, 6), edgeOf(SOCKET, 6)],
    shapes: [line(CORD_A, "ink", 7), line(CORD_B, "ink", 7), line("M98 185h8M98 193h8", "ink", 4), solid(PLUG, "white", 6), solid(SOCKET, "lime", 6)],
  },
];

// ---- things around him ----------------------------------------------------
const spark = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`;
const bit = (id: string, d: string, f: SochInk, p: [number, number], loop: SochLoop, lag = 0): SochPart => ({ id, p, off: true, loop, lag, edge: [edgeOf(d, 5)], shapes: [solid(d, f, 5)] });
/** A pair of joined music notes. */
function note(id: string, x: number, y: number, f: SochInk, lag: number): SochPart {
  const stems = `M${x + 8} ${y + 22}V${y + 3}L${x + 26} ${y - 2}V${y + 17}`;
  const heads = oval(x + 4, y + 23, 5) + oval(x + 22, y + 18, 5);
  return { id, p: [x + 14, y + 12], off: true, loop: "float", lag, edge: [edgeLine(stems, 6), edgeOf(heads, 6)], shapes: [line(stems, "ink", 6), solid(heads, f, 6)] };
}
const AROUND: SochPart[] = [
  bit("dot1", oval(203, 42, 5), "white", [203, 42], "pulse", 0),
  bit("dot2", oval(218, 26, 7), "white", [218, 26], "pulse", 0.15),
  bit("dot3", oval(237, 4, 10), "lime", [237, 4], "pulse", 0.3),
  bit("star1", spark(26, 58, 15), "lime", [26, 58], "pulse", 0),
  bit("star2", spark(216, 40, 13), "white", [216, 40], "pulse", 0.4),
  bit("star3", spark(48, 24, 9), "white", [48, 24], "pulse", 0.6),
  note("note1", 4, 34, "lime", 0),
  note("note2", 222, 16, "white", 0.5),
  { id: "z1", p: [214, 40], off: true, loop: "float", edge: [edgeLine("M206 34h13l-13 15h13", 7)], shapes: [line("M206 34h13l-13 15h13", "ink", 7)] },
  { id: "z2", p: [236, 14], off: true, loop: "float", lag: 0.5, edge: [edgeLine("M226 2h19l-19 22h19", 8)], shapes: [line("M226 2h19l-19 22h19", "ink", 8)] },
  { id: "zap", p: [124, 178], off: true, loop: "pulse", shapes: [line("M116 172l-3 -8M124 170v-9M132 172l3 -8", "lime", 5)] },
];

// ---- his OPD team ---------------------------------------------------------
/** A small friend in another colour: same family, fewer lines, so they read at half size. */
function mate(id: string, body: SochInk, folds: SochInk, x: number, lag: number): SochPart {
  const legs = "M100 168V200h-10M140 168V200h10";
  return {
    id, p: [120, 200], off: true, base: { x: x - 120, y: 18, s: 0.4 }, loop: "bob", lag,
    edge: [edgeLine(legs, 20), { ...edgeOf(BODY, 0), w: 56 }],
    shapes: [line(legs, "ink", 20), solid(BODY, body, 15), line("M120 61C112 72 128 82 121 96M171 54C152 55 138 64 141 78M69 54C88 55 102 64 99 78", folds, 13), line("M80 118q12 -16 24 0M136 118q12 -16 24 0M104 140Q120 156 136 140", folds, 12)],
  };
}

export const SOCH_PARTS: SochPart[] = [
  mate("mateL", "lime", "ink", 16, 0.3),
  mate("mateR", "white", "ink", 224, 0.6),
  leg("legL", -1),
  leg("legR", 1),
  {
    id: "torso", p: [120, 170], loop: "bob",
    edge: [edgeLine(BAND, 18), edgeOf(BODY, LINE), edgeOf(CUP_L, LINE), edgeOf(CUP_R, LINE)],
    shapes: [line(BAND, "ink", 19), line(BAND, "lime", 7), solid(BODY, "blue"), line(FOLDS, "white", 7), solid(CUP_L, "lime"), solid(CUP_R, "lime")],
    kids: [FACE, ...HELD, arm("l", -1), arm("r", 1)],
  },
  ...AROUND,
];

// ---- poses ----------------------------------------------------------------
type Arm = { to: [number, number]; bend: 1 | -1; hand: HandKind; turn: number };
/** Works out the two arm turns that put the wrist at `to`. */
function reach(side: "l" | "r", { to, bend, hand: kind, turn }: Arm): Record<string, SochPose> {
  const [x, y] = SOCH_SHOULDER[side];
  const S = side.toUpperCase();
  const deg = 180 / Math.PI;
  const dx = to[0] - x;
  const dy = to[1] - y;
  const d = Math.min(UPPER + FORE - 0.01, Math.max(6, Math.hypot(dx, dy)));
  const aim = Math.atan2(-dx, dy);
  const up = aim + bend * Math.acos(Math.min(1, Math.max(-1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))));
  const far = Math.min(1, d / Math.max(0.001, Math.hypot(dx, dy)));
  const lo = Math.atan2(-(dx * far + UPPER * Math.sin(up)), dy * far - UPPER * Math.cos(up));
  const fix = (n: number) => Math.round((((n + 540) % 360) + 360) % 360 - 180);
  return { [`arm${S}`]: { r: fix(up * deg) }, [`fore${S}`]: { r: fix((lo - up) * deg) }, [`hand${S}`]: { r: fix(turn - lo * deg) }, [`${kind}${S}`]: { o: 1 } };
}
const show = (...ids: string[]) => Object.fromEntries(ids.map((k) => [k, { o: 1 } as SochPose]));
const hide = (...ids: string[]) => Object.fromEntries(ids.map((k) => [k, { o: 0 } as SochPose]));
const NO_COOL = hide("coolL", "coolR");

export const SOCH_STATES = ["idle", "thinking", "right", "wrong", "win", "streak", "resting", "reading", "waiting", "empty", "offline", "team"] as const;
export type SochState = (typeof SOCH_STATES)[number];

const DOWN_L: Arm = { to: [38, 190], bend: 1, hand: "mitt", turn: 195 };
const DOWN_R: Arm = { to: [202, 190], bend: -1, hand: "mitt", turn: 165 };
const HIP_L: Arm = { to: [66, 176], bend: 1, hand: "mitt", turn: 80 };

export const SOCH_POSES: Record<SochState, Record<string, SochPose>> = {
  idle: { torso: { r: -3 }, ...reach("l", HIP_L), ...reach("r", DOWN_R) },
  thinking: { torso: { r: 4 }, coolLEye: { x: 7 }, coolREye: { x: 7 }, ...hide("smirk"), ...show("hmm", "dot1", "dot2", "dot3"), ...reach("l", HIP_L), ...reach("r", { to: [158, 174], bend: -1, hand: "mitt", turn: -25 }) },
  right: { torso: { r: -5, x: -8, y: -2 }, ...hide("coolR", "smirk"), ...show("joyR", "grin", "star1", "star2"), ...reach("l", HIP_L), ...reach("r", { to: [232, 156], bend: -1, hand: "thumb", turn: 12 }) },
  wrong: { torso: { r: 5 }, ...NO_COOL, ...hide("smirk"), ...show("open", "soft"), ...reach("l", { to: [16, 172], bend: 1, hand: "open", turn: -50 }), ...reach("r", { to: [224, 172], bend: -1, hand: "open", turn: 50 }) },
  win: { torso: { r: -6, x: -8, y: -6 }, ...NO_COOL, ...hide("smirk"), ...show("shades", "grin", "star1", "star2", "star3"), ...reach("l", HIP_L), ...reach("r", { to: [230, 154], bend: -1, hand: "peace", turn: 14 }) },
  streak: { torso: { r: -4, x: -10 }, ...show("flame"), ...reach("l", HIP_L), ...reach("r", { to: [230, 164], bend: -1, hand: "open", turn: 4 }) },
  resting: { torso: { r: 6, y: 28 }, legL: { r: 62, y: 28 }, legR: { r: -62, y: 28 }, ...NO_COOL, ...hide("smirk"), ...show("sleep", "oh", "z1", "z2"), ...reach("l", { to: [84, 182], bend: 1, hand: "mitt", turn: 80 }), ...reach("r", { to: [156, 182], bend: -1, hand: "mitt", turn: -80 }) },
  reading: { ...hide("smirk"), ...show("book"), coolLEye: { y: 3 }, coolREye: { y: 3 }, ...reach("l", { to: [66, 180], bend: 1, hand: "mitt", turn: 60 }), ...reach("r", { to: [174, 180], bend: -1, hand: "mitt", turn: -60 }) },
  waiting: { torso: { r: 3 }, ...NO_COOL, ...show("sleep", "note1", "note2"), ...reach("l", { to: [18, 134], bend: 1, hand: "mitt", turn: 25 }), ...reach("r", DOWN_R) },
  empty: { ...NO_COOL, ...hide("smirk"), ...show("open", "hmm", "box"), openEye: { y: 7 }, ...reach("l", { to: [74, 200], bend: 1, hand: "mitt", turn: 70 }), ...reach("r", { to: [166, 200], bend: -1, hand: "mitt", turn: -70 }) },
  offline: { torso: { r: 0 }, coolLEye: { y: 3 }, coolREye: { y: 3 }, ...hide("smirk"), ...show("hmm", "cord", "zap"), ...reach("l", { to: [78, 194], bend: 1, hand: "mitt", turn: 70 }), ...reach("r", { to: [162, 194], bend: -1, hand: "mitt", turn: -70 }) },
  team: { torso: { y: -4 }, ...hide("coolL", "coolR", "smirk"), ...show("joyL", "joyR", "grin", "mateL", "mateR", "star2", "star1"), ...reach("l", { to: [12, 146], bend: 1, hand: "open", turn: -14 }), ...reach("r", { to: [228, 146], bend: -1, hand: "open", turn: 14 }) },
};

/** The whole board, and the closer crop used for very small sizes. */
export const SOCH_BOARD = [-12, -20, 264, 264] as const;
export const SOCH_HEAD = [6, -14, 228, 228] as const;
/** Parts left out at very small sizes, where they would only be specks. */
export const SOCH_SMALL_HIDES = ["legL", "legR", "armL", "armR", "book", "box", "cord", "flame", "mateL", "mateR"];
/** At or under this size (in px) he is drawn as a head only. */
export const SOCH_SMALL = 44;
