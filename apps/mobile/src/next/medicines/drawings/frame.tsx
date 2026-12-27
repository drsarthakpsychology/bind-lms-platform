import * as React from "react";
import { View } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";

import { safePath } from "@/lib/svg-safe";
import { Card, T, useLook, useRoom, type Words } from "@/next/kit";
import { font } from "@/next/kit/tokens";

/** Words from the server with **strong** and *slanted* parts. */
export function Rich({ children, v = "body", live }: { children: string; v?: Extract<Words, "body" | "read" | "small">; live?: boolean }) {
  const parts = children.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g).filter(Boolean);
  return (
    <T v={v} accessibilityLiveRegion={live ? "polite" : undefined}>
      {parts.map((p, i) =>
        p.startsWith("**") ? (
          <T key={i} v={v} style={{ fontFamily: v === "read" ? font.readBold : font.bold }}>
            {p.slice(2, -2)}
          </T>
        ) : p.startsWith("*") && p.length > 2 ? (
          <T key={i} v={v} style={{ fontFamily: v === "read" ? font.readItalic : font.text }}>
            {p.slice(1, -1)}
          </T>
        ) : (
          p
        ),
      )}
    </T>
  );
}

/** One drawing: its name, the picture, what can be changed, and what it says. */
export function Drawing({ title, children, caption, testID }: { title?: string | null; children?: React.ReactNode; caption?: string | null; testID?: string }) {
  return (
    <Card gap={14} testID={testID}>
      {title ? <T v="h3">{title}</T> : null}
      {children}
      {caption ? (
        <T v="small" tone="soft">
          {caption}
        </T>
      ) : null}
    </Card>
  );
}

/** The sheet a picture is drawn on. It takes the width it has; `w` and `h` are its own measure. */
export function Art({ w, h, label, children }: { w: number; h: number; label: string; children?: React.ReactNode }) {
  const room = useRoom();
  const wide = Math.min(room, 520);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignSelf: "center" }}>
      <Svg width={wide} height={(wide * h) / w} viewBox={`0 0 ${w} ${h}`}>
        {children}
      </Svg>
    </View>
  );
}
/** A word in a picture. It grows a little with large text; what must be read stands under the picture. */
export function W({ x, y, children, anchor = "start", colour, size = 14, plain }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end"; colour?: string; size?: number; plain?: boolean }) {
  const { c, scale } = useLook();
  return (
    <SvgText x={x} y={y} textAnchor={anchor} fontSize={size * Math.min(1.25, Math.max(1, scale))} fontFamily={plain ? font.medium : font.bold} fill={colour ?? c.ink}>
      {children}
    </SvgText>
  );
}
export function Line2({ d, colour, wide = 2.5, dash }: { d: string; colour: string; wide?: number; dash?: string }) {
  return <Path d={safePath(d)} stroke={colour} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} fill="none" />;
}
export const through = (pts: readonly (readonly [number, number])[]): string => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
