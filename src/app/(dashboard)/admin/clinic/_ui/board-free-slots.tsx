"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { dayShort } from "@/components/clinic/format";
import type { ClinicOpdDayActionBody, ClinicOpdDayActionResult } from "@/lib/app-api/contract";
import { Block, Empty, Tag, btn } from "../../_v2/kit";
import type { ActionRes } from "./board-actions";
import { BATCH_WORD, SHIFT_LABEL, type OpdFreeSlot, type OpdFreeSlotsResult } from "./board-logic";
import { useDayChange } from "./board-student";

/**
 * Free OPD seats from tomorrow on: each session with seats left, and the
 * students who can fill it ranked by their preference fit (time of day first).
 * One tap adds the student to that session with the same day change the
 * student panel uses, then refreshes.
 */
export function BoardFreeSlots({ data, cohortId, version, write, dayAction }: { data: OpdFreeSlotsResult; cohortId: string; version: number; write: boolean; dayAction: (body: ClinicOpdDayActionBody) => Promise<ActionRes<ClinicOpdDayActionResult>> }) {
  const router = useRouter();
  const [ver, setVer] = React.useState(version);
  const [seen, setSeen] = React.useState(version);
  if (seen !== version) {
    setSeen(version);
    setVer(version);
  }
  const change = useDayChange({ cohortId, version: ver, setVersion: setVer, act: dayAction, onDone: () => router.refresh() });

  if (!data.slots.length) {
    return <Empty>No free OPD seats from tomorrow on. When a seat opens, the students who can fill it show here.</Empty>;
  }

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <Block title="Free seats" count={data.slots.reduce((n, s) => n + s.free, 0)}>
        <p className="type-small text-muted-foreground">Sessions from tomorrow on with seats still unused, and the students who can fill each one, best fit first.</p>
        <ol className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {data.slots.map((s) => (
            <Slot key={`${s.date}|${s.batch}`} slot={s} today={data.today} write={write} busy={change.busy} onAssign={(userId, name) => change.run({ action: "add", userId, date: s.date, batch: s.batch, name })} />
          ))}
        </ol>
      </Block>
      {change.confirm}
    </div>
  );
}

function Slot({ slot, today, write, busy, onAssign }: { slot: OpdFreeSlot; today: string; write: boolean; busy: boolean; onAssign: (userId: string, name: string | null) => void }) {
  const label = `${dayShort(slot.date)}${slot.date === today ? " (today)" : ""}, ${BATCH_WORD[slot.batch]}`;
  return (
    <li className="flex min-w-0 flex-col gap-2 py-3" data-testid="opd-free-slot">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-small font-semibold capitalize">{label}</span>
        <span className="type-small type-num text-muted-foreground">
          {slot.free} of {slot.seats} seats free
        </span>
      </div>
      {slot.eligible.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
          {slot.eligible.map((s) => (
            <li key={s.userId} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2" data-testid="opd-free-eligible">
              <span className="min-w-0">
                <span className="type-small font-semibold [overflow-wrap:anywhere]">{s.name ?? "Student"}</span>
                {s.roll ? <span className="type-small text-muted-foreground"> · {s.roll}</span> : null}
                {s.shift ? (
                  <Tag tone="quiet" className="ml-2 align-middle">
                    {SHIFT_LABEL[s.shift]}
                  </Tag>
                ) : null}
                <span className="block type-caption text-muted-foreground [overflow-wrap:anywhere]">{s.why}</span>
              </span>
              {write ? (
                <button type="button" className={btn.ink} disabled={busy} onClick={() => onAssign(s.userId, s.name)} data-testid="opd-free-assign">
                  Assign
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="type-small text-muted-foreground">No active student can take this slot right now.</p>
      )}
    </li>
  );
}
