import * as React from "react";

import { isOpdKind } from "@/clinic/logic";
import type { AdminSession } from "@/clinic/contract";
import { focusBatch } from "@/next/api/focus";
import { useSessionsOf } from "@/next/api/teaching";
import type { TodayData } from "@/next/api/today";
import { addDays, mondayOf, open, Row, Stack, T, timeWords, Week, type DayMark } from "@/next/kit";
import { whatOf } from "@/next/teaching/words";

const name = (s: AdminSession): string => {
  if (isOpdKind(s.kind)) return s.kind === "opd_evening" ? "OPD evening" : "OPD morning";
  const { what, topic } = whatOf(s);
  return topic ? `${what}: ${topic}` : what;
};
/** A filled dot is an OPD day, an empty one only has sessions. The day says it in words too. */
export function weekMarks(all: readonly AdminSession[]): Record<string, DayMark> {
  const out: Record<string, DayMark> = {};
  for (const s of all) {
    if (s.status === "cancelled") continue;
    const opd = isOpdKind(s.kind);
    const had = out[s.date];
    const both = had && (had.word !== (opd ? "OPD" : "session"));
    out[s.date] = { full: opd || !!had?.full, tone: "word", word: both ? "OPD and session" : opd ? "OPD" : "session" };
  }
  return out;
}

/** The week at a glance: any day, old or coming, shows its short list, and a row opens that day. */
export function WeekStrip({ d }: { d: TodayData }) {
  // The day he tapped last stays the day of the strip, also when its list is closed again.
  const [at, setAt] = React.useState<string | null>(null);
  const [shown, setShown] = React.useState(false);
  const day = shown ? at : null;
  const [near, setNear] = React.useState(() => mondayOf(d.today));
  // Long enough for the whole month, when the word on the left opens it.
  const { list: all, ready } = useSessionsOf(d.cohortId ? [d.cohortId] : d.batches.map((b) => b.id), near, addDays(near, 34));
  const marks = React.useMemo(() => weekMarks(all), [all]);
  const list = day ? all.filter((s) => s.date === day) : [];
  const go = (s: AdminSession) => {
    if (!isOpdKind(s.kind)) return open(`/admin/session/${s.id}`);
    focusBatch(s.cohortIds.find((c) => d.batches.some((b) => b.id === c)), d.batches.length);
    open(`/admin/opd?date=${s.date}&half=${s.kind === "opd_evening" ? "evening" : "morning"}`);
  };
  return (
    <Stack gap={8}>
      <Week value={at ?? d.today} marks={marks} onWeek={setNear} onChange={(x) => (setAt(x), setShown(x !== day))} testID="today-week" />
      {day && ready && !list.length ? <T tone="soft">Nothing on this day.</T> : null}
      {list.map((s) => (
        <Row key={s.id} icon={isOpdKind(s.kind) ? "clinic" : "people"} title={name(s)} sub={`${timeWords(s.start)} to ${timeWords(s.end)}${s.status === "cancelled" ? ". Cancelled" : ""}`} onPress={() => go(s)} testID={`week-${s.id}`} />
      ))}
    </Stack>
  );
}
