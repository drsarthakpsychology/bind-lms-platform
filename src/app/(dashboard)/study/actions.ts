"use server";

import { createAdminClient, createClient } from "@/lib/supabase/server";
import { istToday, normalise, type LearnState } from "@/lib/learn/engine";
import { recordModuleTest, updateLearnStateChecked, writeLearnState } from "@/lib/learn/save-state";
import { CERTIFICATE_PASS_PCT } from "@/lib/achievements/certificate";
import { activeUserId } from "@/lib/auth/active";
import { MODULES } from "@/lib/study";
import { testSection } from "@/lib/study/plan";
import { splitSection } from "@/lib/study/chunk";
import { gradeTest, withTestResult, type ModuleTestGrade } from "@/lib/study/test-grade";

/** The stored state, plus the id of the student it belongs to (keys the browser copy). */
export type OwnedLearnState = LearnState & { owner?: string };

/**
 * Learn progress lives in one JSON row per student (learn_progress). If the
 * table hasn't been created yet, these fail quietly and the browser copy is
 * used instead, so the feature never breaks.
 *
 * The returned object carries an extra `owner` (the auth user id) so the
 * browser store can keep one localStorage copy per student. It is stripped by
 * normalise() everywhere else. When there is no row yet, an empty state is
 * returned (still with `owner`) rather than null.
 */
export async function loadLearnState(): Promise<OwnedLearnState | null> {
  try {
    const supabase = await createClient();
    const uid = await activeUserId();
    if (!uid) return null;
    const user = { id: uid };
    const { data, error } = await supabase.from("learn_progress").select("state").eq("user_id", user.id).maybeSingle();
    if (error) console.warn("loadLearnState: learn_progress read failed:", error.message);
    return { ...normalise(data?.state ?? null), owner: user.id };
  } catch (e) {
    console.warn("loadLearnState failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Save the student's Learn state (see writeLearnState in src/lib/learn/save-state.ts). */
export async function saveLearnState(state: LearnState): Promise<{ ok: boolean; clamped?: boolean; retry?: boolean }> {
  const { state: _stored, ...r } = await writeLearnState(state);
  void _stored;
  return r;
}

/** Why a sitting was refused before marking, so the student is told what to do. */
async function notAllowed(): Promise<ModuleTestGrade> {
  const { getSession } = await import("@/lib/auth/session");
  const { status } = await getSession();
  if (status === "unauthenticated" || status === "session_replaced") return { ok: false, signedOut: true };
  if (status === "blocked" || status === "expired") return { ok: false, ended: true };
  return { ok: false };
}

/**
 * Grade a module test on the server. The browser sends only the picks; the
 * questions and answers come from the server copy of the module, the score is
 * worked out here, and the best result is stored with the service role. The
 * certificate reads only these results.
 */
export async function submitModuleTest(moduleId: string, picks: Record<string, number>): Promise<ModuleTestGrade> {
  try {
    // Paused, ended, other-device and lectures-only accounts cannot sit the test.
    const userId = await activeUserId({ full: true });
    if (!userId) return await notAllowed();
    if (typeof moduleId !== "string" || !picks || typeof picks !== "object" || Array.isArray(picks) || Object.keys(picks).length > 500) return { ok: false };
    const mod = MODULES.find((m) => m.id === moduleId);
    const section = mod ? testSection(mod) : undefined;
    if (!mod || !section) return { ok: false };
    // Each sitting reveals the score (and then the answers), so sittings are limited.
    const { rateLimitWrite } = await import("@/lib/rate-limit");
    if (!(await rateLimitWrite(`grade:${userId}`, 30))) return { ok: false, limited: true };
    const { right, total } = gradeTest(splitSection(section).mcq, moduleId, picks);
    if (!total) return { ok: false };

    let db: Awaited<ReturnType<typeof createClient>> | ReturnType<typeof createAdminClient>;
    try {
      db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : await createClient();
    } catch {
      db = await createClient();
    }
    // Only the test result changes, on the copy stored now (a save in between is kept).
    const saved = await updateLearnStateChecked(db, userId, (s) => withTestResult(s, moduleId, right, total, istToday()));
    if (!saved.ok) {
      console.warn("submitModuleTest: write failed:", saved.reason);
      return { ok: false };
    }
    // A row per sitting, for the record (never blocks the result).
    await recordModuleTest(db, userId, moduleId, right, total, CERTIFICATE_PASS_PCT);
    // The review (right answers and why) goes out only now, after the picks are in.
    const { moduleTestReview } = await import("@/lib/app-api/study");
    const review = moduleTestReview(mod, picks).review.map((r) => ({ key: r.key, answer: r.answer, correct: r.correct, why: r.why }));
    return { ok: true, right, total, review };
  } catch (e) {
    console.warn("submitModuleTest failed:", e instanceof Error ? e.message : e);
    return { ok: false };
  }
}

/**
 * Mark one checkpoint sitting on the server. The browser has only the
 * questions; it sends the picks and gets the marks, the right answers and why.
 * Answers go into the answer history here (`kept`) with the option picked, so
 * they are the server's own marks and a complaint can be checked. The score line itself is saved with the student's progress, as
 * for every other practice.
 */
export async function submitCheckpoint(moduleId: string, n: number, picks: Record<string, number>): Promise<ModuleTestGrade> {
  try {
    const userId = await activeUserId({ full: true });
    if (!userId) return await notAllowed();
    if (typeof moduleId !== "string" || !Number.isInteger(n) || !picks || typeof picks !== "object" || Array.isArray(picks) || Object.keys(picks).length > 500) return { ok: false };
    const { checkpointReview, findCheckpoint, findModule } = await import("@/lib/app-api/study");
    const mod = findModule(moduleId);
    const cp = mod && findCheckpoint(mod, n);
    if (!mod || !cp) return { ok: false };
    const { rateLimitWrite } = await import("@/lib/rate-limit");
    if (!(await rateLimitWrite(`grade:${userId}`, 30))) return { ok: false, limited: true };
    const review = checkpointReview(mod, cp, picks);
    if (!review.length) return { ok: false };
    const { recordHistory } = await import("@/lib/history/server");
    const kept = await recordHistory(userId, "study-check", review.map((r) => ({ item: r.key, correct: r.correct, pick: r.picked })));
    return { ok: true, kept, right: review.filter((r) => r.correct).length, total: review.length, review: review.map((r) => ({ key: r.key, answer: r.answer, correct: r.correct, why: r.why })) };
  } catch (e) {
    console.warn("submitCheckpoint failed:", e instanceof Error ? e.message : e);
    return { ok: false };
  }
}
