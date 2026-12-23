import "server-only";
import { isGone } from "@/lib/people/visible";
import { adminSight } from "@/lib/people/sight";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { requestMemo } from "@/lib/app-api/context";
import { loadActivity } from "@/lib/analytics/activity";
import { presenceOf, type Presence } from "@/lib/people/presence";
import { removalOf } from "./removal-rules";
import { accountStatus, NEEDS_ACTION, type AccountStatus } from "./account-status";
import { attentionFlags, type AttentionFlag } from "./attention";
import { quietTag } from "./need-help";
import { isTestCohort } from "@/lib/test-mode/rules";
import { heldCounts, heldLectures, isOpenLesson, type HeldLesson } from "@/lib/cohorts/held";

/**
 * One row per real student with everything an admin screen needs: the single
 * read behind Students, Home, Activity and the cohort workspace, so the same
 * person never shows different facts on different screens.
 */
export type RosterRow = {
  id: string;
  name: string;
  email: string;
  roll: string | null;
  mobile: string | null;
  scope: "full" | "lectures_only";
  blocked: boolean;
  expiresAt: string | null;
  createdAt: string | null;
  account: AccountStatus;
  presence: Presence;
  lastSeen: string | null;
  cohorts: { id: string; name: string }[];
  min7: number;
  min30: number;
  activeDays30: number;
  lecturesDone: number;
  lecturesStarted: number;
  /**
   * Lectures this person can open right now (shared with their cohorts plus
   * lectures given to them; locked, hidden and empty ones are not counted).
   * Worked out by src/lib/cohorts/held.ts, the same list the admin access
   * screens show, so a taken-away lecture leaves the count at once.
   */
  lecturesAvailable: number;
  watchMin: number;
  xp: number;
  detailsDone: boolean;
  /** Added ahead: the day they start, while that is still to come. */
  joinsOn: string | null;
  flags: AttentionFlag[];
};

export type Roster = {
  /** The students the admin sees (Batches I see), with only the batches they see. */
  rows: RosterRow[];
  /** Those plus students of batches left out, for a page opened by its own address (one student, one batch). */
  everyone: RosterRow[];
  cohorts: { id: string; name: string; status: string | null; course_id: string | null; starts_on: string | null; ends_on: string | null }[];
  publishedLectures: number;
};

export const loadRoster = cache((): Promise<Roster> => requestMemo("people:roster", readRoster));

async function readRoster(): Promise<Roster> {
  const admin = createAdminClient();
  const [activity, profilesRes, cohortsRes, membersRes, linksRes, grantsRes, invitesRes, tokensRes, detailsRes, lessonsRes, failedRes, coursesRes, completedRes] = await Promise.all([
    loadActivity(),
    allRows(() => admin.from("profiles").select("id, email, name, role, roll_number, mobile_number, scope, status, block_reason, expires_at, active_session_token, is_test, created_at").eq("role", "student").order("id")),
    admin.from("cohorts").select("id, name, status, course_id, starts_on, ends_on").order("created_at", { ascending: true }),
    allRows(() => admin.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id")),
    allRows(() => admin.from("lesson_cohorts").select("cohort_id, lesson_id").order("lesson_id").order("cohort_id")),
    allRows(() => admin.from("lesson_grants").select("user_id, lesson_id").order("lesson_id").order("user_id")),
    allRows(() => admin.from("credential_invites").select("email, status, setup_completed_at, created_at").order("created_at", { ascending: false }).order("id")),
    allRows(() => admin.from("account_setup_tokens").select("user_id, email, expires_at, used_at, revoked_at, created_at").order("created_at", { ascending: false }).order("id")),
    allRows(() => admin.from("student_details").select("user_id, confirmed_at").order("user_id")),
    allRows(() => admin.from("lessons").select("id, status, course_id, video_storage_path, description").order("id")),
    allRows(() => admin.from("email_sends").select("recipient, status, created_at").eq("status", "failed").gte("created_at", new Date(Date.now() - 30 * 86400000).toISOString()).order("id")),
    admin.from("courses").select("id, is_published"),
    // Finished lectures, so "done" only counts lectures the person still holds (never "4 of 1").
    allRows(() => admin.from("progress").select("user_id, lesson_id").eq("is_completed", true).order("user_id").order("lesson_id")),
  ]);

  const sight = await adminSight();
  const act = new Map(activity.everyone.map((r) => [r.id, r]));
  const cohorts = cohortsRes.error ? [] : (cohortsRes.data ?? []).filter((c) => !isTestCohort(c));
  const cohortName = new Map(cohorts.map((c) => [c.id as string, c.name as string]));
  const memberOf = new Map<string, string[]>();
  for (const m of membersRes.error ? [] : (membersRes.data ?? [])) {
    const list = memberOf.get(m.user_id as string) ?? [];
    list.push(m.cohort_id as string);
    memberOf.set(m.user_id as string, list);
  }
  const lessonsOfCohort = new Map<string, Set<string>>();
  for (const l of linksRes.error ? [] : (linksRes.data ?? [])) {
    const set = lessonsOfCohort.get(l.cohort_id as string) ?? new Set<string>();
    set.add(l.lesson_id as string);
    lessonsOfCohort.set(l.cohort_id as string, set);
  }
  const grants = new Map<string, Set<string>>();
  for (const g of grantsRes.error ? [] : (grantsRes.data ?? [])) {
    const set = grants.get(g.user_id as string) ?? new Set<string>();
    set.add(g.lesson_id as string);
    grants.set(g.user_id as string, set);
  }
  const coursePublished = new Map((coursesRes.error ? [] : (coursesRes.data ?? [])).map((c) => [c.id as string, Boolean(c.is_published)]));
  const lessonRows: HeldLesson[] = (lessonsRes.data ?? []).map((l) => ({
    id: l.id as string,
    title: "",
    course_id: String(l.course_id ?? ""),
    course_title: "",
    week: null,
    status: (l.status as string | null) ?? null,
    playable: Boolean(l.video_storage_path || l.description),
    // An unread courses table never hides lectures from the count.
    coursePublished: coursesRes.error ? true : (coursePublished.get(String(l.course_id ?? "")) ?? false),
  }));
  // People in no cohort with nothing given keep the old rule (every open lecture).
  const openLessonIds = new Set(lessonRows.filter(isOpenLesson).map((l) => l.id));
  const published = openLessonIds.size;
  const completedBy = new Map<string, Set<string>>();
  for (const p of completedRes.error ? [] : (completedRes.data ?? [])) {
    const set = completedBy.get(p.user_id as string) ?? new Set<string>();
    set.add(p.lesson_id as string);
    completedBy.set(p.user_id as string, set);
  }
  // Newest invite / token per person (queries are newest first).
  const invite = new Map<string, { status: string; setup_completed_at: string | null }>();
  for (const i of invitesRes.error ? [] : (invitesRes.data ?? [])) {
    const e = String(i.email ?? "").toLowerCase();
    if (!invite.has(e)) invite.set(e, { status: String(i.status), setup_completed_at: (i.setup_completed_at as string | null) ?? null });
  }
  const token = new Map<string, { expires_at: string | null; used_at: string | null }>();
  const anyUsed = new Set<string>();
  for (const t of tokensRes.error ? [] : (tokensRes.data ?? [])) {
    const id = String(t.user_id ?? "");
    if (t.used_at) anyUsed.add(id);
    if (t.revoked_at) continue;
    if (!token.has(id)) token.set(id, { expires_at: (t.expires_at as string | null) ?? null, used_at: (t.used_at as string | null) ?? null });
  }
  const detailsDone = new Set((detailsRes.data ?? []).filter((d) => d.confirmed_at).map((d) => d.user_id as string));
  const failedTo = new Set((failedRes.data ?? []).map((f) => String(f.recipient).toLowerCase()));

  const now = Date.now();
  const everyone: RosterRow[] = (profilesRes.data ?? [])
    // Removed and deleted people are gone from the roster (Remove people lists the ones who can come back).
    .filter((p) => !isGone(p))
    .map((p) => {
      const id = p.id as string;
      const email = String(p.email ?? "");
      const a = act.get(id);
      const myCohorts = (memberOf.get(id) ?? []).filter((c) => cohortName.has(c));
      const mine = grants.get(id);
      const usesList = myCohorts.length > 0 || Boolean(mine?.size);
      const held = usesList ? heldLectures({ lessons: lessonRows, myCohorts: myCohorts.map((c) => ({ id: c, name: "" })), links: lessonsOfCohort, grants: mine ?? [] }) : [];
      const done = completedBy.get(id);
      // Unread progress rows: fall back to the activity total rather than show 0.
      const counts = usesList ? heldCounts(held, done) : { open: published, done: [...(done ?? [])].filter((l) => openLessonIds.has(l)).length };
      const lecturesDone = completedRes.error ? (a?.lecturesDone ?? 0) : counts.done;
      const inv = invite.get(email.toLowerCase());
      const tok = token.get(id);
      const account = accountStatus(
        {
          blocked: p.status === "blocked",
          removed: removalOf(p) === "removed",
          expiresAt: (p.expires_at as string | null) ?? null,
          role: p.role as string,
          hasSignedIn: Boolean(p.active_session_token),
          lastSeen: a?.lastSeen ?? null,
          setupDoneAt: inv?.setup_completed_at ?? null,
          linkUsed: anyUsed.has(id),
          linkExpiresAt: tok?.expires_at ?? null,
          inviteState: inv ? (inv.status as "sent" | "failed" | "pending") : null,
        },
        now,
      );
      const row: RosterRow = {
        id,
        // Admins see full names (the student boards use "Aanya S.").
        name: String(p.name ?? "").trim() || a?.name || email.split("@")[0],
        email,
        roll: (p.roll_number as string | null) ?? null,
        mobile: (p.mobile_number as string | null) ?? null,
        scope: p.scope === "lectures_only" ? "lectures_only" : "full",
        blocked: p.status === "blocked",
        expiresAt: (p.expires_at as string | null) ?? null,
        createdAt: (p.created_at as string | null) ?? null,
        account,
        presence: presenceOf(a?.lastSeen ?? null, now),
        lastSeen: a?.lastSeen ?? null,
        cohorts: myCohorts.map((c) => ({ id: c, name: cohortName.get(c)! })),
        min7: a?.min7 ?? 0,
        min30: a?.min30 ?? 0,
        activeDays30: a?.activeDays30 ?? 0,
        lecturesDone,
        lecturesStarted: a?.lecturesStarted ?? 0,
        lecturesAvailable: counts.open,
        watchMin: a?.watchMin ?? 0,
        xp: a?.xp ?? 0,
        detailsDone: detailsDone.has(id),
        joinsOn: sight.startsOn.get(id) ?? null,
        flags: [],
      };
      row.flags = attentionFlags({
        account,
        needsAction: NEEDS_ACTION.includes(account),
        mobile: row.mobile,
        presence: row.presence,
        notOpened: quietTag(row.lastSeen, row.createdAt, now) !== null,
        lecturesDone: row.lecturesDone,
        lecturesAvailable: row.lecturesAvailable,
        emailFailing: failedTo.has(email.toLowerCase()),
        detailsDone: row.detailsDone,
        joinsOn: row.joinsOn,
      });
      return row;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const rows = everyone.filter((r) => !sight.hiddenPeople.has(r.id)).map((r) => (r.cohorts.some((c) => sight.hiddenCohorts.has(c.id)) ? { ...r, cohorts: r.cohorts.filter((c) => !sight.hiddenCohorts.has(c.id)) } : r));
  return {
    rows,
    everyone,
    cohorts: cohorts.filter((c) => !sight.hiddenCohorts.has(c.id as string)).map((c) => ({
      id: c.id as string,
      name: c.name as string,
      status: (c.status as string | null) ?? null,
      course_id: (c.course_id as string | null) ?? null,
      starts_on: (c.starts_on as string | null) ?? null,
      ends_on: (c.ends_on as string | null) ?? null,
    })),
    publishedLectures: published,
  };
}
