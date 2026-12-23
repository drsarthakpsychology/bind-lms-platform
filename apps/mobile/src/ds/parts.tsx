import { reasonOf, retrySoon, STALL_LINE } from "@/api/errors";
import { ChevronRight } from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, StyleSheet, Switch, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";

import Svg from "react-native-svg";

import { crumb } from "@/lib/breadcrumb";
import { haptic } from "@/lib/haptics";
import { continuity, DrawInk, dur, FlowGap, presets, PressFeel, ProgressFill, RollingNumber, Shimmer, SkeletonIn, springs, staggerDelay, usePressScale } from "@/motion";
import { SochSpot } from "@/soch";
import type { SochPlace } from "@/soch/places";
import type { StateMood } from "@/lib/reactions/stickers";
import { C, type Shape } from "@/sketch/ink";
import { layout, space, useAccent, useTheme } from "@/theme";
import { Button } from "./button";
import { Meme } from "./meme";
import { T, useBigText } from "./text";

/* ------------------------------------------------------------- Section */

/** A heading and its content. No border, no background: whitespace groups it. */
export function Section({ title, action, children, quiet, style }: { title?: string; action?: React.ReactNode; children?: React.ReactNode; /** A small grey label instead of a heading (settings groups). */ quiet?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: space[3] }, style]}>
      {title || action ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: space[4],
          }}
        >
          {title ? (
            <T v={quiet ? "small" : "h3"} tone={quiet ? "muted" : "ink"} style={{ flex: 1 }}>
              {title}
            </T>
          ) : (
            <View />
          )}
          {action}
        </View>
      ) : null}
      <FlowGap.Provider value={(StyleSheet.flatten(style)?.gap as number | undefined) ?? space[3]}>{children}</FlowGap.Provider>
    </View>
  );
}

/* ------------------------------------------------------------- IconDot */

/**
 * A row's icon on a soft grey patch, in the blue inside a tab area. Outside a tab screen it stays grey. Pass a
 * lucide icon, or `render` for an icon that takes a colour.
 */
export function IconDot({ icon: Icon, render, size = 36 }: { icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; render?: (color: string) => React.ReactNode; size?: number }) {
  const a = useAccent();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: layout.radius, backgroundColor: a.wash, alignItems: "center", justifyContent: "center" }}>
      {render ? render(a.deep) : Icon ? <Icon size={Math.round(size * 0.5)} color={a.deep} strokeWidth={2} /> : null}
    </View>
  );
}

/* ------------------------------------------------------- RowList + Row */

/** Rows with a 1px hairline between them and above and below. The first rows rise in one after another when the list appears; rows added or removed later slide the others into place. */
export function RowList({ children, bare, still, style }: { children?: React.ReactNode; /** No line above the first and below the last row. */ bare?: boolean; /** No motion at all (results that change as you type). */ still?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const reduce = useReducedMotion() || !!still;
  const items = React.Children.toArray(children).filter(Boolean);
  // Long lists (the medicine library) skip the per-row layout spring: it would cost more than it shows.
  const animate = !reduce && items.length <= 40;
  return (
    <View accessibilityRole="list" style={[{ borderColor: c.hairline, borderTopWidth: bare ? 0 : 1, borderBottomWidth: bare ? 0 : 1 }, style]}>
      {items.map((child, i) => (
        <Animated.View key={(React.isValidElement(child) && child.key) || i} entering={!reduce && i < 12 ? presets.rise(staggerDelay(i)) : undefined} exiting={animate ? presets.out() : undefined} layout={animate ? presets.layout() : undefined} style={i > 0 ? { borderTopWidth: 1, borderColor: c.hairline } : null}>
          {child}
        </Animated.View>
      ))}
    </View>
  );
}

export type RowProps = {
  title: string;
  meta?: string;
  icon?: React.ReactNode;
  /** Right side: a value or a small status word. Not a second button. */
  trailing?: React.ReactNode;
  onPress?: () => void;
  /** Defaults to true when the row can be pressed. */
  chevron?: boolean;
  /** A blue dot before the title (unread). */
  unread?: boolean;
  /** The place you are in (the playing lecture). */
  current?: boolean;
  /** Red words: sign out, delete. */
  danger?: boolean;
  /** Extra content under the title and meta (a progress line). */
  below?: React.ReactNode;
  testID?: string;
  accessibilityLabel?: string;
};

/**
 * One row: an optional icon, a title that wraps, an optional quiet line, and
 * something on the right. At least 56px tall. The whole row is the target.
 */
export function Row({ title, meta, icon, trailing, onPress, chevron, unread, current, danger, below, testID, accessibilityLabel }: RowProps) {
  const c = useTheme();
  // Large text: a written value moves under the title, so the title keeps the width and never breaks inside a word.
  const under = useBigText() && typeof trailing === "string";
  const body = (
    <>
      {icon ? <View style={{ minWidth: 24, alignItems: "center" }}>{icon}</View> : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          {unread ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} /> : null}
          <T v="bodyStrong" tone={danger ? "danger" : current ? "link" : "ink"} style={{ flex: 1 }}>
            {title}
          </T>
        </View>
        {meta ? (
          <T v="small" tone="muted">
            {meta}
          </T>
        ) : null}
        {under ? (
          <T v="small" tone="ink" num>
            {trailing as string}
          </T>
        ) : null}
        {below}
      </View>
      {under ? null : typeof trailing === "string" ? (
        // A long value (a long name) wraps on the right and never runs over the title.
        <T v="small" tone="muted" num style={{ flexShrink: 1, maxWidth: "55%", textAlign: "right" }}>
          {trailing}
        </T>
      ) : trailing !== undefined && trailing !== null && trailing !== false ? (
        // A long status ("Password set, not signed in") wraps instead of squeezing the title to one word a line.
        <View style={{ flexShrink: 1, maxWidth: "50%", alignItems: "flex-end" }}>{trailing}</View>
      ) : null}
      {onPress && chevron !== false ? <ChevronRight size={20} color={c.muted} /> : null}
    </>
  );
  const base: ViewStyle = {
    minHeight: layout.row,
    paddingVertical: space[2],
    flexDirection: "row",
    alignItems: "center",
    gap: space[4],
  };
  if (!onPress)
    return (
      <View testID={testID} style={base}>
        {body}
      </View>
    );
  return (
    <PressRow testID={testID} title={title} label={accessibilityLabel ?? `${unread ? "Unread. " : ""}${meta ? `${title}. ${meta}` : title}`} current={!!current} onPress={onPress} base={base}>
      {body}
    </PressRow>
  );
}

/** A pressable row: a tint fades in under the finger and the row sinks to 0.98 on a stiff spring. */
function PressRow({ children, onPress, title, label, current, base, testID }: { children: React.ReactNode; onPress: () => void; title: string; label: string; current: boolean; base: ViewStyle; testID?: string }) {
  const c = useTheme();
  const { style, handlers, gesture, depth } = usePressScale(0.98);
  const [down, setDown] = React.useState(false);
  return (
    <PressFeel gesture={gesture} depth={depth}>
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: current }}
      onPress={(e) => {
        crumb.action(label);
        // Where this row's title sat on screen, so the page it opens can grow its title out of it (useFromRow).
        const ev = e?.nativeEvent;
        if (ev) continuity.mark(title, ev.pageY - ev.locationY);
        onPress();
      }}
      onPressIn={() => {
        handlers.onPressIn();
        setDown(true);
      }}
      onPressOut={() => {
        handlers.onPressOut();
        setDown(false);
      }}
      android_ripple={{ color: c.tint }}
      style={{ marginHorizontal: -space[2] }}
    >
      <Animated.View
        style={[
          base,
          {
            paddingHorizontal: space[2],
            borderRadius: 8,
            backgroundColor: down ? c.tint : "transparent",
          },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
    </PressFeel>
  );
}

/** A settings row with a switch on the right. The whole row toggles it. */
export function SwitchRow({ title, meta, value, onChange, disabled, testID }: { title: string; meta?: string; value: boolean; onChange: (next: boolean) => void; disabled?: boolean; testID?: string }) {
  const c = useTheme();
  const toggle = () => {
    if (disabled) return;
    haptic.select();
    onChange(!value);
  };
  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={meta}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      onPress={toggle}
      style={{
        minHeight: layout.row,
        paddingVertical: space[2],
        flexDirection: "row",
        alignItems: "center",
        gap: space[4],
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <T v="bodyStrong">{title}</T>
        {meta ? (
          <T v="small" tone="muted">
            {meta}
          </T>
        ) : null}
      </View>
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
        <Switch value={value} disabled={disabled} trackColor={{ false: c.fieldLine, true: c.switchOn }} thumbColor={value ? c.switchThumb : "#ffffff"} ios_backgroundColor={c.fieldLine} {...({ activeThumbColor: c.switchThumb, activeTrackColor: c.switchOn } as object)} />
      </View>
    </Pressable>
  );
}

/* ---------------------------------------------------------- Tint, Card */

/** A soft fill, no border: a small group that must read as one thing. */
export function Tint({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[{ borderRadius: layout.radius, backgroundColor: c.tint, padding: space[4], gap: space[2] }, style]}>{children}</View>;
}

/** One object tapped as a whole (a certificate, a case): a stone surface 12px corners, no outline, no shadow. */
export function Card({ children, onPress, accessibilityLabel, style, testID }: { children?: React.ReactNode; onPress?: () => void; accessibilityLabel?: string; style?: StyleProp<ViewStyle>; testID?: string }) {
  const c = useTheme();
  const base: ViewStyle = {
    borderRadius: layout.radiusLg,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: c.card,
    padding: space[4],
    gap: space[3],
  };
  if (!onPress)
    return (
      <View testID={testID} style={[base, style]}>
        {children}
      </View>
    );
  return (
    <PressCard testID={testID} label={accessibilityLabel} onPress={onPress} base={base} style={style}>
      {children}
    </PressCard>
  );
}

/** A pressable card: sinks to 0.97 and its outline darkens to ink while held. */
function PressCard({ children, onPress, label, base, style, testID }: { children?: React.ReactNode; onPress: () => void; label?: string; base: ViewStyle; style?: StyleProp<ViewStyle>; testID?: string }) {
  const c = useTheme();
  const { style: anim, handlers, gesture, depth } = usePressScale(0.97);
  const [down, setDown] = React.useState(false);
  return (
    <PressFeel gesture={gesture} depth={depth}>
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        onPress();
      }}
      onPressIn={() => {
        handlers.onPressIn();
        setDown(true);
      }}
      onPressOut={() => {
        handlers.onPressOut();
        setDown(false);
      }}
    >
      <Animated.View style={[base, down ? { borderColor: c.cardLine } : null, style, anim]}>{children}</Animated.View>
    </Pressable>
    </PressFeel>
  );
}

/* ------------------------------------------------- Stat, ProgressLine */

/** A number and its label, inline. Several sit in one row with gaps, no boxes. */
export function Stat({ value, label, pixel }: { value: string; label: string; /** The pixel font, for scores only. */ pixel?: boolean }) {
  // In a tab screen the number takes the area's deep colour.
  const tone = useAccent().on ? ("accent" as const) : undefined;
  // A plain number (with an optional sign, unit or %) rolls into place.
  const frac = /^(\d+)\/(\d+)$/.exec(value);
  const m = /^(\D{0,2})(\d{1,3}(?:,\d{3})*|\d+)(\D{0,3})$/.exec(value);
  return (
    <View style={{ minWidth: 0, flexShrink: 1 }} accessible accessibilityLabel={`${label}: ${value}`}>
      {frac ? (
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <RollingNumber v={pixel ? "score" : "h2"} tone={tone} value={Number(frac[1] ?? 0)} />
          <T v={pixel ? "score" : "h2"} tone={tone} num>
            /{frac[2]}
          </T>
        </View>
      ) : m ? (
        <RollingNumber v={pixel ? "score" : "h2"} tone={tone} prefix={m[1] ?? ""} suffix={m[3] ?? ""} value={Number((m[2] ?? "0").replace(/,/g, ""))} format={m[2]?.includes(",") ? (n) => n.toLocaleString("en-IN") : undefined} />
      ) : (
        <T v={pixel ? "score" : "h2"} tone={tone} num>
          {value}
        </T>
      )}
      <T v="caption" tone="muted">
        {label}
      </T>
    </View>
  );
}

/** A thin line that fills from the left (700ms, strong ease-out; transform only). `value` is 0 to 100. */
export function ProgressLine({ value, label, height = 6, color, track }: { value: number; label?: string; height?: number; color?: string; track?: string }) {
  // In a tab screen the fill takes the area's deep colour on its wash.
  const a = useAccent();
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label ?? "Progress"} accessibilityValue={{ min: 0, max: 100, now: pct }} style={{ alignSelf: "stretch" }}>
      <ProgressFill pct={pct} height={height} color={color ?? (a.on ? a.deep : undefined)} track={track ?? (a.on ? a.wash : undefined)} />
    </View>
  );
}

/* ------------------------------------------------------------ Skeleton */

/** A grey shape standing in for content while it loads. A soft light sweeps across it; still when motion is reduced. */
export function Skeleton({ w = "100%", h = 16, r = 6, style }: { w?: number | `${number}%`; h?: number; r?: number; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return (
    <View style={[{ width: w, height: h, borderRadius: r, backgroundColor: c.skeleton, overflow: "hidden" }, style]}>
      <Shimmer />
    </View>
  );
}

/** A list of rows while it loads. Prefer composing shapes in a `SkeletonGroup` in the shape of the real page. */
export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <SkeletonGroup gap={space[1]}>
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonRow key={i} i={i} />
      ))}
    </SkeletonGroup>
  );
}

/*
 * Skeleton shapes. Compose them inside one `SkeletonGroup` so the grey page
 * has the same heights, corners and gaps as the loaded page's first
 * screenful: nothing should move more than 8px when the content lands.
 *
 *   <SkeletonGroup>
 *     <SkeletonTitle sub />
 *     <SkeletonStatRow n={3} />
 *     <SkeletonCard h={132} />
 *     <SkeletonRow /><SkeletonRow i={1} />
 *   </SkeletonGroup>
 */

/** The wrapper for composed skeleton shapes: waits 120ms before it shows (inside `Loaded` it shows at once), one "Loading" for screen readers, the column's gap. */
export function SkeletonGroup({ children, gap = space[3], label = "Loading", style, testID = "skeleton" }: { children?: React.ReactNode; gap?: number; label?: string; style?: StyleProp<ViewStyle>; testID?: string }) {
  return (
    <SkeletonIn>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={label} testID={testID} style={[{ gap }, style]}>
        {children}
      </View>
    </SkeletonIn>
  );
}

/** A page or section title (h2 line), with an optional muted line under it. */
export function SkeletonTitle({ w = "62%", sub }: { w?: number | `${number}%`; /** A short muted line under the title. */ sub?: boolean }) {
  return (
    <View style={{ gap: space[2], paddingVertical: space[1] }}>
      <Skeleton w={w} h={24} r={8} />
      {sub ? <Skeleton w="40%" h={14} /> : null}
    </View>
  );
}

/** One list row (`Row`): 56px tall, a title line and a meta line. `i` varies the widths so a list does not look stamped. */
export function SkeletonRow({ i = 0, icon }: { i?: number; /** A round icon dot on the left, as rows with an `icon` have. */ icon?: boolean }) {
  const lines = (
    <View style={{ flex: 1, gap: space[2] }}>
      <Skeleton w={i % 2 ? "58%" : "72%"} h={16} />
      <Skeleton w={i % 2 ? "34%" : "44%"} h={12} />
    </View>
  );
  return (
    <View style={{ minHeight: layout.row, justifyContent: "center", flexDirection: icon ? "row" : "column", alignItems: icon ? "center" : "stretch", gap: space[3] }}>
      {icon ? <Skeleton w={36} h={36} r={12} /> : null}
      {lines}
    </View>
  );
}

/** A stone card (`Card`, `Stone`): 26px corners, the card's own height (default 120). */
export function SkeletonCard({ h = 120, w = "100%" }: { h?: number; w?: number | `${number}%` }) {
  return <Skeleton w={w} h={h} r={layout.radiusLg} />;
}

/** A tile in a list of tiles (lectures, courses, practise): 68px, 22px corners. */
export function SkeletonTile({ h = 68 }: { h?: number }) {
  return <Skeleton h={h} r={12} />;
}

/** A row of numbers with labels (`Stat`): a number line and a caption line each. */
export function SkeletonStatRow({ n = 3 }: { n?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: space[5], flexWrap: "wrap" }}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ gap: space[1] }}>
          <Skeleton w={i % 2 ? 44 : 56} h={28} r={8} />
          <Skeleton w={64} h={12} />
        </View>
      ))}
    </View>
  );
}

/** A row of filter chips (`Chips`): 36px pills on a 48px touch line. */
export function SkeletonChips({ n = 4 }: { n?: number }) {
  const widths = [64, 88, 72, 96, 80];
  return (
    <View style={{ flexDirection: "row", gap: space[2], minHeight: layout.target, alignItems: "center", overflow: "hidden" }}>
      {Array.from({ length: n }, (_, i) => (
        <Skeleton key={i} w={widths[i % widths.length]} h={36} r={12} />
      ))}
    </View>
  );
}

/** Lines of reading text (`T v="reading"`): `n` lines 18px apart, the last one short, like a paragraph. */
export function SkeletonLines({ n = 4, i = 0 }: { n?: number; /** Varies the line ends so stacked paragraphs do not look stamped. */ i?: number }) {
  const ends: `${number}%`[] = ["96%", "100%", "92%", "98%"];
  return (
    <View style={{ gap: 10 }}>
      {Array.from({ length: n }, (_, k) => (
        <Skeleton key={k} w={k === n - 1 ? (i % 2 ? "48%" : "62%") : ends[(k + i) % ends.length]} h={14} />
      ))}
    </View>
  );
}

/** A reading page's first screenful (a note, a message, an entry): the title with a muted line, then paragraphs. */
export function SkeletonReading({ paragraphs = 3, testID = "skeleton-reading" }: { paragraphs?: number; testID?: string }) {
  return (
    <SkeletonGroup gap={space[5]} testID={testID}>
      <SkeletonTitle sub />
      {Array.from({ length: paragraphs }, (_, i) => (
        <SkeletonLines key={i} i={i} n={i === 0 ? 3 : 4} />
      ))}
    </SkeletonGroup>
  );
}

/* ---------------------------------------------------------- EmptyState */

/** Older mood names, still accepted: they map to the meme that fits them best. */
type OldMood = "calm" | "sleepy" | "puzzled";
const OLD: Record<OldMood, StateMood> = { calm: "soon", sleepy: "empty", puzzled: "missing" };
export type EmptyMood = StateMood | OldMood;

/**
 * Nothing here, or something went wrong: a meme picture (see STATE_STICKER
 * for which one each `mood` shows), one line, and at most one action.
 */
export function EmptyState({ title, body, action, mood = "empty", sticker = false, sketch, soch, testID }: { /** Soch above the title, in one of his places. */ soch?: SochPlace; title: string; body?: string; action?: { label: string; onPress: () => void; primary?: boolean }; mood?: EmptyMood; /** Show the reaction sticker (only when "Funny reactions" is on). Off by default, and never for an error. */ sticker?: boolean; /** A small hand-drawn picture above the title (student empty states only; never on an error or an admin screen). */ sketch?: SketchKind; testID?: string }) {
  const m = mood in OLD ? OLD[mood as OldMood] : (mood as StateMood);
  const meme = sticker && m !== "error";
  return (
    <View testID={testID} style={{ alignItems: "flex-start", gap: space[3], paddingVertical: space[5] }}>
      {soch && !meme && m !== "error" ? <SochSpot place={soch} size={104} /> : null}
      {meme ? <Meme mood={m} /> : null}
      {sketch && !meme && m !== "error" ? <EmptySketch kind={sketch} /> : null}
      <T v="h2">{title}</T>
      {body ? (
        <T tone="muted" style={{ maxWidth: 420 }}>
          {body}
        </T>
      ) : null}
      {action ? <Button kind={action.primary ? "primary" : "quiet"} label={action.label} onPress={action.onPress} style={{ marginTop: space[2] }} /> : null}
    </View>
  );
}

/** The small drawings an empty state may carry. */
export type SketchKind = "tray" | "tick" | "search" | "book" | "calendar";

const SKETCH: Record<SketchKind, { k: string; shape: Shape; accent?: boolean }[]> = {
  tray: [
    { k: "tray-box", shape: { t: "path", d: "M8,30 L8,46 L48,46 L48,30" } },
    { k: "tray-lip", shape: { t: "path", d: "M8,30 L19,30 L23,36 L33,36 L37,30 L48,30" } },
    { k: "tray-back", shape: { t: "path", d: "M13,30 L17,14 L39,14 L43,30" }, accent: true },
  ],
  tick: [
    { k: "tick-ring", shape: { t: "ellipse", cx: 28, cy: 28, w: 40, h: 40 } },
    { k: "tick-mark", shape: { t: "path", d: "M18,29 L25,36 L39,20" }, accent: true },
  ],
  search: [
    { k: "search-lens", shape: { t: "ellipse", cx: 24, cy: 24, w: 26, h: 26 } },
    { k: "search-handle", shape: { t: "line", x1: 33, y1: 33, x2: 47, y2: 47 }, accent: true },
  ],
  book: [
    { k: "book-left", shape: { t: "path", d: "M28,16 C21,12 13,12 6,15 L6,44 C13,41 21,41 28,45" } },
    { k: "book-right", shape: { t: "path", d: "M28,16 C35,12 43,12 50,15 L50,44 C43,41 35,41 28,45" } },
    { k: "book-spine", shape: { t: "line", x1: 28, y1: 16, x2: 28, y2: 45 }, accent: true },
  ],
  calendar: [
    { k: "cal-page", shape: { t: "rect", x: 8, y: 12, w: 40, h: 34 } },
    { k: "cal-bar", shape: { t: "line", x1: 8, y1: 22, x2: 48, y2: 22 } },
    { k: "cal-day", shape: { t: "path", d: "M22,32 L27,37 L36,28" }, accent: true },
  ],
};

/**
 * A small hand-drawn picture for a student empty state (the sketch kit's
 * ink, drawn on once, calmly). Never on an error and never on an admin
 * screen. Reduce Motion: drawn in full. Hidden from screen readers.
 */
export function EmptySketch({ kind, size = 56 }: { kind: SketchKind; size?: number }) {
  const parts = SKETCH[kind];
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID={`sketch-${kind}`} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 56 56">
        {parts.map((p, i) => (
          <DrawInk key={p.k} k={`empty-${p.k}`} shape={p.shape} o={{ stroke: p.accent ? C.blue : C.ink, sw: 2, rough: 0.8 }} delay={i * dur.press} duration={dur.calm} />
        ))}
      </Svg>
    </View>
  );
}

/** How often, and how many times, a stalled load asks again by itself. */
export const STALL_RETRY_MS = 8_000;
export const STALL_TRIES = 8;

/** The usual "could not load" state. */
export function LoadError({ onRetry, what = "this", error }: { onRetry: () => void; what?: string; /** The failure, so the line says what really happened. */ error?: unknown }) {
  // Our server said its trouble is passing: not an error to the student. A calm wait that asks
  // again by itself every few seconds (a few times), with a button for the impatient. When those
  // tries have run out it stops promising: the plain "Could not load" with Try again.
  const [spent, setSpent] = React.useState(false);
  const stall = retrySoon(error) && !spent;
  const retry = React.useRef(onRetry);
  React.useEffect(() => {
    retry.current = onRetry;
  });
  React.useEffect(() => {
    if (!stall) return;
    let left = STALL_TRIES;
    const t = setInterval(() => {
      // One more wait after the last try, for its answer; then it is no longer "still trying".
      if (left <= 0) {
        clearInterval(t);
        return setSpent(true);
      }
      left -= 1;
      retry.current();
    }, STALL_RETRY_MS);
    return () => clearInterval(t);
  }, [stall]);
  if (stall) return <EmptyState soch="slow" mood="wait" title="Still trying" body={STALL_LINE} action={{ label: "Try now", onPress: onRetry }} testID="load-stall" />;
  // Only blame the internet when the phone really could not reach the server (reasonOf).
  const body = spent ? "Something went wrong on our side. Try again in a minute." : reasonOf(error);
  return <EmptyState mood="error" title={`Could not load ${what}`} body={body} action={{ label: "Try again", onPress: onRetry }} testID="load-error" />;
}

/* ------------------------------------------------------- Chips, TabRow */

/** One chip: sinks while pressed. */
function Chip({ name, on, onPress, mark, count, testID }: { name: string; on: boolean; onPress: () => void; mark?: React.ReactNode; count?: number; testID?: string }) {
  const c = useTheme();
  const a = useAccent();
  // In a tab screen the picked chip fills with the area's deep colour; elsewhere ink.
  const fill = a.on ? a.deep : c.ink;
  const onFill = a.on ? a.onDeep : c.bg;
  const { style, handlers, gesture, depth } = usePressScale(0.94);
  return (
    <PressFeel gesture={gesture} depth={depth}>
    <Pressable testID={testID} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={count === undefined ? name : `${name}, ${count}`} onPress={onPress} {...handlers} style={{ minHeight: layout.target, justifyContent: "center", maxWidth: "100%" }}>
      <Animated.View
        style={[
          {
            minHeight: 36,
            paddingHorizontal: space[4],
            paddingVertical: space[1],
            justifyContent: "center",
            borderRadius: 999,
            borderWidth: 1.5,
            borderColor: on ? fill : c.cardLine,
            backgroundColor: on ? fill : "transparent",
            flexDirection: "row",
            alignItems: "center",
            gap: space[2],
          },
          style,
        ]}
      >
        {mark}
        <T v="small" style={{ color: on ? onFill : c.ink }}>
          {name}
        </T>
        {count !== undefined ? (
          <T v="caption" num style={{ color: on ? onFill : c.muted }}>
            {count}
          </T>
        ) : null}
      </Animated.View>
    </Pressable>
    </PressFeel>
  );
}

/** Filter chips that wrap; with `scroll`, one row that slides sideways (filters above a list). */
export function Chips<V extends string>({ options, value, onChange, label, scroll, testID }: { options: { id: V; name: string; count?: number; /** A small mark before the name (a family colour dot); the name is always written. */ mark?: React.ReactNode }[]; value: V; onChange: (v: V) => void; label: string; scroll?: boolean; /** Each chip is `${testID}-${id}` ("all" for an empty id). */ testID?: string }) {
  const row = (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: scroll ? "nowrap" : "wrap", gap: space[2] }}>
      {options.map((o) => (
        <Chip
          key={o.id}
          name={o.name}
          mark={o.mark}
          count={o.count}
          testID={testID ? `${testID}-${o.id || "all"}` : undefined}
          on={o.id === value}
          onPress={() => {
            onChange(o.id);
          }}
        />
      ))}
    </View>
  );
  if (!scroll) return row;
  return (
    <ScrollView keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -layout.gutter }} contentContainerStyle={{ paddingHorizontal: layout.gutter }}>
      {row}
    </ScrollView>
  );
}

/** Underlined tabs inside a screen (About, Materials). One ink underline springs to the tab you pick. */
export function TabRow<V extends string>({ tabs, value, onChange, scroll = true }: { tabs: { id: V; name: string }[]; value: V; onChange: (v: V) => void; /** False when a parent already scrolls the row sideways. */ scroll?: boolean }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const boxes = React.useRef<Record<string, { x: number; w: number }>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const move = React.useCallback(
    (id: string, animate: boolean) => {
      const b = boxes.current[id];
      if (!b) return;
      x.set(animate && !reduce ? withSpring(b.x, springs.snappy) : b.x);
      w.set(animate && !reduce ? withSpring(b.w, springs.snappy) : b.w);
    },
    [reduce, x, w],
  );
  React.useEffect(() => move(value, true), [value, move]);
  const bar = useAnimatedStyle(() => ({
    opacity: w.value > 0 ? 1 : 0,
    transform: [{ translateX: x.value }, { scaleX: w.value }],
  }));
  const rowStyle: ViewStyle = { flexDirection: "row", gap: space[5], borderBottomWidth: 1, borderColor: c.hairline };
  const items = (
    <>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onLayout={(e: LayoutChangeEvent) => {
              boxes.current[t.id] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
              if (on) move(t.id, false);
            }}
            onPress={() => {
              onChange(t.id);
            }}
            style={{ minHeight: layout.target, justifyContent: "center" }}
          >
            <T v="bodyStrong" tone={on ? "ink" : "muted"}>
              {t.name}
            </T>
          </Pressable>
        );
      })}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            left: 0,
            bottom: -1,
            width: 1,
            height: 2,
            backgroundColor: c.ink,
            transformOrigin: "left",
          },
          bar,
        ]}
      />
    </>
  );
  if (!scroll)
    return (
      <View accessibilityRole="tablist" style={rowStyle}>
        {items}
      </View>
    );
  // Slides sideways when the names do not fit (a narrow phone with large text), instead of cutting the last tab off.
  return (
    <ScrollView keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" style={{ flexGrow: 0 }} contentContainerStyle={[rowStyle, { minWidth: "100%" }]}>
      {items}
    </ScrollView>
  );
}
