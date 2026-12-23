import "server-only";
/**
 * Database side shared by the second-wave games. Every call degrades
 * quietly: if the games2 tables (supabase/migrations_pending/2026_11_games2.sql)
 * are missing, reads come back empty and writes are dropped.
 */
import { loadBoardHiddenIds } from "@/lib/people/hidden-ids";
import { isGone } from "@/lib/people/visible";
import { getSession } from "@/lib/auth/session";
import { gamesAllowed } from "@/lib/auth/scope";
import { denyUnlessGate, type ApiGate } from "@/lib/auth/api-guard";
import { createAdminClient } from "@/lib/supabase/server";
import { displayName } from "@/lib/learn/leaderboard";
import { loadCohortMapSafe } from "@/lib/standing/cohort-map";
import { sameGroup } from "@/lib/standing/boards";
import { addDays, istToday } from "@/lib/learn/engine";
import { recordAttempts } from "@/lib/learn/model/server";
import type { Attempt } from "@/lib/learn/model/student";
import { awardXp } from "@/lib/leagues/xp";
import { istMidnightUtc } from "@/lib/leagues/week";
import { cappedPay, oncePay } from "../xp-cap";
import { accuracyBoard, type AccuracyRow, type ResultRow } from "../boards";
import { allRows } from "@/lib/db/all-rows";

export type Admin = ReturnType<typeof createAdminClient>;

export function adminDb(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

/**
 * The signed-in person (any role), or null. `gate` is the section the caller
 * belongs to (default Games): People -> Access can switch it off per student.
 */
export async function currentUser(gate: ApiGate | readonly ApiGate[] = { path: "/games" }): Promise<{ id: string; role: string } | null> {
  try {
    const s = await getSession();
    // Games need Full access: a lectures-only account may not play or earn
    // XP through these actions even though they are reachable directly.
    if (s.status !== "ok" || !gamesAllowed(s.profile)) return null;
    if (await denyUnlessGate(s.profile, gate)) return null;
    return { id: s.profile.id, role: s.profile.role };
  } catch {
    return null;
  }
}

/** Graded answers into the student model (students and alumni only, like the events API). */
export async function gradeAnswers(user: { id: string; role: string }, attempts: Attempt[]): Promise<void> {
  if (user.role !== "student" && user.role !== "alumni") return;
  if (!attempts.length) return;
  try {
    await recordAttempts(user.id, attempts);
  } catch {
    /* model tables missing */
  }
}

/**
 * XP for a finished, server-graded game, into the XP ledger (so it counts for
 * leagues and the shop). `ref` makes it idempotent: one payout per run.
 * These games do not also add browser XP, so nothing is counted twice.
 */
export async function payXp(userId: string, game: string, amount: number, ref: string): Promise<number> {
  if (!(Math.round(amount) > 0)) return 0;
  const source = `games2:${game}`;
  try {
    const xp = cappedPay(await paidToday(userId, source), amount);
    if (!xp) return 0;
    const r = await awardXp(userId, source, xp, `${game}:${ref}`);
    return r.ok && !r.duplicate ? xp : 0;
  } catch {
    return 0;
  }
}

/**
 * Like payXp, but for a ref that may pay only once ever (one case file per
 * student). The ledger is checked first, so a second submit pays nothing
 * even where the ledger's unique index is missing; the index still guards
 * two submits that race.
 */
export async function payXpOnce(userId: string, game: string, amount: number, ref: string): Promise<number> {
  if (!(Math.round(amount) > 0) || !ref) return 0;
  const source = `games2:${game}`;
  const key = `${game}:${ref}`;
  try {
    const [already, today] = await Promise.all([paidBefore(userId, source, key), paidToday(userId, source)]);
    const xp = oncePay(already, today, amount);
    if (!xp) return 0;
    const r = await awardXp(userId, source, xp, key);
    return r.ok && !r.duplicate ? xp : 0;
  } catch {
    return 0;
  }
}

/** The ledger already holds this ref. If the check fails, treat it as paid (never pay twice). */
async function paidBefore(userId: string, source: string, ref: string): Promise<boolean> {
  const db = adminDb();
  if (!db) return true;
  const { data, error } = await db.from("xp_ledger").select("id").eq("user_id", userId).eq("source", source).eq("ref", ref.slice(0, 120)).limit(1);
  if (error) return true;
  return (data ?? []).length > 0;
}

/** XP this game already paid the student today (India time). */
async function paidToday(userId: string, source: string): Promise<number> {
  const db = adminDb();
  if (!db) return 0;
  const { data, error } = await db.from("xp_ledger").select("amount").eq("user_id", userId).eq("source", source).gte("created_at", istMidnightUtc(istToday()).toISOString()).limit(500);
  if (error) return 0;
  return (data ?? []).reduce((a, r) => a + Math.max(0, Number(r.amount) || 0), 0);
}

export async function saveResult(userId: string, row: { game: string; item: string | null; score: number; right: number; total: number; meta?: Record<string, unknown> }): Promise<boolean> {
  const db = adminDb();
  if (!db) return false;
  try {
    const { error } = await db.from("games2_results").insert({
      user_id: userId,
      game: row.game,
      item: row.item,
      score: Math.min(1, Math.max(0, row.score)),
      right_count: row.right,
      total: row.total,
      meta: row.meta ?? {},
    });
    return !error;
  } catch {
    return false;
  }
}

/** Display names of students in the viewer's cohort(s); every student when the viewer is an admin. */
export async function cohortNames(me: string | null): Promise<Map<string, string>> {
  const db = adminDb();
  const out = new Map<string, string>();
  if (!db) return out;
  // Who shares a cohort decides whose names a student sees. If that cannot be
  // read (and this server has no last good copy) this throws, so the caller
  // shows no board at all instead of every cohort on one board.
  const cohorts = await loadCohortMapSafe();
  try {
    const [{ data, error }, viewer] = await Promise.all([
      allRows(() => db.from("profiles").select("id, name, email, role, is_test, status, block_reason").in("role", ["student", "alumni"]).order("id")),
      me ? db.from("profiles").select("role").eq("id", me).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    if (error) return out;
    // Admins see every student who played; students see their own cohort only.
    const role = (viewer.data as { role?: string } | null)?.role;
    const everyone = role === "admin" || role === "view_admin";
    const mine = (me && cohorts.get(me)) || [];
    const off = await loadBoardHiddenIds().catch(() => new Set<string>());
    for (const p of data ?? []) {
      const id = p.id as string;
      if (isGone(p) || off.has(id)) continue;
      if (!everyone && id !== me && !sameGroup(mine, cohorts.get(id) ?? [])) continue;
      out.set(id, displayName(p.name as string | null, String(p.email ?? "")));
    }
  } catch {
    /* profiles unreadable */
  }
  return out;
}

/** This week's (last 7 IST days) accuracy board for one game, limited to the viewer's cohort. */
export async function loadAccuracyBoard(game: string, me: string | null): Promise<{ ranked: AccuracyRow[]; mine: AccuracyRow | null; live: boolean }> {
  const db = adminDb();
  if (!db) return { ranked: [], mine: null, live: false };
  try {
    const since = addDays(istToday(), -6);
    const { data, error } = await allRows(() => db.from("games2_results").select("user_id, score, right_count, total, meta, created_at").eq("game", game).gte("created_at", `${since}T00:00:00+05:30`).order("id"));
    if (error) return { ranked: [], mine: null, live: false };
    const names = await cohortNames(me);
    return { ...accuracyBoard((data ?? []) as ResultRow[], names, me), live: true };
  } catch {
    return { ranked: [], mine: null, live: false };
  }
}
