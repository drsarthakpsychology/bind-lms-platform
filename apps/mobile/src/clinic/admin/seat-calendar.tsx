/**
 * A month of OPD days with how many students come in the morning and evening:
 * tap a day to open it. Used to put a student on a day and to move one, so no
 * list of days ever stops short. Days with no OPD cannot be tapped.
 */
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { IconButton, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { addMonths, monthGrid, monthLabel, monthOf } from "../calendar";
import { dateLabel } from "../logic";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"] as const;
export type CalSeat = { date: string; batch: W.ClinicBatch; count: number };

export function SeatCalendar({ sessions, date, today, onPick, dim, testID = "opd-cal" }: { sessions: readonly CalSeat[]; date: string | null; today: string; onPick: (d: string) => void; /** Why a day is not for the picked student (still tappable: another student may come). */ dim?: (d: string) => string | null; testID?: string }) {
  const c = useTheme();
  const byDay = React.useMemo(() => {
    const m = new Map<string, CalSeat[]>();
    for (const s of sessions) m.set(s.date, [...(m.get(s.date) ?? []), s].sort((a, b) => (a.batch === b.batch ? 0 : a.batch === "morning" ? -1 : 1)));
    return m;
  }, [sessions]);
  const days = [...byDay.keys()].sort();
  const [month, setMonth] = React.useState(() => monthOf(date ?? days[0] ?? today));
  const from = monthOf(days[0] ?? today);
  const to = monthOf(days[days.length - 1] ?? today);
  const step = (n: number) => {
    const next = addMonths(month, n);
    if (next < from || next > to) return;
    haptic.select();
    setMonth(next);
  };
  return (
    <View style={{ gap: space[2] }} testID={testID}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <IconButton label={`Month before, ${monthLabel(addMonths(month, -1))}`} onPress={() => step(-1)} testID={`${testID}-prev`}>
          <ChevronLeft size={22} color={month <= from ? c.faint : c.ink} />
        </IconButton>
        <T v="bodyStrong" num center style={{ flex: 1 }} accessibilityRole="header" accessibilityLiveRegion="polite" testID={`${testID}-title`}>
          {monthLabel(month)}
        </T>
        <IconButton label={`Month after, ${monthLabel(addMonths(month, 1))}`} onPress={() => step(1)} testID={`${testID}-next`}>
          <ChevronRight size={22} color={month >= to ? c.faint : c.ink} />
        </IconButton>
      </View>
      <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {WEEK.map((w, i) => (
          <T key={i} v="caption" tone="muted" center style={{ flex: 1 }}>
            {w}
          </T>
        ))}
      </View>
      {monthGrid(month).weeks.map((w) => (
        <View key={w[0]} style={{ flexDirection: "row" }}>
          {w.map((d) => {
            const here = monthOf(d) === month ? byDay.get(d) : undefined;
            if (!here)
              return (
                <View key={d} style={{ flex: 1, minHeight: layout.target + 14, alignItems: "center", paddingTop: space[1] }}>
                  <T v="small" num tone="faint">
                    {monthOf(d) === month ? String(Number(d.slice(8))) : ""}
                  </T>
                </View>
              );
            const why = dim?.(d) ?? null;
            const on = d === date;
            return (
              <Press
                key={d}
                testID={`${testID}-${d}`}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${dateLabel(d, true)}: ${here.map((s) => `${s.batch} ${s.count || "nobody"}`).join(", ")}${why ? `. ${why}` : ""}`}
                onPress={() => {
                  haptic.select();
                  onPick(d);
                }}
                scale={0.94}
                style={{ flex: 1 }}
                innerStyle={{ minHeight: layout.target + 14, alignItems: "center", paddingVertical: space[1], borderRadius: 10, borderWidth: 1.5, borderColor: on ? c.link : "transparent", backgroundColor: on ? c.pill : "transparent", opacity: why || d < today ? 0.55 : 1 }}
              >
                <T v="bodyStrong" num style={d === today ? { color: c.link, textDecorationLine: "underline" } : undefined}>
                  {String(Number(d.slice(8)))}
                </T>
                {here.map((s) => (
                  <T key={s.batch} v="caption" num style={{ color: s.count || d < today ? c.muted : c.link }}>
                    {`${s.batch === "morning" ? "M" : "E"} ${s.count}`}
                  </T>
                ))}
              </Press>
            );
          })}
        </View>
      ))}
      <T v="caption" tone="muted">
        M is morning, E is evening, with how many students come. Blue: nobody yet.
      </T>
    </View>
  );
}
