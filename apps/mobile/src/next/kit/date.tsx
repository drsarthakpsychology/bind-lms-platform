import { timeWords } from "@/lib/times";
import * as React from "react";
import { View } from "react-native";

import { haptic } from "@/lib/haptics";
import { Button } from "./button";
import { lifted } from "./card";
import { Icon } from "./icon";
import { Opener } from "./form";
import { useLook, useRoom } from "./look";
import { Round } from "./page";
import { Panel } from "./panel";
import { T } from "./text";
import { font, radius } from "./tokens";
import { Press } from "./touch";

/* Days are words, "2026-12-29", and times are words, "17:00", both in India time. They are counted in UTC here,
   so the phone's own zone never moves a day. */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const at = (d: string) => new Date(`${d}T00:00:00Z`);
/** No page may fall over a date it cannot read: it says nothing instead. */
const iso = (t: Date) => (Number.isNaN(t.getTime()) ? "" : t.toISOString().slice(0, 10));
export const addDays = (d: string, n: number): string => iso(new Date(at(d).getTime() + n * 86_400_000));
/** Today in India. */
export const todayIn = (now = Date.now()): string => iso(new Date(now + 330 * 60_000));
export const mondayOf = (d: string): string => addDays(d, -((at(d).getUTCDay() + 6) % 7));
/** "Tuesday 29 December", or short "Tue 29 Dec". The year only when it is not this one. */
export function dayWords(d: string, short = false, today = todayIn()): string {
  const t = at(d);
  if (Number.isNaN(t.getTime())) return "";
  const w = DAYS[t.getUTCDay()]!;
  const m = MONTHS[t.getUTCMonth()]!;
  const year = d.slice(0, 4) === today.slice(0, 4) || Math.abs(t.getTime() - at(today).getTime()) < 120 * 86_400_000 ? "" : ` ${d.slice(0, 4)}`;
  return `${short ? w.slice(0, 3) : w} ${t.getUTCDate()} ${short ? m.slice(0, 3) : m}${year}`;
}
/** "5 pm", "5:30 pm". */
export { timeWords };

export type DayMark = { word?: string; /** A filled mark: something is planned. An empty one: a place is free. */ full?: boolean; tone?: "word" | "good" | "careful" | "problem"; /** A very short thing on the day itself: how many places are free. */ small?: string };
type DayProps = { why?: boolean; d: string; on: boolean; today: boolean; can: boolean; mark?: DayMark; onPress: () => void; name?: boolean; faint?: boolean };
function Day({ why, d, on, today, can, mark, onPress, name, faint }: DayProps) {
  const l = useLook();
  const { c } = l;
  const t = at(d);
  const colour = on ? "#ffffff" : !can || faint ? c.soft : c.ink;
  const dot = on ? "#ffffff" : { word: c.word, good: c.leaf, careful: c.amber, problem: c.brickword }[mark?.tone ?? "word"];
  return (
    <Press
      onPress={onPress}
      off={!can && !why}
      label={`${dayWords(d)}${today ? ", today" : ""}${mark?.word ? `, ${mark.word}` : ""}`}
      state={{ selected: on, disabled: !can }}
      testID={`day-${d}`}
      style={{ minWidth: 0, minHeight: name ? 64 : 46, borderRadius: 6, alignItems: "center", justifyContent: "center", gap: 2, opacity: can ? (faint ? 0.6 : 1) : 0.38, backgroundColor: on ? c.blue : "transparent", borderWidth: 2, borderColor: today && !on ? c.word : "transparent" }}
    >
      {name ? <T style={{ fontFamily: font.narrow, fontSize: 13, lineHeight: 16, color: on ? "#ffffff" : c.soft }}>{DAYS[t.getUTCDay()]!.slice(0, 3)}</T> : null}
      <T style={{ fontFamily: font.bold, fontSize: Math.min(20, l.grow(11, 0.36)), lineHeight: 22, color: colour }}>{String(t.getUTCDate())}</T>
      {mark?.small ? <T style={{ position: "absolute", right: 5, top: 2, fontFamily: font.narrowBold, fontSize: 12, lineHeight: 14, color: dot }}>{mark.small}</T> : null}
      <View style={{ position: "absolute", bottom: 3, display: mark && !mark.small ? "flex" : "none", width: 7, height: 7, borderRadius: 2, backgroundColor: mark?.full ? dot : "transparent", borderWidth: mark && !mark.full ? 1.5 : 0, borderColor: dot }} />
    </Press>
  );
}

export type CalendarProps = {
  /** One day, or with `many` a list of days. */
  value: string | string[] | null;
  onChange: (value: string & string[]) => void;
  many?: boolean;
  possible?: (d: string) => boolean;
  marks?: Record<string, DayMark>;
  from?: string;
  to?: string;
  /** The month shown first. */
  start?: string;
  onMonth?: (first: string) => void;
  /** Why a faded day cannot be chosen: "Full". Shown under the month when it is pressed. */
  onFaded?: (d: string) => string | null;
  testID?: string;
};
/** The one calendar of the app. Days that can be chosen are bright, the others faded. */
export function Calendar({ value, onChange, many, possible, marks, from, to, start, onMonth, onFaded, testID }: CalendarProps) {
  const l = useLook();
  const { c } = l;
  const today = todayIn();
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const [month, setMonth] = React.useState((start ?? list[0] ?? today).slice(0, 7));
  const first = `${month}-01`;
  const lead = mondayOf(first);
  const [y, m] = month.split("-").map(Number) as [number, number];
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const weeks = Math.ceil((((at(first).getUTCDay() + 6) % 7) + count) / 7);
  const turn = (by: number) => {
    const next = iso(new Date(Date.UTC(y, m - 1 + by, 1))).slice(0, 7);
    setMonth(next);
    onMonth?.(`${next}-01`);
  };
  const can = (d: string) => (!from || d >= from) && (!to || d <= to) && (possible?.(d) ?? true);
  const [why, setWhy] = React.useState<string | null>(null);
  const pick = (d: string) => {
    if (!can(d)) return setWhy(onFaded?.(d) ?? null);
    setWhy(null);
    haptic.select();
    if (many) (onChange as (v: string[]) => void)(list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort());
    else (onChange as (v: string) => void)(d);
  };
  return (
    <View testID={testID} style={[{ backgroundColor: c.card, borderRadius: radius, padding: 8, gap: 2 }, lifted(l)]}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Round icon="back" label="Month before" onPress={() => turn(-1)} off={!!from && first <= from} testID="month-before" />
        <T v="h3" center flex accessibilityLiveRegion="polite">
          {`${MONTHS[m - 1]} ${y}`}
        </T>
        <Round icon="back" turn={180} label="Next month" onPress={() => turn(1)} off={!!to && addDays(first, count) > to} testID="month-next" />
      </View>
      <View style={{ flexDirection: "row" }} aria-hidden importantForAccessibility="no-hide-descendants">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => (
          <T key={w} center flex style={{ fontFamily: font.narrow, fontSize: 13, lineHeight: 18, color: c.soft }}>
            {w}
          </T>
        ))}
      </View>
      {Array.from({ length: weeks }, (_, w) => (
        <View key={w} style={{ flexDirection: "row", gap: 2 }}>
          {Array.from({ length: 7 }, (_v, i) => {
            const d = addDays(lead, w * 7 + i);
            return (
              <View key={d} style={{ flex: 1 }}>
                {d.startsWith(month) ? <Day why={!!onFaded} d={d} on={list.includes(d)} today={d === today} can={can(d)} mark={marks?.[d]} onPress={() => pick(d)} /> : null}
              </View>
            );
          })}
        </View>
      ))}
      {why ? (
        <T v="lead" tone="soft" accessibilityLiveRegion="polite" style={{ padding: 8 }}>
          {why}
        </T>
      ) : null}
    </View>
  );
}

/** Six days in a row, Monday to Saturday. The word on the right opens the whole month. */
/** The week shows Monday to Saturday, so on a Sunday the days that matter are the ones ahead. */
const weekOf = (d: string): string => mondayOf(mondayOf(d) === addDays(d, -6) ? addDays(d, 1) : d);
export function Week({ value, onChange, marks, onWeek, possible, testID }: { value: string; onChange: (d: string) => void; marks?: Record<string, DayMark>; onWeek?: (monday: string) => void; possible?: (d: string) => boolean; testID?: string }) {
  const l = useLook();
  const { c } = l;
  const today = todayIn();
  const [month, setMonth] = React.useState(false);
  const [monday, setMonday] = React.useState(weekOf(value));
  const [seen, setSeen] = React.useState(value);
  // Another day was chosen from outside: show its week.
  if (seen !== value) {
    setSeen(value);
    setMonday(weekOf(value));
  }
  const turn = (by: number) => {
    const next = addDays(monday, by * 7);
    setMonday(next);
    onWeek?.(next);
  };
  const pick = (d: string) => {
    haptic.select();
    onChange(d);
  };
  // The days on screen are the ones to read: the month that opens, and the week when it closes again.
  const flip = () => {
    setMonth(!month);
    onWeek?.(month ? monday : `${value.slice(0, 7)}-01`);
  };
  const last = addDays(monday, 5);
  const words = monday.slice(5, 7) === last.slice(5, 7) ? MONTHS[+monday.slice(5, 7) - 1]! : `${MONTHS[+monday.slice(5, 7) - 1]!.slice(0, 3)} to ${MONTHS[+last.slice(5, 7) - 1]!.slice(0, 3)}`;
  return (
    <View testID={testID} style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Press onPress={flip} label={month ? "Show one week" : `${words}. Show the month`} testID="week-month" style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 10 }}>
          <T v="bold">{words}</T>
          <Icon name={month ? "up" : "down"} size="small" tone="word" />
        </Press>
        <View style={{ flex: 1 }} />
        {month ? null : (
          <>
            <Round icon="back" label="Week before" onPress={() => turn(-1)} testID="week-before" />
            <Round icon="back" turn={180} label="Next week" onPress={() => turn(1)} testID="week-next" />
          </>
        )}
      </View>
      {month ? (
        <Calendar
          value={value}
          marks={marks}
          possible={possible}
          onMonth={onWeek}
          onChange={(d) => {
            onChange(d);
            setMonth(false);
          }}
        />
      ) : (
        <View style={[{ flexDirection: "row", gap: 2, backgroundColor: c.card, borderRadius: radius, padding: 4 }, lifted(l)]}>
          {Array.from({ length: 6 }, (_, i) => {
            const d = addDays(monday, i);
            return (
              <View key={d} style={{ flex: 1 }}>
                <Day d={d} name on={d === value} today={d === today} can={possible?.(d) ?? true} mark={marks?.[d]} onPress={() => pick(d)} />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** A date in a form. */
export function DateField({ label, value, onChange, possible, from, to, empty = "Choose a day", error, testID, off }: { label: string; value: string | null; onChange: (d: string) => void; possible?: (d: string) => boolean; from?: string; to?: string; empty?: string; error?: string | null; testID?: string; off?: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Opener label={label} words={value ? dayWords(value) : null} empty={empty} icon="calendar" onPress={() => setOpen(true)} error={error} testID={testID} off={off} />
      <Panel open={open} onClose={() => setOpen(false)} title={label}>
        <Calendar
          value={value}
          possible={possible}
          from={from}
          to={to}
          onChange={(d) => {
            onChange(d);
            setOpen(false);
          }}
        />
      </Panel>
    </>
  );
}

/** The hours and minutes as blocks to press. Nothing to turn, nothing to type. */
export function TimePicker({ value, onChange, from = 7, to = 21, step = 15 }: { value: string | null; onChange: (t: string) => void; from?: number; to?: number; step?: 5 | 10 | 15 | 30 }) {
  const l = useLook();
  const { c } = l;
  const room = useRoom();
  const [h, m] = value ? (value.split(":").map(Number) as [number, number]) : [null, null];
  const block = (key: string, words: string, small: string | null, on: boolean, press: () => void, cols: number) => (
    <Press
      key={key}
      onPress={() => {
        haptic.select();
        press();
      }}
      role="radio"
      label={small ? `${words} ${small}` : `${words} minutes`}
      state={{ checked: on }}
      testID={`time-${key}`}
      style={{ width: (room - 6 * (cols - 1)) / cols - 0.5, minHeight: 52, borderRadius: radius, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.blue : c.card, ...(on ? null : lifted(l)) }}
    >
      <T v="num" style={{ color: on ? "#ffffff" : c.ink, fontSize: Math.min(30, l.grow(16, 0.5)), lineHeight: 32 }}>
        {words}
      </T>
      {small ? <T style={{ fontFamily: font.narrow, fontSize: 13, lineHeight: 15, color: on ? "#ffffff" : c.soft }}>{small}</T> : null}
    </Press>
  );
  const pad = (n: number) => String(n).padStart(2, "0");
  const cols = l.fit === "tight" ? 3 : 5;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel="Hour">
        {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((x) => block(`h${x}`, String(x % 12 || 12), x < 12 ? "am" : "pm", x === h, () => onChange(`${pad(x)}:${pad(m ?? 0)}`), cols))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel="Minutes">
        {Array.from({ length: 60 / step }, (_, i) => i * step).map((x) => block(`m${x}`, `:${pad(x)}`, null, x === m, () => onChange(`${pad(h ?? from)}:${pad(x)}`), Math.min(4, 60 / step)))}
      </View>
    </View>
  );
}
/** A time in a form. */
export function TimeField({ label, value, onChange, from, to, step, empty = "Choose a time", error, testID, off }: { label: string; value: string | null; onChange: (t: string) => void; from?: number; to?: number; step?: 5 | 10 | 15 | 30; empty?: string; error?: string | null; testID?: string; off?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [now, setNow] = React.useState(value);
  return (
    <>
      <Opener
        label={label}
        words={value ? timeWords(value) : null}
        empty={empty}
        icon="clock"
        onPress={() => {
          setNow(value);
          setOpen(true);
        }}
        error={error}
        testID={testID}
        off={off}
      />
      <Panel
        open={open}
        onClose={() => setOpen(false)}
        title={now ? `${label} ${timeWords(now)}` : label}
        foot={
          <Button
            off={now ? false : "Choose an hour"}
            testID="time-done"
            onPress={() => {
              if (now) onChange(now);
              setOpen(false);
            }}
          >
            {now ? `Set ${timeWords(now)}` : "Set"}
          </Button>
        }
      >
        <TimePicker value={now} onChange={setNow} from={from} to={to} step={step} />
      </Panel>
    </>
  );
}
