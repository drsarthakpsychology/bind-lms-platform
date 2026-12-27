import * as React from "react";
import Svg, { ClipPath, Defs, G, Image as SvgImage, Path } from "react-native-svg";
import { View } from "react-native";

import { ICONS } from "./icons.gen";
import { useGround, useLook, type Look } from "./look";
import { toneOf, type Tone } from "./text";

export type IconName = keyof typeof ICONS;
export const iconNames = Object.keys(ICONS) as IconName[];
export type IconSize = "small" | "normal" | "large" | "bar" | "top";

/** Icons grow a little with the words. Those in the tab bar and the title row never do. */
export function iconSize(size: IconSize, l: Look): number {
  return Math.round(size === "bar" ? 24 : size === "top" ? 26 : size === "small" ? l.grow(14, 0.375) : size === "large" ? l.grow(22, 0.6) : l.grow(16, 0.5));
}

/** One marker drawing. It stands beside a word; alone it needs a `label`. */
export const Icon = React.memo(function Icon({ name, size = "normal", tone, colour, label, turn }: { name: IconName; size?: IconSize; tone?: Tone; colour?: string; label?: string; /** Degrees. */ turn?: number }) {
  const l = useLook();
  const ground = useGround();
  const px = iconSize(size, l);
  const fill = colour ?? (tone ? toneOf(tone, l) : ground !== "page" ? "#ffffff" : l.c.ink);
  return (
    <View accessible={!!label} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} aria-hidden={!label} importantForAccessibility={label ? "yes" : "no"} style={[{ width: px, height: px, flexShrink: 0 }, turn ? { transform: [{ rotate: `${turn}deg` }] } : null]}>
      <Svg width={px} height={px} viewBox="0 0 24 24">
        <Path d={ICONS[name]} fill={fill} />
      </Svg>
    </View>
  );
});

export type Pose = "hello" | "think" | "win" | "rest";
/** Soch, the brain in headphones, cut from paper: a white backing, small shadows under every piece, a little grain. */
export const Soch = React.memo(function Soch({ pose = "hello", width = 130 }: { pose?: Pose; width?: number }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  // Loaded only where Soch is drawn.
  const { SOCH } = require("./soch.gen") as typeof import("./soch.gen");
  const { dx, pieces } = SOCH[pose];
  const all = React.useMemo(() => pieces.filter((p) => p[3]).map((p) => p[0]).join(""), [pieces]);
  return (
    <View importantForAccessibility="no-hide-descendants" aria-hidden pointerEvents="none" style={{ width, height: width }}>
      <Svg width={width} height={width} viewBox="0 0 200 200">
        <Defs>
          <ClipPath id={`c${id}`}>
            <Path d={all} />
          </ClipPath>
        </Defs>
        <G x={dx} strokeLinejoin="round">
          {[7, 5, 3].map((w, i) => (
            <Path key={w} d={all} transform={`translate(0 ${2 + i * 0.6})`} fill="#080b1c" stroke="#080b1c" strokeWidth={5 + w} opacity={0.06} />
          ))}
          <Path d={all} fill="#fbfaf5" stroke="#fbfaf5" strokeWidth={7} />
          {pieces.map(([d, fill, lift, , rim], i) => (
            <React.Fragment key={i}>
              {lift ? <Path d={d} transform={`translate(0 ${lift})`} fill="#080b1c" stroke="#080b1c" strokeWidth={2.6 * lift + rim * 2} opacity={0.09} /> : null}
              {lift ? <Path d={d} transform={`translate(0 ${lift * 0.7})`} fill="#080b1c" stroke="#080b1c" strokeWidth={0.9 * lift + rim * 2} opacity={0.17} /> : null}
              {rim ? <Path d={d} fill="#fbfaf5" stroke="#fbfaf5" strokeWidth={rim * 2} /> : null}
              <Path d={d} fill={fill} />
            </React.Fragment>
          ))}
          <SvgImage href={require("../../../assets/next/grain-soch.png")} width={200} height={200} preserveAspectRatio="xMidYMid slice" clipPath={`url(#c${id})`} />
        </G>
      </Svg>
    </View>
  );
});
