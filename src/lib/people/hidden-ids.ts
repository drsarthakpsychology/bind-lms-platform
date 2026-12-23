import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { isHiddenAccount } from "./hidden";
import { isRemovedAccount } from "./removal-rules";
import { requestMemo } from "@/lib/app-api/context";
import { quietUserIds } from "@/lib/cohorts/joining";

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
 * Who no student board ranks: everyone above, people whose every batch has
 * ended (gone until it is reopened) and people who have not started yet.
 * A failed read leaves only those out that it could name.
 */
export const loadBoardHiddenIds = cache(
  (): Promise<Set<string>> =>
    requestMemo("people:board-hidden", async () => {
      const hidden = await loadStudentHiddenIds();
      try {
        const admin = createAdminClient();
        const { data } = await allRows(() => admin.from("cohort_members").select("user_id").order("cohort_id").order("user_id"));
        for (const u of await quietUserIds(admin, (data ?? []).map((m) => m.user_id as string))) hidden.add(u);
      } catch {
        // Leave the ones already known.
      }
      return hidden;
    }),
);
