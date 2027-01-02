import type * as React from "react";
import Link from "next/link";
import { QrCode } from "lucide-react";

import { KIND_LABEL, dayLong, timeRange } from "@/components/clinic/format";
import type { ClinicAdminOverview, ClinicCohortRef, ClinicSession } from "@/lib/clinic/types";
import { isOpdKind } from "@/lib/clinic/scannable";
import { cn } from "@/lib/utils";
import { Block, Empty, Rows, RowItem, Status, btn, nameLink } from "../../_v2/kit";
import { StartButton, type ToolsApi } from "./attendance-tools";
import { SessionRow } from "./session-row";
import { StartBanner } from "./start-banner";
import { DayControl, SessionActions, type SessionDayActions } from "./session-day";
import { SessionQuickEdit, UndoProvider } from "./session-calendar";
import { AddSessionButton, CalendarButton, CalendarOnPage } from "./home-dialogs";
import { comingUp, currentSession } from "./home-logic";
import { NowTile } from "./now-tile";
import { BlocksSwitch } from "@/components/ds/v2";
import { cohortWords } from "@/lib/clinic/calendar";
import { repeatTag } from "./session-words";

/** Picks the cohort (links, so each cohort has an address). Hidden with one cohort. Which batches are here: "Batches I see" on the Cohorts page. */
export function CohortSwitch({ cohorts, current, hrefFor }: { cohorts: ClinicCohortRef[]; current: string | null; hrefFor: (id: string) => string }) {
  if (cohorts.length < 2) return null;
  return (
    <nav aria-label="Batch" className="flex min-w-0 flex-wrap items-center gap-1">
      {cohorts.map((c) => (
        <Link key={c.id} href={hrefFor(c.id)} aria-current={c.id === current ? "page" : undefined} className={cn(btn.ghost, c.id === current && "bg-[var(--ds-tint)] text-foreground")}>
          {c.name}
          {c.ended ? <span className="type-caption text-muted-foreground">Ended</span> : null}
        </Link>
      ))}
    </nav>
  );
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
  /** Open the calendar dialog straight away (the address asked for a month or the week view). */
  open?: boolean;
};

export function ClinicToday({ data, q, track, actions, calendar, now }: { data: ClinicAdminOverview; q: string; track?: ToolsApi["track"]; /** Super Admin writes (absent: read only). */ actions?: SessionDayActions; /** The session calendar behind the Calendar button (absent: the plain day picker). */ calendar?: CalendarData; /** Minutes since midnight in India (for Today's session). */ now?: number }) {
  const day = data.date ?? data.today;
  const isToday = day === data.today;
  const cohortPart = data.cohortId ? `cohort=${data.cohortId}&` : "";
  const base = `/admin/clinic?${cohortPart}date=`;
  const write = data.canWrite && actions ? actions : null;
  const qs = q ? `${q}&` : "?";
  const cur = isToday ? currentSession(data.sessions, data.today, now ?? 0) : null;
  // Today's session opens with the code right there once tracking runs; before that its page (Start tracking).
  // OPD has no code: its page is the list to mark.
  const curHref = cur ? (isOpdKind(cur.kind) || (cur.tracking?.ready && cur.tracking.state === "not_started") ? `/admin/clinic/session/${cur.id}${q}` : `/admin/clinic/session/${cur.id}/code${q}`) : null;
  const next = calendar?.sessions ? comingUp(calendar.sessions, day) : [];
  const month = calendar ? { month: calendar.month, date: day, today: data.today, sessions: calendar.sessions, days: data.sessionDays ?? [], base: `/admin/clinic?${cohortPart}`, view: calendar.view, cohorts: data.cohorts } : null;
  return (
    <UndoProvider>
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {isToday ? <StartBanner sessions={data.sessions} today={data.today} canWrite={data.canWrite} track={track} q={q} /> : null}
      {/* From 1280px today's list is right there with the same count and Show code, so the tile would say it twice. */}
      {isToday ? <BlocksSwitch next={<div className="xl:hidden"><NowTile s={cur} href={curHref} now={now ?? 0} /></div>} old={null} /> : null}
      {/* One row from 768px: find a student, and beside it what can be added. */}
      <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Find any student fast: opens their attendance, leaves and cases (Progress). */}
        <form role="search" action="/admin/clinic/trackers" method="get" className="flex min-w-0 items-center gap-2 md:max-w-xl md:flex-1">
          {data.cohortId ? <input type="hidden" name="cohort" value={data.cohortId} /> : null}
          <label htmlFor="clinic-find" className="sr-only">
            Find a student by name or roll number
          </label>
          <input id="clinic-find" name="q" type="search" autoComplete="off" placeholder="Name or number" className="min-h-11 min-w-0 flex-1 rounded-md border border-[var(--ds-hairline)] bg-background px-3 type-body outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <button type="submit" className={btn.quiet}>
            Find
          </button>
        </form>
        <nav aria-label="Clinic" className="flex min-w-0 flex-wrap gap-2" data-testid="clinic-quick">
          <BlocksSwitch next={null} old={curHref ? (
            <Link href={curHref} className={btn.ink}>
              <QrCode aria-hidden /> Today&apos;s session
            </Link>
          ) : (
            <span className={cn(btn.quiet, "pointer-events-none text-muted-foreground")} aria-disabled="true">
              No session today
            </span>
          )} />
          {month ? <CalendarButton {...month} open={calendar?.open} /> : null}
          {data.canWrite && actions && data.cohortId ? <AddSessionButton cohortId={data.cohortId} date={day >= data.today ? day : data.today} today={data.today} last={data.lastSession ?? null} add={actions.addSession} quiet={Boolean(cur)} /> : null}
          {/* Blocks: OPD, requests and attendance are the tabs right above. */}
          <Link href={`/admin/clinic/opd-board${q}`} data-in-tabs className={btn.quiet}>
            OPD
          </Link>
          <Link href={`/admin/clinic/requests${q}`} data-in-tabs className={btn.quiet}>
            Requests
            {data.pendingLeave ? <span className="type-num text-muted-foreground">{data.pendingLeave}</span> : null}
          </Link>
          <Link href={`/admin/clinic/attendance${q}`} data-in-tabs className={btn.quiet}>
            Attendance
          </Link>
        </nav>
      </div>
      {calendar ? null : <DayControl date={day} today={data.today} days={data.sessionDays ?? []} base={base} />}
      {!isToday ? (
        <p className="type-small font-semibold">
          Showing {dayLong(day)}.{" "}
          <Link href={`${base}${data.today}`} className={nameLink}>
            Show today
          </Link>
        </p>
      ) : null}
      {/* 1280px and up: the day on the left, the month and what comes next on the right. */}
      <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-section)]", (month || next.length) && "xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:items-start xl:gap-12")}>
      <Block title={isToday ? "Today" : dayLong(day)}>
        {data.pendingLeave || data.logsDue || late(data.sessions) ? (
          <p className="mb-3 flex min-w-0 flex-wrap gap-x-4 gap-y-1 type-small type-num [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center lg:pointer-fine:[&>a]:min-h-0">
            {late(data.sessions) ? <span>{late(data.sessions)} late</span> : null}
            {data.pendingLeave ? (
              <Link href={`/admin/clinic/requests${q}`} className={nameLink}>
                {data.pendingLeave} {data.pendingLeave === 1 ? "request" : "requests"} waiting
              </Link>
            ) : null}
            {data.logsDue ? (
              <Link href={`/admin/clinic/trackers${qs}show=logs`} className={nameLink}>
                {data.logsDue} case {data.logsDue === 1 ? "count" : "counts"} due
              </Link>
            ) : null}
          </p>
        ) : null}
        {data.sessions.length ? (
          <Rows label={isToday ? "Sessions today" : `Sessions on ${dayLong(day)}`}>
            {data.sessions.map((s) => {
              const off = s.status === "cancelled";
              const c = s.counts;
              const onItsDay = s.date === data.today;
              return (
                <SessionRow
                  key={s.id}
                  name={`${s.title || KIND_LABEL[s.kind]}, ${timeRange(s.start, s.end)}`}
                  change={
                    write ? (
                      <>
                        {calendar ? <SessionQuickEdit s={s} cohorts={data.cohorts} patch={write.patchSession} series={write.changeSeries} dayBase={base} /> : null}
                        <SessionActions s={s} removable={s.removable} removeKeeps={s.removeKeeps ?? null} api={write} hideCancel={Boolean(calendar)} />
                      </>
                    ) : undefined
                  }
                >
                  <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <Link href={`/admin/clinic/session/${s.id}${q}`} className={cn(nameLink, "inline-flex min-h-11 items-center type-body lg:pointer-fine:min-h-0", off && "text-muted-foreground line-through")}>
                        <span><span className="type-num">{timeRange(s.start, s.end)}</span>, {s.title || KIND_LABEL[s.kind]}</span>
                      </Link>
                      <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{[KIND_LABEL[s.kind], s.place, s.onlineLink ? "Online" : null, repeatTag(s)].filter(Boolean).join(", ")}{cohortWords(s, data.cohorts)}</span>
                      {off ? (
                        <Status tone="quiet">Cancelled</Status>
                      ) : (
                        <span className="type-small type-num">
                          {c.in} of {c.expected} {isOpdKind(s.kind) ? "came" : "in"}
                          {c.late ? `, ${c.late} late` : ""}
                          {c.out && !isOpdKind(s.kind) ? `, ${c.out} left` : ""}
                          {c.onLeave ? `, ${c.onLeave} on leave` : ""}
                        </span>
                      )}
                      {!off && s.date > data.today && !isOpdKind(s.kind) ? <span className="type-small">The QR opens on the day: Start tracking, then Show code.</span> : null}
                      {!off && s.tracking?.ready ? <span className="type-small text-muted-foreground">{s.tracking.line}</span> : null}
                    </span>
                    {!off ? (
                      <span className="flex shrink-0 flex-wrap gap-2">
                        {!onItsDay || s.tracking?.state === "ended" ? null : s.tracking?.ready && s.tracking.state === "not_started" ? (
                          data.canWrite && track && s.tracking.canStart ? <StartButton sessionId={s.id} track={track} /> : null
                        ) : !isOpdKind(s.kind) ? (
                          /* Below 1280px the blue tile above opens this code already. */
                          <Link href={`/admin/clinic/session/${s.id}/code${q}`} {...(s.id === cur?.id && curHref?.endsWith(`/code${q}`) ? { "data-on-tile": "" } : {})} className={btn.ink}>
                            <QrCode aria-hidden /> Show code
                          </Link>
                        ) : null}
                        <Link href={`/admin/clinic/session/${s.id}${q}`} className={btn.quiet}>
                          {isOpdKind(s.kind) ? "Mark who came" : s.date < data.today ? "Who was in" : "Attendance"}
                        </Link>
                      </span>
                    ) : null}
                  </div>
                </SessionRow>
              );
            })}
          </Rows>
        ) : (
          <Empty>{isToday ? "No sessions today." : "No sessions on this day."}{write ? " Press Add session to add one." : ""}</Empty>
        )}
      </Block>
      <div className={cn("flex min-w-0 flex-col gap-[var(--ds-section)]", !next.length && (month ? "hidden xl:flex" : "hidden"))}>
      {month ? <CalendarOnPage {...month} /> : null}
      {next.length ? (
        <Block title="Coming up">
          <Rows label="Coming up">
            {next.map((s) => (
              <RowItem key={s.id}>
                <Link href={`/admin/clinic/session/${s.id}${q}`} className={cn(nameLink, "inline-flex min-h-11 items-center gap-1 type-small lg:pointer-fine:min-h-0")}>
                  <span><span className="type-num">{dayLong(s.date)}, {timeRange(s.start, s.end)}</span>, {s.title || KIND_LABEL[s.kind]}</span>
                </Link>
              </RowItem>
            ))}
          </Rows>
        </Block>
      ) : null}
      </div>
      </div>
    </div>
    </UndoProvider>
  );
}

/** How many came late across the day's sessions that are on. */
const late = (list: ClinicAdminOverview["sessions"]) => list.reduce((n, s) => n + (s.status === "cancelled" ? 0 : s.counts.late), 0);
