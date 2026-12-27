import { timeWords } from "@/lib/times";
import "server-only";
import { z } from "zod";
import type { ClinicBatch, ClinicRequestDecideBody, ClinicRequestDecideResult, ClinicRequestItem, ClinicRequests, ClinicRequestSection } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { decideLeave, takeBackLeave } from "./admin";
import { takeBackChange } from "./change-requests";
import { adminCohort, assertSandbox, balanceOf, cohortStudents, loadBundle, must, namesOf, todayOf, type Db } from "./data";
import { needsDay } from "./needs-day";
import { decideDayRequest } from "./day-requests";
import { adminPatchRange, readRanges, shown, type RangeRow } from "./engine/away-ranges";
import { leaveCost } from "./leave";
import { decideOnline, onlineQueue, takeBackOnline } from "./online-store";
import { keptLine } from "./opd-day-memory";
import { readPairs } from "./engine/pairs";
import { loadRounds, publishedRound } from "./rounds";
import { isOpdKind } from "./scannable";
import { namesOfAll, partedFrom } from "./travel-partners";
import { requestsOf, syncSchedule, WEEKDAY_NAMES, isWeekdayRow, type DayRequestRow } from "./teams";
import { hhmm } from "./time";
import type { LeaveRow } from "./types";

/**
 * The admin's one Requests page: Leave (classes), OPD leave and Online attendance, waiting first
 * (oldest first) and then decided (newest first). Approve, Decline and Take back go through the
 * same rules as before for each kind (admin.ts, away-ranges.ts, change-requests.ts,
 * online-store.ts); this file only puts them in one list and one door.
 */

export const requestDecideSchema = z
  .object({
    source: z.enum(["leave", "range", "change", "online"]),
    id: z.string().uuid(),
    decision: z.enum(["approve", "decline", "take_back"]),
    note: z.string().trim().max(200).optional(),
    partners: z.literal("together").optional(),
  })
  .strict();

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const STATUS = { pending: "waiting", approved: "approved", rejected: "declined", declined: "declined" } as const;
/** Decided requests shown in each part. */
const DECIDED_MAX = 60;

/** When it is about, for admin Today (what must be answered first). Never sent by the Requests page itself. */
export type RequestAbout = {
  /** The first day it asks about, and the time of that session when it is one. */
  date: string | null;
  start: string | null;
  /** OPD days it covers, as "2026-12-30|evening" (an OPD leave). */
  opdDays: string[];
  /** Asks to leave a session early. */
  early?: true;
  /** A change request: what kind. */
  change?: { kind: "date" | "batch" | "weekday" | "other"; fromDate: string | null; toBatch: ClinicBatch | null };
};
export type RequestWithDay = ClinicRequestItem & { about: RequestAbout };
export type RequestsWithDays = Omit<ClinicRequests, "sections"> & { sections: Record<ClinicRequestSection, { waiting: RequestWithDay[]; decided: RequestWithDay[] }> };
type Raw = Omit<RequestWithDay, "name" | "roll">;
const NO_DAY: RequestAbout = { date: null, start: null, opdDays: [] };

function changeWhat(r: DayRequestRow): string {
  if (isWeekdayRow(r)) return `Always come on ${WEEKDAY_NAMES[r.weekday!]}s`;
  if (r.kind === "date" && r.from_date) return `Cannot come to OPD on ${fmtDay(r.from_date)}`;
  if (r.kind === "batch" && r.to_batch) return `Move to the ${r.to_batch} OPD`;
  return "Other OPD request";
}

function rangeWhat(r: Pick<RangeRow, "from_date" | "to_date">): string {
  return r.from_date === r.to_date ? `OPD leave, ${fmtDay(r.from_date)}` : `OPD leave, ${fmtDay(r.from_date)} to ${fmtDay(r.to_date)}`;
}

/** GET /clinic/admin/requests */
export async function adminRequests(db: Db, cohort: string | null | undefined, canWrite: boolean, now: number): Promise<ClinicRequests> {
  const r = await requestsWithDays(db, cohort, canWrite, now);
  const plain = (list: RequestWithDay[]): ClinicRequestItem[] => list.map((x) => {
    const { about: _about, ...item } = x;
    void _about;
    return item;
  });
  const of = (k: ClinicRequestSection) => ({ waiting: plain(r.sections[k].waiting), decided: plain(r.sections[k].decided) });
  return { ...r, sections: { leave: of("leave"), opd: of("opd"), online: of("online") } };
}

/** The same list, each with the day it is about. */
export async function requestsWithDays(db: Db, cohort: string | null | undefined, canWrite: boolean, now: number): Promise<RequestsWithDays> {
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const sections = (): RequestsWithDays["sections"] => ({ leave: { waiting: [], decided: [] }, opd: { waiting: [], decided: [] }, online: { waiting: [], decided: [] } });
  if (!cohortId) return { v: 1, cohorts, cohortId: null, canWrite, sections: sections() };
  const [b, people] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), cohortStudents(db, cohortId)]);
  const owed = await needsDay(db, cohortId, people, todayOf(now), now);
  const raw: Raw[] = [];

  for (const l of b.leaves) {
    if (l.kind === "missed" || l.status === "cancelled") continue;
    const list = l.session_ids.map((id) => b.sessionById.get(id)).filter((s) => s !== undefined);
    const opd = l.kind === "leave" && list.some((s) => isOpdKind(s.kind));
    const names = list.map((s) => `${opd && isOpdKind(s.kind) ? (s.kind === "opd_morning" ? "Morning OPD" : "Evening OPD") : s.title}, ${fmtDay(s.date)}, ${timeWords(s.start_time)}`);
    const what = names.join("; ") || "A session that was removed";
    const first = [...list].sort((x, y) => x.date.localeCompare(y.date) || x.start_time.localeCompare(y.start_time)).find((s) => s.date >= todayOf(now)) ?? list[0];
    const about: RequestAbout = { date: first?.date ?? null, start: first ? hhmm(first.start_time) : null, opdDays: list.filter((s) => isOpdKind(s.kind)).map((s) => `${s.date}|${s.kind === "opd_morning" ? "morning" : "evening"}`), ...(l.kind === "early" ? { early: true as const } : {}) };
    raw.push({ about, id: l.id, section: opd ? "opd" : "leave", source: "leave", userId: l.user_id, what: l.kind === "early" ? `Leave early at ${timeWords(l.leave_at ?? "")}: ${what}` : what, reason: l.reason, status: STATUS[l.status as "pending"], note: l.decision_note, createdAt: l.created_at, decidedAt: l.decided_at, leaves: leavesOf(b, l) });
  }
  // Days off OPD the students asked for (the ones they set themselves in time are their own answers, not requests).
  for (const r of ((await readRanges(db, cohortId).catch(() => null)) ?? []).filter(shown)) {
    if (r.created_by !== r.user_id || (r.status === "approved" && !r.decided_at)) continue;
    raw.push({ about: { ...NO_DAY, date: r.from_date }, id: r.id, section: "opd", source: "range", userId: r.user_id, what: rangeWhat(r), reason: r.reason, status: STATUS[r.status], note: null, createdAt: r.created_at, decidedAt: r.decided_at, leaves: null });
  }
  const changes = (await requestsOf(db, cohortId)) ?? [];
  const partners = await partnersOf(db, cohortId, changes).catch(() => new Map<string, NonNullable<ClinicRequestItem["partners"]>>());
  for (const r of changes) {
    if (r.status === "withdrawn") continue;
    const mates = partners.get(r.id);
    raw.push({ about: { ...NO_DAY, date: r.from_date ?? null, change: { kind: r.kind ?? "weekday", fromDate: r.from_date ?? null, toBatch: r.to_batch ?? null } }, ...(mates ? { partners: mates } : {}), id: r.id, section: "opd", source: "change", userId: r.user_id, what: changeWhat(r), reason: r.reason ?? null, status: STATUS[r.status as "pending"], note: r.decision_note ?? null, createdAt: r.created_at, decidedAt: r.decided_at ?? null, leaves: null });
  }
  const online = await onlineQueue(db, cohortId, "all", now);
  for (const r of online.requests) {
    raw.push({ about: { ...NO_DAY, date: r.session.date, start: r.session.start }, id: r.id, section: "online", source: "online", userId: r.userId, what: `${r.session.title}, ${fmtDay(r.session.date)}, ${timeWords(r.session.start)}`, reason: r.reason, status: STATUS[r.status as "pending"], note: r.decisionNote, createdAt: r.createdAt, decidedAt: r.decidedAt, leaves: null });
  }

  const names = await namesOf(db, raw.map((r) => r.userId));
  const out = sections();
  for (const r of raw) out[r.section][r.status === "waiting" ? "waiting" : "decided"].push({ ...r, name: names.get(r.userId)?.name ?? null, roll: names.get(r.userId)?.roll ?? null });
  for (const k of Object.keys(out) as ClinicRequestSection[]) {
    out[k].waiting.sort((x, y) => x.createdAt.localeCompare(y.createdAt));
    out[k].decided = out[k].decided.sort((x, y) => (y.decidedAt ?? y.createdAt).localeCompare(x.decidedAt ?? x.createdAt)).slice(0, DECIDED_MAX);
  }
  return { v: 1, cohorts, cohortId, canWrite, sections: out, ...(owed.length ? { needsDay: owed } : {}) };
}

/** Waiting change requests that would part travel partners: who, and what the others asked for. */
async function partnersOf(db: Db, cohortId: string, rows: readonly DayRequestRow[]): Promise<Map<string, NonNullable<ClinicRequestItem["partners"]>>> {
  const out = new Map<string, NonNullable<ClinicRequestItem["partners"]>>();
  const open = rows.filter((r) => r.status === "pending" && ((r.kind === "date" && r.from_date) || (r.kind === "batch" && r.to_batch)));
  if (!open.length) return out;
  const groups = new Map<string, string[]>();
  for (const [u, g] of await readPairs(db, cohortId)) groups.set(g, [...(groups.get(g) ?? []), u]);
  const together = [...groups.values()].filter((g) => g.length > 1);
  const plan = together.length ? publishedRound((await loadRounds(db, cohortId)) ?? [])?.plan : null;
  if (!plan) return out;
  const found = open.map((r) => ({ r, ids: partedFrom(plan, together, r.user_id, r.kind === "date" ? { kind: "date", date: r.from_date! } : { kind: "batch", to: r.to_batch! }) })).filter((x) => x.ids.length);
  const all = [...new Set(found.flatMap((x) => x.ids))];
  const names = await namesOf(db, all);
  const asked = all.length ? ((await db.from("clinic_opd_round_prefs").select("user_id, time_pref, updated_at").eq("cohort_id", cohortId).in("user_id", all).order("updated_at")) as { data: { user_id: string; time_pref: string | null }[] | null }).data ?? [] : [];
  const prefOf = new Map(asked.map((p) => [p.user_id, p.time_pref]));
  const name = (u: string) => names.get(u)?.name ?? null;
  for (const { r, ids } of found) {
    // Morning strictly morning, evening strictly evening: a partner who asked for the other time is named.
    const against = r.kind === "batch" ? ids.filter((u) => prefOf.get(u) === (r.to_batch === "evening" ? "morning" : "evening")) : [];
    out.set(r.id, { names: namesOfAll(ids.map(name)), note: against.length ? `${namesOfAll(against.map(name))} asked for the ${r.to_batch === "evening" ? "morning" : "evening"}.` : null });
  }
  return out;
}

function leavesOf(b: Awaited<ReturnType<typeof loadBundle>>, l: LeaveRow): ClinicRequestItem["leaves"] {
  const uses = leaveCost(l);
  if (!uses) return null;
  const bal = balanceOf(b, l.user_id);
  return { uses, left: bal.left, over: l.status === "pending" ? bal.used + uses > bal.allowance : l.over_limit };
}

/** POST /clinic/admin/requests/decide */
export async function decideRequest(db: Db, body: ClinicRequestDecideBody, actor: string, now: number): Promise<ClinicRequestDecideResult> {
  const { id } = body;
  const note = body.note?.trim() || undefined;
  let more = "";
  let giveDay: ClinicRequestDecideResult["giveDay"];
  if (body.decision === "take_back") ({ more = "", giveDay } = await takeBack(db, body.source, id, actor, now));
  else {
    const approve = body.decision === "approve";
    if (body.source === "leave") await decideLeave(db, id, { decision: approve ? "approve" : "reject", ...(note ? { note } : {}) }, actor, now);
    else if (body.source === "change") {
      const r = await decideDayRequest(db, id, { decision: approve ? "approve" : "reject", ...(note ? { note } : {}), ...(approve && body.partners ? { apply: { partners: body.partners } } : {}) }, actor, now);
      if (r.told) more = ` ${r.told}`;
      if (r.needsDay?.length) giveDay = { userId: (await changeRow(db, id)).user_id, dates: r.needsDay };
    }
    else if (body.source === "range") {
      const r = await rangeRow(db, id);
      if (r.status !== "pending") throw new ApiFail("conflict", "This request was already decided. Reload the list.");
      await adminPatchRange(db, actor, id, { cohortId: r.cohort_id, status: approve ? "approved" : "declined" }, now);
    } else {
      const r = await decideOnline(db, { ids: [id], decision: approve ? "approve" : "decline", ...(note ? { note } : {}) }, actor, now);
      if (!r.changed) throw new ApiFail("conflict", approve && r.requests[0]?.status === "pending" ? "This student has approved leave for that class." : "This request was already decided. Reload the list.");
    }
  }
  const extra = giveDay ? { giveDay } : {};
  return body.decision === "take_back"
    ? { ok: true, status: "waiting", message: more ? `It is waiting again.${more}` : "Taken back. It is waiting again.", ...extra }
    : body.decision === "approve"
      ? { ok: true, status: "approved", message: `Approved. The student is told.${more}`, ...extra }
      : { ok: true, status: "declined", message: "Declined. The student is told." };
}

async function rangeRow(db: Db, id: string): Promise<RangeRow> {
  const r = must(await db.from("clinic_opd_away_ranges").select("*").eq("id", id).maybeSingle(), null as RangeRow | null);
  if (!r || !shown(r)) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  await assertSandbox([r.cohort_id]);
  return { ...r };
}

async function changeRow(db: Db, id: string): Promise<DayRequestRow> {
  const row = must(await db.from("clinic_day_requests").select("*").eq("id", id).maybeSingle(), null as DayRequestRow | null);
  if (!row) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  return row;
}

/** `more`: what did not simply go back, in plain words. `giveDay`: the days the student still needs. */
type Back = { more?: string; giveDay?: ClinicRequestDecideResult["giveDay"] };

async function takeBack(db: Db, source: ClinicRequestDecideBody["source"], id: string, actor: string, now: number): Promise<Back> {
  if (source === "leave") {
    const r = await takeBackLeave(db, id, actor, now);
    if (!r.daysBack) return {};
    const { missing, kept } = r.daysBack;
    const lost = missing.length ? ` But the OPD ${missing.length === 1 ? "day" : "days"} on ${missing.map(fmtDay).join(", ")} could not be put back. Give the student a day.` : "";
    return { more: `${keptLine(kept.map((date) => ({ date })))}${lost}`, ...(missing.length ? { giveDay: { userId: r.userId, dates: missing } } : {}) };
  }
  if (source === "online") {
    await takeBackOnline(db, id, actor, now);
    return {};
  }
  if (source === "range") {
    const r = await rangeRow(db, id);
    if (r.status === "pending") throw new ApiFail("conflict", "This request is already waiting.");
    // Waiting days keep the student off those dates just as approved ones do, so no OPD day moves here.
    await adminPatchRange(db, actor, id, { cohortId: r.cohort_id, status: "pending" }, now);
    return {};
  }
  const row = { ...(await changeRow(db, id)) };
  await assertSandbox([row.cohort_id]);
  await takeBackChange(db, row, actor, now);
  // A fixed weekday (the older team schedule): back to the team's days.
  if (isWeekdayRow(row) && row.status === "approved") await syncSchedule(db, row.cohort_id, actor, now, { onlyUsers: [row.user_id], placeNew: false, notify: false });
  return {};
}
