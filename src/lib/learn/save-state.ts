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

    const { data: row, error: readErr } = await withRetry(() => supabase.from("learn_progress").select("state, updated_at").eq("user_id", user.id).maybeSingle());
    if (readErr) {
      // Without the stored row we cannot clamp safely, so do not write (the browser tries again).
      console.error("saveLearnState: learn_progress read failed:", readErr.code, readErr.message);
      return { ok: false, retry: true };
    }
    const prev = row ? { state: normalise(row.state), updatedDay: row.updated_at ? istToday(new Date(row.updated_at as string)) : null } : null;
    const { state: clamp, clamped } = clampLearnSave(prev, next, istToday());
    // Marks never go backwards: sections done, notes read, practice and
    // activity ticks, study time and best test scores from the stored row are
    // kept even when this copy lacks them (an older tab or device saving over a
    // newer mark used to wipe it). Best test scores never go down (the
    // certificate counts the best score). Module test results (the
    // certificate's) are graded and stored only by submitModuleTest; whatever
    // the browser sends for them is ignored.
    const joined = prev ? mergeCopies(clamp, prev.state) : clamp;
    const tests = keepServerTests(keepBestTests(prev?.state.study.tests, joined.study.tests), prev?.state.study.tests, serverOwnedTests());
    const clean = { ...joined, study: { ...joined.study, tests } };
    if (clamped) console.warn(`saveLearnState: clamped an implausible Learn save for ${user.id} (sent xp ${next.xp}, kept ${clean.xp})`);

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
    const { error } = await withRetry(() =>
      writer.from("learn_progress").upsert({ user_id: user.id, state: clean, xp: clean.xp, updated_at: new Date().toISOString() }, { onConflict: "user_id" }),
    );
    if (error) console.error("saveLearnState: learn_progress write failed:", error.code, error.message);
    // A module just finished: award its badge (and any mastery milestone) on
    // the server, after the response, so the save stays fast.
    if (!error) {
      const finished = newlyFinishedModules(prev?.state.study ?? null, clean.study, moduleFacets());
      if (finished.length && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        after(() => awardEligibleBadges(createAdminClient(), user.id, null).then(() => undefined, (e) => console.warn("module badge award failed:", e instanceof Error ? e.message : e)));
      }
    }
    return error ? { ok: false, clamped, retry: true } : { ok: true, clamped, state: clean };
  } catch (e) {
    console.error("saveLearnState failed:", e instanceof Error ? e.message : e);
    return { ok: false, retry: true };
  }
}

/** Module ids whose test result only the server may write (the certificate's tests). */
function serverOwnedTests(): string[] {
  return certificateModules().map((m) => m.id);
}

