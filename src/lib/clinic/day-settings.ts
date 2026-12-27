import "server-only";
import { z } from "zod";
import type { OpdDaySettings, OpdDaySettingsBody } from "@/lib/app-api/contract-day";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, must, requireCohort, todayOf, type Db } from "./data";
import { assertCohortOpen, paperRules } from "./papers/records";

/**
 * The switches and numbers of 2026_12_26_server_day.sql, on the batch's OPD
 * settings row: reflections, papers by themselves, asking the travel partner,
 * seats in one session. Every switch is off until the admin turns it on, and
 * reads as off before the database step, so nothing changes by itself.
 */
export const DAY_STEP = "This is not switched on yet. It starts once the reflections and OPD info database update is run.";
export const DEFAULT_SEATS = 4;
export const DEFAULT_REFLECTION_DAYS = 2;

export type DbErr = { code?: string; message?: string } | null;
export type DayRes<T> = { data: T | null; error: DbErr };
/** A table or column of this step is not there yet. */
export const dayStepMissing = (e: DbErr | undefined): boolean => Boolean(e) && (tableMissing(e) || e!.code === "42703" || e!.code === "PGRST204");
export const notReady = () => new ApiFail("unavailable", DAY_STEP, { reason: "not_ready" });
/** The rows, or null before the database step. */
export const softDay = <T>(r: DayRes<T>, none: T): T | null => (r.error && dayStepMissing(r.error) ? null : must(r, none));
/** The rows, or "not switched on yet" in words. */
export function needDay<T>(r: DayRes<T>, none: T): T {
  if (r.error && dayStepMissing(r.error)) throw notReady();
  return must(r, none);
}

const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

export function daySettingsOf(cohortId: string, row: Record<string, unknown> | null, graceDays: number): OpdDaySettings {
  const message = num(row?.papers_message_day, Math.max(1, graceDays));
  return {
    v: 1,
    ready: typeof row?.reflections_on === "boolean",
    cohortId,
    reflections: row?.reflections_on === true,
    reflectionDays: num(row?.reflection_days, DEFAULT_REFLECTION_DAYS),
    reflectionsFrom: (row?.reflections_from as string | null) ?? null,
    certificateWaits: row?.cert_needs_reflections === true,
    papersAuto: row?.papers_auto === true,
    papersMessageDay: message,
    papersCardDay: num(row?.papers_card_day, message + 2),
    papersLastDay: graceDays,
    papersFrom: (row?.papers_auto_from as string | null) ?? null,
    askPartner: row?.ask_partner === true,
    seats: num(row?.session_seats, DEFAULT_SEATS),
  };
}

const rowOf = async (db: Db, cohortId: string) => must((await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as DayRes<Record<string, unknown>>, null as Record<string, unknown> | null);

export async function daySettings(db: Db, cohortId: string): Promise<OpdDaySettings> {
  const [row, rules] = await Promise.all([rowOf(db, cohortId), paperRules(db, cohortId)]);
  const s = daySettingsOf(cohortId, row, rules.graceDays);
  // A batch with no settings row yet: the columns cannot be seen on it, so they are asked for.
  if (!row) s.ready = !dayStepMissing(((await db.from("clinic_opd_settings").select("reflections_on").limit(1)) as DayRes<unknown>).error);
  return s;
}

const range = (lo: number, hi: number) => z.number().int().min(lo).max(hi);
export const daySettingsSchema = z
  .object({ cohortId: z.string().uuid(), reflections: z.boolean(), reflectionDays: range(1, 14), certificateWaits: z.boolean(), papersAuto: z.boolean(), papersMessageDay: range(1, 30).nullable(), papersCardDay: range(1, 45).nullable(), askPartner: z.boolean(), seats: range(1, 12) })
  .partial()
  .required({ cohortId: true })
  .strict();

export const getDaySettings = async (db: Db, cohort: string | null): Promise<OpdDaySettings> => daySettings(db, await requireCohort(db, cohort));

/** Super Admin only (the route checks). */
export async function saveDaySettings(db: Db, b: OpdDaySettingsBody, actor: string, now: number): Promise<OpdDaySettings> {
  const cohortId = await requireCohort(db, b.cohortId);
  await assertSandbox([cohortId]);
  await assertCohortOpen(db, cohortId);
  const was = await daySettings(db, cohortId);
  if (!was.ready) throw notReady();
  // Checked on the numbers as they will be: his own ones, else the ones that follow the last date.
  const next = daySettingsOf(cohortId, { ...(await rowOf(db, cohortId)), ...(b.papersMessageDay === undefined ? {} : { papers_message_day: b.papersMessageDay }), ...(b.papersCardDay === undefined ? {} : { papers_card_day: b.papersCardDay }) }, was.papersLastDay);
  if (next.papersCardDay <= next.papersMessageDay) throw new ApiFail("bad_request", "The card must come after the message to the student.", { fields: ["papersCardDay"] });
  const today = todayOf(now);
  const row = {
    cohort_id: cohortId,
    ...(b.reflections === undefined ? {} : { reflections_on: b.reflections }),
    // The first day it was on stays: switching off and on again never makes old work late.
    ...(b.reflections && !was.reflectionsFrom ? { reflections_from: today } : {}),
    ...(b.reflectionDays === undefined ? {} : { reflection_days: b.reflectionDays }),
    ...(b.certificateWaits === undefined ? {} : { cert_needs_reflections: b.certificateWaits }),
    ...(b.papersAuto === undefined ? {} : { papers_auto: b.papersAuto }),
    // From today on each time it is switched on: nobody hears about the days it was off.
    ...(b.papersAuto && !was.papersAuto ? { papers_auto_from: today } : {}),
    ...(b.papersMessageDay === undefined ? {} : { papers_message_day: b.papersMessageDay }),
    ...(b.papersCardDay === undefined ? {} : { papers_card_day: b.papersCardDay }),
    ...(b.askPartner === undefined ? {} : { ask_partner: b.askPartner }),
    ...(b.seats === undefined ? {} : { session_seats: b.seats }),
    updated_by: actor,
    updated_at: new Date(now).toISOString(),
  };
  needDay((await db.from("clinic_opd_settings").upsert(row, { onConflict: "cohort_id" })) as DayRes<null>, null);
  return daySettings(db, cohortId);
}
