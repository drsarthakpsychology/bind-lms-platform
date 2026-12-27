import * as React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Icon, T, useLook, useRoom } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import type { Road as RoadData, Stop } from "./journey";

/**
 * The road on the blue card: first day, every case, the certificate. It turns at the end of each row like a real
 * one. What is behind you is a full line with stamps on it, what is ahead is dashed. The words beside it say the
 * same, so a screen reader hears one sentence instead of ten circles.
 */
export function Road({ road }: { road: RoadData }) {
  const l = useLook();
  const room = useRoom();
  const n = road.stops.length;
  const s = Math.round(l.grow(26, 0.9));
  const most = Math.max(2, Math.floor((room + 12) / (s + 12)));
  // As few rows as fit, and no lonely last stop.
  let cols = Math.min(most, n);
  if (n > most) {
    const rows = Math.ceil(n / most);
    cols = Math.max(2, Math.ceil(n / rows));
  }
  const rows = Math.ceil(n / cols);
  const step = cols > 1 ? (room - s) / (cols - 1) : 0;
  const high = s + 20;
  const at = (i: number): [number, number] => {
    const r = Math.floor(i / cols);
    const k = i % cols;
    return [s / 2 + (r % 2 ? cols - 1 - k : k) * step, s / 2 + 3 + r * high];
  };
  const line = (from: number, to: number): string => {
    let d = "";
    for (let i = from; i < to; i++) {
      const [x, y] = at(i);
      const [x2, y2] = at(i + 1);
      if (i === from) d += `M${x} ${y}`;
      // At the end of a row the road swings around; between two stops it wavers a little, as a hand draws.
      if (y !== y2) {
        const out = x > room / 2 ? Math.min(14, s * 0.4) : -Math.min(14, s * 0.4);
        d += `C${x + out} ${y + high * 0.25} ${x + out} ${y2 - high * 0.25} ${x2} ${y2}`;
      } else d += `Q${(x + x2) / 2} ${y + (i % 2 ? 4 : -4)} ${x2} ${y2}`;
    }
    return d;
  };
  const here = Math.max(0, road.stops.reduce((m, p, i) => (p.state === "done" ? i : m), 0));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${road.done} of ${road.of} cases done${road.certificate ? ", certificate received" : ", then the certificate"}`} style={{ height: rows * high - 14, marginVertical: 4 }}>
      <Svg width={room} height={rows * high} style={{ position: "absolute", overflow: "visible" }}>
        <Path d={line(here, n - 1)} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" />
        <Path d={line(0, here)} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
      </Svg>
      {road.stops.map((p, i) => {
        const [x, y] = at(i);
        return (
          <View key={p.id} style={{ position: "absolute", left: x - s / 2, top: y - s / 2 }}>
            <Spot stop={p} size={s} />
          </View>
        );
      })}
    </View>
  );
}

function Spot({ stop, size }: { stop: Stop; size: number }) {
  const { c } = useLook();
  const { state, kind, n } = stop;
  const full = state === "done";
  const tilt = full ? ((n * 37) % 17) - 8 : 0;
  const word = full ? "#1f35e0" : "#ffffff";
  const cert = kind === "certificate";
  return (
    <View style={{ width: size, height: size, borderRadius: cert ? 7 : size / 2, transform: [{ rotate: `${tilt}deg` }], alignItems: "center", justifyContent: "center", backgroundColor: full ? "#ffffff" : c.blue, borderWidth: full ? 0 : state === "next" ? 3 : 2, borderStyle: state === "todo" || state === "sent" ? "dashed" : "solid", borderColor: state === "todo" ? "rgba(255,255,255,0.6)" : "#ffffff" }}>
      {full ? <View style={{ position: "absolute", top: 2.5, left: 2.5, right: 2.5, bottom: 2.5, borderRadius: cert ? 5 : size, borderWidth: 1.5, borderColor: "#1f35e0" }} /> : null}
      {kind === "case" ? (
        <T style={{ fontFamily: font.stamp, fontSize: size * 0.42, lineHeight: size * 0.5, color: word }}>{String(n)}</T>
      ) : (
        <Icon name={cert ? "certificate" : "sun"} colour={word} size="small" />
      )}
    </View>
  );
}
