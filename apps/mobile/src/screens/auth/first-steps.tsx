import * as React from "react";
import { View } from "react-native";

import { T } from "@/ds";
import { space, useTheme } from "@/theme";

/** The first sign-in, in order (the website's components/first-steps). Each covers the app until it is done. */
export const FIRST_STEPS = ["Your details", "Your photo", "Your OPD days"] as const;

/** One line over all three, so nobody wonders how many are left. `opd` false: a student with no OPD has only the first two. */
export function FirstSteps({ now, opd = true }: { now: 1 | 2 | 3; opd?: boolean }) {
  const c = useTheme();
  const steps = opd ? FIRST_STEPS : FIRST_STEPS.slice(0, 2);
  return (
    <View accessible accessibilityLabel={`${now} of ${steps.length}: ${steps[now - 1]}`} testID="first-steps" style={{ gap: space[2] }}>
      <T v="small" num>
        {`${now} of ${steps.length}`}
      </T>
      <View style={{ flexDirection: "row", gap: space[2] }}>
        {steps.map((s, i) => (
          <View key={s} style={{ flex: 1, minWidth: 0, gap: space[1] }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: i + 1 <= now ? c.link : c.hairline }} />
            <T v="caption" tone={i + 1 === now ? undefined : "muted"}>
              {s}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}
