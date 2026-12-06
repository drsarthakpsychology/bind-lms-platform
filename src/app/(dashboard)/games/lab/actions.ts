"use server";
/**
 * Lab practicals: save a run, save stage progress, read class totals. All
 * three fail open (see src/lib/lab/runs-server.ts), so the Lab works before
 * the lab_runs table exists.
 */
import { getSession } from "@/lib/auth/session";
import { isFeatureEnabled } from "@/lib/flags";
import type { ClassTotals } from "@/lib/lab/practical";
import { classTotals, saveProgress, saveRun } from "@/lib/lab/runs-server";

/** The signed-in student, if the Lab is open to them (admins always). */
async function me(): Promise<string | null> {
  try {
    const s = await getSession();
    if (s.status !== "ok") return null;
    if (s.profile.role !== "admin" && !(await isFeatureEnabled("lab"))) return null;
    return s.profile.id;
  } catch {
    return null;
  }
}

async function allowed(id: string, what: string, limit: number): Promise<boolean> {
  try {
    const { rateLimitWrite } = await import("@/lib/rate-limit");
    return await rateLimitWrite(`lab:${what}:${id}`, limit);
  } catch {
    return false;
  }
}

export async function saveLabRun(run: unknown): Promise<{ stored: boolean }> {
  const id = await me();
  if (!id || !(await allowed(id, "run", 30))) return { stored: false };
  return saveRun(id, run);
}

export async function saveLabProgress(runId: string, progress: unknown): Promise<{ stored: boolean }> {
  const id = await me();
  if (!id || typeof runId !== "string" || !(await allowed(id, "progress", 60))) return { stored: false };
  return saveProgress(id, runId, progress);
}

export async function loadLabClass(exp: string): Promise<{ totals: ClassTotals | null }> {
  const id = await me();
  if (!id || typeof exp !== "string") return { totals: null };
  return { totals: await classTotals(id, exp) };
}
