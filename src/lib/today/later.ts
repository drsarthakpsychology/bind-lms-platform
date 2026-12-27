import "server-only";
import { z } from "zod";
import type { TalkLater, TalkLaterBody, TalkLaterList, TodayLaterBody, TodayLaterResult } from "@/lib/app-api/contract-today";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { dateOf, whenWords } from "@/lib/calls/words";
import type { Db } from "@/lib/clinic/data";
import { laterAt } from "./order";

/**
 * Later: one line for each admin and card (table admin_today_later, 2026_12_26_admin_today.sql).
 * It only hides a card that still waits. The queue is always read from the things themselves, so a
 * card that was finished, or taken back by the student, never returns. Before the database step
 * Later is off and nothing is hidden.
 */
export const LATER_NOT_READY = "Later is not switched on yet.";
export const EVENING_OVER = "It is past 6 already. Pick another time.";
export const KEY_RE = /^[a-zA-Z]{3,20}:[A-Za-z0-9:_-]{1,95}$/;
export const laterSchema = z.object({ key: z.string().regex(KEY_RE), choice: z.enum(["hour", "evening", "tomorrow", "leave"]).nullable() }).strict().refine((b) => b.choice !== "leave" || b.key.startsWith("freeSeat:"), { path: ["choice"] });
/** A free seat he leaves empty: this far away it is not "later" any more, it is answered. */
const LEFT_MS = 400 * 86_400_000;
export const isLeft = (until: string, now: number) => Date.parse(until) - now > LEFT_MS / 2;

type Err = { code?: string; message?: string } | null;
const OLD_MS = 7 * 86_400_000;

/** Card key to the time he chose. Null: the database step is not in yet. */
export async function readLater(db: Db, adminId: string): Promise<Map<string, string> | null> {
  const r = (await db.from("admin_today_later").select("item_key, until").eq("admin_id", adminId).order("until", { ascending: false }).limit(1000)) as { data: { item_key: string; until: string }[] | null; error: Err };
  if (r.error) {
    if (tableMissing(r.error)) return null;
    throw new Error(r.error.message ?? "could not read Later");
  }
  return new Map((r.data ?? []).map((x) => [x.item_key, x.until]));
}

function check(r: { error: Err }): void {
  if (!r.error) return;
  if (tableMissing(r.error)) throw new ApiFail("unavailable", LATER_NOT_READY);
  console.error("today later:", r.error.code, r.error.message);
  throw new ApiFail("server_error");
}

export async function putOff(db: Db, adminId: string, b: TodayLaterBody, now: number): Promise<TodayLaterResult> {
  if (b.choice === null) {
    check(await db.from("admin_today_later").delete().eq("admin_id", adminId).eq("item_key", b.key));
    return { key: b.key, until: null };
  }
  const at = b.choice === "leave" ? now + LEFT_MS : laterAt(b.choice, now);
  if (at === null) throw new ApiFail("conflict", EVENING_OVER);
  const until = new Date(at).toISOString();
  check(await db.from("admin_today_later").upsert({ admin_id: adminId, item_key: b.key, until, created_at: new Date(now).toISOString() }, { onConflict: "admin_id,item_key" }));
  // Old lines of his own say nothing any more.
  await db.from("admin_today_later").delete().eq("admin_id", adminId).lt("until", new Date(now - OLD_MS).toISOString());
  return { key: b.key, until };
}

/* ---------------------------------------------------- Messages: a doubt, an email, a team message */

const TALK_RE = /^(doubt|email|team):[A-Za-z0-9_-]{1,80}$/;
const moment = z.string().refine((s) => Number.isFinite(Date.parse(s)));
export const talkLaterSchema = z.object({ key: z.string().regex(TALK_RE), until: moment.nullable(), at: moment }).strict();
/** The app offers tomorrow at the latest. */
const FAR_MS = 8 * 86_400_000;

/**
 * The same table keeps Later of Messages, so it is known on every phone and on the website. `created_at` holds the
 * newest word he had seen, not when it was saved: a phone without internet sends it later, and what a student wrote
 * in between must still bring it back.
 */
export async function readTalkLater(db: Db, adminId: string, now: number): Promise<TalkLaterList> {
  const r = (await db.from("admin_today_later").select("item_key, until, created_at").eq("admin_id", adminId).gt("until", new Date(now).toISOString()).order("until", { ascending: false }).limit(1000)) as { data: { item_key: string; until: string; created_at: string }[] | null; error: Err };
  if (r.error) {
    if (tableMissing(r.error)) return { v: 1, ready: false, items: [] };
    throw new ApiFail("server_error");
  }
  return { v: 1, ready: true, items: (r.data ?? []).filter((x) => TALK_RE.test(x.item_key)).map((x) => ({ key: x.item_key, until: x.until, at: x.created_at })) };
}
export async function putOffTalk(db: Db, adminId: string, b: TalkLaterBody, now: number): Promise<{ saved: true }> {
  const until = b.until === null ? 0 : Math.min(Date.parse(b.until), now + FAR_MS);
  // Its time ran out before the phone was online again: it simply waits.
  if (until <= now) check(await db.from("admin_today_later").delete().eq("admin_id", adminId).eq("item_key", b.key));
  else check(await db.from("admin_today_later").upsert({ admin_id: adminId, item_key: b.key, until: new Date(until).toISOString(), created_at: new Date(Date.parse(b.at)).toISOString() }, { onConflict: "admin_id,item_key" }));
  return { saved: true };
}
/** Until when this talk is put off. Undefined: it waits. */
export const talkUntil = (list: readonly TalkLater[], key: string, at: string | null | undefined): string | undefined => {
  const x = list.find((i) => i.key === key);
  // Kept to the thousandth on one side only: less than a second is the same word.
  return x && !(at && Date.parse(at) - Date.parse(x.at) >= 1000) ? x.until : undefined;
};
/** "Later, back tomorrow, 11 am": beside a row of the website. */
export const laterLine = (until: string, now: number): string => `Later, back ${whenWords(until, dateOf(new Date(now).toISOString())).replace(/^To/, "to")}`;
/** For a page of the website: nothing is put off when it cannot be read. */
export const myTalkLater = (db: Db, adminId: string, now: number): Promise<TalkLater[]> => readTalkLater(db, adminId, now).then((r) => r.items, () => []);

/** A decided thing starts afresh if it ever waits again. Quiet. */
export async function forgetLater(db: Db, key: string): Promise<void> {
  try {
    await db.from("admin_today_later").delete().eq("item_key", key);
  } catch {
    /* the line runs out by itself */
  }
}
