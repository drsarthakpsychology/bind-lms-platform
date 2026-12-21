import { ChevronLeft, ChevronRight, X } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press, presets, Swap } from "@/motion";
import { space, useTheme } from "@/theme";
import { addSpan, awayDates, awayItems, AWAY_WORDS, bandAt, calMonths, countWords, removeMark, spanAt, spanWords, toggleDay, type AwayDraft, type AwayItem, type AwayMode, type CalWords } from "./away-cal";

/**
 * Dates you cannot come: the one calendar students mark days away on.
 *
 * A two-option switch above it: "One day at a time" (tap a day, tap again to
 * undo, as many separate days as needed) or "Several days in a row" (tap the
 * first day, then the last, and the whole stretch is marked as one band).
 * Both kinds mix freely. Only the dates in `open` can be tapped (OPD days the
 * admin set); Sundays and other days are greyed. One month at a time with
 * arrows. Under it, the list of what is marked (each with a remove button)
 * and a count.
 *
 * `limit`: the most OPD days that can be marked in all (a stretch counts each
 * OPD day in it); a change past it is refused with a plain line.
 *
 * Reused for Ask for leave: `words` swaps the help lines, `summary` replaces
 * the count line, `itemNote` adds a small line under each picked day or stretch.
 *
 * One month at a time: arrows, or a sideways swipe on the days, move between
 * months (never a long list of months to scroll).
 *
 * Motion: Press feedback on every day (select haptic), the band and marks fade
 * in on the state curve (180ms), months swap sideways with `Swap`. Reduce
 * Motion: everything lands in place.
 */

const HEAD = ["M", "T", "W", "T", "F", "S", "S"];
const CELL_H = 48;
const DOT = 40;

let keyN = 0;
const newKey = () => `new:${Date.now().toString(36)}${(keyN++).toString(36)}`;

export function AwayCalendar({ open, value, onChange, today, limit, onLimit, disabled, words = AWAY_WORDS, summary, itemNote, testID = "away-cal" }: { open: string[]; value: AwayDraft; onChange: (next: AwayDraft) => void; today: string; limit?: number; onLimit?: () => void; disabled?: boolean; words?: CalWords; summary?: React.ReactNode; itemNote?: (item: AwayItem) => string | null; testID?: string }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const can = React.useMemo(() => new Set(open), [open]);
  const months = React.useMemo(() => (open.length ? calMonths(open[0]!, open[open.length - 1]!) : []), [open]);
  const [mode, setMode] = React.useState<AwayMode>("day");
  const [first, setFirst] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [page, setPage] = React.useState({ i: 0, dir: 0 as -1 | 0 | 1 });
  const mi = Math.min(page.i, Math.max(0, months.length - 1));
  const month = months[mi];

  const commit = (next: AwayDraft) => {
    if (limit !== undefined && awayDates(next, open).length > limit) {
      haptic.warn();
      // The screen says it in its own words when it listens; otherwise the calendar does.
      if (onLimit) {
        setNote(null);
        onLimit();
      } else setNote(AWAY_WORDS.limit(limit));
      return false;
    }
    setNote(null);
    onChange(next);
    return true;
  };
  const tap = (d: string) => {
    if (mode === "day") {
      const r = toggleDay(value, d);
      if (r.inSpan) return setNote(words.inSpan(spanWords(r.inSpan.from, r.inSpan.to)));
      commit(r.draft);
      return;
    }
    if (!first) {
      setNote(null);
      return setFirst(d);
    }
    const r = addSpan(value, first, d, newKey());
    setFirst(null);
    if (r.clash) {
      haptic.warn();
      return setNote(AWAY_WORDS.clash(spanWords(r.clash.from, r.clash.to)));
    }
    commit(r.draft);
  };
  const pickMode = (m: AwayMode) => {
    setMode(m);
    setFirst(null);
    setNote(null);
  };
  const go = (step: -1 | 1) => setPage((p) => {
    const at = Math.min(p.i, Math.max(0, months.length - 1));
    return { i: Math.max(0, Math.min(months.length - 1, at + step)), dir: step };
  });
  // A sideways swipe on the days moves a month (left: next, right: previous); taps and up-down scrolls pass through.
  const swipe = usePanGesture({
    enabled: months.length > 1,
    activeOffsetX: [-20, 20],
    failOffsetY: [-12, 12],
    onDeactivate: (e) => {
      "worklet";
      if (Math.abs(e.translationX) < 40 && Math.abs(e.velocityX) < 400) return;
      scheduleOnRN(go, e.translationX < 0 ? 1 : -1);
    },
  });

  if (!month) {
    return (
      <T v="small" tone="muted" testID={`${testID}-none`}>
        {words.none}
      </T>
    );
  }
  const items = awayItems(value).filter((it) => it.span || can.has(it.from));
  const count = awayDates(value, open).length;
  const help = mode === "span" ? (first ? words.spanLast : words.spanFirst) : words.help;

  return (
    <View style={{ gap: space[3] }} testID={testID}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: "row", borderRadius: 14, borderWidth: 1.5, borderColor: c.cardLine, padding: 3, gap: 3 }} testID={`${testID}-mode`}>
        {(["day", "span"] as const).map((m) => {
          const on = mode === m;
          return (
            <Press
              key={m}
              testID={`${testID}-mode-${m}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, checked: on, disabled }}
              disabled={disabled}
              feel="select"
              scale={0.97}
              onPress={() => pickMode(m)}
              style={{ flex: 1 }}
              innerStyle={{ minHeight: 44, borderRadius: 11, alignItems: "center", justifyContent: "center", paddingHorizontal: space[2], backgroundColor: on ? c.ink : "transparent" }}
            >
              <T v="small" center style={{ color: on ? c.bg : c.ink, fontWeight: "600" }}>
                {m === "day" ? AWAY_WORDS.modeDay : AWAY_WORDS.modeSpan}
              </T>
            </Press>
          );
        })}
      </View>
      <T v="small" tone="muted" accessibilityLiveRegion="polite" testID={`${testID}-help`}>
        {help}
      </T>

      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <Arrow dir={-1} show={months.length > 1} disabled={mi === 0} onPress={() => go(-1)} testID={`${testID}-prev`} />
        <T v="bodyStrong" center accessibilityRole="header" style={{ flex: 1 }} testID={`${testID}-month`}>
          {month.title}
        </T>
        <Arrow dir={1} show={months.length > 1} disabled={mi >= months.length - 1} onPress={() => go(1)} testID={`${testID}-next`} />
      </View>

      <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {HEAD.map((h, i) => (
          <T key={i} v="caption" tone="faint" center style={{ flex: 1 }}>
            {h}
          </T>
        ))}
      </View>

      <GestureDetector gesture={swipe}>
      <View collapsable={false}>
      <Swap k={month.key} dir={page.dir}>
        <View testID={`${testID}-days`}>
          {month.weeks.map((w, wi) => (
            <View key={wi} style={{ flexDirection: "row" }}>
              {w.map((d, col) => {
                if (!d) return <View key={col} style={{ flex: 1, height: CELL_H }} />;
                const band = bandAt(value, d);
                const span = band ? spanAt(value, d) : null;
                const single = value.days.includes(d);
                const isFirst = first === d;
                const tappable = can.has(d) && !disabled;
                const end = band === "start" || band === "end" || band === "one";
                const dark = single || end;
                const isToday = d === today;
                const bandColor = span?.status === "pending" ? c.tint : c.selected;
                const num = Number(d.slice(8));
                const inner = (
                  <>
                    {band && band !== "one" ? (
                      <Animated.View
                        entering={reduce ? undefined : presets.fadeState()}
                        pointerEvents="none"
                        testID={`${testID}-band-${d}`}
                        style={{
                          position: "absolute",
                          top: (CELL_H - DOT) / 2,
                          bottom: (CELL_H - DOT) / 2,
                          left: band === "start" ? "50%" : 0,
                          right: band === "end" ? "50%" : 0,
                          backgroundColor: bandColor,
                          borderTopLeftRadius: col === 0 && band !== "start" ? DOT / 2 : 0,
                          borderBottomLeftRadius: col === 0 && band !== "start" ? DOT / 2 : 0,
                          borderTopRightRadius: col === 6 && band !== "end" ? DOT / 2 : 0,
                          borderBottomRightRadius: col === 6 && band !== "end" ? DOT / 2 : 0,
                        }}
                      />
                    ) : null}
                    <View
                      style={{
                        width: DOT,
                        maxWidth: "100%",
                        height: DOT,
                        borderRadius: DOT / 2,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: isFirst ? c.lime : dark ? c.ink : "transparent",
                        borderWidth: tappable && !dark && !band && !isFirst ? 1.5 : isToday && !dark ? 1.5 : 0,
                        borderColor: isToday && !dark ? c.accent : c.cardLine,
                      }}
                    >
                      <T v="small" num tone={!tappable && !band && !single ? "faint" : undefined} style={dark || isFirst ? { color: isFirst ? c.onLime : c.bg, fontWeight: "700" } : band ? { fontWeight: "600" } : undefined}>
                        {num}
                      </T>
                    </View>
                  </>
                );
                if (!can.has(d))
                  return (
                    <View key={d} style={{ flex: 1, height: CELL_H, alignItems: "center", justifyContent: "center", opacity: band ? 1 : 0.55 }} importantForAccessibility="no" accessibilityElementsHidden testID={`${testID}-off-${d}`}>
                      {inner}
                    </View>
                  );
                const marked = single || !!band;
                return (
                  <Press
                    key={d}
                    testID={`${testID}-${d}`}
                    accessibilityRole="checkbox"
                    accessibilityLabel={`${spanWords(d, d)}${isToday ? `, ${AWAY_WORDS.today}` : ""}, ${marked ? words.marked : words.unmarked}`}
                    accessibilityState={{ checked: marked, disabled: !tappable }}
                    disabled={!tappable}
                    feel="select"
                    scale={0.9}
                    onPress={() => tap(d)}
                    style={{ flex: 1, height: CELL_H }}
                    innerStyle={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                  >
                    {inner}
                  </Press>
                );
              })}
            </View>
          ))}
        </View>
      </Swap>
      </View>
      </GestureDetector>

      {note ? (
        <T v="small" tone="alert" accessibilityRole="alert" testID={`${testID}-note`}>
          {note}
        </T>
      ) : null}

      {summary === undefined ? (
        <T v="bodyStrong" num testID={`${testID}-count`}>
          {countWords(count)}
        </T>
      ) : (
        summary
      )}
      {items.length ? (
        <View style={{ gap: space[1] }} testID={`${testID}-list`}>
          {items.map((it) => (
            <Animated.View key={it.key} entering={reduce ? undefined : presets.fadeState()} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 48, borderBottomWidth: 1, borderBottomColor: c.hairline }} testID={`${testID}-item-${it.key}`}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <T v="body" num>
                  {it.words}
                </T>
                {itemNote?.(it) ? (
                  <T v="small" tone="muted" num testID={`${testID}-item-${it.key}-note`}>
                    {itemNote(it)}
                  </T>
                ) : null}
                {it.status === "pending" || it.status === "declined" ? (
                  <T v="small" tone={it.status === "declined" ? "alert" : "muted"} testID={`${testID}-item-${it.key}-state`}>
                    {it.status === "declined" ? AWAY_WORDS.declined : AWAY_WORDS.pending}
                  </T>
                ) : null}
              </View>
              {it.removable && !disabled ? (
                <Press
                  testID={`${testID}-remove-${it.key}`}
                  accessibilityRole="button"
                  accessibilityLabel={AWAY_WORDS.remove(it.words)}
                  feel="tap"
                  scale={0.9}
                  onPress={() => {
                    setNote(null);
                    onChange(removeMark(value, it.key));
                  }}
                  innerStyle={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" }}
                >
                  <X size={20} color={c.ink} strokeWidth={2} />
                </Press>
              ) : null}
            </Animated.View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Arrow({ dir, show, disabled, onPress, testID }: { dir: -1 | 1; show: boolean; disabled: boolean; onPress: () => void; testID: string }) {
  const c = useTheme();
  if (!show) return <View style={{ width: 44, height: 44 }} />;
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <Press
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={dir < 0 ? AWAY_WORDS.prev : AWAY_WORDS.next}
      accessibilityState={{ disabled }}
      disabled={disabled}
      feel="tap"
      scale={0.9}
      onPress={onPress}
      innerStyle={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: c.cardLine, opacity: disabled ? 0.35 : 1 }}
    >
      <Icon size={22} color={c.ink} strokeWidth={2} />
    </Press>
  );
}
