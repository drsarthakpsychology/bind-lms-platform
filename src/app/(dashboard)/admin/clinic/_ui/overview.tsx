import Link from "next/link";
import { QrCode } from "lucide-react";

import { KIND_LABEL, dayLong, timeRange } from "@/components/clinic/format";
import type { ClinicAdminOverview, ClinicCohortRef, ClinicSession } from "@/lib/clinic/types";
import { cn } from "@/lib/utils";
import { Block, Empty, Figures, Rows, RowItem, Status, btn, nameLink } from "../../_v2/kit";
import { StartButton, type ToolsApi } from "./attendance-tools";
import { StartBanner } from "./start-banner";
import { DayControl, NewSession, SessionActions, type SessionDayActions } from "./session-day";
import { SessionCalendar, SessionQuickEdit, UndoProvider } from "./session-calendar";
import { cohortWords } from "@/lib/clinic/calendar";
import { repeatTag } from "./session-words";

/**
 * Picks the cohort (links, so each cohort has an address). Hidden with one cohort.
 * Ended batches stay out of the row; "Show ended batches" opens them (view only).
 */
export function CohortSwitch({ cohorts, current, hrefFor }: { cohorts: ClinicCohortRef[]; current: string | null; hrefFor: (id: string) => string }) {
  const { live, ended } = splitEnded(cohorts, current);
  if (live.length + ended.length < 2) return null;
  const pill = (c: ClinicCohortRef) => (
    <Link key={c.id} href={hrefFor(c.id)} aria-current={c.id === current ? "page" : undefined} className={cn(btn.ghost, c.id === current && "bg-[var(--ds-tint)] text-foreground")}>
      {c.name}
      {c.ended ? <span className="type-caption text-muted-foreground">Ended</span> : null}
    </Link>
  );
  return (
    <nav aria-label="Cohort" className="flex min-w-0 flex-wrap items-center gap-1">
      {live.length > 1 || live.some((c) => c.id === current && c.ended) ? live.map(pill) : null}
      {ended.length ? (
        <details className="group min-w-0">
          <summary className={cn(btn.ghost, "cursor-pointer list-none text-muted-foreground [&::-webkit-details-marker]:hidden")}>Show ended batches</summary>
          <span className="mt-1 flex min-w-0 flex-wrap gap-1">{ended.map(pill)}</span>
        </details>
      ) : null}
    </nav>
  );
}

/** Running batches (plus the open one even when it ended) and the ended ones kept behind "Show ended batches". */
export function splitEnded<T extends { id: string; ended?: boolean }>(cohorts: readonly T[], current: string | null): { live: T[]; ended: T[] } {
  return { live: cohorts.filter((c) => !c.ended || c.id === current), ended: cohorts.filter((c) => c.ended && c.id !== current) };
}

/**
 * Admin Clinic for one day (today unless another day is picked): each session
 * with its live counts and attendance; Show code and Start tracking only on
 * the session's own day; New session; Remove, Cancel, Stop repeating.
 */
export type CalendarData = {
  /** The month shown, "2026-12". */
  month: string;
  /** The month's sessions (null: they could not be read; the dots come from the overview). */
  sessions: ClinicSession[] | null;
  view: "month" | "week";
  /** No date was asked for and today has no session that is on: the day shown is the next one that has. */
  jumped?: boolean;
};

export function ClinicToday({ data, q, track, actions, calendar }: { data: ClinicAdminOverview; q: string; track?: ToolsApi["track"]; /** Super Admin writes (absent: read only). */ actions?: SessionDayActions; /** The quick-access calendar (absent: the plain day picker). */ calendar?: CalendarData }) {
  const day = data.date ?? data.today;
  const isToday = day === data.today;
  const cohortPart = data.cohortId ? `cohort=${data.cohortId}&` : "";
  const base = `/admin/clinic?${cohortPart}date=`;
  const write = data.canWrite && actions ? actions : null;
  return (
    <UndoProvider>
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {isToday ? <StartBanner sessions={data.sessions} today={data.today} canWrite={data.canWrite} track={track} q={q} /> : null}
      {calendar ? (
        <SessionCalendar month={calendar.month} date={day} today={data.today} sessions={calendar.sessions} days={data.sessionDays ?? []} base={`/admin/clinic?${cohortPart}`} view={calendar.view} cohorts={data.cohorts} />
      ) : (
        <DayControl date={day} today={data.today} days={data.sessionDays ?? []} base={base} />
      )}
      {calendar?.jumped ? (
        <p className="type-small font-semibold">
          No sessions today. Showing the next day with sessions, {dayLong(day)}.{" "}
          <Link href={`${base}${data.today}`} className={nameLink}>
            Show today
          </Link>
        </p>
      ) : null}
      {data.canWrite && actions && data.cohortId ? <NewSession key={day} cohortId={data.cohortId} date={day >= data.today ? day : data.today} today={data.today} last={data.lastSession ?? null} add={actions.addSession} /> : null}
      <Figures
        items={[
          { value: data.sessions.filter((s) => s.status !== "cancelled").length, label: isToday ? "Sessions today" : "Sessions that day" },
          { value: data.pendingLeave, label: "Leave to decide", href: `/admin/clinic/leave${q}` },
          { value: data.logsDue, label: "Case counts due", href: `/admin/clinic/trackers${q ? `${q}&` : "?"}show=logs` },
        ]}
      />
      <Block title={isToday ? "Today" : dayLong(day)}>
        {data.sessions.length ? (
          <Rows label={isToday ? "Sessions today" : `Sessions on ${dayLong(day)}`}>
            {data.sessions.map((s) => {
              const off = s.status === "cancelled";
              const c = s.counts;
              const onItsDay = s.date === data.today;
              return (
                <RowItem key={s.id}>
                  <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <Link href={`/admin/clinic/session/${s.id}${q}`} className={cn(nameLink, "inline-flex min-h-11 items-center type-body lg:min-h-0", off && "text-muted-foreground line-through")}>
                        <span className="type-num">{timeRange(s.start, s.end)}</span>, {s.title || KIND_LABEL[s.kind]}
                      </Link>
                      <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{[KIND_LABEL[s.kind], s.place, s.onlineLink ? "Online" : null, repeatTag(s)].filter(Boolean).join(", ")}{cohortWords(s, data.cohorts)}</span>
                      {off ? (
                        <Status tone="quiet">Cancelled</Status>
                      ) : (
                        <span className="type-small type-num">
                          {c.in} of {c.expected} in
                          {c.late ? `, ${c.late} late` : ""}
                          {c.out ? `, ${c.out} left` : ""}
                          {c.onLeave ? `, ${c.onLeave} on leave` : ""}
                        </span>
                      )}
                      {!off && s.tracking?.ready ? <span className="type-small text-muted-foreground">{s.tracking.line}</span> : null}
                    </span>
                    {!off ? (
                      <span className="flex shrink-0 flex-wrap gap-2">
                        {!onItsDay || s.tracking?.state === "ended" ? null : s.tracking?.ready && s.tracking.state === "not_started" ? (
                          data.canWrite && track && s.tracking.canStart ? <StartButton sessionId={s.id} track={track} /> : null
                        ) : (
                          <Link href={`/admin/clinic/session/${s.id}/code${q}`} className={btn.ink}>
                            <QrCode aria-hidden /> Show code
                          </Link>
                        )}
                        <Link href={`/admin/clinic/session/${s.id}${q}`} className={btn.quiet}>
                          {s.date < data.today ? "Who was in" : "Attendance"}
                        </Link>
                      </span>
                    ) : null}
                  </div>
                  {write ? (
                    <div className="mt-3 flex min-w-0 flex-col gap-2">
                      {calendar ? <SessionQuickEdit s={s} cohorts={data.cohorts} patch={write.patchSession} dayBase={base} /> : null}
                      <SessionActions s={s} removable={s.removable} removeKeeps={s.removeKeeps ?? null} api={write} hideCancel={Boolean(calendar)} />
                    </div>
                  ) : null}
                </RowItem>
              );
            })}
          </Rows>
        ) : (
          <Empty>{isToday ? "No sessions today." : "No sessions on this day."}{write ? " Press New session to add one on this day." : ""}</Empty>
        )}
      </Block>
    </div>
    </UndoProvider>
  );
}
