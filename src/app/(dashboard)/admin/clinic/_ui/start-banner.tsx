"use client";

import * as React from "react";
import Link from "next/link";

import { KIND_LABEL, timeRange } from "@/components/clinic/format";
import type { ClinicSession } from "@/lib/clinic/types";
import { START_BANNER_LINE, notTrackedByClock, sessionPath } from "@/lib/clinic/start-reminder";
import { btn } from "../../_v2/kit";
import { StartButton, type ToolsApi } from "./attendance-tools";

/**
 * Top of Clinic today: a session that has started by the clock and is not being
 * tracked (nobody pressed Start tracking). One block for each, with Start
 * tracking right there for a Super Admin. It shows itself when the clock
 * reaches the start (checked every 20 seconds) and goes away once tracking
 * starts or the session ends. Before the attendance database step the session
 * has no tracking, so nothing shows. The rule is src/lib/clinic/start-reminder.ts.
 */
/** The browser's clock, in 20 second steps; null on the server and the first paint so both agree. */
const TICK = 20_000;
const subscribeClock = (fn: () => void) => {
  const id = setInterval(fn, TICK);
  return () => clearInterval(id);
};
const clockStep = () => Math.floor(Date.now() / TICK);
const noClock = () => null;

export function StartBanner({ sessions, today, canWrite, track, q }: { sessions: ClinicSession[]; today: string; canWrite: boolean; track?: ToolsApi["track"]; q: string }) {
  const step = React.useSyncExternalStore<number | null>(subscribeClock, clockStep, noClock);
  if (step === null) return null;
  const now = step * TICK;
  const list = sessions.filter((s) => s.date === today && s.tracking && notTrackedByClock(s, s.tracking, now));
  if (!list.length) return null;
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="clinic-start-banner">
      {list.map((s) => (
        <div key={s.id} role="status" className="flex min-w-0 flex-col gap-3 rounded-md border border-[var(--status-warn)] bg-status-pending-bg px-4 py-3 text-status-pending-fg md:flex-row md:items-center md:justify-between">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="type-body font-semibold">{START_BANNER_LINE}</span>
            <span className="type-small type-num [overflow-wrap:anywhere]">
              {timeRange(s.start, s.end)}, {s.title || KIND_LABEL[s.kind]}
            </span>
          </span>
          <span className="flex shrink-0 flex-wrap items-start gap-2">
            {canWrite && track && s.tracking?.canStart ? <StartButton sessionId={s.id} track={track} /> : <span className="type-small">Ask a Super Admin to press Start tracking.</span>}
            <Link href={`${sessionPath(s.id)}${q}`} className={btn.quiet}>
              Open the session
            </Link>
          </span>
        </div>
      ))}
    </div>
  );
}
