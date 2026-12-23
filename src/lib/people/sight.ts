import "server-only";
import { cache } from "react";
import { requestMemo } from "@/lib/app-api/context";
import { allRows } from "@/lib/db/all-rows";
import { createAdminClient } from "@/lib/supabase/server";
import { isEnded } from "@/lib/cohorts/ended";
import type { Membership } from "@/lib/cohorts/joining";
import { batchKey, choicesFrom, sightOf, type PersonState, type Sight, type SightCohort } from "./visible";

/**
 * What the admin sees (the rule: ./visible.ts), read once per request. Every
 * admin loader asks this file who and which batches to leave out:
 *
 *   const sight = await adminSight();
 *   rows.filter((r) => !sight.hiddenPeople.has(r.user_id))
 *
 * If batches or their members cannot be read, no batch is hidden (never an
 * empty admin because of a hiccup); deleted people stay hidden whenever the
 * people themselves can be read.
 */
export const adminSight = cache((): Promise<Sight> => requestMemo("people:sight", readSight));

const EMPTY: Sight = { batches: [], hiddenCohorts: new Set(), hiddenPeople: new Set(), noSendPeople: new Set(), hiddenEmails: new Set(), startsOn: new Map() };

async function readSight(): Promise<Sight> {
  try {
    const admin = createAdminClient();
    const [people, cohorts, members, flags] = await Promise.all([
      allRows(() => admin.from("profiles").select("id, email, is_test, status, block_reason").order("id")),
      // "*": completed_at and reopened_at are missing on an older database.
      admin.from("cohorts").select("*").order("created_at", { ascending: true }),
      allRows(() => admin.from("cohort_members").select("cohort_id, user_id, added_at").order("cohort_id").order("user_id")),
      admin.from("feature_flags").select("key, status"),
    ]);
    const readable = !cohorts.error && !members.error;
    return sightOf({
      cohorts: readable ? ((cohorts.data ?? []) as SightCohort[]) : [],
      choices: choicesFrom((flags.error ? [] : (flags.data ?? [])) as { key: string; status: string }[]),
      members: readable ? ((members.data ?? []) as Membership[]) : [],
      people: (people.data ?? []) as (PersonState & { id: string })[],
    });
  } catch (e) {
    console.error("people sight: could not read:", e instanceof Error ? e.message : e);
    return EMPTY;
  }
}

/** Save one batch's tick. Answers the plain error, or null. */
export async function setBatchSeen(cohortId: string, seen: boolean): Promise<string | null> {
  const admin = createAdminClient();
  const { data: cohort, error } = await admin.from("cohorts").select("*").eq("id", cohortId).maybeSingle();
  if (error || !cohort) return "That batch was not found.";
  if (seen && isEnded(cohort)) return "This batch has ended. Reopen it to see it again.";
  const saved = await admin.from("feature_flags").upsert({ key: batchKey(cohortId), status: seen ? "unlocked" : "off" }, { onConflict: "key" });
  return saved.error ? "Could not save. Try again." : null;
}
