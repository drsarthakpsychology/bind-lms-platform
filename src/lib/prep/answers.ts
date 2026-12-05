import "server-only";
/**
 * The question bank's per-student record (table prep_answers, see
 * supabase/migrations_pending/2026_11_prep_bank.sql): last answer, right and
 * wrong counts, and the Saved flag. Every call is wrapped: when the database
 * cannot be reached, reads say `ready: false` and writes are dropped quietly.
 * A read that fails for a passing reason (dropped connection, timeout) is tried
 * again, and a lasting failure is logged, so "not ready" always has a trace.
 */
import { createAdminClient } from "@/lib/supabase/server";
import type { AnswerState } from "./progress";
import { withRetry } from "@/lib/save/retry";

type Admin = ReturnType<typeof createAdminClient>;

function admin(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

export type AnswerBook = { ready: boolean; map: Map<string, AnswerState> };

const PAGE = 1000;
const MAX_ROWS = 12000;

/** Every bank answer this student has, newest first. */
export async function loadAnswers(userId: string): Promise<AnswerBook> {
  const map = new Map<string, AnswerState>();
  const db = admin();
  if (!db || !userId) return { ready: false, map };
  const page = (from: number) =>
    withRetry(() =>
      db
        .from("prep_answers")
        .select("item, last_choice, last_ok, right_n, wrong_n, saved, last_at")
        .eq("user_id", userId)
        .order("last_at", { ascending: false })
        .order("item")
        .range(from, from + PAGE - 1),
    );
  const add = (data: Record<string, unknown>[] | null) => {
    for (const r of data ?? []) {
      if (map.has(String(r.item))) continue;
      map.set(String(r.item), {
        choice: typeof r.last_choice === "number" ? r.last_choice : null,
        ok: typeof r.last_ok === "boolean" ? r.last_ok : null,
        right: Number(r.right_n) || 0,
        wrong: Number(r.wrong_n) || 0,
        saved: r.saved === true,
        at: String(r.last_at),
      });
    }
  };
  try {
    // The first page, then the rest four pages at a time in parallel (not one after another).
    const first = await page(0);
    if (first.error) {
      console.error("loadAnswers: prep_answers read failed:", first.error.code, first.error.message);
      return { ready: false, map };
    }
    add(first.data);
    if ((first.data?.length ?? 0) >= PAGE) {
      for (let from = PAGE; from < MAX_ROWS; from += PAGE * 4) {
        const starts = [0, 1, 2, 3].map((k) => from + k * PAGE).filter((x) => x < MAX_ROWS);
        const got = await Promise.all(starts.map(page));
        const bad = got.find((g) => g.error);
        if (bad?.error) {
          console.error("loadAnswers: prep_answers read failed:", bad.error.code, bad.error.message);
          return { ready: false, map };
        }
        for (const g of got) add(g.data);
        if (got.some((g) => (g.data?.length ?? 0) < PAGE)) break;
      }
    }
    return { ready: true, map };
  } catch (e) {
    console.error("loadAnswers failed:", e instanceof Error ? e.message : e);
    return { ready: false, map };
  }
}

async function current(db: Admin, userId: string, item: string): Promise<{ right_n: number; wrong_n: number; saved: boolean } | null> {
  const { data, error } = await db.from("prep_answers").select("right_n, wrong_n, saved").eq("user_id", userId).eq("item", item).maybeSingle();
  if (error) throw error;
  return data ? { right_n: Number(data.right_n) || 0, wrong_n: Number(data.wrong_n) || 0, saved: data.saved === true } : null;
}

/** Store one answer. Returns false when the table isn't there yet. */
export async function saveAnswer(userId: string, item: string, choice: number, ok: boolean, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId) return false;
  try {
    const had = await current(db, userId, item);
    const { error } = await withRetry(() =>
      db.from("prep_answers").upsert(
        { user_id: userId, item, last_choice: choice, last_ok: ok, right_n: (had?.right_n ?? 0) + (ok ? 1 : 0), wrong_n: (had?.wrong_n ?? 0) + (ok ? 0 : 1), saved: had?.saved ?? false, last_at: now.toISOString() },
        { onConflict: "user_id,item" },
      ),
    );
    if (error) console.error("saveAnswer: prep_answers write failed:", error.code, error.message);
    return !error;
  } catch (e) {
    console.error("saveAnswer failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * Store many answers at once (a submitted mock): one read, one upsert. A
 * question listed twice keeps its last answer. Returns false when the table
 * isn't there yet.
 */
export async function saveAnswers(userId: string, list: readonly { item: string; choice: number; ok: boolean }[], now = new Date()): Promise<boolean> {
  const db = admin();
  const last = new Map(list.filter((a) => a.item && Number.isInteger(a.choice) && a.choice >= 0 && a.choice <= 3).map((a) => [a.item, a]));
  if (!db || !userId || !last.size) return false;
  try {
    const items = [...last.keys()].slice(0, 300);
    const { data, error } = await db.from("prep_answers").select("item, right_n, wrong_n, saved").eq("user_id", userId).in("item", items);
    if (error) return false;
    const had = new Map((data ?? []).map((r) => [String(r.item), { right_n: Number(r.right_n) || 0, wrong_n: Number(r.wrong_n) || 0, saved: r.saved === true }]));
    const rows = items.map((item) => {
      const a = last.get(item)!;
      const h = had.get(item);
      return { user_id: userId, item, last_choice: a.choice, last_ok: a.ok, right_n: (h?.right_n ?? 0) + (a.ok ? 1 : 0), wrong_n: (h?.wrong_n ?? 0) + (a.ok ? 0 : 1), saved: h?.saved ?? false, last_at: now.toISOString() };
    });
    const { error: upErr } = await withRetry(() => db.from("prep_answers").upsert(rows, { onConflict: "user_id,item" }));
    if (upErr) console.error("saveAnswers: prep_answers write failed:", upErr.code, upErr.message);
    return !upErr;
  } catch {
    return false;
  }
}

/** Save or unsave a question. A question saved before it is answered keeps no answer. */
export async function setSaved(userId: string, item: string, saved: boolean, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId) return false;
  try {
    const had = await current(db, userId, item);
    if (had) {
      const { error } = await db.from("prep_answers").update({ saved, saved_at: saved ? now.toISOString() : null }).eq("user_id", userId).eq("item", item);
      return !error;
    }
    if (!saved) return true;
    const { error } = await db.from("prep_answers").insert({ user_id: userId, item, saved: true, saved_at: now.toISOString(), last_at: now.toISOString() });
    return !error;
  } catch {
    return false;
  }
}
