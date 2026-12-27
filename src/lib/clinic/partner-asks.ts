import "server-only";
import { z } from "zod";
import type { ClinicBatch } from "@/lib/app-api/contract";
import type { AdminPartnerAsks, DaySlot, PartnerAnswer, PartnerAnswerResult, PartnerAsk, PartnerAsks } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { adminCohort, loadSettings, must, namesOf, todayOf, type Db } from "./data";
import { needDay, softDay, type DayRes } from "./day-settings";
import { fmtDay } from "./opd-day-memory";
import { opdNotice } from "./round-notice";
import type { RepairMove, RoundInput, RoundPlan } from "./round-plan";
import { timesOf } from "./teams";
import { instant } from "./time";
import { tellAdminsOf } from "./travel";
import type { AssignmentRow } from "./types";

/**
 * "Come alone, or move too?" (owner, 26 Dec 2026). When one of a travel pair
 * loses a shared OPD day (leave, days away), the other keeps theirs and is
 * asked. Only while the batch's switch ask_partner is on; off, both move at
 * once as before (./round-plan.ts repairPlan). No answer means: alone.
 *
 * ./rounds.ts imports this file, so what needs the schedule is loaded at call time.
 */
type Row = { id: string; cohort_id: string; user_id: string; partner_id: string; date: string; batch: ClinicBatch; answer: PartnerAnswer | null; result: PartnerAnswerResult["result"] | null; answered_at: string | null; closed_at: string | null; created_at: string };
export const partnerAnswerSchema = z.object({ answer: z.enum(["alone", "move"]) }).strict();

const iso = (now: number) => new Date(now).toISOString();
const nameIn = (names: ReadonlyMap<string, { name: string | null }>, u: string) => names.get(u)?.name?.trim() || "Your travel partner";

/** After the schedule moved days: one question for each partner who now comes alone. Asked once for each day. Never throws. */
export async function askPartners(db: Db, cohortId: string, moves: readonly RepairMove[], plan: RoundPlan, together: RoundInput["together"], now: number): Promise<void> {
  try {
    const rows: Omit<Row, "id" | "answer" | "result" | "answered_at" | "closed_at">[] = [];
    for (const m of moves) {
      for (const mate of (together ?? []).find((g) => g.includes(m.userId)) ?? []) {
        if (mate === m.userId || !plan.visits.some((v) => v.userId === mate && v.date === m.from && v.batch === m.batch)) continue;
        rows.push({ cohort_id: cohortId, user_id: mate, partner_id: m.userId, date: m.from, batch: m.batch, created_at: iso(now) });
      }
    }
    if (!rows.length) return;
    // Asked before and closed (the leave was taken back, then given again): it opens again. A given answer stays.
    must(await db.from("clinic_partner_asks").upsert(rows.map((r) => ({ id: crypto.randomUUID(), ...r })), { onConflict: "cohort_id,user_id,partner_id,date", ignoreDuplicates: true }), null);
    const names = await namesOf(db, rows.map((r) => r.partner_id));
    for (const r of rows) {
      const again = must((await db.from("clinic_partner_asks").update({ closed_at: null, answer: null, result: null, answered_at: null, created_at: iso(now) }).eq("cohort_id", cohortId).eq("user_id", r.user_id).eq("partner_id", r.partner_id).eq("date", r.date).not("closed_at", "is", null).select("id")) as DayRes<{ id: string }[]>, []);
      const who = nameIn(names, r.partner_id);
      await opdNotice({ userId: r.user_id, title: `${who} does not come on ${fmtDay(r.date)}`, text: `Come alone, or move too? Open VIBHA to choose. If you do nothing, you come alone.`, sentBy: null, key: `opd-partner:${cohortId}:${r.user_id}:${r.partner_id}:${r.date}${again.length ? `:${now}` : ""}` });
    }
  } catch (e) {
    console.warn("opd partner not asked:", e instanceof Error ? e.message : e);
  }
}

/** The partner comes on that day after all: the question goes, and who was asked hears it. Never throws. */
export async function closePartnerAsks(db: Db, cohortId: string, partnerId: string, now: number): Promise<void> {
  try {
    const rows = softDay((await db.from("clinic_partner_asks").select("*").eq("cohort_id", cohortId).eq("partner_id", partnerId).is("closed_at", null).gte("date", todayOf(now))) as DayRes<Row[]>, []) ?? [];
    if (!rows.length) return;
    const back = new Set(must((await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", cohortId).eq("user_id", partnerId).eq("state", "published")) as DayRes<DaySlot[]>, []).map((d) => `${d.date}|${d.batch}`));
    const who = nameIn(await namesOf(db, [partnerId]), partnerId);
    for (const r of rows.filter((x) => back.has(`${x.date}|${x.batch}`))) {
      const done = must((await db.from("clinic_partner_asks").update({ closed_at: iso(now) }).eq("id", r.id).is("closed_at", null).select("id")) as DayRes<{ id: string }[]>, []);
      if (done.length) await notifyClinic({ userIds: [r.user_id], title: `${who} comes after all`, text: `${who} comes on ${fmtDay(r.date)} after all.${r.result === "moved" ? " Your new day stays. Ask for another day if you want to come together." : ""}`, sentBy: null, link: "/opd", linkLabel: "Open OPD" });
    }
  } catch (e) {
    console.warn("opd partner question not closed:", e instanceof Error ? e.message : e);
  }
}

/** The day the partner has now in place of that one. */
async function partnerDayOf(db: Db, r: Row, days: readonly AssignmentRow[]): Promise<DaySlot | null> {
  const e = (await db.from("clinic_opd_events").select("to_date, created_at").eq("cohort_id", r.cohort_id).eq("user_id", r.partner_id).eq("action", "moved").eq("from_date", r.date).order("created_at", { ascending: false }).limit(1)) as DayRes<{ to_date: string | null }[]>;
  const to = e.data?.[0]?.to_date;
  const d = to ? days.find((x) => x.user_id === r.partner_id && x.cohort_id === r.cohort_id && x.date === to) : undefined;
  return d ? { date: d.date, batch: d.batch } : null;
}

/** My open questions: I still come that day, my partner does not, and it has not begun. */
async function openAsks(db: Db, userId: string, now: number): Promise<{ row: Row; partnerDay: DaySlot | null; until: number }[] | null> {
  const rows = softDay((await db.from("clinic_partner_asks").select("*").eq("user_id", userId).is("closed_at", null).is("answer", null).gte("date", todayOf(now)).order("date")) as DayRes<Row[]>, []);
  if (!rows?.length) return rows && [];
  const days = must((await db.from("clinic_opd_assignments").select("*").in("user_id", [userId, ...rows.map((r) => r.partner_id)]).eq("state", "published").gte("date", todayOf(now))) as DayRes<AssignmentRow[]>, []);
  const has = (u: string, r: Row) => days.some((d) => d.user_id === u && d.cohort_id === r.cohort_id && d.date === r.date && d.batch === r.batch);
  const out = [];
  for (const row of rows) {
    const until = instant(row.date, timesOf(await loadSettings(db, row.cohort_id))[row.batch].start);
    if (until > now && has(userId, row) && !has(row.partner_id, row)) out.push({ row, partnerDay: await partnerDayOf(db, row, days), until });
  }
  return out;
}

/** GET /clinic/opd/partner-asks */
export async function myPartnerAsks(db: Db, userId: string, now: number): Promise<PartnerAsks> {
  const open = await openAsks(db, userId, now);
  if (!open) return { v: 1, ready: false, asks: [] };
  const names = await namesOf(db, open.map((o) => o.row.partner_id));
  const asks: PartnerAsk[] = [];
  for (const o of open) {
    const partner = nameIn(names, o.row.partner_id);
    asks.push({ id: o.row.id, slot: { date: o.row.date, batch: o.row.batch }, partner, partnerDay: o.partnerDay, text: `${partner} does not come on ${fmtDay(o.row.date)}. Come alone, or move too?`, canMove: await fits(db, userId, o.row, o.partnerDay, now), until: iso(o.until) });
  }
  return { v: 1, ready: true, asks };
}

/** There is a place for me on the partner's day, and my own day can still be given up. */
async function fits(db: Db, userId: string, r: Row, to: DaySlot | null, now: number): Promise<boolean> {
  if (!to) return false;
  try {
    const [{ seatBoard }, { placeStop }] = await Promise.all([import("./free-seats"), import("./place")]);
    const s = await seatBoard(db, r.cohort_id, now);
    return "board" in s && !placeStop(s.board, [userId], to.date, to.batch, Infinity) && Boolean(s.board.people.find((p) => p.userId === userId)?.movable.includes(r.date));
  } catch {
    return false;
  }
}

/** POST /clinic/opd/partner-asks/:id */
export async function answerPartnerAsk(db: Db, userId: string, id: string, answer: PartnerAnswer, now: number): Promise<PartnerAnswerResult> {
  const row = needDay((await db.from("clinic_partner_asks").select("*").eq("id", id).eq("user_id", userId).maybeSingle()) as DayRes<Row>, null as Row | null);
  if (!row) throw new ApiFail("not_found", "That question was not found.");
  const partner = nameIn(await namesOf(db, [row.partner_id]), row.partner_id);
  const view = async (result: PartnerAnswerResult["result"]): Promise<PartnerAnswerResult> => {
    const mine = must((await db.from("clinic_opd_assignments").select("*").eq("cohort_id", row.cohort_id).in("user_id", [userId, row.partner_id]).eq("state", "published")) as DayRes<AssignmentRow[]>, []);
    const to = result === "moved" ? await partnerDayOf(db, row, mine) : null;
    const here = { date: row.date, batch: row.batch };
    if (result === "moved") return { answer: "move", result, day: to, message: to ? `Moved. You come on ${fmtDay(to.date)} with ${partner}.` : "Moved." };
    return result === "asked" ? { answer: "move", result, day: here, message: "There is no place on that day, so the admin decides. Your day stays until then." } : { answer: "alone", result, day: here, message: `You come alone on ${fmtDay(row.date)}.` };
  };
  if (row.answer) {
    if (row.answer === answer && row.result) return view(row.result);
    throw new ApiFail("conflict", "You already answered this.", { reason: "answered" });
  }
  const open = (await openAsks(db, userId, now))?.find((o) => o.row.id === id);
  if (!open) throw new ApiFail("conflict", "This question is over. Reload and look again.", { reason: "over" });
  // Only the first tap decides; a failed move gives the question back.
  const claimed = must((await db.from("clinic_partner_asks").update({ answer, result: answer === "alone" ? "stays" : null, answered_at: iso(now) }).eq("id", id).is("answer", null).is("closed_at", null).select("id")) as DayRes<{ id: string }[]>, []);
  if (!claimed.length) throw new ApiFail("conflict", "You already answered this.", { reason: "answered" });
  if (answer === "alone") return view("stays");
  try {
    const result = await moveToo(db, userId, row, open.partnerDay, partner, now);
    must(await db.from("clinic_partner_asks").update({ result }).eq("id", id), null);
    if (result === "moved") await tellAdminsOf(db, userId, (who) => ({ title: `${who} moved with ${partner}`, text: `${who} comes on ${fmtDay(open.partnerDay!.date)} instead of ${fmtDay(row.date)}, with ${partner}.` }), `/admin/clinic/opd-board?cohort=${row.cohort_id}`, "Open OPD");
    return view(result);
  } catch (e) {
    await db.from("clinic_partner_asks").update({ answer: null, result: null, answered_at: null }).eq("id", id);
    throw e;
  }
}

/** To the partner's day when there is a place; else it becomes a normal request the admin decides. */
async function moveToo(db: Db, userId: string, r: Row, to: DaySlot | null, partner: string, now: number): Promise<"moved" | "asked"> {
  if (to && (await fits(db, userId, r, to, now))) {
    const [{ placeOn }, { ALL_OK }] = await Promise.all([import("./free-seats"), import("./place-by-hand")]);
    try {
      await placeOn(db, r.cohort_id, { action: "add", userIds: [userId], date: to.date, batch: to.batch, instead: { [userId]: r.date }, ok: [...ALL_OK] }, userId, now);
      return "moved";
    } catch (e) {
      // The place was taken in this moment: the admin decides.
      if (!(e instanceof ApiFail) || e.code !== "conflict") throw e;
    }
  }
  if (r.date <= todayOf(now)) throw new ApiFail("conflict", "It is too late to move this day in the app. Write to the admin.", { reason: "too_late" });
  const { askChange } = await import("./change-requests");
  await askChange(db, userId, { cohortId: r.cohort_id, kind: "date", fromDate: r.date, reason: `Travels with ${partner}, who does not come that day.` }, now);
  return "asked";
}

/** GET /clinic/admin/opd/partner-asks */
export async function adminPartnerAsks(db: Db, cohort: string | null, now: number): Promise<AdminPartnerAsks> {
  const { cohortId } = await adminCohort(db, cohort);
  const rows = cohortId ? softDay((await db.from("clinic_partner_asks").select("*").eq("cohort_id", cohortId).is("closed_at", null).gte("date", todayOf(now)).order("date")) as DayRes<Row[]>, []) : [];
  if (!rows) return { v: 1, ready: false, items: [] };
  const ids = rows.flatMap((r) => [r.user_id, r.partner_id]);
  const [names, days] = await Promise.all([namesOf(db, ids), rows.length ? db.from("clinic_opd_assignments").select("*").in("user_id", ids).eq("state", "published") : { data: [], error: null }]);
  const person = (u: string) => ({ userId: u, name: names.get(u)?.name ?? null, roll: names.get(u)?.roll ?? null });
  const all = must(days as DayRes<AssignmentRow[]>, []);
  const items: AdminPartnerAsks["items"] = [];
  for (const r of rows) items.push({ id: r.id, who: person(r.user_id), partner: person(r.partner_id), slot: { date: r.date, batch: r.batch }, partnerDay: await partnerDayOf(db, r, all), answer: r.answer, result: r.result, askedAt: iso(Date.parse(r.created_at)), answeredAt: r.answered_at ? iso(Date.parse(r.answered_at)) : null });
  return { v: 1, ready: true, items };
}
