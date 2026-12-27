import { timeWords } from "@/lib/times";
import "server-only";
import { z } from "zod";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { stripMarkup } from "@/lib/sanitize";
import { notifyClinic } from "@/lib/notify/clinic";
import { HELD_REASONS, matchPartners, MAX_GUESTS, TRAVEL_NOTE, type AdminTravel, type HeldUpBody, type MyTravel, type TravelBody, type TravelDay, type TravelItem } from "@/lib/forms/travel";
import { adminCohort, cohortStudents, must, namesOf, studentCohort, type Db } from "./data";
import { readPairs, travelsWith } from "./engine/pairs";
import { partnersByDay } from "./travel-partners";
import { addDays, DATE_RE, hhmm, isDate, localDate } from "./time";
import { batchOfKind } from "./timetable";
import type { SessionRow } from "./types";

/**
 * Travel details and "I am held up" (table clinic_travel,
 * 2026_12_23_travel_details.sql): one row per student per day. Before the
 * table is there, reads say `ready: false` and writes answer in plain words.
 */

export const TRAVEL_NOT_READY = "Travel details start once the travel database update is run.";
/** How far ahead a student can fill in travel. */
const AHEAD = 60;

type Row = { cohort_id: string; user_id: string; day: string; filled: boolean; partner_text: string | null; return_on: string | null; return_time: string | null; guests: number | null; note: string | null; held_reason: string | null; held_time: string | null; held_note: string | null; held_at: string | null };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const note = z.string().trim().max(TRAVEL_NOTE).nullable();
export const travelSchema = z.object({ date: z.string().regex(DATE_RE), partner: z.string().trim().max(200).nullable(), returnOn: z.string().regex(DATE_RE).nullable(), returnTime: time.nullable(), guests: z.number().int().min(0).max(MAX_GUESTS), note });
export const heldSchema = z.object({ date: z.string().regex(DATE_RE), reason: z.enum(HELD_REASONS as [string, ...string[]]), newTime: time, note });

/** The rows, or null before the table is there. */
function soft(r: Res<Row[]>): Row[] | null {
  return r.error && tableMissing(r.error) ? null : must(r, [] as Row[]);
}

const toItem = (r: Row): TravelItem => ({
  date: r.day,
  partner: r.partner_text,
  returnOn: r.return_on,
  returnTime: r.return_time ? hhmm(r.return_time) : null,
  guests: r.guests ?? 0,
  note: r.note,
  filled: r.filled,
  held: r.held_at && r.held_reason && r.held_time ? { reason: r.held_reason, newTime: hhmm(r.held_time), note: r.held_note, at: r.held_at } : null,
});

/** The student's days to come: their published OPD days, and every other session of the batch held in person. */
async function myDays(db: Db, userId: string, cohortId: string, today: string): Promise<TravelDay[]> {
  const to = addDays(today, AHEAD);
  const [opd, sessions] = await Promise.all([
    db.from("clinic_opd_assignments").select("date").eq("cohort_id", cohortId).eq("user_id", userId).eq("state", "published").gte("date", today).lte("date", to),
    db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", today).lte("date", to).order("date").order("start_time"),
  ]);
  const days = new Map<string, string[]>();
  const add = (date: string, title: string) => days.set(date, [...new Set([...(days.get(date) ?? []), title])]);
  for (const a of must(opd as Res<{ date: string }[]>, [])) add(a.date, "OPD");
  for (const s of must(sessions as Res<SessionRow[]>, [])) if (s.status === "scheduled" && !batchOfKind(s.kind) && !(s.online_link && !s.place)) add(s.date, s.title);
  return [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, titles]) => ({ date, title: titles.join(", ") }));
}

/** Who the admin linked this student with, by name. Quiet: none when the links cannot be read. */
async function linkedNames(db: Db, userId: string, cohortId: string): Promise<string[]> {
  const pairs = await readPairs(db, cohortId).catch(() => new Map<string, string>());
  const group = pairs.get(userId);
  if (!group) return [];
  const others = [...pairs].filter(([u, g]) => g === group && u !== userId).map(([u]) => u);
  const names = await namesOf(db, others).catch(() => new Map<string, { name: string | null }>());
  return others.map((u) => names.get(u)?.name ?? "").filter(Boolean).sort();
}

export async function getMyTravel(db: Db, userId: string, cohort: string | null, now: number): Promise<MyTravel> {
  const today = localDate(now);
  const c = await studentCohort(db, userId, cohort);
  if (!c) return { ready: true, today, days: [], items: [] };
  const rows = soft(await db.from("clinic_travel").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId).gte("day", today).order("day"));
  if (!rows) return { ready: false, today, days: [], items: [] };
  // Neither of these two ever fails the page: they only save typing.
  const [days, linked, last, together] = await Promise.all([
    myDays(db, userId, c.cohortId, today),
    linkedNames(db, userId, c.cohortId),
    db.from("clinic_travel").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId).eq("filled", true).order("updated_at", { ascending: false }).limit(1).then((r: Res<Row[]>) => r.data?.[0] ?? null, () => null),
    partnersByDay(db, c.cohortId, userId, today).catch(() => new Map<string, string[]>()),
  ]);
  const own = new Set(days.filter((d) => d.title.split(", ").includes("OPD")).map((d) => d.date));
  const partners: Record<string, string[]> = {};
  for (const [key, names] of together) if (own.has(key.slice(0, 10))) partners[key.slice(0, 10)] = names;
  return { ready: true, today, days, items: rows.map(toItem), ...(linked.length ? { linked } : {}), last: last ? toItem(last) : null, partners };
}

async function save(db: Db, userId: string, date: string, now: number, part: Partial<Row>): Promise<MyTravel> {
  const today = localDate(now);
  const c = await studentCohort(db, userId, null);
  if (!c) throw new ApiFail("not_found", "You are not in a batch yet.");
  if (!isDate(date) || !(await myDays(db, userId, c.cohortId, today)).some((d) => d.date === date)) throw new ApiFail("conflict", "This day is not on your schedule any more. Reload and try again.");
  // Only these columns change, so travel details and a held up report never wipe each other.
  const r: Res<null> = await db.from("clinic_travel").upsert({ cohort_id: c.cohortId, user_id: userId, day: date, updated_at: new Date(now).toISOString(), ...part }, { onConflict: "cohort_id,user_id,day" });
  if (r.error && tableMissing(r.error)) throw new ApiFail("unavailable", TRAVEL_NOT_READY);
  must(r, null);
  return getMyTravel(db, userId, c.cohortId, now);
}

const clean = (s: string | null) => (s ? stripMarkup(s).trim() || null : null);

export async function saveTravel(db: Db, userId: string, b: TravelBody, now: number): Promise<MyTravel> {
  if (b.returnOn && b.returnOn < b.date) throw new ApiFail("bad_request", "The day you go back is before the day you come.");
  return save(db, userId, b.date, now, { filled: true, partner_text: clean(b.partner), return_on: b.returnOn, return_time: b.returnTime, guests: b.guests, note: clean(b.note) });
}

export async function saveHeldUp(db: Db, userId: string, b: HeldUpBody, now: number): Promise<MyTravel> {
  if (b.date !== localDate(now)) throw new ApiFail("conflict", "You can say you are held up on the day itself.");
  const was = soft(await db.from("clinic_travel").select("*").eq("user_id", userId).eq("day", b.date))?.[0];
  const before = was ? { ...was } : null;
  const text = clean(b.note);
  const mine = await save(db, userId, b.date, now, { held_reason: b.reason, held_time: b.newTime, held_note: text, held_at: new Date(now).toISOString() });
  // A second tap with the same answer is not news.
  if (!before?.held_at || before.held_reason !== b.reason || hhmm(before.held_time ?? "") !== b.newTime || before.held_note !== text) await tellAdminsHeldUp(db, userId, { ...b, note: text });
  return mine;
}

/** One line (and phone notice) to every admin about this student. Saving never fails because of it. */
export async function tellAdminsOf(db: Db, userId: string, line: (who: string) => { title: string; text: string }, link: string, linkLabel: string): Promise<void> {
  try {
    const [admins, me] = await Promise.all([db.from("profiles").select("id").in("role", ["admin", "view_admin"]).neq("status", "blocked"), db.from("profiles").select("name").eq("id", userId).maybeSingle()]);
    const who = String((me.data as { name?: string | null } | null)?.name ?? "").trim() || "A student";
    await notifyClinic({ userIds: ((admins.data ?? []) as { id: string }[]).map((a) => a.id).filter((id) => id !== userId), ...line(who), sentBy: userId, link, linkLabel });
  } catch {
    // What they said is saved and shows on the admin's page; a missed notice must not undo it.
  }
}

async function tellAdminsHeldUp(db: Db, userId: string, b: HeldUpBody): Promise<void> {
  const c = await studentCohort(db, userId, null).catch(() => null);
  await tellAdminsOf(db, userId, (who) => ({ title: `${who} is held up`, text: `${who} will reach at ${timeWords(b.newTime)}. Reason: ${b.reason}.${b.note ? ` ${b.note}` : ""}` }), `/admin/clinic/travel${c ? `?cohort=${c.cohortId}` : ""}`, "See who is held up");
}

/** How many of the batch say they are held up today: the row on admin Today, same people as the Travel page. */
export async function heldUpToday(db: Db, cohortId: string, now: number): Promise<number> {
  const rows = soft(await db.from("clinic_travel").select("*").eq("cohort_id", cohortId).eq("day", localDate(now)).not("held_at", "is", null));
  if (!rows?.length) return 0;
  const people = new Set((await cohortStudents(db, cohortId)).map((p) => p.userId));
  return rows.filter((r) => people.has(r.user_id)).length;
}

/** Everyone's travel from today on, held up today first. Read by every admin. */
export async function adminTravel(db: Db, cohort: string | null, canWrite: boolean, now: number): Promise<AdminTravel> {
  const today = localDate(now);
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const base = { cohorts, cohortId, canWrite, today };
  if (!cohortId) return { ...base, ready: true, items: [] };
  const rows = soft(await db.from("clinic_travel").select("*").eq("cohort_id", cohortId).gte("day", today).order("day"));
  if (!rows) return { ...base, ready: false, items: [] };
  const [people, pairs] = await Promise.all([cohortStudents(db, cohortId), readPairs(db, cohortId)]);
  const list = people.map(({ userId, name, roll }) => ({ userId, name, roll }));
  const byId = new Map(list.map((p) => [p.userId, p]));
  const linked = travelsWith(pairs, byId);
  const items = rows.flatMap((r) => {
    const person = byId.get(r.user_id);
    // Someone who left the batch is not coming.
    if (!person) return [];
    const now = linked.get(r.user_id) ?? [];
    const match = matchPartners(r.partner_text, list, r.user_id).filter((p) => !now.some((x) => x.userId === p.userId));
    return [{ ...toItem(r), person, linked: now, match }];
  });
  const late = (i: (typeof items)[number]) => (i.held && i.date === today ? 0 : 1);
  items.sort((a, b) => late(a) - late(b) || a.date.localeCompare(b.date) || (a.person.name ?? "").localeCompare(b.person.name ?? ""));
  return { ...base, ready: true, items };
}
