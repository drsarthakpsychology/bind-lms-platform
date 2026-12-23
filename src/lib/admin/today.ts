import "server-only";
import { cookies } from "next/headers";
import type { Profile } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/guards";
import { loadChangeRequests } from "@/app/(dashboard)/_clinic/round-bridge";
import { loadLeaveQueue, loadOverview } from "@/app/(dashboard)/_clinic/bridge";
import { loadOnlineQueue } from "@/app/(dashboard)/_clinic/online-bridge";
import { opdPapers } from "@/app/(dashboard)/admin/clinic/opd-board/actions";
import type { ClinicAdminOverview } from "@/lib/clinic/types";
import { openComplaintCount, unansweredDoubtCount } from "@/lib/doubts/data";
import { loadOpenFailures } from "@/lib/email/failed";
import { loadPipeline } from "@/lib/crm/people";
import { loadHiddenIds } from "@/lib/people/hidden-ids";
import { pageAll } from "@/lib/db/counts";
import { createAdminClient } from "@/lib/supabase/server";
import { COHORT_COOKIE, pickCohort } from "./cohort-cookie";
import { waitingRows, type CohortWaiting, type TodayWaiting } from "./today-rows";

/**
 * Admin Today (Blocks): today's sessions, and one list of everything waiting.
 * Every number comes from the same read as the page its row opens, so the two
 * always agree; a read that fails says so (count null) and never becomes zero.
 * Call only after the admin check.
 */

/** Running batches read here (each is a few clinic reads). Ended ones are left out. */
const MAX_COHORTS = 4;

export type TodaySession = ClinicAdminOverview["sessions"][number] & { cohort: string | null };
export type AdminToday = {
  /** YYYY-MM-DD, India. */
  date: string | null;
  sessions: TodaySession[];
  /** The clinic could not be read (not "no sessions"). */
  clinicFailed: boolean;
  waiting: TodayWaiting[];
};

const orNull = <T,>(p: Promise<T>): Promise<T | null> => p.catch(() => null);
const count = <T,>(p: Promise<{ ok: true; data: T } | { ok: false; code?: string }>, n: (d: T) => number): Promise<number | null> =>
  p.then((r) => (r.ok ? n(r.data) : r.code === "unavailable" || r.code === "forbidden" ? 0 : null)).catch(() => null);

async function submissionsWaiting(): Promise<number | null> {
  const admin = createAdminClient();
  const [rows, hidden] = await Promise.all([pageAll<{ id: string; user_id: string }>(() => admin.from("submissions").select("id, user_id").eq("status", "pending_review").order("id")), loadHiddenIds()]);
  return rows ? rows.filter((s) => !hidden.has(s.user_id)).length : null;
}

async function repliesWaiting(): Promise<number | null> {
  const { count: n, error } = await createAdminClient().from("email_inbound").select("id", { count: "exact", head: true }).is("read_at", null).is("archived_at", null);
  return error ? null : (n ?? 0);
}

/** The Enquiries page's own "follow-ups due" number (due within a day). */
async function followUpsDue(now: number): Promise<number> {
  const { people } = await loadPipeline(createAdminClient());
  return people.filter((p) => p.followUpAt && new Date(p.followUpAt).getTime() <= now + 86400000).length;
}

/**
 * Everything waiting on the Requests page of one batch: leave, OPD leave, changes of OPD day, online.
 * At the merge with agent/requests-cases this becomes its own count: `count(loadWaitingRequests(id), (n) => n)`.
 */
async function requestsWaiting(id: string): Promise<number | null> {
  const parts = await Promise.all([
    count(loadLeaveQueue(id, "pending"), (d) => d.requests.length + (d.daysOff?.length ?? 0)),
    count(loadChangeRequests(id, "pending"), (d) => (d.ready ? d.requests.length : 0)),
    count(loadOnlineQueue(id, "pending"), (d) => (d.ready ? d.counts.pending : 0)),
  ]);
  return parts.reduce<number | null>((n, p) => (n === null || p === null ? null : n + p), 0);
}

async function cohortWaiting(id: string, name: string): Promise<CohortWaiting> {
  const [requests, papers] = await Promise.all([requestsWaiting(id), count(opdPapers({ cohort: id, state: "waiting" }), (d) => d.counts?.waiting ?? d.papers.length)]);
  return { id, name, requests, papers };
}

export async function loadAdminToday(me: Profile, now: number): Promise<AdminToday> {
  const remembered = pickCohort(null, (await cookies()).get(COHORT_COOKIE)?.value ?? null);
  const clinicP = (async () => {
    // A remembered batch that is gone must not empty the page.
    let first = await orNull(loadOverview(remembered));
    if (remembered && !first?.ok) first = await orNull(loadOverview());
    if (!first?.ok) return { failed: !first || first.code !== "unavailable", date: null, sessions: [] as TodaySession[], cohorts: [] as CohortWaiting[] };
    const running = first.data.cohorts.filter((c) => !("ended" in c && c.ended)).slice(0, MAX_COHORTS);
    const own = first.data;
    const parts = await Promise.all(running.map((c) => Promise.all([c.id === own.cohortId ? { ok: true as const, data: own } : orNull(loadOverview(c.id)), cohortWaiting(c.id, c.name)])));
    const seen = new Set<string>();
    const sessions: TodaySession[] = [];
    let failed = false;
    parts.forEach(([ov], i) => {
      if (!ov?.ok) return void (failed = true);
      for (const s of ov.data.sessions) {
        // One class for two batches is one session.
        if (s.status === "cancelled" || seen.has(s.id)) continue;
        seen.add(s.id);
        sessions.push({ ...s, cohort: running.length > 1 ? (s.cohortIds.length > 1 ? null : running[i].name) : null });
      }
    });
    sessions.sort((a, b) => a.start.localeCompare(b.start));
    return { failed, date: own.today, sessions, cohorts: parts.map(([, w]) => w) };
  })();
  const [clinic, submissions, doubts, concerns, replies, enquiries, failedEmails] = await Promise.all([
    clinicP,
    orNull(submissionsWaiting()),
    orNull(unansweredDoubtCount()),
    orNull(openComplaintCount()),
    orNull(repliesWaiting()),
    orNull(followUpsDue(now)),
    orNull(loadOpenFailures(createAdminClient()).then((r) => r.length)),
  ]);
  return {
    date: clinic.date,
    sessions: clinic.sessions,
    clinicFailed: clinic.failed,
    waiting: waitingRows(clinic.cohorts, { submissions, doubts, concerns, replies, enquiries, failedEmails }, isSuperAdmin(me)),
  };
}
