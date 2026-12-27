import * as React from "react";
import { View } from "react-native";

import { Card, Icon, Press, T, useLook, useRoom, type IconName } from "@/next/kit";
import { font } from "@/next/kit/tokens";

/** A door to a place of its own: a drawing, its name, one line. Two stand side by side. */
export function Door({ icon, title, sub, to, onPress, tone, testID }: { icon: IconName; title: string; sub: string; to?: string; onPress?: () => void; tone?: "good"; testID?: string }) {
  const l = useLook();
  const room = useRoom();
  const wide = room > 15 * l.rem;
  return (
    <Card to={to} onPress={onPress} label={`${title}. ${sub}`} testID={testID} style={{ flexGrow: 1 }} gap={0}>
      <View style={{ flexDirection: wide ? "row" : "column", alignItems: wide ? "center" : "flex-start", gap: wide ? 14 : Math.round(l.grow(10, 0.6)), flexGrow: 1 }}>
        <View style={{ width: l.grow(26, 1), height: l.grow(26, 1), borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: tone === "good" ? l.c.leafbg : l.c.tint }}>
          <Icon name={icon} tone={tone ?? "word"} />
        </View>
        <View style={{ gap: 1, flexShrink: 1 }}>
          <T v="h3">{title}</T>
          <T v="small">{sub}</T>
        </View>
      </View>
    </Card>
  );
}

/** One number with its word, for two or three beside each other. */
export function Fig({ value, word, tone }: { value: string; word: string; tone?: "word" }) {
  return (
    <View accessible accessibilityLabel={`${value} ${word}`} style={{ gap: 1 }}>
      <T v="num" tone={tone}>
        {value}
      </T>
      <T v="small">{word}</T>
    </View>
  );
}

/** A line that fills, with its words beside it. */
export function Bar({ title, sub, part, tone }: { title: string; sub: string; part: number; tone?: "good" | "careful" }) {
  const { c } = useLook();
  const colour = tone === "good" ? c.leaf : tone === "careful" ? c.amber : c.blue;
  return (
    <View accessible accessibilityLabel={`${title}: ${sub}`} style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 }}>
        <T v="bold" style={{ flexShrink: 1 }}>
          {title}
        </T>
        <T v="small">{sub}</T>
      </View>
      <View style={{ height: 10, borderRadius: 3, backgroundColor: c.rest, overflow: "hidden" }}>
        <View style={{ height: 10, borderRadius: 3, width: `${Math.max(0, Math.min(100, part * 100))}%`, backgroundColor: colour }} />
      </View>
    </View>
  );
}

/** One of a few short words: a feeling, a time. Wraps to the next line by itself. */
export function Words<K extends string>({ items, on, onChange, label, testID, off }: { items: { id: K; title: string }[]; on: K | null; onChange: (id: K) => void; label: string; testID?: string; off?: boolean }) {
  const { c } = useLook();
  const room = useRoom();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }} testID={testID}>
      {items.map((x) => {
        const mine = on === x.id;
        return (
          <Press key={x.id} off={off} onPress={() => onChange(x.id)} role="radio" label={x.title} state={{ checked: mine }} testID={testID ? `${testID}-${x.id}` : undefined} style={{ minHeight: 48, maxWidth: room, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6, justifyContent: "center", backgroundColor: mine ? c.blue : c.card, boxShadow: c.shadow }}>
            <T style={{ fontFamily: font.bold, color: mine ? "#ffffff" : c.ink }}>{x.title}</T>
          </Press>
        );
      })}
    </View>
  );
}

/** A question that opens its answer under it. */
export function Answer({ q, children, testID }: { q: string; children: string; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Card pad={false} gap={0}>
      <Press onPress={() => setOpen(!open)} label={q} state={{ expanded: open }} testID={testID} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 16 }}>
        <T v="bold" flex>
          {q}
        </T>
        <Icon name="down" tone="word" size="small" turn={open ? 180 : 0} />
      </Press>
      {open ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16 }} accessibilityLiveRegion="polite">
          <T>{children}</T>
        </View>
      ) : null}
    </Card>
  );
}
