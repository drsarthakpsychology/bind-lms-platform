import * as React from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";

import { haptic } from "@/lib/haptics";
import { open, type From } from "@/next/nav/open";
import { AtEnd } from "./button";
import { Grain } from "./grain";
import { Icon, iconSize, type IconName } from "./icon";
import { OnGround, Room, useGround, useLook, useRoom, type Look } from "./look";
import { Pop } from "./motion";
import { Huge, T, type Tone } from "./text";
import { gutter, radius } from "./tokens";
import { Press } from "./touch";

/** The soft shadow a card floats on. Android before version 9 cannot draw it and gets its own. */
export function lifted(l: Look, blue = false): ViewStyle {
  if (Platform.OS === "android" && Number(Platform.Version) < 28) return { elevation: 3 };
  return { boxShadow: blue && !l.weak ? l.c.glow : l.c.shadow };
}

/**
 * A place that can be opened. The page grows out of `node`; a card inside says its own colour.
 * `to` opens a page with the growing block; `onPress` does anything else.
 */
function usePlace(onPress: (() => void) | undefined, to: string | undefined, colour: string, grow: boolean) {
  const ref = React.useRef<React.ComponentRef<typeof View>>(null);
  if (!to && !onPress) return { ref, press: undefined };
  return {
    ref,
    press: () => {
      onPress?.();
      if (to) open(to, grow ? ({ node: ref.current, colour, radius } as From) : null);
    },
  };
}

export type CardProps = { children?: React.ReactNode; onPress?: () => void; to?: string; pad?: boolean; tone?: "careful" | "problem" | "good" | "serious"; gap?: number; label?: string; testID?: string; style?: StyleProp<ViewStyle>; grow?: boolean };
/** White, floating. A box appears only when it can be tapped or when its things belong together. */
export function Card({ children, onPress, to, pad = true, tone, gap = 8, label, testID, style, grow = true }: CardProps) {
  const l = useLook();
  const room = useRoom();
  const colour = tone ? { careful: l.c.amberbg, problem: l.c.brickbg, good: l.c.leafbg, serious: l.c.brick }[tone] : l.c.card;
  const { ref, press } = usePlace(onPress, to, colour, grow);
  const face: ViewStyle = { backgroundColor: colour, borderRadius: radius, ...(pad ? { padding: gutter } : null), gap };
  const inside = (
    <Room width={room - (pad ? 2 * gutter : 0)}>
      <OnGround value={tone === "serious" ? "brick" : "page"}>{children}</OnGround>
    </Room>
  );
  return (
    <View ref={ref} collapsable={false} style={[{ borderRadius: radius, backgroundColor: colour }, lifted(l), style]} testID={press ? undefined : testID}>
      {press ? (
        <Press onPress={press} label={label} testID={testID} style={face}>
          {inside}
        </Press>
      ) : (
        <View style={face}>{inside}</View>
      )}
    </View>
  );
}

export type Fact = { icon: IconName; text: React.ReactNode; tone?: Tone; undo?: () => void; undoWord?: string };
/** Short facts, each with its drawing. One can be taken back. */
export function Facts({ items, min }: { items: (Fact | null | false | undefined)[]; /** Keeps room for this many lines, so a button below does not move. */ min?: number }) {
  const l = useLook();
  const list = items.filter((x): x is Fact => !!x);
  if (!list.length && !min) return null;
  const line = Math.max(iconSize("normal", l), Math.round(l.rem * 1.25));
  return (
    <View style={{ gap: 5, minHeight: min ? min * line + (min - 1) * 5 : undefined }}>
      {list.map((f, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 10, alignItems: l.fit === "tight" ? "flex-start" : "center", minHeight: line }}>
          <Icon name={f.icon} tone={f.tone} />
          {typeof f.text === "string" ? (
            <T v="lead" flex tone={f.tone}>
              {f.text}
            </T>
          ) : (
            <View style={{ flex: 1 }}>{f.text}</View>
          )}
          {f.undo ? (
            <Press onPress={f.undo} label={`${f.undoWord ?? "Undo"}: ${typeof f.text === "string" ? f.text : ""}`} testID="fact-undo" style={{ minWidth: 56, minHeight: 44, marginVertical: -9, paddingHorizontal: 8, justifyContent: "center", alignItems: "center" }}>
              <T v="bold" style={{ textDecorationLine: "underline" }}>
                {f.undoWord ?? "Undo"}
              </T>
            </Press>
          ) : null}
        </View>
      ))}
    </View>
  );
}

export type BlueCardProps = {
  icon?: IconName;
  kind?: string;
  /** The kind stands above a title that the page draws itself. */
  small?: boolean;
  lead?: string;
  big?: string;
  title?: string;
  facts?: (Fact | null | false | undefined)[];
  children?: React.ReactNode;
  onPress?: () => void;
  to?: string;
  /** Takes the free height, so the button always stands in the same place. */
  fill?: boolean;
  tone?: "off" | "wait" | "past";
  /** A thing at the right of the words: Soch, a small clock. */
  side?: React.ReactNode;
  label?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
/** The one that is next or running: one blue block on a calm screen. */
export function BlueCard({ icon, kind, small, lead, big, title, facts, children, onPress, to, fill, tone, side, label, testID, style }: BlueCardProps) {
  const l = useLook();
  const { c, fit } = l;
  const room = useRoom();
  const blue = !tone;
  const colour = tone === "off" ? c.brickbg : tone ? c.card : c.blue;
  const { ref, press } = usePlace(onPress, to, colour, true);
  const inner = room - 2 * gutter;
  const bigTone: Tone | undefined = blue ? undefined : tone === "off" ? "problem" : tone === "past" ? "soft" : "word";
  const signTone: Tone | undefined = blue ? undefined : tone === "off" ? "problem" : tone === "past" ? "good" : undefined;
  const top = (
    <View style={{ flexGrow: fill ? 1 : 0 }}>
      {kind ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
          {icon ? <Icon name={icon} tone={signTone} /> : null}
          {/* Above a title it only says what kind of thing it is: two titles of one size would compete. */}
          <T v={title || small ? "lead" : "h2"} flex>
            {kind}
          </T>
          {press && fit !== "tight" ? (
            <View style={{ opacity: 0.75 }}>
              <Icon name="back" turn={180} />
            </View>
          ) : null}
        </View>
      ) : null}
      {title ? <T v="h2" style={kind ? { marginTop: 5 } : { fontSize: Math.min(l.grow(18, 1.2), inner * 0.11), lineHeight: Math.min(l.grow(18, 1.2), inner * 0.11) * 1.08 }}>{title}</T> : null}
      {lead ? (
        <T v="lead" style={{ marginTop: title && !kind ? 5 : fit === "tight" ? 3 : 7 }}>
          {lead}
        </T>
      ) : null}
      {big ? (
        <Pop on={big} kind="grow" style={{ flexGrow: fill ? 1 : 0, justifyContent: "center", marginTop: fit === "tight" ? 12 : 18, marginBottom: fit === "tight" ? 14 : 20 }}>
          <Huge tone={bigTone}>{big}</Huge>
        </Pop>
      ) : (
        <View style={{ height: facts || children ? 12 : 0, flexGrow: fill ? 1 : 0 }} />
      )}
    </View>
  );
  return (
    <View ref={ref} collapsable={false} testID={testID} accessibilityLabel={label} style={[{ borderRadius: radius, backgroundColor: colour, flexGrow: fill ? 1 : 0 }, lifted(l, blue), style]}>
      {blue ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, overflow: "hidden" }} pointerEvents="none">
          <Grain />
        </View>
      ) : null}
      <OnGround value={blue ? "blue" : "page"}>
        <Room width={inner}>
          <View style={{ padding: gutter, paddingTop: 14, flexGrow: fill ? 1 : 0 }}>
            {press ? (
              <Press onPress={press} label={[kind, title, lead, big].filter(Boolean).join(", ")} testID={testID ? `${testID}-open` : undefined} style={{ flexGrow: fill ? 1 : 0 }}>
                {top}
              </Press>
            ) : (
              top
            )}
            {facts ? <Facts items={facts} min={fill ? 2 : undefined} /> : null}
            {children ? <View style={{ gap: 8, marginTop: facts || !big ? 12 : 0 }}>{children}</View> : null}
            {side && fit !== "tight" ? (
              <View pointerEvents="none" style={{ position: "absolute", right: 10, bottom: 76 }}>
                {side}
              </View>
            ) : null}
          </View>
        </Room>
      </OnGround>
    </View>
  );
}

/** Room at the right side of a row for the three dots of `SwipeRow`. */
export const DotsRoom = React.createContext(0);

/** "You came to 11 of 13." and "Case 4 is next" stand below each other: one short line has no full stop.
 * A longer sentence (what a medicine does) stays as it was written. */
const line = (t: string): string => (t.length > 60 ? t : t.replace(/^([^.?!]*[^.?!\s])\.$/, "$1"));
/** A state at the right (Badge) that would press the second line into three goes below it. */
function presses(end: React.ReactNode, sub: React.ReactNode, room: number, rem: number): boolean {
  if (typeof sub !== "string" || !React.isValidElement<{ children?: unknown; onPress?: unknown }>(end)) return false;
  const { children, onPress } = end.props;
  if (typeof children !== "string" || onPress) return false;
  const free = room - children.length * rem * 0.48 - 2.6 * rem;
  return sub.length * rem * 0.45 > 1.7 * free;
}

export type RowProps = {
  icon?: IconName;
  lead?: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  more?: React.ReactNode;
  end?: React.ReactNode;
  onPress?: () => void;
  to?: string;
  onHold?: () => void;
  picked?: boolean;
  flat?: boolean;
  grow?: boolean;
  tone?: Tone;
  label?: string;
  testID?: string;
  actions?: { name: string; label: string }[];
  onAction?: (name: string) => void;
};
/** One line of a list: a drawing or a face, a name, a second line, something on the right. */
export function Row({ icon, lead, title, sub, more, end, onPress, to, onHold, picked, flat, grow = true, tone, label, testID, actions, onAction }: RowProps) {
  const l = useLook();
  const { c, fit } = l;
  const room = useRoom();
  const ground = useGround();
  const colour = picked ? c.tint : c.card;
  const { ref, press } = usePlace(onPress, to, flat ? c.card : colour, grow && !!to);
  const dots = React.useContext(DotsRoom);
  const tight = fit === "tight";
  // Large words: what stands on the right goes below, or the name would be one letter wide.
  const below = !!end && (room - 2 * gutter < 15 * l.rem || presses(end, sub, room - 2 * gutter - (lead ? 58 : icon ? 38 : 0) - 10, l.rem));
  const words = (
    <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
      {typeof title === "string" ? <T v="bold">{title}</T> : title}
      {sub ? typeof sub === "string" ? <T v="small">{line(sub)}</T> : sub : null}
      {more ? <View style={{ marginTop: 4, alignItems: "flex-start" }}>{typeof more === "string" ? <T v="small">{more}</T> : more}</View> : null}
      {below ? <View style={{ marginTop: tight ? 8 : 5, alignItems: "flex-start" }}>{end}</View> : null}
    </View>
  );
  const face: ViewStyle = {
    flexDirection: "row",
    alignItems: below && tight ? "flex-start" : "center",
    gap: tight ? 11 : 14,
    minHeight: Math.round(l.grow(44, 1)),
    paddingVertical: tight ? 9 : 8,
    paddingHorizontal: tight ? 12 : gutter,
    ...(dots ? { paddingRight: dots } : null),
    borderRadius: radius,
    ...(flat ? null : { backgroundColor: colour }),
  };
  // Large words beside the three dots: the names need the place of the drawing.
  const narrow = dots > 0 && tight && room < 10 * l.rem;
  const front = picked ? <Icon name="check" tone="word" /> : (lead ?? (icon && !narrow ? <Icon name={icon} tone={tone ?? (ground === "page" ? "word" : undefined)} /> : null));
  const said = label ?? (typeof title === "string" ? [title, typeof sub === "string" ? sub : null].filter(Boolean).join(", ") : undefined);
  // A button on the right is its own thing to press: it must not lie inside the row's.
  const outside = !!end && !below;
  return (
    <View ref={ref} collapsable={false} style={[flat ? null : { borderRadius: radius, backgroundColor: colour, ...lifted(l) }]} testID={press || onHold ? undefined : testID}>
      {press || onHold ? (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Press
            onPress={press}
            onHold={
              onHold
                ? () => {
                    haptic.tap();
                    onHold();
                  }
                : undefined
            }
            label={said}
            state={picked === undefined ? undefined : { selected: picked }}
            testID={testID}
            actions={actions}
            onAction={onAction}
            style={{ flex: 1, ...face, backgroundColor: flat ? undefined : outside ? "transparent" : colour }}
          >
            {front}
            {words}
          </Press>
          {outside ? <View style={{ paddingRight: 10 }}>{end}</View> : null}
        </View>
      ) : (
        <View style={face}>
          {front}
          {words}
          {outside ? <View style={{ marginRight: -6 }}>{end}</View> : null}
        </View>
      )}
      {picked ? <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius, borderWidth: 2.5, borderColor: c.word }} /> : null}
    </View>
  );
}

/**
 * Rows that follow each other belong to one list: 8 between them on every page, also where a page puts them
 * straight among its larger parts, which stand 12 apart.
 */
export function rowsTogether(children: React.ReactNode): React.ReactNode[] {
  const list = React.Children.toArray(children).flatMap((x) =>
    React.isValidElement<{ children?: React.ReactNode }>(x) && x.type === React.Fragment ? React.Children.toArray(x.props.children).map((y) => (React.isValidElement(y) ? React.cloneElement(y, { key: `${x.key}${y.key}` }) : y)) : [x],
  );
  const isRow = (x: React.ReactNode) => React.isValidElement(x) && x.type === Row;
  return list.map((x, i) =>
    isRow(x) ? (
      <View key={(x as React.ReactElement).key} style={isRow(list[i - 1]) ? { marginTop: -4 } : null}>
        {x}
      </View>
    ) : (
      x
    ),
  );
}

/** A small title and the things under it. */
export function Group({ title, children, gap = 8, end }: { title: string; children?: React.ReactNode; gap?: number; end?: React.ReactNode }) {
  return (
    <View style={{ gap, marginTop: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <T v="label" style={{ flexShrink: 1 }}>
          {title}
        </T>
        {end ? <AtEnd.Provider value>{end}</AtEnd.Provider> : null}
      </View>
      {children}
    </View>
  );
}

/** A plain list of sentences, with a thin line between them. */
export function Lines({ items, icon, read }: { items: React.ReactNode[]; icon?: IconName; read?: boolean }) {
  const { c } = useLook();
  const ground = useGround();
  return (
    <View>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 12, paddingTop: i ? 9 : 0, paddingBottom: i < items.length - 1 ? 9 : 0, borderTopWidth: i ? 1 : 0, borderTopColor: ground === "page" ? c.line : "rgba(255,255,255,0.27)" }}>
          {icon ? <Icon name={icon} tone={ground === "page" ? "word" : undefined} /> : null}
          {typeof x === "string" ? (
            <T v={read ? "read" : "body"} flex>
              {x}
            </T>
          ) : (
            <View style={{ flex: 1 }}>{x}</View>
          )}
        </View>
      ))}
    </View>
  );
}

/** A long address has no place to break: give it some, after the signs where an eye expects it. */
export const breakable = (t: string): string => (/\S{22,}/.test(t) ? t.replace(/([@._/-])/g, "$1\u200b") : t);
const WHOLE = Platform.OS === "web" ? ({ overflowWrap: "anywhere" } as object) : null;
/** A name and what it is. One below the other when the words are large. */
export function KeyValue({ items }: { items: [string, React.ReactNode][] }) {
  const l = useLook();
  const room = useRoom();
  const under = room < 15 * l.rem;
  return (
    <View>
      {items.map(([k, v], i) => (
        <View key={k} style={{ flexDirection: under ? "column" : "row", gap: under ? 0 : 12, paddingTop: i ? 9 : 0, paddingBottom: i < items.length - 1 ? 9 : 0, borderTopWidth: i ? 1 : 0, borderTopColor: l.c.line }}>
          <T v="small" style={under ? null : { width: "36%" }}>
            {k}
          </T>
          {typeof v === "string" ? (
            <T v="bold" flex={!under} style={WHOLE}>
              {breakable(v)}
            </T>
          ) : (
            <View style={{ flex: under ? undefined : 1 }}>{v}</View>
          )}
        </View>
      ))}
    </View>
  );
}

/** A table for a letter: two or three columns. With large words each row becomes a small block of its own. */
export function Table({ head, rows, foot }: { head: string[]; rows: string[][]; foot?: string[] }) {
  const l = useLook();
  const room = useRoom();
  const blocks = room / head.length < 6.2 * l.rem;
  const cell = (t: string, i: number, bold: boolean, small?: boolean) => (
    <View key={i} style={{ flex: i ? 1 : 1.5, paddingRight: i < head.length - 1 ? 8 : 0 }}>
      <T v={small ? "small" : bold ? "bold" : "body"} style={i ? { textAlign: "right" } : null}>
        {t}
      </T>
    </View>
  );
  if (blocks)
    return (
      <View>
        {[...rows, ...(foot ? [foot] : [])].map((r, i) => (
          <View key={i} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: l.c.line }}>
            <T v="bold">{r[0]}</T>
            {r.slice(1).map((t, k) => (
              <T key={k}>
                <T tone="soft">{`${head[k + 1]}: `}</T>
                {t}
              </T>
            ))}
          </View>
        ))}
      </View>
    );
  return (
    <View>
      <View style={{ flexDirection: "row", paddingBottom: 6 }}>{head.map((t, i) => cell(t, i, false, true))}</View>
      {rows.map((r, k) => (
        <View key={k} style={{ flexDirection: "row", paddingVertical: 10, borderTopWidth: 1, borderTopColor: l.c.line }}>
          {r.map((t, i) => cell(t, i, false))}
        </View>
      ))}
      {foot ? <View style={{ flexDirection: "row", paddingVertical: 10, borderTopWidth: 2.5, borderTopColor: l.c.ink }}>{foot.map((t, i) => cell(t, i, true))}</View> : null}
    </View>
  );
}
