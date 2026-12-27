import type { QueryKey } from "@tanstack/react-query";

import { adminQo } from "@/admin/api";
import type { Me } from "@/api/contract";
import { setTabReads, tabReads } from "@/api/prefetch";
import { queryClient } from "@/api/queries";
import { cohortStore } from "@/clinic/api";
import { todayQuery } from "@/next/api/today";

/**
 * What the new app loads by itself when it opens.
 *
 * Kavya: his Today, the students and the inbox. The list of today's app also asked for its old Home and Activity,
 * which no page here shows and which are the slowest questions the database gets.
 *
 * A student: the same tabs as before, so everything is there without internet, but a tab whose saved copy is only
 * hours old is left alone. It still opens on that copy and brings itself up to date when it is opened.
 */
export const KEEP_MS = 6 * 60 * 60_000;

/** The phone has this answer, not too old, and nothing said it changed. */
export function onPhone(key: QueryKey, now = Date.now()): boolean {
  const s = queryClient.getQueryState(key);
  return !!s && s.data !== undefined && !s.isInvalidated && now - s.dataUpdatedAt < KEEP_MS && s.dataUpdatedAt <= now + 60_000;
}

export function nextTabReads(me: Me | null): { queryKey: QueryKey }[] {
  if (!me) return [];
  if (me.role === "admin" || me.role === "view_admin") return [todayQuery(cohortStore.get().id), ...[adminQo.students(), adminQo.inbox()].filter((r) => !onPhone(r.queryKey))];
  // The first one is his own Home, always fresh.
  return tabReads(me).filter((r, i) => i === 0 || !onPhone(r.queryKey));
}

setTabReads(nextTabReads);
