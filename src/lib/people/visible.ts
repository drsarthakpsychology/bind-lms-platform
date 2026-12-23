/**
 * Who the admin sees: ONE rule, used by every admin list, count, search,
 * picker and export (through ./sight.ts). Pure, so it is tested.
 *
 * - A deleted person never shows, anywhere.
 * - A person whose access was removed shows only on the Remove people page,
 *   where they can be restored.
 * - Test and robot accounts never show.
 * - An ended batch, and everyone whose every batch has ended, is gone from
 *   every list until the batch is reopened. An old tick does not bring it back.
 * - "Batches I see": any running batch can be unticked. A person shows while at
 *   least one of their batches is ticked. Someone in no batch always shows.
 * - Added ahead (joins later): they show, marked with the day they start
 *   (`startsOn`), and nothing they have not done yet counts against them.
 *
 * None of this changes what students themselves can open, or what they are
 * sent: a message to everyone or to a course uses `noSendPeople`, not the view.
 */
import { isEnded, type CohortEndState } from "@/lib/cohorts/ended";
import { waitingOf, type Membership } from "@/lib/cohorts/joining";
import { isTestCohort } from "@/lib/test-mode/rules";
import { isHiddenAccount } from "./hidden";
import { isRemovedAccount } from "./removal-rules";

export type PersonState = { email?: string | null; is_test?: boolean | null; status?: string | null; block_reason?: string | null; removed_at?: string | null; deleted_at?: string | null };

/** Not a real, present person: a test or robot account, or someone removed or deleted. Used for students' lists too. */
export const isGone = (p: PersonState): boolean => isHiddenAccount(p) || isRemovedAccount(p);

export type BatchChoice = "see" | "hide";
/** The switch row that keeps one batch's tick (table feature_flags, so it works with no database step). */
export const BATCH_KEY = "batch:";
export const batchKey = (cohortId: string) => `${BATCH_KEY}${cohortId}`;

export function choicesFrom(rows: readonly { key?: unknown; status?: unknown }[]): Map<string, BatchChoice> {
  const out = new Map<string, BatchChoice>();
  for (const r of rows) {
    const k = String(r.key ?? "");
    if (k.startsWith(BATCH_KEY)) out.set(k.slice(BATCH_KEY.length), r.status === "off" ? "hide" : "see");
  }
  return out;
}

export type SightCohort = CohortEndState & { id: string; name?: string | null; is_test?: boolean | null };
/** One line of the "Batches I see" setting. */
export type BatchLine = { id: string; name: string; ended: boolean; seen: boolean };

export type Sight = {
  /** Every real batch with its tick, for the setting itself. */
  batches: BatchLine[];
  hiddenCohorts: ReadonlySet<string>;
  hiddenPeople: ReadonlySet<string>;
  /** Who a send to "everyone" or a course skips: gone people and those whose batches all ended. Unticking a running batch skips nobody. */
  noSendPeople: ReadonlySet<string>;
  /** Lower-case addresses of hidden people, for records kept by email. */
  hiddenEmails: ReadonlySet<string>;
  /** People added ahead who have not started in any batch yet, with their first day. */
  startsOn: ReadonlyMap<string, string>;
};

export function sightOf(input: {
  cohorts: readonly SightCohort[];
  choices: ReadonlyMap<string, BatchChoice>;
  members: readonly Membership[];
  people: readonly (PersonState & { id: string })[];
  now?: number;
}): Sight {
  const batches = input.cohorts
    .filter((c) => !isTestCohort(c))
    .map((c) => {
      const ended = isEnded(c);
      const pick = input.choices.get(c.id);
      return { id: c.id, name: String(c.name ?? "Batch"), ended, seen: !ended && pick !== "hide" };
    });
  const seen = new Set(batches.filter((b) => b.seen).map((b) => b.id));
  const real = new Set(batches.map((b) => b.id));
  const inSeen = new Set<string>();
  const reach = new Set(batches.filter((b) => !b.ended).map((b) => b.id));
  const inReach = new Set<string>();
  const inAny = new Set<string>();
  for (const m of input.members) {
    if (!real.has(m.cohort_id)) continue;
    inAny.add(m.user_id);
    if (seen.has(m.cohort_id)) inSeen.add(m.user_id);
    if (reach.has(m.cohort_id)) inReach.add(m.user_id);
  }
  const hiddenPeople = new Set<string>();
  const hiddenEmails = new Set<string>();
  const noSendPeople = new Set<string>();
  for (const p of input.people) {
    if (isGone(p) || (inAny.has(p.id) && !inReach.has(p.id))) noSendPeople.add(p.id);
    if (!isGone(p) && (!inAny.has(p.id) || inSeen.has(p.id))) continue;
    hiddenPeople.add(p.id);
    const e = (p.email ?? "").trim().toLowerCase();
    if (e) hiddenEmails.add(e);
  }
  return { batches, hiddenCohorts: new Set(batches.filter((b) => !b.seen).map((b) => b.id)), hiddenPeople, noSendPeople, hiddenEmails, startsOn: waitingOf(input.members.filter((m) => real.has(m.cohort_id)), input.now ?? Date.now()) };
}
