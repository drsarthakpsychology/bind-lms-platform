import "server-only";
import { createHash } from "node:crypto";
import { allRows } from "@/lib/db/all-rows";
import { notifyAdminsOfDoubt } from "@/lib/notify/doubts";
import { auditQuietly } from "@/lib/auth/audit";
import type { Profile } from "@/lib/auth/session";
import { isEndedOnly } from "@/lib/cohorts/ended";
import { waitingUntil } from "@/lib/cohorts/joining";
import { examPage, freePage } from "@/lib/profile-photo/rules";
import { createAdminClient } from "@/lib/supabase/server";
import { scopeForProfile } from "@/lib/test-mode/server";
import { numberWhy, openAlready, teamNumber, validNumber, type NumberRead, type NumberWhy, type TeamNumber } from "./rules";

/**
 * Who still has to give a number or see the page about it, and which numbers a
 * team may see. Kept on clinic_phone_sharing (told_at, hidden_at:
 * 2026_12_27_team_numbers.sql). Its old answer, "show my number: yes or no",
 * is not read any more.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase client, or the test fake
type AnyDb = { from: (table: string) => any };
type Row = { user_id: string; told_at: string | null; hidden_at: string | null; asked_doubt: string | null; old_app_at: string | null };
type Who = { id: string; role: string; scope?: string | null; mobile_number?: string | null };
const TABLE = "clinic_phone_sharing";
const COLS = "user_id, told_at, hidden_at, asked_doubt, old_app_at";
const UNKNOWN: NumberRead = { known: false, told: false, hidden: false };

async function rowsOf(db: AnyDb, ids: readonly string[]): Promise<Map<string, Row> | null> {
  try {
    const { data, error } = (await db.from(TABLE).select(COLS).in("user_id", [...ids])) as { data: Row[] | null; error: unknown };
    return error ? null : new Map((data ?? []).map((r) => [r.user_id, r]));
  } catch {
    return null;
  }
}
const readOf = (r: Row | undefined): NumberRead => ({ known: true, told: Boolean(r?.told_at), hidden: Boolean(r?.hidden_at), older: Boolean(r?.old_app_at) });
export async function readNumber(userId: string, db: AnyDb = createAdminClient()): Promise<NumberRead> {
  const rows = await rowsOf(db, [userId]);
  return rows ? readOf(rows.get(userId)) : UNKNOWN;
}

/** Students known to be done, for a few minutes, so most requests need no extra read. */
const fine = new Map<string, number>();
const FINE_MS = 5 * 60_000;
export function forgetNumberCheck(userId?: string): void {
  if (userId) fine.delete(userId);
  else fine.clear();
}

/** They are in a class right now: it is never cut off. When that cannot be read, no. */
async function inClass(userId: string, now: number): Promise<boolean> {
  const { data, error } = await createAdminClient().from("clinic_attendance").select("id").eq("user_id", userId).is("out_at", null).gte("in_at", new Date(now - 4 * 3_600_000).toISOString()).limit(1);
  return !error && (data ?? []).length > 0;
}

/** Must this student see the page now? Asked of the same people as the photo: not of students who have ended, start later, or are the admin's test student. */
export type NumberAsk = { why: NumberWhy; /** The admin hid it from the team. */ hidden: boolean };
export async function numberAskFor(p: Who, now = Date.now()): Promise<NumberAsk | null> {
  if (p.role !== "student") return null;
  const has = validNumber(p.mobile_number) !== null;
  if (has && (fine.get(p.id) ?? 0) > now) return null;
  const leftAlone = () =>
    Promise.all([
      isEndedOnly(createAdminClient(), p.id).catch(() => true),
      scopeForProfile(p as Profile).catch(() => null),
      waitingUntil(createAdminClient(), p.id, now).catch(() => null),
      inClass(p.id, now).catch(() => false),
    ]).then((x) => x.some(Boolean));
  // Without a number they are asked in any case, so both are read at once. With one, most are done and nothing more is read.
  const [read, early] = await Promise.all([readNumber(p.id), has ? null : leftAlone()]);
  const why = numberWhy(p, read);
  if (!why) {
    fine.set(p.id, now + FINE_MS);
    return null;
  }
  return (early ?? (await leftAlone())) ? null : { why, hidden: read.hidden };
}

/** An exam of theirs is still open. When that cannot be read, yes: an exam is never cut off. */
async function examOpen(userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient().from("prep_mock_attempts").select("id").eq("user_id", userId).is("submitted_at", null).limit(1);
  return error ? true : (data ?? []).length > 0;
}

export type PageNumber = (NumberAsk & { /** This page stays open; the next opening asks. */ wait: boolean }) | null;
export async function numberForPage(p: Who, h: { pathname: string; dest: string | null; referer: string | null; stepShown?: boolean }): Promise<PageNumber> {
  const ask = await numberAskFor(p);
  if (!ask) return null;
  forgetOldApp(p.id);
  const wait = freePage(h.pathname) || openAlready(h) || (examPage(h.pathname) && (await examOpen(p.id)));
  return { ...ask, wait };
}

/**
 * Continue was pressed under the words that the OPD team sees the number: only then. Somebody who only watches lectures,
 * or whose number was hidden, reads other words; when they come to a team later, this page comes first (numberWhy).
 * Before the database step nothing is kept, and nothing is shown to anybody.
 */
export async function markTold(userId: string, now = Date.now()): Promise<{ error: string | null }> {
  const db = createAdminClient();
  const read = await readNumber(userId, db);
  forgetNumberCheck(userId);
  // Hidden by the admin: the team does not see it, so nothing was agreed to here.
  if (!read.known || read.told || read.hidden) return { error: null };
  const { error } = await db.from(TABLE).upsert({ user_id: userId, told_at: new Date(now).toISOString(), old_app_at: null }, { onConflict: "user_id" });
  return { error: error ? "That was not saved on our side. Try again in a minute." : null };
}

/** The numbers of these people as their team may read them. Null before the database step. The caller has checked that they are one team now. */
export async function teamNumbersOf(db: AnyDb, ids: readonly string[]): Promise<Map<string, TeamNumber> | null> {
  if (!ids.length) return new Map();
  const rows = await rowsOf(db, ids);
  if (!rows) return null;
  const open = ids.filter((id) => rows.get(id)?.told_at && !rows.get(id)?.hidden_at);
  // Other numbers are never even read here.
  const { data, error } = open.length ? ((await db.from("profiles").select("id, mobile_number").in("id", open)) as { data: { id: string; mobile_number: string | null }[] | null; error: unknown }) : { data: [], error: null };
  if (error) return null;
  const number = new Map((data ?? []).map((r) => [r.id, r.mobile_number]));
  return new Map(ids.map((id) => [id, teamNumber(number.get(id), readOf(rows.get(id)))]));
}

/** An app that does not have the page yet: written down now and then, so the team reads why there is no number. Never waited for. */
const noted = new Map<string, number>();
const NOTE_MS = 6 * 3_600_000;
/** Tests. */
export const forgetOldApps = (): void => noted.clear();
export function noteOldApp(userId: string, now = Date.now()): void {
  if ((noted.get(userId) ?? 0) > now) return;
  noted.set(userId, now + NOTE_MS);
  void createAdminClient().from(TABLE).upsert({ user_id: userId, old_app_at: new Date(now).toISOString() }, { onConflict: "user_id" }).then(() => undefined, () => undefined);
}

/** They came with the website or an app that has the page: the older app is no reason any more. */
export function forgetOldApp(userId: string): void {
  noted.delete(userId);
  void createAdminClient().from(TABLE).update({ old_app_at: null }).eq("user_id", userId).not("old_app_at", "is", null).then(() => undefined, () => undefined);
}

/* ------------------------------------------------------------- admin */

export type AdminTeamNumber = { ready: boolean; hidden: boolean; told: boolean; /** Their private message with the reason, while it waits for his decision. */ asked: string | null };
export async function adminTeamNumber(userId: string): Promise<AdminTeamNumber> {
  const rows = await rowsOf(createAdminClient(), [userId]);
  const r = rows?.get(userId);
  return { ready: rows !== null, hidden: Boolean(r?.hidden_at), told: Boolean(r?.told_at), asked: r?.asked_doubt ?? null };
}

/** Hide one person's number from the team, or show it again. Shown again, the student sees the page once more first. */
export async function setTeamNumberHidden(actor: { id: string; email?: string | null }, userId: string, hidden: boolean, now = Date.now()): Promise<{ error: string | null }> {
  const db = createAdminClient();
  const { data: p, error: failed } = await db.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (failed) return { error: "Not saved. Try again in a minute." };
  if ((p as { role?: string } | null)?.role !== "student") return { error: "This student could not be found." };
  const rows = await rowsOf(db, [userId]);
  const was = rows?.get(userId);
  const message = was?.asked_doubt ?? null;
  if (!rows) return { error: "This is not switched on yet. No number is shown to any team until then." };
  if (Boolean(was?.hidden_at) === hidden && !message) return { error: null };
  const { error } = await db.from(TABLE).upsert({ user_id: userId, told_at: null, hidden_at: hidden ? new Date(now).toISOString() : null, asked_doubt: null, hidden_by: hidden ? actor.id : null }, { onConflict: "user_id" });
  if (error) return { error: "Not saved. Try again in a minute." };
  forgetNumberCheck(userId);
  // Their message asked only this, so it does not wait any more. An answer can still be written.
  if (message) await db.from("doubts").update({ status: "solved", updated_at: new Date(now).toISOString() }).eq("id", message);
  await auditQuietly(db, { action: hidden ? "student.number_hidden" : "student.number_shown", targetType: "user", targetId: userId, actor: { id: actor.id, email: actor.email ?? null } });
  return { error: null };
}

/** Whose number waits for a decision in this message. Null: nothing to decide (any more). */
export async function numberAskIn(doubtId: string): Promise<string | null> {
  const { data, error } = await createAdminClient().from(TABLE).select("user_id").eq("asked_doubt", doubtId).maybeSingle();
  return error ? null : ((data as { user_id: string } | null)?.user_id ?? null);
}

/** "Keep hidden" or "Show it", from the message with the reason. */
export async function decideNumberAsk(actor: { id: string; email?: string | null }, doubtId: string, keep: boolean): Promise<{ error: string | null }> {
  const userId = await numberAskIn(doubtId);
  if (!userId) return { error: "This is decided already." };
  return setTeamNumberHidden(actor, userId, keep);
}

/**
 * A reason why the team should not have the number: hidden at once, and she goes on. The reason is one private message
 * to the admin, who decides there. `key`: the same for every try, so it is never written twice.
 */
export async function askToHide(userId: string, reason: string, key: string, now = Date.now()): Promise<{ error: string | null }> {
  const failed = { error: "That was not sent. Try again in a minute." };
  const db = createAdminClient();
  const h = createHash("sha256").update(`number:${userId}:${key}`).digest("hex");
  const id = `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
  const title = "Please hide my number from my team";
  const { error } = await db.from("doubts").insert({ id, user_id: userId, title, body: reason, topic: null, kind: "complaint", cohort_id: null, status: "open" });
  if (error && error.code !== "23505") return failed;
  let hidNow = false;
  const rows = await rowsOf(db, [userId]);
  // Hidden already by him, or before the database step (then nobody sees any number): only the message goes.
  if (rows && !rows.get(userId)?.hidden_at) {
    const r = await db.from(TABLE).upsert({ user_id: userId, told_at: null, hidden_at: new Date(now).toISOString(), hidden_by: null, asked_doubt: id, old_app_at: null }, { onConflict: "user_id" });
    if (r.error) return failed;
    hidNow = true;
  }
  forgetNumberCheck(userId);
  // Once: with the message, or with the try that hid it when the first one stopped in between.
  if (!error || hidNow) await notifyAdminsOfDoubt({ doubtId: id, title, body: reason, kind: "complaint", askerId: userId });
  return { error: null };
}

/** Everybody who saw the page, or whose number is hidden. Null before the database step. */
export async function numbersSettled(): Promise<Set<string> | null> {
  const { data, error } = await allRows<Row>(() => createAdminClient().from(TABLE).select(COLS).order("user_id"));
  return error ? null : new Set((data ?? []).filter((r) => r.told_at || r.hidden_at).map((r) => r.user_id));
}
/** Signed in, has a number, and has not seen the page that says who sees it. */
export const unseen = (r: { id: string; account: string; mobile: string | null; scope: string; joinsOn?: string | null }, settled: ReadonlySet<string>): boolean =>
  r.account === "active" && !r.joinsOn && r.scope !== "lectures_only" && validNumber(r.mobile) !== null && !settled.has(r.id);
