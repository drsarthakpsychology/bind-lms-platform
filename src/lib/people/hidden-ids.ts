import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { isHiddenAccount } from "./hidden";
import { isRemovedAccount } from "./removal-rules";
import { requestMemo } from "@/lib/app-api/context";
import { endedCohortIds } from "@/lib/cohorts/ended";
import { quietOf, type Membership } from "@/lib/cohorts/joining";

/** Ids of every hidden (test or robot) account, once per request. */
export const loadHiddenIds = cache(
  (): Promise<Set<string>> =>
    requestMemo("people:hidden", async () => {
      // Every profile, page by page (one read stops at 1000 rows).
      const admin = createAdminClient();
      const { data } = await allRows(() => admin.from("profiles").select("id, email, is_test").order("id"));
      return new Set((data ?? []).filter(isHiddenAccount).map((p) => p.id as string));
    }),
);

/**
 * Ids of people removed from VIBHA (and deleted accounts), once per request.
 * Students' lists (wall, doubts) leave them out; admin lists still show them
 * so they can be restored. See src/lib/people/removal-rules.ts.
 */
export const loadRemovedIds = cache(
  (): Promise<Set<string>> =>
    requestMemo("people:removed", async () => {
      const admin = createAdminClient();
      const { data } = await allRows(() => admin.from("profiles").select("id, status, block_reason").eq("status", "blocked").order("id"));
      return new Set((data ?? []).filter(isRemovedAccount).map((p) => p.id as string));
    }),
);

/** Hidden accounts plus removed people: who students never see in a list. */
export async function loadStudentHiddenIds(): Promise<Set<string>> {
  const [hidden, removed] = await Promise.all([loadHiddenIds().catch(() => new Set<string>()), loadRemovedIds().catch(() => new Set<string>())]);
  return new Set([...hidden, ...removed]);
}

/**
 * Extra people no student board ranks (the boards already leave out test
 * accounts and removed people): everyone whose every batch has ended, until it
 * is reopened, and everyone who has not started yet. Empty when unreadable.
 */
export const loadBoardHiddenIds = cache(
  (): Promise<Set<string>> =>
    requestMemo("people:board-hidden", async () => {
      const admin = createAdminClient();
      const { data } = await allRows<Membership>(() => admin.from("cohort_members").select("cohort_id, user_id, added_at").order("cohort_id").order("user_id"));
      const members = data ?? [];
      return quietOf(members, await endedCohortIds(admin, members.map((m) => m.cohort_id)), Date.now());
    }),
);
