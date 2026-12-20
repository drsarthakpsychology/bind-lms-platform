import * as React from "react";
import { View } from "react-native";

import { Button, Field, Sheet, T } from "@/ds";
import { space } from "@/theme";
import { DateGrid } from "./date-grid";
import { addDays, weekdayOf } from "./logic";
import { rangeDays, rangeLine } from "./plan";

/** Every date from `from` for `n` days (the calendar a stretch is picked on). */
export const datesFrom = (from: string, n: number): string[] => Array.from({ length: Math.max(0, n) }, (_, i) => addDays(from, i));

/**
 * Where a tap leaves a stretch being picked: the first tap (or a tap after a
 * whole stretch) starts again; a tap before the first day moves the start;
 * a later tap sets the last day.
 */
export function nextSpan(span: { from: string | null; to: string | null }, d: string): { from: string | null; to: string | null } {
  if (!span.from || span.to) return { from: d, to: null };
  if (d < span.from) return { from: d, to: null };
  return { from: span.from, to: d };
}

/** Two stretches join when they overlap or touch: the next day, or only a Sunday between (the server's rule). */
export function joins(a: { from: string; to: string }, b: { from: string; to: string }): boolean {
  const near = (end: string, start: string) => start <= addDays(end, 1) || (start === addDays(end, 2) && weekdayOf(addDays(end, 1)) === "sun");
  return a.from <= b.to ? near(a.to, b.from) || b.from <= a.to : near(b.to, a.from);
}

/**
 * Pick a stretch of days away on a calendar: tap the first day, then the last.
 * `max`: the most that counts without the admin; a longer one is said to wait for them.
 */
export function RangeSheet({ open, title, first, last, start, end, max, others, busy, onClose, onSave, ask, testID = "range" }: {
  open: boolean;
  title: string;
  /** The first and last date that can be picked. */
  first: string;
  last: string;
  /** A stretch being changed. */
  start?: string | null;
  end?: string | null;
  max?: number;
  /** The student's other stretches and dates away: a new one that joins them may need the admin's OK. */
  others?: { from: string; to: string }[];
  busy?: boolean;
  onClose: () => void;
  onSave: (from: string, to: string, reason: string) => void;
  /** From the Leave screen: a reason is needed (up to reasonMax), and a stretch starting before editableFrom waits for the admin. */
  ask?: { editableFrom: string; reasonMax: number };
  testID?: string;
}) {
  const [span, setSpan] = React.useState<{ from: string | null; to: string | null }>({ from: start ?? null, to: end ?? null });
  const [reason, setReason] = React.useState("");
  const all = React.useMemo(() => (first && last >= first ? datesFrom(first, rangeDays(first, last)) : []), [first, last]);
  const picked = span.from ? datesFrom(span.from, span.to ? rangeDays(span.from, span.to) : 1) : [];
  const from = span.from;
  const to = span.to ?? span.from;
  const n = from && to ? rangeDays(from, to) : 0;
  const [needReason, setNeedReason] = React.useState(false);
  const save = () => {
    if (!from || !to) return;
    if (ask && reason.trim().length < 2) return setNeedReason(true);
    onSave(from, to, reason.trim());
  };
  return (
    <Sheet open={open} onClose={onClose} title={title} testID={testID}>
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted">
          {span.from && !span.to ? "Now tap the last day." : "Tap the first day, then the last day."}
        </T>
        {all.length ? (
          <DateGrid
            from={all[0]!}
            to={all[all.length - 1]!}
            open={all}
            picked={picked}
            onChange={(next) => {
              // The date tapped is the one that was added or taken away.
              const tapped = next.find((x) => !picked.includes(x)) ?? picked.find((x) => !next.includes(x));
              if (tapped) setSpan((s) => nextSpan(s, tapped));
            }}
            testID={`${testID}-grid`}
          />
        ) : null}
        {from && to ? (
          <T v="bodyStrong" testID={`${testID}-line`}>
            {rangeLine({ from, to })}
          </T>
        ) : null}
        {ask && from && from < ask.editableFrom ? (
          <T v="small" tone="muted" testID={`${testID}-soon`}>
            Starts soon, so the admin decides. It does not use a leave.
          </T>
        ) : max && n > max ? (
          <T v="small" tone="muted" testID={`${testID}-over`}>
            {`More than ${max} days in a row waits for the admin's OK.`}
          </T>
        ) : max && from && to && (others ?? []).some((o) => joins(o, { from, to })) ? (
          <T v="small" tone="muted" testID={`${testID}-joins`}>
            The admin may need to OK it if it joins other days away.
          </T>
        ) : null}
        <Field
          label={ask ? "Reason" : "Reason (optional)"}
          value={reason}
          onChangeText={(v) => {
            setReason(v);
            setNeedReason(false);
          }}
          maxLength={ask?.reasonMax ?? 300}
          area={!!ask}
          error={needReason ? "Write the reason, so the admin can decide." : null}
          testID={`${testID}-reason`}
        />
        <Button label={ask ? "Send request" : "Save"} busy={busy} needsServer disabled={!from} onPress={save} testID={`${testID}-save`} />
      </View>
    </Sheet>
  );
}
