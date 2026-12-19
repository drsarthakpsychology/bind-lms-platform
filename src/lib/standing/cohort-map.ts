import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { pageAllResult } from "@/lib/db/counts";
import { DbUnreachableError, isDbUnreachable } from "@/lib/db/unreachable";

/** The cohort tables have not been created (an older database): everyone counts as "not in a cohort". */
const tableMissing = (e: { code?: string; message?: string }) => e.code === "42P01" || e.code === "PGRST205" || /does not exist|could not find the table/i.test(e.message ?? "");

/**
 * Each student's cohort ids, or an error when the read failed.
 *
 * A failed read is NOT "nobody is in a cohort": that answer would put every
 * student on one board together. Only a database with no cohort tables at all
 * gives the empty map.
 */
export async function loadCohortMapStrict(): Promise<Map<string, string[]>> {
  const cohorts = new Map<string, string[]>();
  const db = createAdminClient();
  const res = await pageAllResult<{ cohort_id: string; user_id: string }>(() => db.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id"), { label: "cohort_members" });
  if (res.error) {
    if (tableMissing(res.error)) return cohorts;
    const text = `cohort members read failed: ${res.error.code ?? ""} ${res.error.message ?? ""}`.trim();
    throw isDbUnreachable(res.error) ? new DbUnreachableError(text) : new Error(text);
  }
  for (const m of res.rows) {
    const k = m.user_id as string;
    cohorts.set(k, [...(cohorts.get(k) ?? []), m.cohort_id as string]);
  }
  return cohorts;
}

/** Each student's cohort ids (empty map if the cohort tables are missing or the read failed). */
export const loadCohortMap = cache(async (): Promise<Map<string, string[]>> => {
  try {
    return await loadCohortMapStrict();
  } catch {
    // No cohort data: everyone counts as "not in a cohort".
    return new Map<string, string[]>();
  }
});
