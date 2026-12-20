import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { Label, T } from "@/ds";
import { space, useTheme } from "@/theme";
import { monthWeeks } from "./date-grid";
import { BATCH_NAME, dateLabel } from "./logic";
import { Line, StoneList } from "./ui";

/**
 * All my OPD days once the schedule is published (owner, 20 Dec 2026): a small
 * month calendar (Monday first), then the same days as a list. Read only, no
 * motion (nothing here changes on a tap).
 */
const HEAD = ["M", "T", "W", "T", "F", "S", "S"];

export type ScheduleDay = NonNullable<W.ClinicMyOpdPlan["schedule"]>[number];

export function WholeSchedule({ days, today, testID = "opd-whole" }: { days: readonly ScheduleDay[]; today: string; testID?: string }) {
  const c = useTheme();
  if (!days.length) return null;
  const byDate = new Map(days.map((d) => [d.date, d]));
  const months = monthWeeks(days[0]!.date, days[days.length - 1]!.date);
  return (
    <View style={{ gap: space[3] }} testID={testID}>
      <Label>All your OPD days</Label>
      {months.map((mo) => (
        <View key={mo.key} style={{ gap: space[1] }}>
          <T v="small" tone="muted" accessibilityRole="header">
            {mo.title}
          </T>
          <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {HEAD.map((h, i) => (
              <T key={i} v="caption" tone="faint" center style={{ flex: 1 }}>
                {h}
              </T>
            ))}
          </View>
          {mo.weeks.map((w, wi) => (
            <View key={wi} style={{ flexDirection: "row" }}>
              {w.map((d, i) => {
                if (!d) return <View key={i} style={{ flex: 1, aspectRatio: 1 }} />;
                const x = byDate.get(d);
                const past = Boolean(x && (x.done || d < today));
                return (
                  <View
                    key={d}
                    style={{ flex: 1, aspectRatio: 1, padding: 2 }}
                    accessible={Boolean(x)}
                    accessibilityLabel={x ? `${dateLabel(d, true)}, ${BATCH_NAME[x.batch].toLowerCase()}${x.done ? ", done" : ""}` : undefined}
                    importantForAccessibility={x ? "yes" : "no"}
                    testID={x ? `${testID}-${d}` : undefined}
                  >
                    <View style={{ flex: 1, borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: x ? 1.5 : 0, borderColor: c.ink, backgroundColor: x && !past ? c.ink : "transparent" }}>
                      <T v="small" num tone={x ? undefined : "faint"} style={x && !past ? { color: c.bg } : undefined}>
                        {Number(d.slice(8))}
                      </T>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      ))}
      <StoneList testID={`${testID}-list`}>
        {days.map((d) => (
          <Line key={`${d.date}-${d.batch}`}>
            <T v="bodyStrong" num style={{ flex: 1 }}>
              {dateLabel(d.date)}
            </T>
            <T v="small" tone="muted">
              {`${BATCH_NAME[d.batch]}${d.done ? ", done" : d.date < today ? ", over" : ""}`}
            </T>
          </Line>
        ))}
      </StoneList>
    </View>
  );
}
