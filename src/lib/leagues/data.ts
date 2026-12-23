import "server-only";
import { DbUnreachableError, isDbUnreachable } from "@/lib/db/unreachable";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { isHiddenAccount } from "@/lib/people/hidden";
import { loadBoardHiddenIds } from "@/lib/people/hidden-ids";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { displayName } from "@/lib/learn/leaderboard";
import { loadCohortMapSafe } from "@/lib/standing/cohort-map";

/** The students a board, a job or an admin list starts from, read with the server key. */

type Admin = ReturnType<typeof createAdminClient>;

/**
 * `strict`: throw (DbUnreachableError) when a read failed because the database
 * could not be reached, instead of answering empty, zero or "not there yet".
 * For the jobs that SAVE results; pages keep the soft answer.
 */
export type ReadOptions = { strict?: boolean };

/** In a strict read, an outage error stops everything; any other error keeps its soft answer. */
function outage(opts: ReadOptions, what: string, error: unknown): void {
  if (opts.strict && isDbUnreachable(error)) {
    const text = error instanceof Error ? error.message : String((error as { message?: unknown } | null)?.message ?? error);
    throw new DbUnreachableError(`league data: the ${what} read failed (${text})`);
  }
}

export type Student = {
  id: string;
  /** Real name (cohort board). */
  fullName: string;
  /** Alias if set, else first name and initial (platform boards). */
  publicName: string;
  /** First name and initial. */
  shortName: string;
  alias: string | null;
  title: string | null;
  look: string | null;
  cohortIds: string[];
};

/** Every visible student (test and robot accounts are left out). */
export async function loadStudents(admin: Admin = createAdminClient(), opts: ReadOptions = {}): Promise<Student[]> {
  let rows: Record<string, unknown>[] = [];
  const full = await allRows(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason, alias, title, look").eq("role", "student").order("id"));
  if (!full.error) rows = (full.data ?? []) as Record<string, unknown>[];
  else {
    outage(opts, "profiles", full.error);
    // The alias/title/look columns aren't there yet.
    const basic = await allRows(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason").eq("role", "student").order("id"));
    if (basic.error) outage(opts, "profiles", basic.error);
    rows = (basic.data ?? []) as Record<string, unknown>[];
  }
  // The cohort map is the last good one when its read fails. With none at all:
  // a job stops (strict), a page shows students without a cohort board. Here
  // "no cohort" never widens what anyone sees: it only hides the cohort board.
  const cohorts = await loadCohortMapSafe().catch((e: unknown) => {
    if (opts.strict) throw e;
    return new Map<string, string[]>();
  });
  // Ended batches (until reopened) and people who have not started yet are on no board.
  const off = await loadBoardHiddenIds().catch(() => new Set<string>());
  return rows
    .filter((p) => !off.has(p.id as string) && !isHiddenAccount(p as { email?: string | null; is_test?: boolean | null }) && !isRemovedAccount(p as { status?: string | null; block_reason?: string | null }))
    .map((p) => {
      const email = String(p.email ?? "");
      const name = (p.name as string | null) ?? null;
      const alias = typeof p.alias === "string" && p.alias.trim() ? p.alias.trim() : null;
      const short = displayName(name, email);
      return {
        id: p.id as string,
        fullName: name?.trim() || short,
        publicName: alias ?? short,
        shortName: short,
        alias,
        title: typeof p.title === "string" && p.title ? p.title : null,
        look: typeof p.look === "string" && p.look ? p.look : null,
        cohortIds: cohorts.get(p.id as string) ?? [],
      };
    });
}
