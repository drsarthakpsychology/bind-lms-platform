import * as React from "react";

import { addDays, dayWords, Panel, Row, T, timeWords, todayIn } from "@/next/kit";
import { putOffTalk } from "./waits";
import type { Talk } from "./talks";
import { clockOf, dayIn } from "./when";

/** The same three times as Later on Today. */
export function laterTimes(now: number): { id: string; title: string; at: string }[] {
  const today = todayIn(now);
  const at = (day: string, t: string) => new Date(`${day}T${t}:00+05:30`);
  const evening = at(today, "18:00");
  return [
    { id: "hour", title: "In 1 hour", at: new Date(now + 3_600_000).toISOString() },
    ...(evening.getTime() > now ? [{ id: "evening", title: "This evening", at: evening.toISOString() }] : []),
    { id: "tomorrow", title: "Tomorrow", at: at(addDays(today, 1), "11:00").toISOString() },
  ];
}
/** "Back at 6 pm", "Back tomorrow at 11 am". */
export const backWords = (iso: string, now = Date.now()): string => {
  const day = dayIn(iso);
  return `Back ${day === todayIn(now) ? "" : day === addDays(todayIn(now), 1) ? "tomorrow " : `${dayWords(day, true)} `}at ${timeWords(clockOf(iso))}`;
};

export function PutOffPanel({ t, onClose, onDone }: { t: Talk | null; onClose: () => void; onDone?: () => void }) {
  const [last, setLast] = React.useState<{ t: Talk; now: number } | null>(null);
  // eslint-disable-next-line react-hooks/purity -- the clock is read once, when the panel opens
  if (t && t !== last?.t) setLast({ t, now: Date.now() });
  if (!last) return null;
  return (
    <Panel open={!!t} onClose={onClose} title="Bring it back" testID="talk-later">
      {laterTimes(last.now).map((x) => (
        <Row
          key={x.id}
          icon={x.id === "tomorrow" ? "calendar" : x.id === "evening" ? "night" : "clock"}
          title={x.title}
          sub={timeWords(clockOf(x.at))}
          onPress={() => {
            onClose();
            putOffTalk(last.t, x.at, backWords(x.at, last.now));
            onDone?.();
          }}
          testID={`talk-later-${x.id}`}
        />
      ))}
      <T v="small">Nobody sees a change. When they write again it comes back at once.</T>
    </Panel>
  );
}
