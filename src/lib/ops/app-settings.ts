import "server-only";
import type { AppSwitchKey } from "@/lib/app-api/contract";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * The few settings the server reads on almost every request: the app is closed
 * for repairs, the switches that start off, and the hours Kavya answers in.
 * They live in admin_settings (one row each), are read together and kept for a
 * few seconds, so nobody waits for them.
 *
 * A read that fails never closes the app and never switches anything on: the
 * last answer is used for a few minutes, after that everything counts as off.
 */
export const SETTING = { closed: "app_closed", switches: "app_switches", hours: "reply_hours" } as const;
type SettingKey = (typeof SETTING)[keyof typeof SETTING];
type Values = Partial<Record<SettingKey, unknown>>;
/** The Supabase client, or a stand-in in tests. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SettingsDb = { from: (t: string) => any };

const FRESH_MS = 10_000;
const STALE_MS = 5 * 60_000;
let kept: { at: number; values: Values } | null = null;
let reading: Promise<Values> | null = null;
export const forgetSettings = () => void (kept = null);

async function read(db?: SettingsDb): Promise<Values> {
  const now = Date.now();
  // Tests give every case its own database.
  if (!db && process.env.NODE_ENV !== "test" && kept && now - kept.at < FRESH_MS) return kept.values;
  if (!db && reading) return reading;
  const work = (async () => {
    try {
      const { data, error } = await (db ?? (createAdminClient() as SettingsDb)).from("admin_settings").select("key, value").in("key", Object.values(SETTING));
      if (error) throw error;
      const values = Object.fromEntries(((data ?? []) as { key: SettingKey; value: unknown }[]).map((r) => [r.key, r.value])) as Values;
      if (!db) kept = { at: now, values };
      return values;
    } catch {
      return !db && kept && now - kept.at < STALE_MS ? kept.values : {};
    } finally {
      if (!db) reading = null;
    }
  })();
  if (!db) reading = work;
  return work;
}

export async function readSetting(key: SettingKey, db?: SettingsDb): Promise<Record<string, unknown>> {
  const v = (await read(db))[key];
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

/** Answers the error text, or null when it was saved. */
export async function saveSetting(key: SettingKey, value: Record<string, unknown>, by: string, db: SettingsDb = createAdminClient() as SettingsDb): Promise<string | null> {
  const { error } = (await db.from("admin_settings").upsert({ key, value, updated_at: new Date().toISOString(), updated_by: by }, { onConflict: "key" })) as { error: { message?: string } | null };
  forgetSettings();
  return error ? (error.message ?? "not saved") : null;
}

/** Off until switched on, and off when it cannot be read. */
export async function switchOn(key: AppSwitchKey, db?: SettingsDb): Promise<boolean> {
  return (await readSetting(SETTING.switches, db))[key] === true;
}
