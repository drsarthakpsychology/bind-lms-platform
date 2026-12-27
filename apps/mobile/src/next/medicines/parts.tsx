import * as React from "react";
import { View } from "react-native";

import { Card, Icon, Lines, Room, Stack, T, useLook, useRoom, type IconName } from "@/next/kit";
import { font, radius } from "@/next/kit/tokens";
import type { MedDangerPart, MedTimeStep } from "@/practise/contract";
import type { tabletSizes } from "./plan";

/** Tablets and capsules drawn by their strength: twice the milligrams, twice the area. */
export function Tablets({ list }: { list: ReturnType<typeof tabletSizes> }) {
  const l = useLook();
  const { c } = l;
  const room = useRoom();
  if (!list.length) return null;
  const gap = 6;
  const max = list[list.length - 1]!.mg;
  const part = list.map((t) => Math.sqrt(t.mg / max));
  // As large as the row allows, never larger than in the model.
  const big = Math.min(86, (Math.min(room, 420) - gap * (list.length - 1)) / part.reduce((a, b) => a + Math.max(b, 0.3), 0));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap }} accessible accessibilityRole="image" accessibilityLabel={`Drawn by strength: ${list.map((t) => t.label).join(", ")} milligrams`}>
      {list.map((t, i) => {
        const side = Math.max(9, part[i]! * big);
        const size = Math.min(side * 0.54, (side * 1.5) / t.label.length);
        const inside = size >= 13;
        return (
          <View key={t.label} style={{ alignItems: "center", gap: 3, minWidth: inside ? side : Math.max(side, t.label.length * 8) }}>
            {inside ? null : <T style={{ fontFamily: font.number, fontSize: 15, lineHeight: 17, color: c.word }}>{t.label}</T>}
            <View style={{ width: side, height: side, borderRadius: Math.min(7, side * 0.2), backgroundColor: c.blue, alignItems: "center", justifyContent: "center" }}>{inside ? <T style={{ fontFamily: font.number, fontSize: size, lineHeight: Math.round(size * 1.1), color: "#ffffff" }}>{t.label}</T> : null}</View>
          </View>
        );
      })}
    </View>
  );
}

/** A part of the long page: a large title and its things. */
export function Part({ title, children, onAt, gap = 12 }: { title: string; children?: React.ReactNode; onAt?: (y: number) => void; gap?: number }) {
  return (
    <View style={{ paddingTop: 36, gap }} onLayout={onAt ? (e) => onAt(e.nativeEvent.layout.y) : undefined}>
      <PartTitle>{title}</PartTitle>
      {children}
    </View>
  );
}

/** The title of a part, large enough to be found while the page runs past. */
function PartTitle({ children }: { children: string }) {
  const l = useLook();
  const size = Math.min(l.grow(14, 0.95), l.width * 0.085);
  return (
    <T v="h2" style={{ fontSize: size, lineHeight: Math.round(size * 1.08), marginBottom: 4 }}>
      {children}
    </T>
  );
}
/** Large words with a line between them. */
export function BigLines({ items, first }: { items: string[]; first?: boolean }) {
  const l = useLook();
  const brick = React.useContext(Brick);
  const size = brick ? l.grow(8, 0.8) : l.grow(8, 0.95);
  return (
    <View>
      {items.map((x, i) => (
        <View key={x} style={{ paddingVertical: 9, borderTopWidth: i || first ? 1 : 0, borderTopColor: brick ? "rgba(255,255,255,0.3)" : l.c.line }}>
          <T style={{ fontFamily: brick ? font.bold : font.title, fontSize: size, lineHeight: Math.round(size * 1.24), letterSpacing: -size * 0.015, color: brick ? "#ffffff" : l.c.ink }}>{x}</T>
        </View>
      ))}
    </View>
  );
}
const Brick = React.createContext(false);

/**
 * What can harm, by how fast to act. The brick block holds the serious effects and when to go to hospital;
 * the other two are paler. Nothing here moves.
 */
export function Serious({ title, effects, danger, plain = [] }: { title: string; effects: string[]; danger: MedDangerPart[]; plain?: string[] }) {
  const l = useLook();
  const { c } = l;
  const now = danger.filter((p) => p.key === "now");
  const rest = danger.filter((p) => p.key !== "now");
  const look: Record<string, { back: string; icon: IconName; tone: "careful" | "word" }> = { sameDay: { back: c.amberbg, icon: "phone", tone: "careful" }, slow: { back: c.card, icon: "eye", tone: "word" } };
  const room = useRoom();
  return (
    <Stack gap={10}>
      <Brick.Provider value>
        <Card tone="serious">
          <PartTitle>{title}</PartTitle>
          {effects.length ? <BigLines items={effects} first /> : null}
          {now.map((p) => (
            <View key={p.key} style={{ marginTop: effects.length ? 14 : 0, gap: 6 }}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                <Icon name="warn" tone="white" />
                <T v="h3" flex>
                  {p.title}
                </T>
              </View>
              <Lines items={p.points} />
            </View>
          ))}
          {plain.length ? <Lines items={plain} /> : null}
        </Card>
      </Brick.Provider>
      {rest.map((p) => {
        const k = look[p.key] ?? look.slow!;
        return (
          <View key={p.key} style={{ backgroundColor: k.back, borderRadius: radius, padding: 16, gap: 4 }}>
            <Room width={room - 32}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                <Icon name={k.icon} tone={k.tone} />
                <T v="h3" flex>
                  {p.title}
                </T>
              </View>
              <Lines items={p.points} />
            </Room>
          </View>
        );
      })}
    </Stack>
  );
}

/** How long it takes: a line down the page with a block for each time. */
export function TimeSteps({ steps }: { steps: MedTimeStep[] }) {
  const { c, fit } = useLook();
  return (
    <View>
      {steps.map((s, i) => {
        const end = i === steps.length - 1;
        return (
          <View key={s.when} style={{ flexDirection: "row", gap: fit === "tight" ? 12 : 16 }}>
            <View style={{ width: 18, alignItems: "center" }}>
              <View style={{ width: 18, height: 18, borderRadius: 5, marginTop: 3, backgroundColor: c.blue }} />
              {end ? null : <View style={{ flex: 1, width: 4, backgroundColor: c.rest }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: end ? 0 : 18, gap: 2 }}>
              <T v="h3">{s.when}</T>
              <T v="read">{s.what}</T>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** How wide a word is in the display face, in parts of its size. */
const widthOf = (w: string) => [...w].reduce((n, ch) => n + (/[MWmw]/.test(ch) ? 0.88 : /[A-Z]/.test(ch) ? 0.66 : /[iljtfr().]/.test(ch) ? 0.34 : 0.56) - 0.05, 0);
/** A long word must stay whole: the name of a medicine takes the size its longest word allows. */
export function DrugName({ children }: { children: string }) {
  const room = useRoom();
  const long = Math.max(2, ...children.split(/[\s-]+/).map(widthOf));
  const size = Math.min(120, room * 0.25, (room * 0.955) / long);
  return (
    <T v="display" accessibilityRole="header" testID="drug-name" style={{ fontSize: size, lineHeight: Math.round(size * 1.02), marginLeft: -size * 0.03 }}>
      {children}
    </T>
  );
}
