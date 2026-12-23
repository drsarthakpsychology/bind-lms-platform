import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { WEB_EXPERIMENTS } from "./experiments3";
import { hiddenIds, markKey, marksFrom, parseMark, type LabMark, type LabMarks } from "./marks";

const TTL_MS = 30_000;
let cache: { at: number; marks: LabMarks } | null = null;

/** The marks as stored now. Null when they cannot be read. */
export async function readLabMarks(): Promise<LabMarks | null> {
  try {
    const { data, error } = await createAdminClient()
      .from("admin_settings")
      .select("key, value")
      .in("key", WEB_EXPERIMENTS.map((e) => markKey(e.id)));
    if (error) return null;
    const marks = marksFrom((data ?? []) as { key?: unknown; value?: unknown }[]);
    cache = { at: Date.now(), marks };
    return marks;
  } catch {
    return null;
  }
}

/** For student pages: read at most every 30 seconds. A failed read keeps the last known marks, or none. */
export async function labMarks(): Promise<LabMarks> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.marks;
  return (await readLabMarks()) ?? cache?.marks ?? {};
}

export const hiddenLabIds = async (): Promise<string[]> => hiddenIds(await labMarks());

/** Change one experiment's marks. Callers check for the Super Admin first. Null: not saved. */
export async function setLabMark(id: string, patch: Partial<LabMark>, me: { id: string; email: string | null }, via: "web" | "app"): Promise<LabMark | null> {
  if (!WEB_EXPERIMENTS.some((e) => e.id === id)) return null;
  try {
    const admin = createAdminClient();
    const key = markKey(id);
    const old = await admin.from("admin_settings").select("value").eq("key", key).maybeSingle();
    if (old.error) return null;
    const next: LabMark = { ...parseMark(old.data?.value), ...patch };
    const { error } = await admin.from("admin_settings").upsert({ key, value: next, updated_at: new Date().toISOString(), updated_by: me.id }, { onConflict: "key" });
    if (error) return null;
    cache = null;
    await audit(admin, { action: "lab.experiment_mark", targetType: "lab_experiment", targetId: id, details: { ...next, via }, actor: me }).catch(() => undefined);
    return next;
  } catch {
    return null;
  }
}

/** Tests only. */
export const clearLabMarksCache = () => {
  cache = null;
};
