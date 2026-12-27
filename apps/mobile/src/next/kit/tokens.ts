import { Easing } from "react-native-reanimated";

/**
 * The colours, fonts and times of the new look, taken from the chosen model
 * (one look, 26 December 2026). Every colour is chosen twice, for day and for night.
 */
export type Colours = {
  dark: boolean;
  page: string;
  ink: string;
  soft: string;
  card: string;
  /** Resting blocks, tracks, a button that waits. */
  rest: string;
  blue: string;
  /** Quiet buttons on blue. */
  deep: string;
  /** Blue as a word, an icon or a line. */
  word: string;
  /** Pale blue: quiet buttons, the chosen tab. */
  tint: string;
  lime: string;
  onLime: string;
  /** The part of the lime button that is done. */
  limeDone: string;
  /** The highlighter. */
  hi: string;
  leaf: string;
  leafbg: string;
  amber: string;
  amberbg: string;
  brick: string;
  brickword: string;
  brickbg: string;
  line: string;
  /** Around a field and a switch that is off: seen at 3 to 1 on a card and on the page. */
  edge: string;
  /** The dark strip for Undo and short lines. */
  strip: string;
  onStrip: string;
  scrim: string;
  /** The chosen side of a Segmented. */
  lifted: string;
  shadow: string;
  /** Under the blue card. */
  glow: string;
};

export const day: Colours = {
  dark: false,
  page: "#fbfaf5",
  ink: "#10131f",
  soft: "#555b6d",
  card: "#ffffff",
  rest: "#e6e8ef",
  blue: "#1f35e0",
  deep: "#1828b8",
  word: "#1f35e0",
  tint: "#e9ecff",
  lime: "#c9f04d",
  onLime: "#10131f",
  limeDone: "#9cc91f",
  hi: "#e4f5ab",
  leaf: "#1f7044",
  leafbg: "#e4f3e9",
  amber: "#8a5200",
  amberbg: "#fdf0d8",
  brick: "#a8321f",
  brickword: "#a8321f",
  brickbg: "#fbe9e4",
  line: "#e3e5ec",
  edge: "#7f8599",
  strip: "#10131f",
  onStrip: "#ffffff",
  scrim: "rgba(7,8,13,0.55)",
  lifted: "#ffffff",
  shadow: "0px 1px 2px rgba(16,19,31,0.07), 0px 6px 22px rgba(16,19,31,0.09)",
  glow: "0px 1px 2px rgba(16,19,31,0.10), 0px 12px 28px rgba(31,53,224,0.19)",
};

export const night: Colours = {
  dark: true,
  page: "#090b13",
  ink: "#f1f3fa",
  soft: "#a8aec2",
  card: "#181c2b",
  rest: "#2b3147",
  blue: "#2c42f0",
  deep: "#1c2cbb",
  word: "#9ba8ff",
  tint: "#232a55",
  lime: "#c9f04d",
  onLime: "#10131f",
  limeDone: "#9cc91f",
  hi: "#4a5a1c",
  leaf: "#7fd6a2",
  leafbg: "#17301f",
  amber: "#f2bd62",
  amberbg: "#372812",
  brick: "#8c2c1c",
  brickword: "#ff9a86",
  brickbg: "#3a1d1c",
  line: "#2c3247",
  edge: "#717a9b",
  strip: "#f1f3fa",
  onStrip: "#10131f",
  scrim: "rgba(7,8,13,0.7)",
  lifted: "#4a5275",
  shadow: "inset 0px 1px 0px rgba(255,255,255,0.05), 0px 8px 24px rgba(0,0,0,0.47)",
  glow: "0px 0px 60px rgba(61,85,255,0.36), 0px 12px 30px rgba(0,0,0,0.53)",
};

/** Me, Settings, "Colours for colour blind": right is blue and wrong is orange, the pair most people can tell apart. */
export function forColourBlind(c: Colours): Colours {
  return c.dark
    ? { ...c, leaf: "#7cc4f5", leafbg: "#10293d", brick: "#8f3f00", brickword: "#ffa766", brickbg: "#3d2413" }
    : { ...c, leaf: "#0a5794", leafbg: "#e0effa", brick: "#9c4300", brickword: "#9c4300", brickbg: "#ffeadb" };
}

/** One font file for each weight the look uses (scripts/make-next-fonts.py). */
export const font = {
  text: "VArchivo-Text",
  medium: "VArchivo-Medium",
  bold: "VArchivo-Bold",
  narrow: "VArchivo-Narrow",
  narrowBold: "VArchivo-NarrowBold",
  number: "VArchivo-Number",
  stamp: "VArchivo-Stamp",
  title: "VBricolage-Title",
  display: "VBricolage-Display",
  read: "VLiterata-Text",
  readBold: "VLiterata-Bold",
  readItalic: "VLiterata-Italic",
} as const;

/** Space and corners never grow with the text. */
export const gutter = 16;
export const radius = 8;
export const radiusSmall = 6;
export const radiusBar = 10;
/** The floating bar: its height, and how far it stands from the edge. */
export const barHeight = 64;
export const barEdge = 12;
/** The smallest thing a finger may be asked to hit. */
export const target = 48;

/** Movement. SPRING goes a little too far and comes back: the small bounce. */
export const SPRING = Easing.bezier(0.2, 1.35, 0.4, 1);
export const GLIDE = Easing.bezier(0.2, 0.9, 0.25, 1);
export const OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const ms = { press: 110, small: 180, arrive: 280, sheet: 280, grow: 300, fade: 140, step: 40 } as const;
