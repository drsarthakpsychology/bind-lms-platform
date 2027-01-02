import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { loadOpdDays, loadOverview } from "../../../_clinic/bridge";
import { loadPlaceBoard, loadRoundAdmin, placeStudents } from "../../../_clinic/round-bridge";
import type { ClinicBatch, ClinicPlaceBoard } from "@/lib/app-api/contract";
import { freeSeats, sessionAt } from "@/lib/clinic/place";
import { isDate } from "@/lib/clinic/time";
import { AdminPage, Empty, Notice, link } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { OpdDay } from "../_ui/opd-day";
import { standDays } from "../_ui/opd-stand";
import { OpdSteps } from "../_ui/opd-steps";
import { OpdWeek } from "../_ui/opd-week";
import { OpdWeekWide } from "../_ui/opd-week-wide";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { publishedId } from "../_ui/round-logic";

export const dynamic = "force-dynamic";
export const metadata = { title: "OPD" };

/**
 * The OPD page (owner, 23 Dec 2026): this week's days with the names, then a
 * month calendar where any day opens, and a student can be put on any open one
 * by hand. ?student= opens with that student picked, ?date= and ?batch= on that
 * session, ?add=1 has Add student open there, and ?week= is another week, also
 * an old one. The days come from the real sessions, so what was stays readable
 * without a published schedule. Setting OPD up (steps 1 to 4) is one row underneath.
 */
export default async function OpdPage({ searchParams }: { searchParams: Promise<{ cohort?: string; student?: string; date?: string; batch?: string; week?: string; add?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return <AdminPage title="OPD">{ov.ok ? <p className="type-small text-muted-foreground">Make a batch first.</p> : <ClinicLoadError res={ov} what="the OPD days" />}</AdminPage>;
  }
  const cohortId = ov.data.cohortId;
  const today = ov.data.today;
  const [round, history] = await Promise.all([loadRoundAdmin(cohortId), loadOpdDays(cohortId)]);
  const id = round.ok && round.data.ready ? publishedId(round.data) : null;
  const board = id ? await loadPlaceBoard(id) : null;
  const open = board?.ok ? board.data : null;
  const days = standDays(history.ok ? history.data.days : [], open, today, (s) => `/admin/clinic/session/${s}?cohort=${cohortId}`);
  const pageOf = new Map(days.map((s) => [`${s.date}|${s.batch}`, s.href ?? null]));
  const sessionHref = (date: string, batch: ClinicBatch) => pageOf.get(`${date}|${batch}`) ?? null;
  // No schedule to change: the same calendar, only to look at.
  const shown: ClinicPlaceBoard | null = open ?? (days.length ? { v: 1, roundId: "", from: today, sessions: [], people: [] } : null);
  const older = ov.data.older ?? [];
  // An ended or hidden batch is opened here to look at, never to change.
  const old = older.some((c) => c.id === cohortId);
  // An ended one that is not hidden stands in the switch above already.
  const more = older.filter((c) => !ov.data.cohorts.some((x) => x.id === c.id));
  const write = !old && Boolean(open) && canWrite && round.ok && round.data.canWrite;
  const batch = sp.batch === "morning" || sp.batch === "evening" ? sp.batch : null;
  const base = `/admin/clinic/opd-day?cohort=${cohortId}`;
  const week = typeof sp.week === "string" && isDate(sp.week) ? sp.week : null;
  const inWeek = week ? `${base}&week=${week}` : base;
  return (
    <AdminPage title="OPD" opened={Boolean(sp.student)} actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(c) => `/admin/clinic/opd-day?cohort=${c}`} />}>
      {days.length && !sp.student ? <OpdWeek days={days} today={today} start={week} weekHref={(monday) => (monday ? `${base}&week=${monday}` : base)} sessionHref={sessionHref} dayHref={(d, b) => `${inWeek}&date=${d}&batch=${b}#opd-day-title`} canWrite={write} /> : null}
      {days.length && !sp.student ? (
        <OpdWeekWide
          days={days}
          today={today}
          start={week}
          sessionHref={sessionHref}
          addHref={(d, b) => `${inWeek}&date=${d}&batch=${b}&add=1#opd-day-title`}
          weekHref={(monday) => (monday ? `${base}&week=${monday}` : base)}
          freeAt={(d, b) => (open ? freeSeats(sessionAt(open, d, b)) : 0)}
          canWrite={write}
        />
      ) : null}
      {!history.ok ? <ClinicLoadError res={history} what="the older OPD days" /> : null}
      {shown && !open && board && !board.ok ? <Notice>{board.error}</Notice> : null}
      {old ? (
        <Notice>
          This is an older batch. You can look, not change.{" "}
          <Link className={link} href="/admin/clinic/opd-day">
            Back to now
          </Link>
        </Notice>
      ) : shown && !open && round.ok && !id ? (
        <Notice>
          No schedule is published now.{" "}
          <Link className={link} href={`/admin/clinic/schedule?view=make&cohort=${cohortId}`}>
            Make one
          </Link>
        </Notice>
      ) : null}
      {shown ? (
        <OpdDay
          key={`${id}|${sp.student ?? ""}|${sp.date ?? ""}|${batch ?? ""}|${sp.add ?? ""}`}
          initial={shown}
          actions={{ place: placeStudents, reload: loadPlaceBoard }}
          canWrite={write}
          student={sp.student ?? null}
          date={sp.date ?? null}
          batch={batch}
          adding={sp.add === "1"}
          over={days}
        />
      ) : !round.ok && round.code !== "unavailable" ? (
        <ClinicLoadError res={round} what="the OPD days" />
      ) : board && !board.ok ? (
        <Empty>{board.error}</Empty>
      ) : (
        <Empty>
          No schedule is published yet.{" "}
          <Link className={link} href={`/admin/clinic/schedule?view=make&cohort=${cohortId}`}>
            Make it first
          </Link>
          .
        </Empty>
      )}
      {old ? null : <OpdSteps cohortId={cohortId} here="days" />}
      {more.length ? (
        <details className="group/older min-w-0">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 type-body font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            Older batches
            <ChevronDown aria-hidden className="size-4 transition-transform group-open/older:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul className="flex min-w-0 flex-col">
            {more.map((c) => (
              <li key={c.id}>
                <Link className={`${link} inline-flex min-h-11 items-center`} href={`/admin/clinic/opd-day?cohort=${c.id}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </AdminPage>
  );
}
