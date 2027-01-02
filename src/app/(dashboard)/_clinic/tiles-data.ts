import "server-only";

import { opdDayData, withReach } from "@/components/clinic/opd-day-card";
import { dayLong, timeRange } from "@/components/clinic/format";
import { casesText, statusLine } from "@/components/clinic/opd-plan-card";
import type { LastLine } from "@/components/offline/keep-today";
import { prefCard } from "@/components/clinic/round-format";
import type { ClinicDay, ClinicMySession, ClinicToday, ClinicTodayRoundFields } from "@/lib/app-api/contract";
import { latestMiss } from "@/lib/clinic/missed";
import { addDays, localDate, mondayOf } from "@/lib/clinic/time";
import type { HomeBlocksProps } from "../dashboard/home-blocks";
import { casesTile, classTile, nextClass, opdTile, scanTile, teamTile } from "../dashboard/today-tiles";
import { myOpdPlan } from "../opd/actions";
import { loadMyAttendance, loadMyOpd, loadMyOpdDay, loadToday, loadWeek } from "./bridge";
import { loadMyRound } from "./round-bridge";
import { loadMyTeam } from "./team-bridge";

export type ClinicTiles = {
  /** null: this person has no clinic. "failed": it exists but did not load. */
  clinic: HomeBlocksProps["clinic"];
  /** The newest change to my OPD days, in words. */
  changed: string | null;
  /** The newest class they missed this week. */
  missed: ClinicMySession | null;
  round: Awaited<ReturnType<typeof myRoundOrNull>>;
  today: (ClinicToday & ClinicTodayRoundFields) | null;
  /** This week, and with `twoWeeks` the next one too. */
  days: ClinicDay[];
  /** My OPD days, as far as they are planned (the Clinic calendar). */
  opdDays: { date: string; start: string | null; end: string | null }[];
  error: string | null;
  /** The next OPD, the next class and the case count with full dates, for the page shown without internet. */
  keep: LastLine[];
};

const myRoundOrNull = async () => {
  const r = await loadMyRound().catch(() => null);
  return r?.ok ? r.data : null;
};

/** What the clinic tiles say, for Today and for the Clinic page: one loader, so the two never disagree. */
export async function loadClinicTiles(now: number, { twoWeeks = false }: { twoWeeks?: boolean } = {}): Promise<ClinicTiles> {
  const nextMonday = addDays(mondayOf(localDate(now)), 7);
  const [todayRes, weekRes, nextRes, planRes, teamRes, round, opdRes, attRes] = await Promise.all([
    loadToday().catch(() => null),
    loadWeek().catch(() => null),
    twoWeeks ? loadWeek(nextMonday).catch(() => null) : null,
    myOpdPlan().catch(() => null),
    loadMyTeam().catch(() => null),
    myRoundOrNull(),
    loadMyOpd().catch(() => null),
    loadMyAttendance().catch(() => null),
  ]);
  const today = todayRes?.ok ? todayRes.data : null;
  const plan = planRes?.ok ? planRes.data : null;
  const team = teamTile(teamRes?.ok ? teamRes.data : null);
  const days = [...(weekRes?.ok ? weekRes.data.days : []), ...(nextRes?.ok ? nextRes.data.days : [])];
  const opdDays = opdRes?.ok ? opdRes.data.visits.filter((v) => v.state !== "on_leave").map((v) => ({ date: v.date, start: v.start, end: v.end })) : [];
  const none = { keep: [] as LastLine[], changed: null, missed: null, round, today, days, opdDays, error: todayRes && !todayRes.ok ? todayRes.error : null };
  // "unavailable" is a clinic that is not set up; any other failure is said, not hidden.
  if (!today) return { ...none, clinic: todayRes && !todayRes.ok && todayRes.code === "unavailable" ? null : "failed" };
  let coming = nextClass(weekRes?.ok ? days.flatMap((d) => d.sessions) : today.sessions, now);
  if (!coming && weekRes?.ok && !nextRes) {
    // The week answer ends on Sunday: look one week further.
    const more = await loadWeek(addDays(weekRes.data.from, 7)).catch(() => null);
    coming = more?.ok ? nextClass(more.data.days.flatMap((d) => d.sessions), now) : null;
  }
  const opd = opdTile(today, plan, team?.title ?? null, plan ? statusLine(plan.status, { startDate: plan.startDate, required: plan.cases.required }) : null);
  const miss = attRes?.ok ? latestMiss(attRes.data.sessions, today.date) : null;
  const form = today.prefDue && !today.prefDue.filled ? prefCard(today.prefDue, false) : null;
  // In no batch, or a batch with no sessions, OPD or team: this person has no clinic, so no empty tiles.
  const day = opdRes?.ok ? await withReach(opdDayData(opdRes.data.visits, now), loadMyOpdDay) : null;
  if (!today.cohortId || !(coming || opd || day || team || form || today.sessions.length)) return { ...none, missed: miss, clinic: null };
  return {
    ...none,
    clinic: {
      day,
      opd,
      nextClass: classTile(coming, today.date),
      scan: scanTile(today.sessions, now),
      cases: casesTile(plan),
      team,
      leavesLeft: today.leavesLeft,
      note: today.note,
      form,
      logsDue: today.logsDue,
    },
    keep: [
      ...(day ? [{ label: day.date > today.date ? "Next OPD" : "OPD day", text: [dayLong(day.date), timeRange(day.start, day.end)].filter(Boolean).join(", ") }] : []),
      ...(coming ? [{ label: "Next class", text: `${dayLong(coming.date)}, ${timeRange(coming.start, coming.end)}. ${coming.title || "Class"}` }] : []),
      ...(plan?.cases.required ? [{ label: "My cases", text: casesText(plan.cases) }] : []),
    ],
    // While its class is still the next one on the page it is not said twice.
    missed: miss && miss.id !== coming?.id ? miss : null,
    changed: plan?.updates[0]?.text ?? null,
  };
}
