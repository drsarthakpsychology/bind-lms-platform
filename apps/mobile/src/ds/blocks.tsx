import { ArrowRight } from "lucide-react-native";
import * as React from "react";
import { View, type ViewStyle } from "react-native";

import { Press } from "@/motion";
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

/** The size of a big number: "5 Jan" on a half tile must not run out of room. */
function bigSize(text: string, wide: boolean): number {
  if (wide) return text.length > 9 ? 36 : 52;
  return text.length > 6 ? 26 : text.length > 4 ? 34 : 42;
}

/** One tile. It says its label, its number and its note as one sentence to a screen reader. */
export function Block({ label, side, big, title, note, icon: Icon, tone = "soft", wide, onPress, grow, children, testID }: BlockProps) {
  const c = useTheme();
  const large = useBigText();
  const k = blockColors(c, tone);
  const size = big ? bigSize(big, !!wide || large) : 0;
  const face: ViewStyle = { borderRadius: layout.radiusLg, backgroundColor: k.bg, padding: space[4], minHeight: wide ? 116 : 124, flexGrow: 1, justifyContent: "space-between", gap: space[3] };
  const place: ViewStyle = { flexBasis: wide || large ? "100%" : "46%", flexGrow: 1 };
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
      <View style={wide && big && !large ? { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space[3] } : { gap: space[1] }}>
        {big ? (
          <T num maxFontSizeMultiplier={1.2} style={{ fontFamily: fonts.big, fontSize: size, lineHeight: Math.round(size * 1.06), letterSpacing: -size * 0.04, color: k.fg, flexShrink: 0 }}>
            {big}
          </T>
        ) : null}
        {title ? (
          <T v="h3" numberOfLines={large ? undefined : 3} style={{ color: k.fg }}>
            {title}
          </T>
        ) : null}
        {note ? (
          <T v="small" style={{ color: k.quiet, flexShrink: 1, textAlign: wide && big && !large ? "right" : "left" }}>
            {note}
          </T>
        ) : null}
      </View>
      {children}
    </>
  );
  if (grow)
    return (
      <Stone grow={grow} testID={testID} accessibilityLabel={say} pad={0} style={place} face={face}>
        {body}
      </Stone>
    );
  if (!onPress)
    return (
      <View testID={testID} accessible accessibilityLabel={say} style={[face, place]}>
        {body}
      </View>
    );
  return (
    <Press testID={testID} accessibilityRole="button" accessibilityLabel={say} onPress={onPress} scale={0.98} style={place} innerStyle={face}>
      {body}
    </Press>
  );
}

/** Tiles, two to a row. */
export function BlockGrid({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return (
    <View testID={testID} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] + 2 }}>
      {children}
    </View>
  );
}

/** A short full-width tile for one action ("I can't come"): the words and an arrow, 56px. */
export function BlockLink({ label, meta, icon: Icon, tone = "soft", onPress, testID }: { label: string; meta?: string; icon?: IconType; tone?: BlockTone; onPress: () => void; testID?: string }) {
  const c = useTheme();
  const k = blockColors(c, tone);
  return (
    <Press testID={testID} accessibilityRole="button" accessibilityLabel={meta ? `${label}. ${meta}` : label} onPress={onPress} scale={0.98} style={{ flexBasis: "100%", flexGrow: 1 }} innerStyle={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], borderRadius: layout.radiusLg, backgroundColor: k.bg, paddingHorizontal: space[4], paddingVertical: space[3] }}>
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
  );
}
