import * as React from "react";
import Link from "next/link";
import { CalendarDays, CalendarX2, ClipboardCheck, FileCheck, Mail, MessageCircleQuestion, Play, Radar, ShieldCheck, Stethoscope, type LucideIcon } from "lucide-react";

import { BATCH_LABEL, KIND_LABEL, dayLong, timeRange } from "@/components/clinic/format";
import { BlockMeter, EmptyLine, Fold, PageFrame, Row, RowList, Section, Tile, TileGrid } from "@/components/ds";
import { waitingTotal, type TodayWaiting } from "@/lib/admin/today-rows";
import type { AdminToday, TodaySession } from "@/lib/admin/today";
import { isOpdKind } from "@/lib/clinic/scannable";
import type { HomeTodo } from "./home";

/**
 * Admin Today, Blocks. Built for the owner's phone: first the sessions of
 * today (tap one to mark it), then one list of everything waiting, each row
 * with the number its page shows. Slower things sit in a fold at the end.
 */

const ICON: Record<string, LucideIcon> = { calendarOff: CalendarX2, calendar: CalendarDays, play: Play, fileCheck: FileCheck, clipboardCheck: ClipboardCheck, doubt: MessageCircleQuestion, shieldCheck: ShieldCheck, radar: Radar, mail: Mail };

function SessionTile({ s, first }: { s: TodaySession; first: boolean }) {
  const opd = isOpdKind(s.kind);
  const { expected, in: came, onLeave } = s.counts;
  const due = Math.max(0, expected - onLeave);
  const left = Math.max(0, due - came);
  const name = opd ? (s.batch ? `OPD ${BATCH_LABEL[s.batch].toLowerCase()}` : "OPD") : s.title || KIND_LABEL[s.kind];
  const words = !expected ? "Nobody is due" : left ? `${left} not marked yet` : "Everyone is in";
  return (
    <Tile
      tone={first ? "blue" : "wash"}
      size={2}
      art={opd ? "opd" : "class"}
      href={`/admin/clinic/session/${s.id}`}
      icon={opd ? <Stethoscope /> : <CalendarDays />}
      label={name}
      aside={timeRange(s.start, s.end)}
      big={expected ? `${came}/${due}` : "0"}
      meta={[words, onLeave ? `${onLeave} on leave` : null, s.cohort].filter(Boolean).join(". ")}
    >
      {due ? <BlockMeter done={came} total={due} label={`${name}, ${came} of ${due} in`} /> : null}
    </Tile>
  );
}

export function AdminTodayBlocks({
  today,
  also,
  students,
  activeThisWeek,
  onNow,
  dbPct,
  actions,
}: {
  today: AdminToday;
  /** Slower jobs (logins to fix, quiet students, case counts owed). */
  also: HomeTodo[];
  students: number;
  activeThisWeek: number;
  onNow: number;
  dbPct: number;
  /** Super Admin: message, add people. */
  actions?: React.ReactNode;
}) {
  const total = waitingTotal(today.waiting);
  return (
    <PageFrame area="admin" width="wide" className="gap-8">
      <header className="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="type-h1">Today</h1>
          {today.date ? <p className="type-body text-muted-foreground type-num">{dayLong(today.date)}</p> : null}
        </div>
        {actions ? <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </header>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:items-start xl:gap-12">
        <Section id="sessions" title="Sessions today" action={<Link href="/admin/clinic" className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline">All sessions</Link>}>
          {today.sessions.length ? (
            <TileGrid label="Sessions today" className="xl:grid-cols-2!">
              {today.sessions.map((s, i) => (
                <SessionTile key={s.id} s={s} first={i === 0} />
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
          {today.waiting.length ? <WaitingList rows={today.waiting} /> : <EmptyLine title="Nothing is waiting" />}
        </Section>
      </div>

      {also.length ? (
        <Fold title="When you have time">
          <RowList>
            {also.map((a) => (
              <Row key={`${a.href} ${a.label}`} href={a.href} title={a.label} meta={a.detail} trailing={a.count} />
            ))}
          </RowList>
        </Fold>
      ) : null}

      <p className="type-small text-muted-foreground type-num">
        {students} students. {activeThisWeek} active this week. {onNow} on VIBHA now.
        {dbPct >= 70 ? (
          <>
            {" "}
            <Link href="/admin/infra" className="font-semibold text-status-alert-fg underline">
              Storage is {dbPct}% full
            </Link>
          </>
        ) : null}
      </p>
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

/** Each row opens the page that holds exactly this many. */
function WaitingList({ rows }: { rows: TodayWaiting[] }) {
  return (
    <RowList label="Waiting for you">
      {rows.map((r) => {
        const Icon = ICON[r.icon] ?? ClipboardCheck;
        return <Row key={r.key} href={r.href} icon={<Icon />} title={r.label} meta={r.count === null ? "Could not count. Tap to open" : r.detail} trailing={r.count === null ? undefined : <span className="type-h3 text-foreground">{r.count}</span>} />;
      })}
    </RowList>
  );
}
