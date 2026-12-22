/**
 * Feature flags (v5.1 A2): per-tool go-live control for the admin.
 *
 * Each feature has a three-state `status`:
 *   - "off"      → hidden entirely. No card on the practice hub, and the
 *                  route shows the "not available" screen.
 *   - "live"     → students SEE the section exists (card on the hub with a
 *                  locked "yet to be live" state) but the content is locked.
 *   - "unlocked" → full content access.
 */

import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

export type FeatureKey =
  | "consulting_room"
  | "decoder"
  | "mse"
  | "judgment"
  | "rounds"
  | "journal"
  | "formulation"
  | "osce"
  | "ethics"
  | "case_library"
  | "landmark"
  | "peer_roleplay"
  | "two_minute_clinic"
  | "supervision"
  | "skills_passport"
  | "weak_spots"
  | "checkin"
  | "modules"
  | "knowledge_tutor"
  | "learn"
  | "lab"
  | "testing_lab";

export type FlagStatus = "off" | "live" | "unlocked";

/**
 * Switches that follow another one until the owner sets them: a missing row
 * takes the other switch's state, so nothing changes before the SQL is run
 * (supabase/migrations_pending/2026_12_07_testing_lab_flag.sql).
 */
export const FOLLOWS: Partial<Record<FeatureKey, FeatureKey>> = { testing_lab: "osce" };

/** Fill in the switches that have no row of their own. Pure. */
export function withDefaults(flags: Record<string, FlagStatus>): Record<string, FlagStatus> {
  for (const [key, from] of Object.entries(FOLLOWS)) {
    if (!(key in flags) && from && flags[from]) flags[key] = flags[from];
  }
  return flags;
}

const CACHE_TTL_MS = 30_000;
/** A failed read may fall back to a last-known-good set only within this bound. */
const MAX_STALE_MS = 5 * 60_000;
let cache: { at: number; flags: Record<string, FlagStatus> } | null = null;
// One read at a time: requests that arrive while the flags are being read share it.
let reading: Promise<FlagsResult> | null = null;

/**
 * The flag set with its read status. `ready: false` means the read failed and
 * there was no fresh (or acceptably stale) set to fall back on: a caller that
 * shows the flags must say "couldn't load" rather than an empty list.
 */
export type FlagsResult = { ready: true; flags: Record<string, FlagStatus> } | { ready: false; flags: Record<string, FlagStatus> | null };

/** Read all flags with their status. A failed read is never cached as a valid empty set. */
export async function readFlagsResult(): Promise<FlagsResult> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return { ready: true, flags: cache.flags };
  reading ??= (async (): Promise<FlagsResult> => {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin.from("feature_flags").select("key, status");
      if (error) throw error;
      const flags: Record<string, FlagStatus> = {};
      for (const f of data ?? []) flags[String(f.key)] = (f.status as FlagStatus) ?? "unlocked";
      withDefaults(flags);
      cache = { at: Date.now(), flags };
      return { ready: true, flags };
    } catch {
      // A transient failure must not blank every feature: fall back to the
      // last-known-good set while it is still recent, and report the failure.
      if (cache && Date.now() - cache.at < MAX_STALE_MS) return { ready: false, flags: cache.flags };
      return { ready: false, flags: null };
    } finally {
      reading = null;
    }
  })();
  return reading;
}

/** Read all flags (cached briefly so a page doesn't hammer the DB). Empty only when truly unknown. */
export async function readFlags(): Promise<Record<string, FlagStatus>> {
  const r = await readFlagsResult();
  return r.flags ?? {};
}

/** Full content access? ("unlocked" only.) */
export async function isFeatureEnabled(key: FeatureKey): Promise<boolean> {
  return (await readFlags())[key] === "unlocked";
}

/** Is the section VISIBLE to students at all? (live or unlocked.) */
export async function isFeatureLive(key: FeatureKey): Promise<boolean> {
  const s = (await readFlags())[key];
  return s === "live" || s === "unlocked";
}

/** The raw three-state value for a feature. */
export async function getFeatureStatus(key: FeatureKey): Promise<FlagStatus> {
  return (await readFlags())[key] ?? "off";
}

/**
 * Server-side feature gate for CONTENT routes. Pages call this in their server
 * component:
 *   - unlocked → render.
 *   - live     → redirect to the "yet to be live" locked screen.
 *   - off      → redirect to the "not available" screen.
 * This is the route-level enforcement: the admin toggle is real, not just a
 * hidden card.
 */
import { redirect } from "next/navigation";

export async function requireFeature(key: FeatureKey): Promise<boolean> {
  const s = (await readFlags())[key];
  if (s === "unlocked") return true;
  if (s === "live") {
    redirect(`/practice/not-available?feature=${encodeURIComponent(key)}&state=live`);
  }
  redirect(`/practice/not-available?feature=${encodeURIComponent(key)}`);
}
