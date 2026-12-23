/**
 * Design tokens for the "Blocks" look (docs/DESIGN.md): a plain page, bold
 * tiles read at a glance, one Blocks blue, one lime. Blue (`brand`) fills the
 * tile that matters most and marks where you are; lime (`primary`) is the main
 * action and nothing else; everything else is ink, white and greys.
 * `field` is the blue of a screen that fills itself with blue (a game, a quiz,
 * signing in). On ordinary pages `PageField` (./index.tsx) turns the same
 * names into the page's own colours, so a part drawn on either reads right.
 */
import { dur } from "@/motion/tokens";

/** The only spacing steps: 4, 8, 12, 16, 24, 32, 48, 64. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48, 8: 64 } as const;

export const layout = {
  /** Phone side margin. */
  gutter: 20,
  /** Gap between sections. */
  section: 32,
  /** Rows are at least this tall. */
  row: 56,
  /** Smallest touch target (Android asks for 48). */
  target: 48,
  /** The primary button. */
  primary: 52,
  /** Buttons, fields, options, tints: the website's --radius-input. */
  radius: 10,
  /** Cards, tiles and sheets: the website's card corner. */
  radiusLg: 12,
  /** The top corners of a layer where it rises over a blue field. */
  radiusLayer: 12,
  /** Reading text never runs wider than this. */
  readingWidth: 620,
} as const;

/**
 * Motion timings in ms, kept for older screens. They now come from the one
 * source in src/motion/tokens.ts (`dur`); new code imports `dur` or `presets`
 * from `@/motion` instead (docs/MOTION.md, motion budget rule 1).
 * @deprecated use `dur` from `@/motion`.
 */
export const motion = {
  press: dur.press,
  state: dur.state,
  sheetIn: dur.sheetIn,
  sheetOut: dur.sheetOut,
  page: dur.state,
  fill: dur.fill,
  /** cubic-bezier(0.2, 0, 0, 1) and cubic-bezier(0.16, 1, 0.3, 1) */
  ease: [0.2, 0, 0, 1] as const,
  easeOut: [0.16, 1, 0.3, 1] as const,
} as const;

/**
 * Font files bundled with the app: Archivo for everything, as on the website
 * (static cuts of the same family), the pixel faces for scores and timers.
 */
export const fonts = {
  body: "Archivo-420",
  medium: "Archivo-500",
  semibold: "Archivo-600",
  h3: "Archivo-700",
  bold: "Archivo-700",
  h1: "Archivo-750",
  display: "Archivo-800",
  /** Big numbers on tiles, and the IN and OUT words. */
  big: "Archivo-800",
  wordmark: "Archivo-Wordmark",
  /** Pixel accents: letters and digits. Scores and timers only. */
  pixel: "Silkscreen",
  pixelDigits: "PixDigits",
  /** Handwriting, only for labels inside hand-drawn diagrams. */
  hand: "Kalam-Regular",
  handBold: "Kalam-Bold",
} as const;

/** Type scale (phone column of the web table). size / line height, weight, tracking. */
export const type = {
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8 },
  h1: { fontFamily: fonts.h1, fontSize: 26, lineHeight: 31, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.h1, fontSize: 21, lineHeight: 25, letterSpacing: -0.21 },
  h3: { fontFamily: fonts.h3, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24 },
  reading: { fontFamily: fonts.body, fontSize: 17, lineHeight: 28 },
  small: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.24 },
  button: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  score: { fontFamily: fonts.pixelDigits, fontSize: 20, lineHeight: 28 },
  /** A small quiet heading over a group on a layer ("Keep going", "Quick"). */
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18 },
} as const;
export type TypeName = keyof typeof type;

/**
 * Colours that never change with the theme: the brand art (always blue, lime
 * and ink), and video, which is always shown on black. Use the palette for
 * everything else.
 */
export const fixed = {
  blue: "#2a37e8",
  lime: "#cdf24b",
  ink: "#111111",
  white: "#ffffff",
  black: "#000000",
  /** Video chrome: text and icons on video, the scrubber track, the control wash. */
  onVideo: "#ffffff",
  onVideoMuted: "rgba(255,255,255,0.8)",
  videoTrack: "rgba(255,255,255,0.3)",
  videoWash: "rgba(0,0,0,0.28)",
  videoButton: "rgba(17,17,17,0.45)",
  videoButtonPressed: "rgba(255,255,255,0.22)",
} as const;

/**
 * The areas of the app. In Blocks they all wear the one blue: a place is told
 * by its name and its tab, not by a colour of its own.
 */
export type Area = "home" | "learn" | "practise" | "library" | "me";

/**
 * One area's colours.
 *   wash   soft surface: the hero card, icon circles, the header glow, a track
 *   deep   foreground on wash, bg and card: icons, pixel labels, fills, rings
 *          (4.5:1 or more on wash, bg and card, both themes)
 *   onDeep text on a deep fill (a selected chip)
 */
export type Swatch = { wash: string; deep: string; onDeep: string };

/** One accent for every area. */
const everywhere = (x: Swatch): Record<Area, Swatch> => ({ home: x, learn: x, practise: x, library: x, me: x });

export type Palette = {
  dark: boolean;
  /** The blue behind a screen that fills itself with it (a game, a quiz, signing in). The page colour inside `PageField`. */
  field: string;
  /** Text and icons on the field. */
  onField: string;
  onFieldMuted: string;
  /** A soft see-through patch on the field (the "now" pill, round buttons, a progress track). */
  fieldTint: string;
  /** A mark on the field that must stand out (a progress line, a live dot): lime on blue, blue on a page. */
  mark: string;
  /** The field at full strength, for a full-screen flood that must stand apart from the layer (the OUT flood). `onField` text on it. */
  fieldFlood: string;
  /** The soft white layer that rises over the field (same as `bg`). */
  layer: string;
  /** Stone: a surface resting on a layer (same as `card`). */
  stone: string;
  /** Lime, the one live thing (same as `primary`). */
  lime: string;
  onLime: string;
  /** A wrong pick: warm, never alarming. */
  missBg: string;
  /** A right answer's fill and its text (lime; blue with colour-blind friendly colours on). */
  right: string;
  onRight: string;
  /** Area accents (one family per screen; see `Area`). */
  areas: Record<Area, Swatch>;
  /** App canvas. */
  bg: string;
  /** Bars and sheets. */
  card: string;
  /** Text. */
  ink: string;
  muted: string;
  /** Lime: the primary action and progress. Nothing else. */
  primary: string;
  onPrimary: string;
  /** Blue: the brand and the current place. */
  brand: string;
  onBrand: string;
  /** Links and the active tab: blue in light, lime in dark. */
  link: string;
  hairline: string;
  tint: string;
  cardLine: string;
  /** Outline of the primary button and its hard shadow. */
  line: string;
  shadow: string;
  danger: string;
  /** Text and icons on a `danger` fill (the stop square on the record button): 4.5:1 or more. */
  onDanger: string;
  alertBg: string;
  alertFg: string;
  successBg: string;
  successFg: string;
  /** Verdict band and toasts. */
  band: string;
  onBand: string;
  scrim: string;
  skeleton: string;
  /** A surface above a card: sheets, menus, a card inside a card. In dark, height is shown by a lighter surface, not a shadow. */
  raised: string;
  /** Third text tier: placeholders, footnotes, disabled labels (4.5:1 on bg and card). */
  faint: string;
  /** Blue that reads as a foreground on this theme (dots, rings, selected marks, icons): 6:1 or more on bg and card. */
  accent: string;
  /** Text on an accent fill. */
  onAccent: string;
  /** Outline of things you type in or tick (fields, radio rings, checkboxes, switch tracks): 3:1 on bg and card. */
  fieldLine: string;
  /** Selected row wash and the tab bar pill. */
  selected: string;
  pill: string;
  /** Switch track when on, and its thumb. */
  switchOn: string;
  switchThumb: string;
  /** The skeleton sweep highlight. */
  shimmer: string;
  /** Status colours for dots and small marks (3:1 or more), and the warning band. */
  ok: string;
  warn: string;
  warnBg: string;
  warnFg: string;
  /** A printed page (PDF, certificate preview): white in light, dimmed in dark so it does not glare. */
  paper: string;
  onPaper: string;
  /** A quiet line on a printed page (a page count): 4.5:1 or more on `paper`. */
  onPaperMuted: string;
  paperLine: string;
  /** Hand-drawn diagram palette (the web's --sk-* values). */
  sk: { ink: string; soft: string; paper: string; blue: string; lime: string; red: string; wash: string };
};

export const light: Palette = {
  dark: false,
  field: "#2a37e8",
  onField: "#ffffff",
  // 90% white: 6:1 on the blue, 4.6:1 on a patch of it.
  onFieldMuted: "rgba(255,255,255,0.9)",
  fieldTint: "rgba(255,255,255,0.14)",
  mark: "#cdf24b",
  fieldFlood: "#2a37e8",
  layer: "#ffffff",
  stone: "#f0f0f0",
  lime: "#cdf24b",
  onLime: "#111111",
  missBg: "#ffd9c9",
  right: "#cdf24b",
  onRight: "#111111",
  areas: everywhere({ wash: "#e6e6e6", deep: "#2a37e8", onDeep: "#ffffff" }),
  bg: "#ffffff",
  card: "#f0f0f0",
  ink: "#111111",
  muted: "#4d4d4d",
  primary: "#cdf24b",
  onPrimary: "#111111",
  brand: "#2a37e8",
  onBrand: "#ffffff",
  link: "#2a37e8",
  hairline: "rgba(17,17,17,0.12)",
  tint: "rgba(17,17,17,0.05)",
  cardLine: "rgba(17,17,17,0.22)",
  line: "#111111",
  shadow: "#111111",
  danger: "#c4271b",
  onDanger: "#ffffff",
  alertBg: "#fdecea",
  alertFg: "#b42318",
  successBg: "#eaf6b8",
  successFg: "#111111",
  band: "#111111",
  onBand: "#ffffff",
  scrim: "rgba(0,0,0,0.5)",
  skeleton: "rgba(17,17,17,0.08)",
  raised: "#ffffff",
  faint: "#5c5c5c",
  accent: "#2a37e8",
  onAccent: "#ffffff",
  fieldLine: "rgba(17,17,17,0.5)",
  selected: "rgba(42,55,232,0.07)",
  pill: "rgba(42,55,232,0.10)",
  switchOn: "#2a37e8",
  switchThumb: "#ffffff",
  shimmer: "rgba(255,255,255,0.75)",
  ok: "#1f7a35",
  warn: "#b25e00",
  warnBg: "#fdf1dc",
  warnFg: "#7a4a00",
  paper: "#ffffff",
  onPaper: "#111111",
  onPaperMuted: "#4d4d4d",
  paperLine: "rgba(17,17,17,0.12)",
  sk: { ink: "#1a1a1a", soft: "#737373", paper: "#ffffff", blue: "#2a37e8", lime: "#cdf24b", red: "#c4271b", wash: "#e9ebfd" },
};

export const dark: Palette = {
  dark: true,
  field: "#3541f0",
  onField: "#ffffff",
  onFieldMuted: "rgba(255,255,255,0.92)",
  fieldTint: "rgba(255,255,255,0.14)",
  mark: "#cdf24b",
  fieldFlood: "#3541f0",
  layer: "#0d0d0d",
  stone: "#1e1e1e",
  lime: "#cdf24b",
  onLime: "#111111",
  missBg: "#5c2a1a",
  right: "#cdf24b",
  onRight: "#111111",
  areas: everywhere({ wash: "#2a2a2a", deep: "#7f8cff", onDeep: "#111111" }),
  bg: "#0d0d0d",
  card: "#1e1e1e",
  ink: "#ffffff",
  muted: "#b5b5b5",
  primary: "#cdf24b",
  onPrimary: "#111111",
  brand: "#3541f0",
  onBrand: "#ffffff",
  link: "#7f8cff",
  hairline: "rgba(255,255,255,0.13)",
  tint: "rgba(255,255,255,0.06)",
  cardLine: "rgba(255,255,255,0.26)",
  line: "#ffffff",
  shadow: "#000000",
  danger: "#ff6b5e",
  // White on the dark theme's light red is 2.8:1; ink is 6.6:1.
  onDanger: "#111111",
  alertBg: "#3b1513",
  alertFg: "#ff9a90",
  successBg: "#27300d",
  successFg: "#cdf24b",
  band: "#ffffff",
  onBand: "#111111",
  scrim: "rgba(0,0,0,0.66)",
  skeleton: "rgba(255,255,255,0.1)",
  raised: "#262626",
  faint: "#a3a3a3",
  accent: "#7f8cff",
  onAccent: "#111111",
  fieldLine: "rgba(255,255,255,0.45)",
  selected: "rgba(127,140,255,0.12)",
  pill: "rgba(127,140,255,0.18)",
  switchOn: "#7f8cff",
  switchThumb: "#111111",
  shimmer: "rgba(255,255,255,0.07)",
  ok: "#7bd88f",
  warn: "#f0a43a",
  warnBg: "#3a2a0c",
  warnFg: "#f5c46b",
  paper: "#e6e6e6",
  onPaper: "#111111",
  onPaperMuted: "#4d4d4d",
  paperLine: "rgba(17,17,17,0.14)",
  sk: { ink: "#f2f2f2", soft: "#9a9a9a", paper: "#161616", blue: "#7f8cff", lime: "#cdf24b", red: "#ff7b6e", wash: "#20244f" },
};

/**
 * Colour-blind friendly colours (Me > Settings, the website's switch): right
 * turns blue and wrong turns orange, the pair most people with colour
 * blindness tell apart. Same values as the website (globals.css, data-cvd).
 */
export function withColourBlind(p: Palette): Palette {
  return p.dark
    ? { ...p, right: "#9dbcff", onRight: "#10234f", successBg: "#10234f", successFg: "#9dbcff", ok: "#9dbcff", missBg: "#4a2a08", alertBg: "#3a2208", alertFg: "#ffb366", danger: "#ff9a3d" }
    : { ...p, right: "#2a5bd7", onRight: "#ffffff", successBg: "#e3edff", successFg: "#0b3a9e", ok: "#0b3a9e", missBg: "#ffd8ad", alertBg: "#fff0e0", alertFg: "#9a3d00", danger: "#b54a00" };
}
