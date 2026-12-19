import "server-only";
import { after } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { istToday, normalise, type LearnState } from "@/lib/learn/engine";
import { clampLearnSave } from "@/lib/learn/integrity";
import { awardEligibleBadges } from "@/lib/achievements/server";
import { newlyFinishedModules } from "@/lib/achievements/completion";
import { moduleFacets } from "@/lib/achievements/rules";
import { keepBestTests } from "@/lib/study/progress";
import { withRetry } from "@/lib/save/retry";
import { mergeCopies } from "@/lib/learn/merge";
import { activeUserId } from "@/lib/auth/active";
import { certificateModules } from "@/lib/achievements/certificate";
import { keepServerTests } from "@/lib/study/test-grade";

export type LearnSaveResult = { ok: boolean; clamped?: boolean; retry?: boolean };

/**
 * Save the student's Learn state. The client computes XP, so the server clamps
 * every save against the stored row (src/lib/learn/integrity.ts): XP never
 * drops, rises only with plausible per-day history, and old days are frozen.
 * `clamped: true` tells the browser store its local copy is not trustworthy,
 * so the server copy wins on the next load.
 *
 * Server code only. The website calls it through saveLearnState (the server
 * action, which answers without the state); server routes call it here and
 * get the stored state back (`state`, when ok), so they need not read it again.
 */
export async function writeLearnState(state: LearnState): Promise<LearnSaveResult & { state?: LearnState }> {
  try {
    const supabase = await createClient();
    // Paused, ended, other-device and lectures-only accounts cannot save Learn progress.
    const uid = await activeUserId({ full: true });
    if (!uid) return { ok: false, retry: false };
    const user = { id: uid };
    const next = normalise(state);
    // Size guard: a state is a few KB; refuse anything absurd.
    if (JSON.stringify(next).length > 200_000) return { ok: false, retry: false };

    // Write with the service role when it is configured, so student INSERT and
    // UPDATE on learn_progress can be revoked (optional migration
    // 2026_11_learn_progress_server_writes.sql) without breaking saves. The
    // user id comes from the verified session above, never from the client.
    let writer: Awaited<ReturnType<typeof createClient>> | ReturnType<typeof createAdminClient> = supabase;
    try {
      if (process.env.SUPABASE_SERVICE_ROLE_KEY) writer = createAdminClient();
    } catch {
      writer = supabase;
    }

    let clamped = false;
    // The row is written only while it still carries the `updated_at` that was
    // read (the rule of updateLearnStateChecked below). If a server writer (a
    // graded module test, a paid run, a streak repair) saved in between, the
    // row is read again and this copy joined onto the newer one, so neither
    // save is lost.
    for (let attempt = 0; attempt < WRITE_TRIES; attempt++) {
      const { data: row, error: readErr } = await withRetry(() => supabase.from("learn_progress").select("state, updated_at, xp").eq("user_id", user.id).maybeSingle());
      if (readErr) {
        // Without the stored row we cannot clamp safely, so do not write (the browser tries again).
        console.error("saveLearnState: learn_progress read failed:", readErr.code, readErr.message);
        return { ok: false, retry: true };
      }
      // The stamp as read, kept apart from the row: the write below is checked against it.
      const seenStamp = (row?.updated_at as string | null | undefined) ?? null;
      const prev = row ? { state: normalise(row.state), updatedDay: row.updated_at ? istToday(new Date(row.updated_at as string)) : null } : null;
      const r = clampLearnSave(prev, next, istToday());
      const clamp = r.state;
      // Marks never go backwards: sections done, notes read, practice and
      // activity ticks, study time and best test scores from the stored row are
      // kept even when this copy lacks them (an older tab or device saving over a
      // newer mark used to wipe it). Best test scores never go down (the
      // certificate counts the best score). Module test results (the
      // certificate's) are graded and stored only by submitModuleTest; whatever
      // the browser sends for them is ignored.
      const joined = prev ? mergeCopies(clamp, prev.state) : clamp;
      const tests = keepServerTests(keepBestTests(prev?.state.study.tests, joined.study.tests), prev?.state.study.tests, serverOwnedTests());
      // The app's used runs and checks belong to the server: a browser copy can neither add nor drop one.
      const { usedRuns: _r, usedTickets: _t, ...rest } = joined;
      void _r;
      void _t;
      const clean: LearnState = { ...rest, study: { ...joined.study, tests }, ...(prev?.state.usedRuns ? { usedRuns: prev.state.usedRuns } : {}), ...(prev?.state.usedTickets ? { usedTickets: prev.state.usedTickets } : {}) };
      if (r.clamped && !clamped) console.warn(`saveLearnState: clamped an implausible Learn save for ${user.id} (sent xp ${next.xp}, kept ${clean.xp})`);
      clamped = clamped || r.clamped;

      // Nothing to store: the row already holds exactly this state and these
      // points (a second tab, the app asking again after a lost answer).
      if (row && Number(row.xp) === clean.xp && sameJson(clean, row.state)) return { ok: true, clamped, state: clean };

      const stamp = new Date().toISOString();
      let stored = false;
      if (!row) {
        const { error } = await withRetry(() => writer.from("learn_progress").insert({ user_id: user.id, state: clean, xp: clean.xp, updated_at: stamp }));
        // 23505: a first save landed in between (or our own insert did, and only its answer was lost). Read it and go again.
        if (error && error.code !== "23505") {
          console.error("saveLearnState: learn_progress write failed:", error.code, error.message);
          return { ok: false, clamped, retry: true };
        }
        stored = !error;
      } else {
        const { data, error } = await withRetry(() => {
          const q = writer.from("learn_progress").update({ state: clean, xp: clean.xp, updated_at: stamp }).eq("user_id", user.id);
          return (seenStamp ? q.eq("updated_at", seenStamp) : q.is("updated_at", null)).select("user_id");
        });
        if (error) {
          console.error("saveLearnState: learn_progress write failed:", error.code, error.message);
          return { ok: false, clamped, retry: true };
        }
        stored = Boolean(data?.length);
      }
      if (!stored) continue;
      // A module just finished: award its badge (and any mastery milestone) on
      // the server, after the response, so the save stays fast.
      const finished = newlyFinishedModules(prev?.state.study ?? null, clean.study, moduleFacets());
      if (finished.length && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        after(() => awardEligibleBadges(createAdminClient(), user.id, null).then(() => undefined, (e) => console.warn("module badge award failed:", e instanceof Error ? e.message : e)));
      }
      return { ok: true, clamped, state: clean };
    }
    // Other saves kept landing in between: the browser keeps its copy and sends it again.
    console.warn(`saveLearnState: learn_progress for ${user.id} kept changing, save put off`);
    return { ok: false, clamped, retry: true };
  } catch (e) {
    console.error("saveLearnState failed:", e instanceof Error ? e.message : e);
    return { ok: false, retry: true };
  }
}

/** How many times a save reads the row again when another save landed in between. */
const WRITE_TRIES = 3;

/** JSON text with object keys in order, so two copies of one state compare equal however they were built. */
function ordered(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(ordered);
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v as Record<string, unknown>).sort()) {
      const x = (v as Record<string, unknown>)[k];
      if (x !== undefined) out[k] = ordered(x);
    }
    return out;
  }
  return v;
}

/** True when two values are the same JSON (key order and `undefined` fields aside). */
export function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
}

/** Module ids whose test result only the server may write (the certificate's tests). */
function serverOwnedTests(): string[] {
  return certificateModules().map((m) => m.id);
}


// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the untyped Supabase client, or a fake in tests
type LearnDb = { from: (table: string) => any };

export type CheckedWrite = { ok: true; state: LearnState } | { ok: false; reason: "read" | "write" | "busy" };

/**
 * Change one student's stored Learn state without losing a save that lands
 * in between. The write goes through only while the row still carries the
 * `updated_at` that was read; if another save changed it, the row is read
 * again and `change` applied to the newer copy (two tries in all). The server
 * writers that change one part of the state (a shop repair, a graded module
 * test) use this instead of writing the whole state back blind.
 */
export async function updateLearnStateChecked(db: LearnDb, userId: string, change: (s: LearnState) => LearnState): Promise<CheckedWrite> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const read = await db.from("learn_progress").select("state, updated_at").eq("user_id", userId).maybeSingle();
    if (read.error) return { ok: false, reason: "read" };
    const row = read.data as { state: unknown; updated_at: string | null } | null;
    const next = change(normalise((row?.state ?? null) as LearnState | null));
    const stamp = new Date().toISOString();
    if (!row) {
      const ins = await db.from("learn_progress").insert({ user_id: userId, state: next, xp: next.xp, updated_at: stamp });
      if (!ins.error) return { ok: true, state: next };
      if ((ins.error as { code?: string }).code === "23505") continue; // a first save landed in between: read it and try again
      return { ok: false, reason: "write" };
    }
    let q = db.from("learn_progress").update({ state: next, xp: next.xp, updated_at: stamp }).eq("user_id", userId);
    q = row.updated_at ? q.eq("updated_at", row.updated_at) : q.is("updated_at", null);
    const up = await q.select("user_id");
    if (up.error) return { ok: false, reason: "write" };
    if ((up.data as unknown[] | null)?.length) return { ok: true, state: next };
  }
  return { ok: false, reason: "busy" };
}

/**
 * One learn_events row per graded module test, so "when did this student pass
 * module 3, with what score" can be answered later (the state keeps only the
 * best score). Never blocks the result: a failed write is logged and skipped.
 */
export async function recordModuleTest(db: LearnDb, userId: string, moduleId: string, right: number, total: number, passPct: number): Promise<boolean> {
  try {
    const pct = total > 0 ? Math.round((Math.min(right, total) * 100) / total) : 0;
    const { error } = await db.from("learn_events").insert({
      user_id: userId,
      type: "module_test",
      // Pass or not goes in kind, and ok stays empty: the league counts rows
      // with an ok as answers, and a module test is not one.
      kind: pct >= passPct ? "passed" : "not_passed",
      item: moduleId,
      ok: null,
      score: total > 0 ? Math.min(right, total) / total : 0,
      skill: null,
      prompt: `${Math.min(right, total)}/${total}`,
      path: "/study",
    });
    if (error) console.warn("recordModuleTest: learn_events write failed:", (error as { message?: string }).message);
    return !error;
  } catch (e) {
    console.warn("recordModuleTest failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
