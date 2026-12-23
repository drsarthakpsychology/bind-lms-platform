import { useQueries } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Hospital } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { go } from "@/api/prefetch";
import { clinicQo } from "@/clinic/api";
import type { ClinicSession, ClinicWeek, OpdPage } from "@/clinic/contract";
import { monthWeeks } from "@/clinic/date-grid";
import { addDays, dateLabel, inIndia, isOpdKind, mondayOf, rangeLabel, relDay } from "@/clinic/logic";
import { SessionSheet } from "@/clinic/session-sheet";
import { Line, SessionLine2, StoneList } from "@/clinic/ui";
import { IconButton, T } from "@/ds";
import { Press, springs, Swap } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";

/**
 * My month: every OPD day (a blue day) and every class (a dot under the day),
 * one month at a time. A sideways swipe follows the finger and turns the
 * month; the arrows do the same. A tap on a day shows that day under it.
 */
const HEAD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type DayMark = { opd: { start: string; end: string } | null; classes: ClinicSession[]; note: string | null };

/** What is on each day, from the weeks and from my OPD days (which reach further than the weeks loaded so far). */
export function monthMarks(weeks: readonly (ClinicWeek | undefined)[], opd: OpdPage | undefined): Map<string, DayMark> {
  const out = new Map<string, DayMark>();
  const at = (d: string) => {
    let x = out.get(d);
    if (!x) out.set(d, (x = { opd: null, classes: [], note: null }));
    return x;
  };
  for (const w of weeks) {
    if (!w) continue;
    for (const d of w.days) {
      // OPD has its own mark; it is never listed as a class.
      const classes = d.sessions.filter((s) => !isOpdKind(s.kind));
      if (classes.length || d.note) Object.assign(at(d.date), { classes, note: d.note });
    }
    for (const o of w.opdDays) at(o.date).opd = { start: o.start, end: o.end };
  }
  // A day on approved leave is not a day to come.
  for (const v of opd?.visits ?? []) if (v.status !== "leave") at(v.date).opd ??= { start: v.start, end: v.end };
  return out;
}

/** "2026-12" and n months on. */
export function monthPlus(month: string, n: number): string {
  const [y = 2000, m = 1] = month.split("-").map(Number);
  const i = y * 12 + (m - 1) + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
}

/** The Mondays of the weeks a month touches. */
export function mondaysOf(month: string): string[] {
  const last = addDays(`${monthPlus(month, 1)}-01`, -1);
  const out: string[] = [];
  for (let d = mondayOf(`${month}-01`); d <= last; d = addDays(d, 7)) out.push(d);
  return out;
}

/** Far enough to turn the month: a quarter of the way, or a flick. */
const TURN_PX = 70;
const TURN_V = 500;

export function MonthCard({ today, opd }: { today: string; opd: OpdPage | undefined }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const [month, setMonth] = React.useState(today.slice(0, 7));
  const [day, setDay] = React.useState(today);
  const [dir, setDir] = React.useState<-1 | 0 | 1>(0);
  const [open, setOpen] = React.useState<ClinicSession | null>(null);
  const weeks = useQueries({ queries: mondaysOf(month).map((m) => ({ ...clinicQo.week(m), staleTime: 5 * 60_000 })) });
  const marks = monthMarks(weeks.map((q) => q.data), opd);
  const grid = monthWeeks(`${month}-01`, `${month}-01`)[0]!;
  const loading = weeks.some((q) => q.isPending && q.fetchStatus === "fetching");
  const missing = !loading && weeks.some((q) => q.data === undefined);

  const turn = React.useCallback(
    (n: 1 | -1) => {
      const next = monthPlus(month, n);
      setMonth(next);
      setDir(n);
      setDay(next === today.slice(0, 7) ? today : `${next}-01`);
    },
    [month, today],
  );
  const x = useSharedValue(0);
  const pan = usePanGesture({
    activeOffsetX: [-16, 16],
    failOffsetY: [-12, 12],
    onUpdate: (e) => {
      "worklet";
      x.value = e.translationX * 0.5;
    },
    onDeactivate: (e) => {
      "worklet";
      const far = Math.abs(e.translationX) > TURN_PX || Math.abs(e.velocityX) > TURN_V;
      if (far) scheduleOnRN(turn, e.translationX < 0 ? 1 : -1);
    },
    onFinalize: () => {
      "worklet";
      x.value = reduce ? 0 : withSpring(0, springs.snappy);
    },
  });
  const follow = useAnimatedStyle(() => ({ transform: [{ translateX: reduce ? 0 : x.value }] }));

  const cell = (d: string | null, i: number) => {
    if (!d) return <View key={i} style={{ flex: 1, flexBasis: 0, padding: 2 }} />;
    const m = marks.get(d);
    const on = d === day;
    const opdDay = !!m?.opd;
    const past = d < today;
    const classes = (m?.classes ?? []).filter((s) => s.status !== "cancelled").length;
    const fg = opdDay && !past ? c.onBrand : past ? c.muted : c.ink;
    return (
      <Press
        key={d}
        testID={`month-${d}`}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${dateLabel(d, true)}${d === today ? ", today" : ""}${opdDay ? ", your OPD day" : ""}${classes ? `, ${classes} ${classes === 1 ? "class" : "classes"}` : ""}`}
        onPress={() => {
          setDir(0);
          setDay(d);
        }}
        feel="select"
        scale={0.9}
        style={{ flex: 1, flexBasis: 0, padding: 2 }}
        innerStyle={{ minHeight: 46, borderRadius: layout.radius, alignItems: "center", justifyContent: "center", gap: 2, borderWidth: 2, borderColor: on ? c.ink : "transparent", backgroundColor: opdDay && !past ? c.brand : opdDay ? c.hairline : "transparent" }}
      >
        <T num maxFontSizeMultiplier={1.2} style={{ fontFamily: d === today ? fonts.display : opdDay ? fonts.bold : fonts.medium, fontSize: 16, lineHeight: 20, color: fg, textDecorationLine: d === today ? "underline" : "none" }}>
          {Number(d.slice(8))}
        </T>
        <View style={{ height: 5, width: 5, borderRadius: 3, backgroundColor: classes ? fg : "transparent" }} />
      </Press>
    );
  };

  const now = marks.get(day);
  const rel = relDay(day, today);
  return (
    <View testID="clinic-month" style={{ gap: space[4] }}>
      <View style={{ borderRadius: layout.radiusLg, backgroundColor: c.card, padding: space[3], gap: space[2], overflow: "hidden" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <IconButton label="Month before" onPress={() => turn(-1)} testID="month-prev">
            <ChevronLeft size={22} color={c.ink} />
          </IconButton>
          <T v="h3" accessibilityRole="header" accessibilityLiveRegion="polite" testID="month-title">
            {grid.title}
          </T>
          <IconButton label="Month after" onPress={() => turn(1)} testID="month-next">
            <ChevronRight size={22} color={c.ink} />
          </IconButton>
        </View>
        <GestureDetector gesture={pan}>
          <Animated.View style={follow}>
            <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              {HEAD.map((h) => (
                <T key={h} v="caption" tone="muted" center maxFontSizeMultiplier={1.1} style={{ flex: 1 }}>
                  {h}
                </T>
              ))}
            </View>
            <Swap k={month} dir={dir}>
              {grid.weeks.map((w, i) => (
                <View key={i} style={{ flexDirection: "row" }}>
                  {w.map(cell)}
                </View>
              ))}
            </Swap>
          </Animated.View>
        </GestureDetector>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[4], paddingHorizontal: space[1] }}>
          <Key box label="OPD" />
          <Key label="Class" />
          {missing ? (
            <T v="caption" tone="muted" testID="month-missing">
              Some classes show when you are online.
            </T>
          ) : null}
        </View>
      </View>
      <View style={{ gap: space[2] }} testID="month-day">
        <T v="h3" accessibilityRole="header" accessibilityLiveRegion="polite">
          {rel === dateLabel(day) ? dateLabel(day, true) : `${rel}, ${dateLabel(day)}`}
        </T>
        {now?.note ? <T v="small">{now.note}</T> : null}
        {now?.opd || now?.classes.length ? (
          <StoneList>
            {now.opd ? (
              <Line testID="month-opd" onPress={() => go("/clinic/opd")} label={`Your OPD day, ${inIndia(rangeLabel(now.opd.start, now.opd.end))}. The admin marks you`}>
                <Hospital size={20} color={c.accent} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="bodyStrong">Your OPD day</T>
                  <T v="small" tone="muted" num>
                    {`${inIndia(rangeLabel(now.opd.start, now.opd.end))}. The admin marks you.`}
                  </T>
                </View>
                <ChevronRight size={18} color={c.muted} />
              </Line>
            ) : null}
            {now.classes.map((s) => (
              <SessionLine2 key={s.id} s={s} testID={`month-s-${s.id}`} onPress={() => setOpen(s)} />
            ))}
          </StoneList>
        ) : (
          <T v="small" tone="muted" testID="month-nothing">
            {loading ? "Loading this day" : "Nothing on this day."}
          </T>
        )}
      </View>
      <SessionSheet s={open} onClose={() => setOpen(null)} today={today} />
    </View>
  );
}

/** What a blue day and a dot mean. */
function Key({ box, label }: { box?: boolean; label: string }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={box ? { width: 14, height: 14, borderRadius: 4, backgroundColor: c.brand } : { width: 6, height: 6, borderRadius: 3, backgroundColor: c.ink }} />
      <T v="caption" tone="muted">
        {label}
      </T>
    </View>
  );
}
