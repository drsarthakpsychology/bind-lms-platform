import Link from "next/link";

import { loadOverview, loadPublishedPlan, loadSessions } from "../../../_clinic/bridge";
import { loadPlaceBoard, loadRoundAdmin, placeStudents } from "../../../_clinic/round-bridge";
import type { ClinicBatch, ClinicPlan } from "@/lib/app-api/contract";
import { allDays, freeSeats, sessionAt, type SeatDay } from "@/lib/clinic/place";
import { isDate } from "@/lib/clinic/time";
import { AdminPage, Empty, link } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { OpdDay } from "../_ui/opd-day";
import { OpdSteps } from "../_ui/opd-steps";
import { OpdWeek } from "../_ui/opd-week";
import { OpdWeekWide } from "../_ui/opd-week-wide";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { publishedId } from "../_ui/round-logic";

export const dynamic = "force-dynamic";
export const metadata = { title: "OPD" };

const seatDays = (p: ClinicPlan): SeatDay[] =>
  p.days.flatMap((d) => (["morning", "evening"] as const).filter((b) => d[b].seats > 0 || d[b].people.length).map((b) => ({ date: d.date, batch: b, people: d[b].people.map((x) => ({ userId: x.userId, name: x.name })) })));

/**
 * The OPD page (owner, 23 Dec 2026): this week's days with the names, then a
 * month calendar where any day opens, and a student can be put on any open one
 * by hand. ?student= opens with that student picked, ?date= and ?batch= on that
 * session, ?add=1 has Add student open there, and ?week= is another week in the
 * wide view. Setting OPD up (steps 1 to 4) is one row underneath.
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
  const [round, plan] = await Promise.all([loadRoundAdmin(cohortId), loadPublishedPlan(cohortId)]);
  const id = round.ok && round.data.ready ? publishedId(round.data) : null;
  const live = plan.ok ? seatDays(plan.data) : [];
  const past = live.filter((s) => s.date <= today);
  const [board, sessions] = await Promise.all([id ? loadPlaceBoard(id) : null, past.length ? loadSessions(cohortId, past[0]!.date, today) : null]);
  const pageOf = new Map((sessions?.ok ? sessions.data.sessions : []).map((s) => [`${s.date}|${s.kind}`, `/admin/clinic/session/${s.id}`]));
  const sessionHref = (date: string, batch: ClinicBatch) => pageOf.get(`${date}|opd_${batch}`) ?? null;
  const open = board?.ok ? board.data : null;
  const days = allDays(live, open, today);
  const write = canWrite && round.ok && round.data.canWrite;
  const batch = sp.batch === "morning" || sp.batch === "evening" ? sp.batch : null;
  const base = `/admin/clinic/opd-day?cohort=${cohortId}`;
  const week = typeof sp.week === "string" && isDate(sp.week) ? sp.week : null;
  const inWeek = week ? `${base}&week=${week}` : base;
  return (
    <AdminPage title="OPD" opened={Boolean(sp.student)} actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(c) => `/admin/clinic/opd-day?cohort=${c}`} />}>
      {days.length && !sp.student ? <OpdWeek days={days} today={today} sessionHref={sessionHref} dayHref={(d, b) => `${base}&date=${d}&batch=${b}#opd-day-title`} canWrite={write} /> : null}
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
      {open ? (
        <OpdDay
          key={`${id}|${sp.student ?? ""}|${sp.date ?? ""}|${batch ?? ""}|${sp.add ?? ""}`}
          initial={open}
          actions={{ place: placeStudents, reload: loadPlaceBoard }}
          canWrite={write}
          student={sp.student ?? null}
          date={sp.date ?? null}
          batch={batch}
          adding={sp.add === "1"}
          over={past.map((s) => ({ ...s, href: sessionHref(s.date, s.batch) }))}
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
      <OpdSteps cohortId={cohortId} here="days" />
    </AdminPage>
  );
}
