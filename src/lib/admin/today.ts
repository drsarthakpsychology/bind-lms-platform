import "server-only";
import { cookies } from "next/headers";
import type { Profile } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/guards";
import { loadOverview, loadWaitingRequests } from "@/app/(dashboard)/_clinic/bridge";
import { opdPapers } from "@/app/(dashboard)/admin/clinic/opd-board/actions";
import { clinicDb } from "@/lib/clinic/db";
import { waitingRequestPeople } from "@/lib/clinic/requests-count";
import { heldUpToday } from "@/lib/clinic/travel";
import type { ClinicAdminOverview } from "@/lib/clinic/types";
import { openComplaintCount, unansweredDoubtCount } from "@/lib/doubts/data";
import { loadOpenFailures } from "@/lib/email/failed";
import { loadPipeline } from "@/lib/crm/people";
import { adminCalls } from "@/lib/calls/store";
import { localDate } from "@/lib/clinic/time";
import { followUpDue } from "@/lib/crm/views";
import { loadHiddenIds } from "@/lib/people/hidden-ids";
import { pageAll } from "@/lib/db/counts";
import { createAdminClient } from "@/lib/supabase/server";
import { mergeToMark } from "@/lib/clinic/opd-to-mark";
import type { ClinicOpdToMark } from "@/lib/app-api/contract";
import { COHORT_COOKIE, pickCohort } from "./cohort-cookie";
import { reviewsWaiting } from "@/lib/prep/written-server";
import { waitingRows, type CohortWaiting, type TodayWaiting, type Waiter } from "./today-rows";

/**
 * Admin Today (Blocks): today's sessions, and one list of everything waiting.
 * Every number comes from the same read as the page its row opens, so the two
 * always agree; a read that fails says so (count null) and never becomes zero.
 * Call only after the admin check.
 */

export type TodaySession = ClinicAdminOverview["sessions"][number] & { cohort: string | null };
export type AdminToday = {
  /** YYYY-MM-DD, India. */
  date: string | null;
  sessions: TodaySession[];
  /** OPD sessions that are over and not fully marked: first on the page. */
  toMark?: ClinicOpdToMark[];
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

/** The Enquiries page's own numbers: nobody has dealt with them yet, and follow-ups due within a day. */
async function enquiriesWaiting(now: number): Promise<{ fresh: number; due: number }> {
  const { people } = await loadPipeline(createAdminClient());
  return { fresh: people.filter((p) => p.newEnquiry).length, due: people.filter((p) => followUpDue(p, now)).length };
}

/** The Calls page's own lists: still to come today, and over with nothing written down. Nothing before calls are switched on. */
async function callsWaiting(me: Profile, now: number): Promise<{ today: Waiter[]; toMark: Waiter[] }> {
  const c = await adminCalls(clinicDb(), isSuperAdmin(me), now);
  return { today: c.upcoming.filter((x) => localDate(Date.parse(x.startsAt)) === c.today), toMark: c.toMark };
}

/** Everything waiting on the Requests page of one batch: its own count. */
const requestsWaiting = (id: string) => count(loadWaitingRequests(id), (n) => n);

async function cohortWaiting(id: string, name: string, now: number): Promise<CohortWaiting> {
  const offline = opdPapers({ cohort: id, state: "waiting" });
  const [heldUp, requests, papers, asked, sent] = await Promise.all([
    orNull(heldUpToday(clinicDb(), id, now)),
    requestsWaiting(id),
    count(offline, (d) => d.papers.filter((p) => p.caseSource !== "opd").length),
    orNull(waitingRequestPeople(clinicDb(), id)),
    offline.then((r) => (r.ok ? r.data.papers.filter((p) => p.caseSource !== "opd").sort((a, b) => (a.uploadedAt ?? "").localeCompare(b.uploadedAt ?? "")).map((p) => ({ userId: p.userId, name: p.name })) : [])).catch(() => []),
  ]);
  return { id, name, requests, papers, heldUp, who: { requests: asked ?? [], papers: sent } };
}

export async function loadAdminToday(me: Profile, now: number): Promise<AdminToday> {
  const remembered = pickCohort(null, (await cookies()).get(COHORT_COOKIE)?.value ?? null);
  const clinicP = (async () => {
    // A remembered batch that is gone must not empty the page.
    let first = await orNull(loadOverview(remembered));
    if (remembered && !first?.ok) first = await orNull(loadOverview());
    if (!first?.ok) return { failed: !first || first.code !== "unavailable", date: null, sessions: [] as TodaySession[], toMark: [] as ClinicOpdToMark[], cohorts: [] as CohortWaiting[] };
    // Every running batch, all read side by side, so one more batch adds no waiting. Ended ones are left out.
    const running = first.data.cohorts.filter((c) => !("ended" in c && c.ended));
    const own = first.data;
    const parts = await Promise.all(running.map((c) => Promise.all([c.id === own.cohortId ? { ok: true as const, data: own } : orNull(loadOverview(c.id)), cohortWaiting(c.id, c.name, now)])));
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
    const toMark = mergeToMark(parts.map(([ov]) => (ov?.ok ? (ov.data.toMark ?? []) : [])), own.today);
    return { failed, date: own.today, sessions, toMark, cohorts: parts.map(([ov, w]) => ({ ...w, needsDay: ov?.ok ? ov.data.needsDay : undefined })) };
  })();
  const [clinic, submissions, written, doubts, concerns, replies, enquiries, calls, failedEmails] = await Promise.all([
    clinicP,
    orNull(submissionsWaiting()),
    orNull(reviewsWaiting()),
    orNull(unansweredDoubtCount()),
    orNull(openComplaintCount()),
    orNull(repliesWaiting()),
    orNull(enquiriesWaiting(now)),
    orNull(callsWaiting(me, now)),
    orNull(loadOpenFailures(createAdminClient(), 300, { strict: true }).then((r) => r.length)),
  ]);
  return {
    date: clinic.date,
    sessions: clinic.sessions,
    toMark: clinic.toMark,
    clinicFailed: clinic.failed,
    waiting: waitingRows(clinic.cohorts, { submissions, written, doubts, concerns, replies, newEnquiries: enquiries && enquiries.fresh, enquiries: enquiries && enquiries.due, calls, failedEmails }, isSuperAdmin(me)),
  };
}
