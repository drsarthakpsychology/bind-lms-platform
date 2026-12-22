import { CircleAlert, ClipboardCheck, Phone } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { T } from "@/ds";
import type { MedDangerPart, MedTimeStep } from "@/practise/contract";
import { layout, space, useTheme } from "@/theme";
import { Bullets } from "./kit";

/** Parts a medicine page and a family page share (the website's src/components/meds/parts.tsx). */

const ICON = { now: CircleAlert, sameDay: Phone, slow: ClipboardCheck };

/** Danger signs by how fast to act. Only "go to hospital now" is red. Nothing here moves. */
export function DangerSigns({ parts }: { parts: MedDangerPart[] }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }} testID="med-danger">
      {parts.map((p) => {
        const now = p.key === "now";
        const Icon = ICON[p.key] ?? ClipboardCheck;
        return (
          <View key={p.key} testID={`danger-${p.key}`} style={{ gap: space[3], padding: space[4], borderRadius: layout.radiusLg, backgroundColor: now ? c.alertBg : p.key === "slow" ? c.card : "transparent", borderWidth: p.key === "sameDay" ? 1.5 : 0, borderColor: c.ink }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space[2] }}>
              <View style={{ marginTop: 3 }}>
                <Icon size={20} color={now ? c.alertFg : c.ink} />
              </View>
              <T v={now ? "h2" : "h3"} tone={now ? "alert" : "ink"} accessibilityRole="header" style={{ flex: 1 }}>
                {p.title}
              </T>
            </View>
            <Bullets items={p.points} tone={now ? "alert" : undefined} />
          </View>
        );
      })}
    </View>
  );
}

/** Side effects first, then benefit: a short line of steps. */
export function Steps({ steps }: { steps: MedTimeStep[] }) {
  const c = useTheme();
  return (
    <View testID="med-steps">
      {steps.map((s, i) => (
        <View key={s.when} style={{ flexDirection: "row", gap: space[3] }}>
          <View style={{ width: 14, alignItems: "center" }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 6, backgroundColor: c.link }} />
            {i < steps.length - 1 ? <View style={{ flex: 1, width: 2, backgroundColor: c.hairline }} /> : null}
          </View>
          <View style={{ flex: 1, minWidth: 0, paddingBottom: i < steps.length - 1 ? space[4] : 0 }}>
            <T v="bodyStrong">{s.when}</T>
            <T tone="muted">{s.what}</T>
          </View>
        </View>
      ))}
    </View>
  );
}
