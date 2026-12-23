import { ArrowRight } from "lucide-react-native";
import * as React from "react";
import { View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";

import { Press, RollingNumber, useEnter } from "@/motion";
import { fonts, layout, space, useTheme, type Palette } from "@/theme";
import { Stone } from "./layers";
import { T, useBigText } from "./text";

/**
 * Blocks: bold tiles read at a glance (docs/DESIGN.md). Two to a row, `wide`
 * takes the row. One blue tile (the thing that matters most) and one lime tile
 * (the main action) per screen; the rest are grey.
 *
 *   <BlockGrid>
 *     <Block wide tone="blue" label="Next OPD" side="11 am to 2 pm" big="5 Jan" note="Tuesday" />
 *     <Block tone="lime" label="Continue lesson" title="Attachment across life" />
 *     <Block label="Cases" big="2/8" />
 *   </BlockGrid>
 */
export type BlockTone = "blue" | "lime" | "ink" | "soft";
type IconType = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export function blockColors(c: Palette, tone: BlockTone): { bg: string; fg: string; quiet: string } {
  if (tone === "blue") return { bg: c.brand, fg: c.onBrand, quiet: c.onBrand };
  if (tone === "lime") return { bg: c.lime, fg: c.onLime, quiet: c.onLime };
  if (tone === "ink") return { bg: c.band, fg: c.onBand, quiet: c.onBand };
  return { bg: c.card, fg: c.ink, quiet: c.muted };
}

export type BlockProps = {
  /** What the tile is, in one to three words. Always written. */
  label: string;
  /** Top right: a time, "Waiting to send". */
  side?: string;
  /** The number or date read from across the room ("5 Jan", "2/8"). */
  big?: string;
  /** Words where there is no number: a lesson, a task. */
  title?: string;
  /** One or two quiet lines. */
  note?: string;
  icon?: IconType;
  tone?: BlockTone;
  /** The whole row. */
  wide?: boolean;
  onPress?: () => void;
  /** Opens a screen by growing into it (instead of `onPress`). */
  grow?: () => void;
  /** Anything under the words (a progress line). */
  children?: React.ReactNode;
  testID?: string;
};

/** A tile's place in its grid, so tiles rise in one after another. */
const Place = React.createContext(0);

/** Rises in when it first appears (never again on a refresh), 40ms after the tile before it. */
export function Rise({ style, children }: { style: ViewStyle; children: React.ReactNode }) {
  const entering = useEnter(React.useContext(Place));
  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}

/** "3", "82%", "2/8": a count that rolls up to its number. A date ("5 Jan") stays still. */
export function countOf(big: string): { value: number; rest: string } | null {
  const m = /^(\d{1,4})(%|\/\d{1,4})?$/.exec(big);
  return m ? { value: Number(m[1]), rest: m[2] ?? "" } : null;
}

/** The size of a big number: "5 Jan" on a half tile must not run out of room. */
function bigSize(text: string, wide: boolean): number {
  if (wide) return text.length > 9 ? 36 : text.length > 6 ? 46 : 52;
  // "24 Dec" stays on one line on a half tile of a 320dp phone.
  return text.length > 6 ? 26 : text.length > 5 ? 30 : text.length > 4 ? 34 : 42;
}

/** One tile. It says its label, its number and its note as one sentence to a screen reader. */
export function Block({ label, side, big, title, note, icon: Icon, tone = "soft", wide, onPress, grow, children, testID }: BlockProps) {
  const c = useTheme();
  const large = useBigText();
  const k = blockColors(c, tone);
  const size = big ? bigSize(big, !!wide || large) : 0;
  const face: ViewStyle = { borderRadius: layout.radiusLg, backgroundColor: k.bg, padding: space[4], minHeight: wide ? 116 : 124, flexGrow: 1, justifyContent: "space-between", gap: space[3] };
  const place: ViewStyle = { flexBasis: wide || large ? "100%" : "46%", flexGrow: 1 };
  // The note sits beside a short number ("Today"), and under a long one ("Tomorrow").
  const beside = !!wide && !!big && !large && big.length <= 6;
  const count = big ? countOf(big) : null;
  const numeral = { fontFamily: fonts.big, fontSize: size, lineHeight: Math.round(size * 1.06), letterSpacing: -size * 0.04, color: k.fg, flexShrink: 0 };
  const say = [label, side, big, title, note].filter(Boolean).join(". ");
  const body = (
    <>
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space[2], flexWrap: "wrap" }}>
        <T v="bodyStrong" style={{ color: k.fg, fontFamily: fonts.bold, flexShrink: 1 }}>
          {label}
        </T>
        {side ? (
          <T v="small" num style={{ color: k.fg }}>
            {side}
          </T>
        ) : Icon ? (
          <Icon size={22} color={k.fg} strokeWidth={2} />
        ) : null}
      </View>
      <View style={beside ? { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space[3] } : { gap: space[1] }}>
        {count ? (
          <RollingNumber value={count.value} suffix={count.rest} cap={1.2} style={numeral} />
        ) : big ? (
          <T num numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} style={numeral}>
            {big}
          </T>
        ) : null}
        {title ? (
          <T v="h3" numberOfLines={large ? undefined : 3} style={{ color: k.fg }}>
            {title}
          </T>
        ) : null}
        {note ? (
          <T v="small" style={{ color: k.quiet, flexShrink: 1, minWidth: 0, textAlign: beside ? "right" : "left" }}>
            {wide && !beside ? note.replace(/\n/g, ", ") : note}
          </T>
        ) : null}
      </View>
      {children}
    </>
  );
  const fill: ViewStyle = { flexGrow: 1 };
  return (
    <Rise style={place}>
      {grow ? (
        <Stone grow={grow} testID={testID} accessibilityLabel={say} pad={0} style={fill} face={face}>
          {body}
        </Stone>
      ) : onPress ? (
        <Press testID={testID} accessibilityRole="button" accessibilityLabel={say} onPress={onPress} scale={0.97} style={fill} innerStyle={face}>
          {body}
        </Press>
      ) : (
        <View testID={testID} accessible accessibilityLabel={say} style={face}>
          {body}
        </View>
      )}
    </Rise>
  );
}

/** Tiles, two to a row, arriving one after another. */
export function BlockGrid({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return (
    <View testID={testID} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] + 2 }}>
      {React.Children.toArray(children).map((child, i) => (
        <Place.Provider key={(React.isValidElement(child) && child.key) || i} value={i}>
          {child}
        </Place.Provider>
      ))}
    </View>
  );
}

/** A short full-width tile for one action ("I can't come"): the words and an arrow, 56px. */
export function BlockLink({ label, meta, icon: Icon, tone = "soft", onPress, testID }: { label: string; meta?: string; icon?: IconType; tone?: BlockTone; onPress: () => void; testID?: string }) {
  const c = useTheme();
  const k = blockColors(c, tone);
  return (
    <Rise style={{ flexBasis: "100%", flexGrow: 1 }}>
    <Press testID={testID} accessibilityRole="button" accessibilityLabel={meta ? `${label}. ${meta}` : label} onPress={onPress} scale={0.97} innerStyle={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], borderRadius: layout.radiusLg, backgroundColor: k.bg, paddingHorizontal: space[4], paddingVertical: space[3] }}>
      {Icon ? <Icon size={20} color={k.fg} strokeWidth={2} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong" style={{ color: k.fg }}>
          {label}
        </T>
        {meta ? (
          <T v="small" style={{ color: k.quiet }}>
            {meta}
          </T>
        ) : null}
      </View>
      <ArrowRight size={18} color={k.quiet} strokeWidth={2} />
    </Press>
    </Rise>
  );
}
