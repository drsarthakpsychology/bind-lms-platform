import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { addDays } from "@/clinic/logic";
import { Calendar, dayWords, Empty, ErrorBox, Group, Notice, Screen, Skeleton, Stack, T, useLook } from "@/next/kit";
import { useDays, useToday } from "./data";
import { marksOf, plural, sayDay } from "./logic";
import { ThingRow } from "./parts";

const monthEnd = (first: string): string => addDays(`${addDays(first, 32).slice(0, 7)}-01`, -1);

/** My month: one calendar with its marks, the chosen day under it, then everything still to come this month. */
export function SchedulePage() {
  const today = useToday();
  const { day: asked } = useLocalSearchParams<{ day?: string }>();
  const start = typeof asked === "string" && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : today;
  const [month, setMonth] = React.useState(`${start.slice(0, 7)}-01`);
  const [day, setDay] = React.useState<string | null>(start);
  const to = monthEnd(month);
  const d = useDays(month, to);
  const { things } = d;
  const marks = React.useMemo(() => marksOf(things), [things]);
  const inMonth = !!day && day.startsWith(month.slice(0, 7));
  const mine = inMonth ? things.filter((t) => t.date === day) : [];
  const from = inMonth && day! > today ? day! : month > today ? addDays(month, -1) : today;
  const later = things.filter((t) => t.date > from && !(inMonth && t.date === day));
  const opd = things.filter((t) => t.kind === "opd" && !t.off).length;
  const ses = things.filter((t) => t.kind !== "opd" && !t.off).length;
  const say = d.ready ? (opd + ses ? [opd ? plural(opd, "OPD day") : "", ses ? plural(ses, "session") : ""].filter(Boolean).join(", ") : undefined) : " ";
  const failed = d.failed && !things.length ? <ErrorBox what="this month" error={d.failed.error} onRetry={d.refetch} /> : null;
  return (
    <Screen
      title="My month"
      under={say}
      back="/clinic"
      onRefresh={d.refetch}
      testID="clinic-schedule"
      aside={
        failed ?? (
          <Stack gap={8}>
            {!d.ready && !things.length ? <Skeleton n={4} /> : null}
            {later.length ? (
              <Group title={inMonth && day! > today ? "After that" : month > today ? "In this month" : "Still to come"}>
                {later.map((t) => (
                  <ThingRow key={t.id} t={t} today={today} day />
                ))}
              </Group>
            ) : d.ready && !mine.length && !things.length ? (
              <Empty title="Nothing in this month">OPD days and sessions show here as soon as Kavya has planned them.</Empty>
            ) : null}
          </Stack>
        )
      }
    >
      <Calendar
        key={start}
        value={day}
        onChange={setDay}
        marks={marks}
        start={month}
        onMonth={(first) => {
          setMonth(first);
          setDay(first.slice(0, 7) === today.slice(0, 7) ? today : null);
        }}
        testID="month"
      />
      <Legend />
      {inMonth && d.ready && things.length ? (
        <Group title={day === today ? "Today" : dayWords(day!)}>
          {d.notes[day!] ? <Notice>{d.notes[day!]!}</Notice> : null}
          {mine.length ? mine.map((t) => <ThingRow key={t.id} t={t} today={today} />) : <T tone="soft">{later[0] ? `Nothing. Next: ${later[0].title}, ${sayDay(later[0].date, today)}.` : "Nothing."}</T>}
        </Group>
      ) : null}
    </Screen>
  );
}

function Legend() {
  const { c } = useLook();
  const one = (full: boolean, word: string) => (
    <View key={word} style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
      <View style={{ width: 11, height: 11, borderRadius: 3, borderWidth: 2, borderColor: c.word, backgroundColor: full ? c.word : "transparent" }} />
      <T v="small">{word}</T>
    </View>
  );
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 18, paddingHorizontal: 2 }}>{[one(true, "OPD"), one(false, "Session")]}</View>;
}
