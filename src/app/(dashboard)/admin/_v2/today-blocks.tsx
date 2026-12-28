import * as React from "react";
import Link from "next/link";
import { btn } from "./kit";
import { CalendarDays, Clock, CalendarX2, ClipboardCheck, FileCheck, Mail, MessageCircleQuestion, Phone, Play, Radar, ShieldCheck, Stethoscope, type LucideIcon } from "lucide-react";

import { BATCH_LABEL, KIND_LABEL, dayLong, timeRange } from "@/components/clinic/format";
import { BlockMeter, EmptyLine, Fold, PageFrame, Row, RowList, Section, Tile, TileGrid } from "@/components/ds";
import { waitingTotal, type TodayWaiting } from "@/lib/admin/today-rows";
import type { AdminToday, TodaySession } from "@/lib/admin/today";
import { isOpdKind } from "@/lib/clinic/scannable";
import type { ClockState } from "@/lib/ops/clock";
import type { HomeTodo } from "./home";

/**
 * Admin Today, Blocks. Built for the owner's phone: first the sessions of
 * today (tap one to mark it), then one number for everything waiting, the same
 * number its page shows. Slower things sit in a fold at the end.
 */

const ICON: Record<string, LucideIcon> = { calendarOff: CalendarX2, clock: Clock, calendar: CalendarDays, play: Play, fileCheck: FileCheck, clipboardCheck: ClipboardCheck, doubt: MessageCircleQuestion, shieldCheck: ShieldCheck, radar: Radar, mail: Mail, phone: Phone };

function SessionTile({ s, first, size }: { s: TodaySession; first: boolean; size: 1 | 2 }) {
  const opd = isOpdKind(s.kind);
  const { expected, in: came, onLeave } = s.counts;
  const due = Math.max(0, expected - onLeave);
  const left = Math.max(0, due - came);
  const name = opd ? (s.batch ? `OPD ${BATCH_LABEL[s.batch].toLowerCase()}` : "OPD") : s.title || KIND_LABEL[s.kind];
  const wide = size === 2;
  const words = !expected ? "Nobody is due" : left ? `${left} not marked yet` : "Everyone is in";
  return (
    <Tile
      tone={first ? "blue" : "wash"}
      size={size}
      art={wide ? (opd ? "opd" : "class") : undefined}
      href={`/admin/clinic/session/${s.id}`}
      icon={opd ? <Stethoscope /> : <CalendarDays />}
      label={name}
      aside={wide ? timeRange(s.start, s.end) : undefined}
      big={expected ? `${came}/${due}` : "0"}
      meta={
        <>
          {[words, onLeave ? `${onLeave} on leave` : null, s.cohort].filter(Boolean).join(". ")}
          {wide ? null : <span className="block">{timeRange(s.start, s.end)}</span>}
        </>
      }
    >
      {due ? <BlockMeter done={came} total={due} label={`${name}, ${came} of ${due} in`} /> : null}
    </Tile>
  );
}

export function AdminTodayBlocks({
  today,
  also,
  dbPct,
  clock,
  needHelp,
  actions,
}: {
  today: AdminToday;
  /** Slower jobs (logins to fix, quiet students, case counts owed). */
  also: HomeTodo[];
  dbPct: number;
  /** The exact clock for reminders (src/lib/ops/clock.ts): late means it stopped, off means it was never switched on. */
  clock?: ClockState["state"];
  /** How many are on the Students who need help page, left out when it could not be read. Never another number: this tile is read as that count. */
  needHelp?: number;
  /** Super Admin: message, add people. */
  actions?: React.ReactNode;
}) {
  const total = waitingTotal(today.waiting);
  const toMark = today.toMark ?? [];
  // The big tile is the first session of the day that still has people to mark.
  const sorted = [...today.sessions].sort((a, b) => a.start.localeCompare(b.start));
  const lead = sorted.find((s) => s.counts.expected - s.counts.onLeave > s.counts.in) ?? sorted[0];
  const sessions = lead ? [lead, ...sorted.filter((s) => s !== lead)] : [];
  return (
    <PageFrame area="admin" width="wide" className="gap-8">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="type-h1">Today</h1>
          {today.date ? <p className="type-body text-muted-foreground type-num">{dayLong(today.date)}</p> : null}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link href="/admin/nudge" className={btn.quiet}>
            Nudge students
          </Link>
          {actions}
        </div>
      </header>

      {toMark.length ? (
        <TileGrid label="OPD to mark" className="lg:grid-cols-2!">
          {toMark.map((x, i) => (
            <Tile key={x.sessionId} tone={i === 0 ? "blue" : "plain"} size={2} href={`/admin/clinic/session/${x.sessionId}`} icon={<Stethoscope />} title={x.label} meta={x.waiting ? "Approve makes them present and counts the cases" : "Say who came. Until then the day counts for nothing"} />
          ))}
        </TileGrid>
      ) : null}

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:items-start xl:gap-12">
        <Section id="sessions" title="Sessions today" action={<Link href="/admin/clinic" className="-my-2 inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline">All sessions</Link>}>
          {today.sessions.length ? (
            <TileGrid label="Sessions today" className="ds-tiles-line lg:grid-cols-2!">
              {sessions.map((s, i) => (
                <SessionTile key={s.id} s={s} first={i === 0 && !toMark.length} size={i === 0 || (sessions.length % 2 === 0 && i === sessions.length - 1) ? 2 : 1} />
              ))}
            </TileGrid>
          ) : today.clinicFailed ? null : (
            <EmptyLine title="No sessions today" />
          )}
          {today.clinicFailed ? (
            <p role="alert" className="type-small font-semibold text-status-alert-fg">
              Some sessions did not load. Reload this page to try again.
            </p>
          ) : null}
        </Section>

        <Section id="waiting" title={<>Waiting for you {total ? <WaitingCount n={total} /> : null}</>}>
          {today.waiting.length ? <WaitingTiles rows={today.waiting} lead={!sessions.length && !toMark.length} /> : <TileGrid className="lg:grid-cols-2!"><Tile tone="wash" size={2} art="done" title="All done" meta="Nothing is waiting for you" className="ds-tile-hub" /></TileGrid>}
        </Section>
      </div>

      <TileGrid label="Your students" className="lg:grid-cols-2!">
        <Tile tone="wash" size={2} art="help" href="/admin/pulse" title="Students who need help" big={needHelp ?? undefined} meta="Quiet, behind, or missing work" />
        <Tile tone="wash" size={2} href="/admin/activity?view=week" title="This week" meta="Classes, OPD and work, beside the week before" />
      </TileGrid>

      {also.length ? (
        <Fold title="When you have time">
          <RowList>
            {also.map((a) => (
              <Row key={`${a.href} ${a.label}`} href={a.href} title={a.label} meta={a.detail} trailing={a.count} />
            ))}
          </RowList>
        </Fold>
      ) : null}

      {clock === "late" || clock === "off" ? (
        <p className="type-small">
          <Link href="/admin/infra#reminder-clock" className="inline-flex min-h-11 items-center font-semibold text-status-alert-fg underline">
            {clock === "late" ? "Reminders stopped. See the last check" : "Reminders can come late. The clock is off"}
          </Link>
        </p>
      ) : null}

      {dbPct >= 80 ? (
        <p className="type-small">
          <Link href="/admin/infra" className="inline-flex min-h-11 items-center font-semibold text-status-alert-fg underline">
            Storage is {dbPct}% full
          </Link>
        </p>
      ) : null}
    </PageFrame>
  );
}

function WaitingCount({ n }: { n: number }) {
  return (
    <span className="ml-1 inline-grid min-w-7 place-items-center rounded-full bg-foreground px-2 align-middle type-small font-bold text-background type-num">
      {n}
      <span className="sr-only"> in all</span>
    </span>
  );
}

/** One number for each job. A tile opens the page that holds exactly this many. */
function WaitingTiles({ rows, lead }: { rows: TodayWaiting[]; /** No session today: the first job is the blue one. */ lead: boolean }) {
  return (
    <TileGrid label="Waiting for you" className="ds-tiles-low lg:grid-cols-2!">
      {rows.map((r, i) => {
        const Icon = ICON[r.icon] ?? ClipboardCheck;
        return <Tile key={r.key} tone={lead && i === 0 ? "blue" : "plain"} size={i === 0 && rows.length % 2 ? 2 : 1} href={r.href} icon={<Icon />} label={r.label} big={r.count === null ? undefined : r.count} meta={r.count === null ? "Could not count. Open to see" : r.who ? <span className="hidden xl:block">{r.who}</span> : undefined} />;
      })}
    </TileGrid>
  );
}
