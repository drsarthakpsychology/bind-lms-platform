import "server-only";
import { z } from "zod";
import type { TodayLaterBody, TodayLaterResult } from "@/lib/app-api/contract-today";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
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

/** A decided thing starts afresh if it ever waits again. Quiet. */
export async function forgetLater(db: Db, key: string): Promise<void> {
  try {
    await db.from("admin_today_later").delete().eq("item_key", key);
  } catch {
    /* the line runs out by itself */
  }
}
