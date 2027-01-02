import * as React from "react";

import { useAllDays, useOverview } from "@/next/api/opd";
import type { ClinicOpdDayRow } from "@/api/contract";
import { Badge, Empty, Group, Load, Options, Row, Screen, T, Week, type BadgeTone, type DayMark } from "@/next/kit";
import { Face } from "./parts";
import { HALF, short, span } from "./words";

const TONE: Record<ClinicOpdDayRow["people"][number]["kind"], BadgeTone> = { coming: "plain", reached: "word", came: "good", absent: "problem", leave: "plain", moved: "plain", cancelled: "plain", open: "careful" };

/** The OPD days of a batch that ended or is hidden. Only to look at: the batch he works with stays the same everywhere. */
export function OlderBatches() {
  const o = useOverview();
  const [batch, setBatch] = React.useState<{ id: string; name: string } | null>(null);
  const list = o.data?.older ?? [];
  const one = batch ?? (list.length === 1 ? list[0]! : null);
  const q = useAllDays(one?.id ?? null);
  return (
    <Screen title={one?.name ?? "Older batches"} over={one && list.length > 1 ? "Choose another" : undefined} onOver={one && list.length > 1 ? () => setBatch(null) : undefined} back="/admin/opd" onRefresh={() => (one ? q.refetch() : o.refetch())} testID="page-older">
      {one ? (
        <Load key={one.id} q={q} skeleton="rows" n={5} what="these OPD days">
          {(days) => <Days days={days} />}
        </Load>
      ) : (
        <Load q={o} skeleton="rows" n={3} what="the older batches">
          {() => (list.length ? <Options items={list.map((b) => ({ title: b.name, icon: "people" as const, onPress: () => setBatch(b), testID: `older-${b.id}` }))} /> : <Empty title="No older batches">A batch that ended stands here.</Empty>)}
        </Load>
      )}
    </Screen>
  );
}

function Days({ days }: { days: ClinicOpdDayRow[] }) {
  // It opens on the last OPD day.
  const [date, setDate] = React.useState(days[days.length - 1]?.date ?? "");
  const marks = React.useMemo(() => {
    const out: Record<string, DayMark> = {};
    for (const d of days) if (!d.cancelled || !out[d.date]) out[d.date] = { full: true, word: d.cancelled ? "cancelled" : "OPD", tone: d.cancelled ? "problem" : "word" };
    return out;
  }, [days]);
  if (!date) return <Empty title="No OPD days">This batch had none.</Empty>;
  const here = days.filter((d) => d.date === date);
  return (
    <>
      <T tone="soft">You can look, not change.</T>
      <Week value={date} onChange={setDate} marks={marks} testID="older-week" />
      {here.length ? (
        here.map((d) => (
          <Group key={d.batch} title={`${HALF[d.batch]}, ${span(d)}${d.cancelled ? ". Cancelled" : ""}`}>
            {d.people.length ? (
              d.people.map((p) => (
                <Row key={p.userId} lead={<Face name={p.name ?? "Student"} />} title={p.name ?? "Student"} sub={p.line ?? undefined} end={<Badge tone={TONE[p.kind] ?? "plain"}>{p.word}</Badge>} label={[p.name ?? "Student", p.word, p.line].filter(Boolean).join(", ")} to={`/admin/student/${p.userId}`} testID={`older-${p.userId}`} />
              ))
            ) : (
              <T tone="soft">Nobody was on it.</T>
            )}
          </Group>
        ))
      ) : (
        <T tone="soft">{`No OPD on ${short(date)}.`}</T>
      )}
    </>
  );
}
