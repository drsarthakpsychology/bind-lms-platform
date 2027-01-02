"use server";

/**
 * The yes and the Undo on the website's Today: the same door as the phone app
 * (src/lib/today/decide.ts), which checks for each kind who may decide and
 * keeps the student's notice back for ten seconds.
 */
import type { TodayDecideResult } from "@/lib/app-api/contract-today";
import { ApiFail } from "@/lib/app-api/respond";
import { requireAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { rateLimitWrite } from "@/lib/rate-limit";
import { decideToday, todayDecideSchema, todayUndoSchema, undoToday } from "@/lib/today/decide";

export type TodayActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

async function run<T>(fn: (me: Profile) => Promise<T>): Promise<TodayActionResult<T>> {
  try {
    const me = await requireAdmin();
    if (!me) return { ok: false, error: "You are not signed in as an admin. Sign in again." };
    if (!(await rateLimitWrite(`web:today:${me.id}`, 60))) return { ok: false, error: "Too many changes in a short time. Wait a minute, then try again." };
    return { ok: true, data: await fn(me) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, error: e.message };
    console.error("today action failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: "That did not save. Reload the page and look before you try again." };
  }
}

export async function decideTodayAction(input: unknown): Promise<TodayActionResult<Pick<TodayDecideResult, "message" | "undo" | "stillOwed">>> {
  return run(async (me) => {
    const body = todayDecideSchema.safeParse(input);
    if (!body.success) throw new ApiFail("bad_request", "This changed since you opened the page. Reload it.");
    const r = await decideToday(clinicDb(), me, body.data, Date.now());
    return { message: r.message, undo: r.undo, stillOwed: r.stillOwed };
  });
}

export async function undoTodayAction(id: string): Promise<TodayActionResult<{ message: string }>> {
  return run(async (me) => {
    const body = todayUndoSchema.safeParse({ id });
    if (!body.success) throw new ApiFail("bad_request");
    return { message: (await undoToday(clinicDb(), me, body.data.id, Date.now())).message };
  });
}
