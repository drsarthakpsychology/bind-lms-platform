"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { labelClass, primaryButton, quietButton } from "@/components/ds/parts";
import type { ClinicMyOpdExtras } from "@/lib/app-api/contract";
import type { ClinicBatch } from "@/lib/clinic/types";
import { dayLong } from "./format";
import type { Res } from "./result";

const BATCH: Record<ClinicBatch, string> = { morning: "Morning", evening: "Evening" };

/**
 * The student's "Extra days" block: the open extra day offers, their dates and
 * room, and a simple "I'm interested" toggle. Only the admin writes the actual
 * day; an allocated extra day shows "Extra" in the schedule.
 */
export function OpdExtras({ data, save }: { data: ClinicMyOpdExtras; save: (extraId: string, interested: boolean) => Promise<Res<ClinicMyOpdExtras>> }) {
  const router = useRouter();
  if (!data.ready || !data.opportunities.length) return null;
  return (
    <section className="flex min-w-0 flex-col gap-2" aria-label="Extra days">
      <h2 className={labelClass}>Extra days</h2>
      <p className="type-small text-muted-foreground">Volunteer days the admin offers on top of your schedule. Say you are interested and the admin places you.</p>
      <div className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {data.opportunities.map((o) => (
          <Extra key={o.id} extra={o} onToggle={async (interested) => {
            await save(o.id, interested);
            router.refresh();
          }} />
        ))}
      </div>
    </section>
  );
}

function Extra({ extra, onToggle }: { extra: ClinicMyOpdExtras["opportunities"][number]; onToggle: (interested: boolean) => Promise<void> }) {
  const [busy, setBusy] = React.useState(false);
  const interested = extra.myInterest === "interested";
  const decided = extra.myInterest === "accepted" || extra.myInterest === "declined";
  return (
    <div className="flex min-w-0 flex-col gap-2 py-3">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="type-body font-semibold">{extra.title}</p>
          {extra.note ? <p className="type-small text-muted-foreground">{extra.note}</p> : null}
        </div>
        {decided ? (
          <span className="type-small font-semibold text-muted-foreground">{extra.myInterest === "accepted" ? "Placed" : "Not placed"}</span>
        ) : (
          <button
            type="button"
            className={interested ? quietButton : primaryButton}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onToggle(!interested);
              } finally {
                setBusy(false);
              }
            }}
          >
            {interested ? "Interested" : "I'm interested"}
          </button>
        )}
      </div>
      <ul className="flex min-w-0 flex-col gap-1">
        {extra.slots.map((s) => (
          <li key={`${s.date}|${s.batch}`} className="flex min-w-0 items-baseline justify-between gap-3 type-small">
            <span className="font-medium">
              {dayLong(s.date)}, {BATCH[s.batch]}
            </span>
            <span className="type-num text-muted-foreground">
              {s.used} of {s.capacity} taken
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
