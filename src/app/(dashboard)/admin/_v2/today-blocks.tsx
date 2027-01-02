import * as React from "react";
import Link from "next/link";
import { CalendarDays, Stethoscope } from "lucide-react";

import { BATCH_LABEL, clock as time, dayLong, dayShort, timeRange } from "@/components/clinic/format";
import { BlockMeter, EmptyLine, Fold, PageFrame, Row, RowList, Section, Tile, TileGrid } from "@/components/ds";
import type { AdminToday } from "@/lib/admin/today";
import type { TodayLive } from "@/lib/app-api/contract-today";
import type { ClockState } from "@/lib/ops/clock";
import { liveCount, missingWords, queueRows } from "@/lib/today/web";
import { cn } from "@/lib/utils";
import type { HomeTodo } from "./home";
import { Notice, btn } from "./kit";
import { TodayQueue, type QueueActions } from "./today-queue";

/**
 * Admin Today, Blocks. Built for the owner's phone: what waits for him first,
 * the same queue as in the phone app (src/lib/today/load.ts), then the week and
 * the sessions of today. Everything slower is a quiet line under it.
 */

function SessionTile({ s, first, size }: { s: TodayLive; first: boolean; size: 1 | 2 }) {
  const opd = s.type === "opd";
  const { due, came, reached } = liveCount(s);
  const left = Math.max(0, due - came);
  const name = opd ? (s.opdBatch ? `OPD ${BATCH_LABEL[s.opdBatch].toLowerCase()}` : "OPD") : s.title;
  const wide = size === 2;
  const words = [
    !due ? "Nobody is due" : left ? `${left} not marked yet` : "Everyone is in",
    // What they tapped. Never attendance.
    opd && reached ? `${reached} said they have reached` : null,
    s.heldUp.length ? `Late: ${s.heldUp.map((h) => `${h.name ?? "A student"} at ${time(h.reachesAt)}`).join(", ")}` : null,
    s.counts.onLeave ? `${s.counts.onLeave} on leave` : null,
  ];
  return (
    <Tile
      tone={first ? "blue" : "wash"}
      size={size}
      art={wide ? (opd ? "opd" : "class") : undefined}
      href={`/admin/clinic/session/${s.id}`}
      icon={opd ? <Stethoscope /> : <CalendarDays />}
      label={name}
      aside={wide ? timeRange(s.start, s.end) : undefined}
      big={due ? `${came}/${due}` : "0"}
      meta={
        <>
          {words.filter(Boolean).join(". ")}
          {wide ? null : <span className="block">{timeRange(s.start, s.end)}</span>}
        </>
      }
    >
      {due ? <BlockMeter done={came} total={due} label={`${name}, ${came} of ${due} in`} /> : null}
    </Tile>
  );
}

export type QuietLink = { href: string; label: string; count?: number | null };

export function AdminTodayBlocks({
  today,
  also,
  dbPct,
  clock,
  needHelp,
  actions,
  queue,
  calendar,
}: {
  today: AdminToday;
  /** Slower jobs (logins to fix, quiet students, case counts owed). */
  also: HomeTodo[];
  dbPct: number;
  /** The exact clock for reminders (src/lib/ops/clock.ts): late means it stopped, off means it was never switched on. */
  clock?: ClockState["state"];
  /** How many are on the Students who need help page, left out when it could not be read. Never another number: this link is read as that count. */
  needHelp?: number;
  /** Super Admin: message, add people. */
  actions?: React.ReactNode;
  /** The yes and the Undo of a row (today-actions.ts). */
  queue: QueueActions;
  /** The small week calendar. */
  calendar?: React.ReactNode;
}) {
  const d = today.data;
  const rows = d ? queueRows(d) : [];
  const failed = d ? missingWords(d.missing) : [];
  const live = (d?.live ?? []).filter((l) => l.date === d!.today);
  // The big tile is the one that is on, else the next one.
  const lead = live.find((l) => l.state === "now") ?? live.find((l) => l.state === "next") ?? live[0];
  const sessions = lead ? [lead, ...live.filter((l) => l !== lead)] : [];
  const next = d?.live.find((l) => l.date > d.today);
  /** The waiting part ends with the line of its list, so the rows under it need none of their own. */
  const lined = Boolean(d) && !d!.cut && !d!.notRead.length && !d!.cohortId;
  const links: QuietLink[] = [
    { href: "/admin/pulse", label: "Students who need help", count: needHelp },
    { href: "/admin/activity?view=week", label: "This week" },
    { href: "/admin/nudge", label: "Nudge students" },
    { href: "/admin/courses", label: "Courses and lectures" },
    { href: "/admin/credentials/studio", label: "Give a certificate" },
  ];
  return (
    <PageFrame area="admin" width="wide" className="gap-8">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="type-h1">Today</h1>
          {d ? <p className="type-body text-muted-foreground type-num">{dayLong(d.today)}</p> : null}
        </div>
        {actions ? <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </header>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:items-start xl:gap-x-12">
        <Section id="waiting" title={<>Waiting for you {d?.counts.waiting ? <WaitingCount n={d.counts.waiting} /> : null}</>}>
          {failed.length ? <Notice tone="alert">Could not be read just now: {failed.join(", ")}. Reload this page to try again.</Notice> : null}
          {d ? <TodayQueue rows={rows} actions={queue} whole={!failed.length} /> : <Notice tone="alert">The list did not load. Reload this page to try again.</Notice>}
          {d?.cut ? <p className="type-small text-muted-foreground">{d.cut} more wait. They show here as you work through these.</p> : null}
          {d && d.later.length ? (
            <Fold className={d.cut ? undefined : "-mt-[var(--ds-3)] border-t-0"} title={`Put off in the app, ${d.later.length}`}>
              <RowList>
                {queueRows({ ...d, cards: d.later }).map((r) => (
                  <Row key={r.key} href={r.href} title={r.title} meta={r.meta} />
                ))}
              </RowList>
            </Fold>
          ) : null}
          {d?.notRead.length ? (
            <p className="type-small text-muted-foreground">
              Not in this list:{" "}
              {d.notRead.map((b) => (
                <Link key={b.id} href={`/admin?cohort=${b.id}`} className="mr-3 inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4">
                  {b.name}
                </Link>
              ))}
            </p>
          ) : null}
          {d?.cohortId ? (
            <Link href="/admin" className="inline-flex min-h-11 items-center self-start type-small font-semibold text-link underline underline-offset-4">
              Only {d.batches.find((b) => b.id === d.cohortId)?.name ?? "one batch"}. Show all batches
            </Link>
          ) : null}
        </Section>
        {/* More that waits: right under the list on a phone; over the whole width where there are two columns, so the two above end near each other. */}
        {today.also.length ? (
          <div data-slot="also" className={cn("min-w-0 xl:col-span-2 xl:row-start-2", lined && "max-xl:-mt-8 max-xl:[&>ul]:border-t-0")}>
            <RowList>
              {today.also.map((a) => (
                <Row key={a.key} href={a.href} title={a.label} meta={a.count === null ? "Could not count. Open to see" : a.detail} trailing={a.count} />
              ))}
            </RowList>
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-8 xl:col-start-2 xl:row-start-1">
          {calendar ? <div data-slot="week-calendar" className="min-w-0">{calendar}</div> : null}
          <Section id="sessions" title="Sessions today" action={<Link href="/admin/clinic" className="-my-2 inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline">All sessions</Link>}>
            {sessions.length ? (
              <TileGrid label="Sessions today" className="ds-tiles-line lg:grid-cols-2!">
                {sessions.map((s, i) => (
                  <SessionTile key={s.id} s={s} first={i === 0} size={i === 0 || (sessions.length % 2 === 0 && i === sessions.length - 1) ? 2 : 1} />
                ))}
              </TileGrid>
            ) : d && !d.missing.some((m) => m.part === "live") ? (
              <EmptyLine title="No sessions today">{next ? `Next: ${next.title}, ${dayShort(next.date)}, ${timeRange(next.start, next.end)}` : null}</EmptyLine>
            ) : (
              <p role="alert" className="type-small font-semibold text-status-alert-fg">Today&apos;s sessions did not load. Reload this page to try again.</p>
            )}
          </Section>
        </div>
      </div>

      {also.length ? (
        <Fold title="When you have time" className={today.also.length ? "xl:-mt-8 xl:border-t-0" : undefined}>
          <RowList>
            {also.map((a) => (
              <Row key={`${a.href} ${a.label}`} href={a.href} title={a.label} meta={a.detail} trailing={a.count} />
            ))}
          </RowList>
        </Fold>
      ) : null}

      <nav aria-label="Go to" className="-mx-3 flex min-w-0 flex-wrap gap-x-1">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`${btn.ghost} text-muted-foreground hover:text-foreground`}>
            {l.label}
            {l.count ? <b className="type-num text-foreground">{l.count}</b> : null}
          </Link>
        ))}
      </nav>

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
