import "server-only";
import { z } from "zod";
import { replyLine } from "@/lib/ops/reply-line";
import type { AdminCall, AdminCalls, CallDecideBody, CallResult, CallSetup, MyCall, MyCalls } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "@/lib/clinic/data";
import { TIME_RE, hhmm, isDate, localDate } from "@/lib/clinic/time";
import { sendCallNotice, type SendNotice } from "./notify";
import { DEFAULT_SETUP, freeDays, hoursProblem, isFree, type Taken } from "./rules";
import { HELP_WORDS, REASON_MIN, TOPICS, TOPIC_KEYS, whenWords } from "./words";

/**
 * Calls with the admin. A student function takes the verified caller's own id
 * and touches only their rows; the admin functions run after the role is
 * checked (routes and actions). Two students can never hold the same time:
 * the database itself refuses it (call_bookings_one_at_a_time). Before
 * supabase/migrations_pending/2026_12_25_calls.sql is run, reads answer
 * `ready: false` and writes answer "Not switched on yet".
 */

type Err = { code?: string; message?: string } | null;
type Row = { id: string; user_id: string; starts_at: string; ends_at: string; topic: MyCall["topic"]; reason: string; phone: string; status: MyCall["status"]; cancelled_by: MyCall["cancelledBy"]; cancel_reason: string | null; client_id: string | null };
type Notify = SendNotice;

export const NOT_READY = "Not switched on yet.";
const missing = (e: Err) => Boolean(e) && (e!.code === "42P01" || e!.code === "PGRST205" || /call_\w+.*(does not exist|schema cache)|could not find the table/i.test(e!.message ?? ""));
function check(r: { error: Err }): void {
  if (!r.error) return;
  if (missing(r.error)) throw new ApiFail("unavailable", NOT_READY);
  console.error("calls:", r.error.code, r.error.message);
  throw new ApiFail("server_error");
}

const phone = z.string().trim().regex(/^\+?[\d\s()-]{8,25}$/);
export const bookSchema = z.object({ startsAt: z.string().datetime({ offset: true }), topic: z.enum(TOPIC_KEYS as [MyCall["topic"], ...MyCall["topic"][]]), reason: z.string().trim().min(REASON_MIN).max(600), phone, clientId: z.string().regex(/^[A-Za-z0-9_-]{6,80}$/) }).strict();
export const decideSchema = z.object({ id: z.string().uuid(), action: z.enum(["done", "missed", "undo", "cancel", "note"]), text: z.string().trim().max(1000).optional() }).strict();
const time = z.string().regex(TIME_RE);
export const setupSchema = z
  .object({
    minutes: z.union([z.literal(10), z.literal(15), z.literal(20), z.literal(30)]),
    noticeHours: z.number().int().min(0).max(72),
    daysAhead: z.number().int().min(1).max(60),
    paused: z.boolean(),
    hours: z.array(z.object({ weekday: z.number().int().min(0).max(6), start: time, end: time }).strict()).max(40),
    daysOff: z.array(z.string().refine(isDate)).max(100),
  })
  .strict();

/* ------------------------------------------------------------------ reads */

async function loadSetup(db: Db, now: number): Promise<CallSetup | null> {
  const [s, h, d] = await Promise.all([
    db.from("call_settings").select("minutes, notice_hours, days_ahead, paused").eq("id", true).maybeSingle(),
    db.from("call_hours").select("weekday, start_time, end_time"),
    db.from("call_days_off").select("date").gte("date", localDate(now)),
  ]);
  if (missing(s.error) || missing(h.error) || missing(d.error)) return null;
  check(s);
  check(h);
  check(d);
  const x = s.data as { minutes: number; notice_hours: number; days_ahead: number; paused: boolean } | null;
  const hours = ((h.data ?? []) as { weekday: number; start_time: string; end_time: string }[]).map((r) => ({ weekday: r.weekday, start: hhmm(r.start_time), end: hhmm(r.end_time) }));
  hours.sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7) || a.start.localeCompare(b.start));
  return { ...(x ? { minutes: x.minutes, noticeHours: x.notice_hours, daysAhead: x.days_ahead, paused: x.paused } : DEFAULT_SETUP), hours, daysOff: ((d.data ?? []) as { date: string }[]).map((r) => r.date).sort() };
}

async function takenFrom(db: Db, now: number): Promise<Taken[]> {
  const r = await db.from("call_bookings").select("starts_at, ends_at").eq("status", "booked").gt("ends_at", new Date(now).toISOString()).limit(1000);
  check(r);
  return ((r.data ?? []) as Pick<Row, "starts_at" | "ends_at">[]).map((x) => ({ from: Date.parse(x.starts_at), to: Date.parse(x.ends_at) }));
}

function toCall(r: Row, now: number): MyCall {
  const status = r.status === "booked" && Date.parse(r.ends_at) <= now ? "over" : r.status;
  return {
    id: r.id,
    startsAt: new Date(r.starts_at).toISOString(),
    minutes: Math.round((Date.parse(r.ends_at) - Date.parse(r.starts_at)) / 60_000),
    topic: r.topic,
    reason: r.reason,
    phone: r.phone,
    status,
    cancelledBy: r.cancelled_by ?? null,
    cancelReason: r.cancel_reason ?? null,
    canCancel: status === "booked" && Date.parse(r.starts_at) > now,
  };
}

/** GET /me/calls */
export async function myCalls(db: Db, userId: string, now: number): Promise<MyCalls> {
  const [setup, line] = await Promise.all([loadSetup(db, now), replyLine(now, db).catch(() => undefined)]);
  if (!setup) return { v: 1, ready: false, replyLine: line, open: false, minutes: DEFAULT_SETUP.minutes, noticeHours: DEFAULT_SETUP.noticeHours, phone: null, days: [], next: null, past: [] };
  const [mine, taken, own] = await Promise.all([
    db.from("call_bookings").select("*").eq("user_id", userId).order("starts_at", { ascending: false }).limit(50),
    takenFrom(db, now),
    db.from("profiles").select("mobile_number").eq("id", userId).maybeSingle(),
  ]);
  check(mine);
  const calls = ((mine.data ?? []) as Row[]).map((r) => toCall(r, now));
  const next = calls.find((c) => c.status === "booked") ?? null;
  return { v: 1, ready: true, replyLine: line, open: !setup.paused && setup.hours.length > 0, minutes: setup.minutes, noticeHours: setup.noticeHours, phone: (own.data as { mobile_number?: string | null } | null)?.mobile_number ?? null, days: next ? [] : freeDays(setup, taken, now), next, past: calls.filter((c) => c !== next) };
}

/** For Today: the call coming up, and whether calls are taken at all. Never fails the page. */
export async function myNextCall(db: Db, userId: string, now: number): Promise<{ ready: boolean; open: boolean; startsAt: string | null }> {
  try {
    const [r, h, s] = await Promise.all([
      db.from("call_bookings").select("starts_at").eq("user_id", userId).eq("status", "booked").gt("ends_at", new Date(now).toISOString()).limit(1),
      db.from("call_hours").select("id").limit(1),
      db.from("call_settings").select("paused").eq("id", true).maybeSingle(),
    ]);
    if (r.error || h.error) return { ready: false, open: false, startsAt: null };
    return { ready: true, open: Boolean(h.data?.length) && !(s.data as { paused?: boolean } | null)?.paused, startsAt: (r.data as { starts_at: string }[] | null)?.[0]?.starts_at ?? null };
  } catch {
    return { ready: false, open: false, startsAt: null };
  }
}

/* ---------------------------------------------------------------- student */

const nameOf = async (db: Db, id: string) => String(((await db.from("profiles").select("name").eq("id", id).maybeSingle()).data as { name?: string | null } | null)?.name ?? "").trim() || "A student";
async function admins(db: Db): Promise<string[]> {
  const r = await db.from("profiles").select("id").eq("role", "admin").neq("status", "blocked");
  return ((r.data ?? []) as { id: string }[]).map((x) => x.id);
}
/** What a locked phone shows of a call: that there is one and when. Who, why and which number stand inside the app. */
const quiet = (title: string, body: string) => ({ title, body });
/** For the notice inside the app: of something personal only that, the words are on the Calls page. */
const about = (topic: Row["topic"], reason: string) => (topic === "personal" ? `${TOPICS[topic]}.` : `${TOPICS[topic]}: ${short(reason)}`);
const adminLink = (id: string) => `/admin/calls?call=${id}`;
const myLink = (id: string) => `/calls?call=${id}`;
const short = (s: string) => (s.length > 160 ? `${s.slice(0, 157)}...` : s);

/** POST /me/calls. Sending the same form again gives the same call. */
export async function bookCall(db: Db, userId: string, body: z.infer<typeof bookSchema>, now: number, notify: Notify = sendCallNotice): Promise<MyCall> {
  const again = await db.from("call_bookings").select("*").eq("user_id", userId).eq("client_id", body.clientId).maybeSingle();
  check(again);
  if (again.data) return toCall(again.data as Row, now);
  const setup = await loadSetup(db, now);
  if (!setup) throw new ApiFail("unavailable", NOT_READY);
  const at = new Date(now).toISOString();
  // A call whose time has passed no longer holds the student's one place.
  check(await db.from("call_bookings").update({ status: "over", updated_at: at }).eq("user_id", userId).eq("status", "booked").lte("ends_at", at));
  const open = await db.from("call_bookings").select("id").eq("user_id", userId).eq("status", "booked").limit(1);
  check(open);
  if (open.data?.length) throw new ApiFail("conflict", HELP_WORDS.one);
  const from = Date.parse(body.startsAt);
  if (!isFree(setup, await takenFrom(db, now), from, now)) throw new ApiFail("conflict", HELP_WORDS.taken);
  const row = { id: crypto.randomUUID(), user_id: userId, starts_at: new Date(from).toISOString(), ends_at: new Date(from + setup.minutes * 60_000).toISOString(), topic: body.topic, reason: body.reason, phone: body.phone, status: "booked", client_id: body.clientId, created_at: at, updated_at: at };
  const ins = await db.from("call_bookings").insert(row);
  if (ins.error?.code === "23P01") throw new ApiFail("conflict", HELP_WORDS.taken);
  if (ins.error?.code === "23505") throw new ApiFail("conflict", HELP_WORDS.one);
  check(ins);
  const who = await nameOf(db, userId);
  await notify({ toAdmins: true, userIds: await admins(db), title: `${who} booked a call`, text: `${whenWords(row.starts_at, localDate(now))}. ${about(body.topic, body.reason)}`, sentBy: null, link: adminLink(row.id), linkLabel: "Open the call", lock: quiet("A call is booked", `${whenWords(row.starts_at, localDate(now))}.`) }).catch(() => 0);
  await notify({ userIds: [userId], title: "Your call is booked", text: `${whenWords(row.starts_at, localDate(now))}. We call you on ${body.phone}.`, sentBy: null, link: myLink(row.id), linkLabel: "See my call", lock: quiet("Your call is booked", `${whenWords(row.starts_at, localDate(now))}.`) }).catch(() => 0);
  return toCall({ ...row, cancelled_by: null, cancel_reason: null } as Row, now);
}

/** DELETE /me/calls/:id: until it starts. The time is free again at once. */
export async function cancelMyCall(db: Db, userId: string, id: string, now: number, notify: Notify = sendCallNotice): Promise<CallResult> {
  const at = new Date(now).toISOString();
  const r = await db.from("call_bookings").update({ status: "cancelled", cancelled_by: "student", updated_at: at }).eq("id", id).eq("user_id", userId).eq("status", "booked").gt("starts_at", at).select("starts_at");
  check(r);
  const was = (r.data as { starts_at: string }[] | null)?.[0];
  if (!was) throw new ApiFail("conflict", "This call can no longer be cancelled. Reload the page.");
  await notify({ toAdmins: true, userIds: await admins(db), title: `${await nameOf(db, userId)} cancelled a call`, text: `${whenWords(was.starts_at, localDate(now))}. That time is free again.`, sentBy: null, link: adminLink(id), linkLabel: "Open the call", lock: quiet("A call is cancelled", `${whenWords(was.starts_at, localDate(now))}. That time is free again.`) }).catch(() => 0);
  return { message: "Your call is cancelled." };
}

/* ------------------------------------------------------------------ admin */

/** GET /admin/calls: what is coming, what is not written down yet, and the record. */
export async function adminCalls(db: Db, canWrite: boolean, now: number): Promise<AdminCalls> {
  const today = localDate(now);
  const setup = await loadSetup(db, now);
  if (!setup) return { v: 1, ready: false, canWrite, today, setup: DEFAULT_SETUP, upcoming: [], toMark: [], past: [] };
  const [r, n] = await Promise.all([db.from("call_bookings").select("*").order("starts_at", { ascending: false }).limit(500), db.from("call_notes").select("call_id, body").limit(1000)]);
  check(r);
  check(n);
  const rows = (r.data ?? []) as Row[];
  const ids = [...new Set(rows.map((x) => x.user_id))];
  const people = new Map<string, { name: string | null; roll_number: string | null }>();
  for (let i = 0; i < ids.length; i += 100) {
    const p = await db.from("profiles").select("id, name, roll_number").in("id", ids.slice(i, i + 100));
    check(p);
    for (const x of (p.data ?? []) as { id: string; name: string | null; roll_number: string | null }[]) people.set(x.id, x);
  }
  const notes = new Map(((n.data ?? []) as { call_id: string; body: string }[]).map((x) => [x.call_id, x.body]));
  const all = rows.map((x): AdminCall => ({ ...toCall(x, now), userId: x.user_id, name: people.get(x.user_id)?.name ?? null, roll: people.get(x.user_id)?.roll_number ?? null, note: notes.get(x.id) ?? null }));
  return { v: 1, ready: true, canWrite, today, setup, upcoming: all.filter((c) => c.status === "booked").reverse(), toMark: all.filter((c) => c.status === "over"), past: all.filter((c) => c.status === "done" || c.status === "missed" || c.status === "cancelled") };
}

/** PUT /admin/calls: the hours, days off and rules. Calls already booked stay. */
export async function saveSetup(db: Db, adminId: string, s: z.infer<typeof setupSchema>, now: number): Promise<CallResult> {
  const bad = hoursProblem(s.hours, s.minutes);
  if (bad) throw new ApiFail("bad_request", bad, { fields: ["hours"] });
  const at = new Date(now).toISOString();
  const before = await db.from("call_hours").select("id");
  check(before);
  const oldIds = ((before.data ?? []) as { id: string }[]).map((x) => x.id);
  check(await db.from("call_settings").upsert({ id: true, minutes: s.minutes, notice_hours: s.noticeHours, days_ahead: s.daysAhead, paused: s.paused, updated_by: adminId, updated_at: at }, { onConflict: "id" }));
  // New hours first, then the old ones go: a stop in between never leaves no hours at all.
  if (s.hours.length) check(await db.from("call_hours").insert(s.hours.map((h) => ({ id: crypto.randomUUID(), weekday: h.weekday, start_time: h.start, end_time: h.end }))));
  if (oldIds.length) check(await db.from("call_hours").delete().in("id", oldIds));
  const today = localDate(now);
  const off = [...new Set(s.daysOff)].filter((d) => d >= today);
  const had = await db.from("call_days_off").select("date").gte("date", today);
  check(had);
  const gone = ((had.data ?? []) as { date: string }[]).map((x) => x.date).filter((d) => !off.includes(d));
  if (gone.length) check(await db.from("call_days_off").delete().in("date", gone));
  if (off.length) check(await db.from("call_days_off").upsert(off.map((date) => ({ date })), { onConflict: "date" }));
  const booked = await db.from("call_bookings").select("starts_at").eq("status", "booked").gt("starts_at", at).limit(1000);
  check(booked);
  const n = ((booked.data ?? []) as { starts_at: string }[]).filter((x) => off.includes(localDate(Date.parse(x.starts_at)))).length;
  return { message: n ? `Saved. ${n === 1 ? "1 call is" : `${n} calls are`} still booked on a day off. Cancel ${n === 1 ? "it" : "them"} under Coming up.` : "Saved." };
}

/** POST /admin/calls/decide */
export async function decideCall(db: Db, adminId: string, b: CallDecideBody, now: number, notify: Notify = sendCallNotice): Promise<CallResult> {
  const got = await db.from("call_bookings").select("*").eq("id", b.id).maybeSingle();
  check(got);
  const row = got.data as Row | null;
  if (!row) throw new ApiFail("not_found", "That call is no longer there. Reload the page.");
  const at = new Date(now).toISOString();
  const text = b.text?.trim() ?? "";
  if (b.action === "note") {
    if (text) check(await db.from("call_notes").upsert({ call_id: row.id, user_id: row.user_id, body: text, updated_by: adminId, updated_at: at }, { onConflict: "call_id" }));
    else check(await db.from("call_notes").delete().eq("call_id", row.id));
    return { message: text ? "Note saved. Only admins see it." : "Note removed." };
  }
  const move = async (patch: Record<string, unknown>) => {
    const r = await db.from("call_bookings").update({ ...patch, updated_at: at }).eq("id", row.id).eq("status", row.status).select("id");
    check(r);
    if (!r.data?.length) throw new ApiFail("conflict", "This call just changed. Reload the page.");
  };
  if (b.action === "cancel") {
    if (row.status !== "booked" || Date.parse(row.ends_at) <= now) throw new ApiFail("conflict", "This call is not coming up any more. Reload the page.");
    if (!text) throw new ApiFail("bad_request", "Write the reason for the student.", { fields: ["text"] });
    await move({ status: "cancelled", cancelled_by: "admin", cancel_reason: text.slice(0, 300) });
    await notify({ userIds: [row.user_id], title: "Your call is cancelled", text: `${whenWords(row.starts_at, localDate(now))}. ${text.slice(0, 300)} You can pick another time.`, sentBy: adminId, link: myLink(row.id), linkLabel: "Pick another time", lock: quiet("Your call is cancelled", `${whenWords(row.starts_at, localDate(now))}. You can pick another time.`) }).catch(() => 0);
    return { message: "Cancelled. The student is told why." };
  }
  if (row.status === "cancelled") throw new ApiFail("conflict", "This call was cancelled.");
  if (b.action === "undo") {
    if (row.status !== "done" && row.status !== "missed") throw new ApiFail("conflict", "There is nothing to undo here.");
    await move({ status: "over" });
    return { message: "Taken back." };
  }
  if (Date.parse(row.starts_at) > now) throw new ApiFail("conflict", "This call has not started yet.");
  await move({ status: b.action });
  // Told once for each call, also when it is marked, taken back and marked again.
  if (b.action === "missed") await notify({ userIds: [row.user_id], title: "We called, you did not pick up", text: `${whenWords(row.starts_at, localDate(now))}. You can pick another time.`, sentBy: adminId, link: myLink(row.id), linkLabel: "Pick another time", once: `call-missed:${row.id}` }).catch(() => 0);
  return { message: b.action === "done" ? "Marked done." : "Marked as not picked up." };
}

/* --------------------------------------------------------------- reminder */

const SOON_MS = 30 * 60_000;
/** Every 10 minutes: the student and the admin are told once, up to 30 minutes before. */
export async function remindCalls(db: Db, now: number, notify: Notify = sendCallNotice): Promise<{ reminded: number }> {
  const at = new Date(now).toISOString();
  const r = await db.from("call_bookings").select("*").eq("status", "booked").gt("starts_at", at).lte("starts_at", new Date(now + SOON_MS).toISOString()).limit(50);
  if (missing(r.error)) return { reminded: 0 };
  check(r);
  let reminded = 0;
  const staff = r.data?.length ? await admins(db) : [];
  for (const c of (r.data ?? []) as (Row & { reminded_at: string | null })[]) {
    if (c.reminded_at) continue;
    const mine = await db.from("call_bookings").update({ reminded_at: at }).eq("id", c.id).eq("status", "booked").is("reminded_at", null).select("id");
    if (mine.error || !mine.data?.length) continue;
    const when = whenWords(c.starts_at, localDate(now));
    await notify({ userIds: [c.user_id], title: "Your call is soon", text: `${when}. We call you on ${c.phone}. Keep your phone near you.`, sentBy: null, link: myLink(c.id), linkLabel: "See my call", lock: quiet("Your call is soon", `${when}. Keep your phone near you.`) }).catch(() => 0);
    await notify({ toAdmins: true, userIds: staff, title: `Call with ${await nameOf(db, c.user_id)} soon`, text: `${when}. ${about(c.topic, c.reason)}`, sentBy: null, link: adminLink(c.id), linkLabel: "Open the call", lock: quiet("A call is soon", `${when}.`) }).catch(() => 0);
    reminded++;
  }
  return { reminded };
}
