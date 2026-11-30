import * as React from "react";
import { Platform, Text, useWindowDimensions, type TextProps } from "react-native";

import { type as scale, useAreaName, useTheme, type Palette, type TypeName } from "@/theme";

/** `accent`: the area's deep colour (a tab screen's one accent family); the link colour outside an area. */
type Tone = "ink" | "muted" | "faint" | "link" | "danger" | "onPrimary" | "onBand" | "onBrand" | "onField" | "onFieldMuted" | "onInk" | "alert" | "accent";

function toneColor(c: Palette, tone: Tone, area: ReturnType<typeof useAreaName>): string {
  switch (tone) {
    case "accent":
      return area ? c.areas[area].deep : c.link;
    case "muted":
      return c.muted;
    case "faint":
      return c.faint;
    case "onInk":
      return c.bg;
    case "onField":
      return c.onField;
    case "onFieldMuted":
      return c.onFieldMuted;
    case "link":
      return c.link;
    case "danger":
      return c.danger;
    case "onPrimary":
      return c.onPrimary;
    case "onBand":
      return c.onBand;
    case "onBrand":
      return c.onBrand;
    case "alert":
      return c.alertFg;
    default:
      return c.ink;
  }
}

/**
 * Reading comfort for long text (the reader, notes, quick reference): `scale`
 * multiplies the size, `line` the space between lines. Set by `ReadingSize`
 * (src/lib/reading.tsx); outside it text keeps the normal scale.
 */
export const TextScale = React.createContext<{ scale: number; line: number } | null>(null);

/**
 * Meta lines join parts with " · ". The space before each dot becomes a
 * no-break space, so a wrapped line never starts with "·": the dot stays at
 * the end of the line above.
 */
export function glue(children: React.ReactNode): React.ReactNode {
  if (typeof children === "string") return children.includes(" ·") ? children.replace(/ +·/g, "\u00a0·") : children;
  if (Array.isArray(children)) return children.map((x) => (typeof x === "string" ? glue(x) : x));
  return children;
}

/** How far each kind of text follows the phone's text size setting. */
export const CAPS = { title: 1.5, body: 1.8, reading: 2 } as const;

/**
 * A lower limit for text inside a box that cannot grow (a ring, a round
 * badge): `<TextCap.Provider value={1.2}>`. `ProgressRing` sets it for its centre.
 */
export const TextCap = React.createContext<number | null>(null);

/**
 * For a raw `Text` that keeps its size on purpose (`allowFontScaling={false}`:
 * the wordmark, a hero line already sized to the screen). Spread it on the
 * Text: on the web build it tells scripts/layout-check.mjs not to grow it.
 */
export const fixedSize: object = Platform.OS === "web" ? { dataSet: { cap: "1" } } : {};

/**
 * True when the phone's text size is set large (1.3x or more). Use it to give
 * words more room: three things in a row become two, two become one. Never to
 * hide or cut text.
 */
export function useBigText(): boolean {
  const big = useWindowDimensions().fontScale >= 1.3;
  // The web build cannot read a text size setting: scripts/layout-check.mjs asks for it with ?bigtext=1.
  if (Platform.OS === "web") return /[?&]bigtext=1/.test((globalThis as { location?: { search?: string } }).location?.search ?? "");
  return big;
}

/**
 * The largest of `sizes` (biggest first) at which the longest word of `text`
 * still fits in `room` px at the phone's text size, so a long one-word title
 * (Escitalopram) steps down a size instead of breaking inside the word. The
 * width is an estimate (0.62 of the size a letter); the last size is the floor.
 */
export function useWordFit(text: string, room: number, sizes: TypeName[]): TypeName {
  const { fontScale } = useWindowDimensions();
  const web = Platform.OS === "web" ? (webBigText() ? 2 : 1) : fontScale || 1;
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  for (const v of sizes) {
    const titleSize = v === "display" || v === "h1" || v === "h2";
    const k = Math.min(web, titleSize ? CAPS.title : CAPS.body);
    if (longest * 0.62 * scale[v].fontSize * k <= room) return v;
  }
  return sizes[sizes.length - 1] ?? "h2";
}
function webBigText(): boolean {
  return /[?&]bigtext=1/.test((globalThis as { location?: { search?: string } }).location?.search ?? "");
}

export type TProps = TextProps & {
  /** One of the eight sizes. Default: body. */
  v?: TypeName;
  tone?: Tone;
  /** Tabular numbers, for counts and times. */
  num?: boolean;
  center?: boolean;
};

/**
 * All text in the app. Follows the phone's text size setting, up to 1.8x
 * (headings stop at 1.5x so a title cannot push the action off the screen;
 * long reading text, `v="reading"`, goes to 2x: it sits in a scrolling page).
 * The numbers are `CAPS`; scripts/layout-check.mjs checks layouts at each.
 * Text wraps; it is never cut.
 */
export function T({ v = "body", tone = "ink", num, center, style, maxFontSizeMultiplier, children, ...rest }: TProps) {
  const c = useTheme();
  const area = useAreaName();
  const big = v === "display" || v === "h1" || v === "h2";
  const reading = React.useContext(TextScale);
  const base = scale[v];
  // Headings grow half as much, so a title never pushes the action off the screen.
  const k = reading ? (big ? 1 + (reading.scale - 1) / 2 : reading.scale) : 1;
  const sized = reading && (k !== 1 || reading.line !== 1) ? { fontSize: Math.round(base.fontSize * k), lineHeight: Math.round(base.lineHeight * k * (big ? 1 : reading.line)) } : null;
  const limit = React.useContext(TextCap);
  const own = rest.allowFontScaling === false ? 1 : (maxFontSizeMultiplier ?? (big ? CAPS.title : v === "reading" ? CAPS.reading : CAPS.body));
  const cap = limit ? Math.min(own, limit) : own;
  return (
    <Text
      accessibilityRole={v === "display" || v === "h1" || v === "h2" || v === "h3" ? "header" : undefined}
      maxFontSizeMultiplier={cap}
      // The web build (screenshots and scripts/layout-check.mjs) cannot scale text itself: it reads the cap from here.
      {...(Platform.OS === "web" ? ({ dataSet: { cap: String(cap) } } as object) : null)}
      {...rest}
      style={[base, sized, { color: toneColor(c, tone, area) }, num ? { fontVariant: ["tabular-nums"] } : null, center ? { textAlign: "center" } : null, style]}
    >
      {glue(children)}
    </Text>
  );
}
