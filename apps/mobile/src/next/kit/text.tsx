import * as React from "react";
import { Platform, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { useGround, useLook, useRoom, type Look } from "./look";
import { font, OUT } from "./tokens";

export type Words = "h1" | "h2" | "h3" | "display" | "body" | "bold" | "small" | "lead" | "label" | "num" | "read" | "readBold" | "readItalic" | "button";
export type Tone = "ink" | "soft" | "word" | "good" | "careful" | "problem" | "white" | "onLime";

const flat = { includeFontPadding: false, textAlignVertical: "center" } as const;

/** The size of each kind of words. Titles have a limit, so a title stays on its line; words have none. */
export function wordStyle(v: Words, l: Look, room: number): TextStyle {
  const { rem, grow, width } = l;
  const title = (size: number, face: string = font.title, space = -0.03, line = 1.06): TextStyle => ({ ...flat, fontFamily: face, fontSize: size, lineHeight: Math.round(size * line), letterSpacing: size * space });
  const words = (size: number, face: string, line: number): TextStyle => ({ ...flat, fontFamily: face, fontSize: size, lineHeight: Math.round(size * line) });
  switch (v) {
    case "h1":
      // Its limit never makes it smaller than the words under it (text at twice the size on a narrow phone).
      return title(l.tablet ? grow(26, 1) : Math.max(rem * 0.9, Math.min(grow(12, 1.1), width * 0.074)));
    case "h2":
      return title(grow(10, 0.75));
    case "h3":
      return title(grow(8, 0.75), font.title, -0.02);
    case "display":
      return title(Math.min(120, room * 0.25), font.display, -0.05, 1);
    case "bold":
      return words(rem, font.bold, 1.25);
    case "small":
      return words(rem * 0.9375, font.text, 1.25);
    case "lead":
      return words(rem, font.medium, 1.25);
    case "label":
      return words(rem, font.bold, 1.3);
    case "num":
      return words(grow(22, 0.6), font.number, 1.05);
    case "button":
      return words(grow(8, 0.65), font.bold, 1.12);
    case "read":
      return words(rem * 1.125, font.read, 1.58);
    case "readBold":
      return words(rem * 1.125, font.readBold, 1.58);
    case "readItalic":
      return words(rem * 1.125, font.readItalic, 1.58);
    default:
      return words(rem, font.text, 1.35);
  }
}

export function toneOf(tone: Tone, l: Look): string {
  const { c } = l;
  return { ink: c.ink, soft: c.soft, word: c.word, good: c.leaf, careful: c.amber, problem: c.brickword, white: "#ffffff", onLime: c.onLime }[tone];
}

const Inside = React.createContext(false);

export type TProps = Omit<TextProps, "style"> & { v?: Words; tone?: Tone; center?: boolean; flex?: boolean; style?: StyleProp<TextStyle> };
const MONTH = "(?:Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sept?|Oct|Nov|Dec)[a-z]*";
const TOGETHER: RegExp[] = [
  /(\d)( )(?=(?:am|pm|min|minutes?|hours?|days?|mg|GB|MB)\b)/g,
  new RegExp(`(\\d)( )(?=${MONTH}\\b)`, "g"),
  /\b((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|Room|Case|Lecture|Cohort|Week))( )(?=\d)/g,
  // "5 to 6 pm", "29 of 72".
  /(\d)( )(?=(?:to|of)\b.\d{1,3}\b)/g,
  /(\d.(?:to|of))( )(?=\d{1,3}\b)/g,
  /\b(Team)( )(?=[A-Z]\b)/g,
];
/** "5 pm", "Room 2", "Sat 26 Dec": a number stays with its word, so no line begins or ends with a lonely one. */
export const together = (t: string): string => TOGETHER.reduce((s, r) => s.replace(r, "$1\u00a0"), t);

/** Every word in the app. */
export function T({ v, tone, center, flex, style, children, ...rest }: TProps) {
  const l = useLook();
  const room = useRoom();
  const ground = useGround();
  const inside = React.useContext(Inside);
  const kind = v ?? "body";
  const colour = tone ? toneOf(tone, l) : ground !== "page" ? "#ffffff" : kind === "small" || kind === "label" ? l.c.soft : l.c.ink;
  let own: TextStyle | null = inside && !v ? null : wordStyle(kind, l, room);
  // Another size keeps the look of its kind: the space between the letters and the lines belongs to the size.
  const size = StyleSheet.flatten(style)?.fontSize;
  if (own?.fontSize && size) own = { ...own, letterSpacing: own.letterSpacing === undefined ? undefined : (own.letterSpacing * size) / own.fontSize, lineHeight: Math.round(((own.lineHeight ?? own.fontSize * 1.2) * size) / own.fontSize) };
  return (
    <Text
      allowFontScaling={false}
      accessibilityRole={!inside && (kind === "h1" || kind === "h2" || kind === "label") ? "header" : undefined}
      textBreakStrategy={kind === "h1" || kind === "h2" || kind === "display" ? "balanced" : undefined}
      {...rest}
      style={[own, inside && !tone ? null : { color: colour }, center && styles.center, flex && styles.flex, WEB_BALANCE[kind] ?? null, style]}
    >
      <Inside.Provider value>{typeof children === "string" && l.fit === "wide" && !kind.startsWith("read") ? together(children) : children}</Inside.Provider>
    </Text>
  );
}
const styles = StyleSheet.create({ center: { textAlign: "center" }, flex: { flex: 1 } });
const balance = Platform.OS === "web" ? ({ textWrap: "balance" } as unknown as TextStyle) : null;
const WEB_BALANCE: Partial<Record<Words, TextStyle | null>> = { h1: balance, h2: balance, h3: balance, display: balance };

/** How large the huge thing is: a time takes half the width, a word what its letters allow, and never too much of the height. */
export function hugeSize(text: string, l: Look, room: number): number {
  const { rem, height, fit } = l;
  const low = height <= 600;
  if (/^[\d+]/.test(text)) {
    // A time has five letters. A longer one gets smaller so that it always stays on one line.
    const long = Math.max(1, text.length / 5);
    const wide = room * (fit === "tight" ? 0.46 : 0.49);
    return Math.round(Math.min(9.5 * rem, l.tablet ? 190 : 170, wide / long, height * (fit === "tight" ? 0.145 : low ? 0.16 : 0.19)));
  }
  const n = Math.max(3, text.length);
  return Math.round(Math.min(8 * rem, l.tablet ? 150 : 140, (room * 1.96) / n, room * (fit === "tight" ? 0.36 : 0.4), height * (fit === "tight" ? 0.14 : 0.17)));
}

/**
 * The one huge thing on a screen. The box is as high as the numbers themselves and the words hang in it with
 * their natural line height, because Android cuts letters whose line is smaller than they are.
 */
export function Huge({ children, tone, testID }: { children: string; tone?: Tone; testID?: string }) {
  const l = useLook();
  const room = useRoom();
  const ground = useGround();
  const size = hugeSize(children, l, room);
  const digits = /^[\d+:. ]+$/.test(children);
  const line = Math.round(size * 1.12);
  // Letters that hang below the line (days, Friday) need their room; the others must not leave a hole.
  const box = Math.round(size * (digits ? 0.72 : /[gjpqy]/.test(children) ? 0.93 : 0.75));
  // Where the baseline falls in a line of 1.12, against where the box wants it.
  const base = size * ((1.12 - 1.088) / 2 + 0.878);
  const top = Math.round((digits ? size * 0.703 : size * 0.7) - base);
  return (
    <View style={{ height: box, alignSelf: "stretch" }} testID={testID}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ ...flat, position: "absolute", top, left: -size * 0.02, width: room + size * 0.1, fontFamily: font.number, fontSize: size, lineHeight: line, letterSpacing: -0.012 * size, color: tone ? toneOf(tone, l) : ground !== "page" ? "#ffffff" : l.c.ink }}>
        {children}
      </Text>
    </View>
  );
}

const drawn = new Set<string>();
/** The highlighter: a pale stroke behind a few words. With a `name` it draws once and then stays still. */
export function Mark({ children, name }: { children: string; name?: string }) {
  const l = useLook();
  const inside = React.useContext(Inside);
  const [draw] = React.useState(() => !!name && !drawn.has(name) && !l.calm);
  const x = useSharedValue(draw ? 0 : 1);
  React.useEffect(() => {
    if (!name) return;
    drawn.add(name);
    if (draw) x.set(withDelay(380, withTiming(1, { duration: 420, easing: OUT })));
  }, [draw, name, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: x.value }] }));
  const s = wordStyle("bold", l, 0);
  // In the middle of a sentence: a plain marked word, which breaks over lines like the rest of it.
  if (inside)
    return (
      <Text allowFontScaling={false} style={{ backgroundColor: l.c.hi, color: l.c.ink }}>
        {` ${children} `}
      </Text>
    );
  return (
    <View style={{ alignSelf: "flex-start", justifyContent: "center" }}>
      <Animated.View style={[{ position: "absolute", left: -2, right: -3, top: "14%", bottom: "2%", backgroundColor: l.c.hi, transformOrigin: "left", borderTopLeftRadius: 5, borderBottomRightRadius: 7, borderTopRightRadius: 2, borderBottomLeftRadius: 2 }, style]} />
      <Text allowFontScaling={false} style={[s, { color: l.c.ink }]}>
        {children}
      </Text>
    </View>
  );
}
