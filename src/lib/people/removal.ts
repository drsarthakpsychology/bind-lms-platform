import "server-only";
import { randomBytes } from "node:crypto";
import { audit } from "@/lib/auth/audit";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { PLACE as LECTURE_PLACE } from "@/lib/course/lecture-place";
import { isHiddenAccount } from "./hidden";
import { forgetWords } from "@/lib/site-facts/forget-words";
import { isOwnSubmissionPath, submissionPrefix } from "@/lib/media/submission-paths";
import {
  BAN_FOREVER,
  checkRemoval,
  confirmWord,
  lockBefore,
  STILL_LOCKED,
  nameMatches,
  REFUSE,
  DELETED_MARK,
  DELETED_NAME,
  removalNote,
  removalOf,
  removedReason,
  tombstoneEmail,
  type Actor,
  type DeletionRequestState,
  type Removal,
  type Target,
} from "./removal-rules";

/**
 * Removing people from VIBHA (rules: ./removal-rules.ts). Every function
 * takes the service-role client and the signed-in actor, checks the rules on
 * the server, writes, and logs in admin_audit_log. The website actions
 * (src/app/(dashboard)/admin/remove/actions.ts) and the app routes
 * (/api/app/v1/admin/removal/...) both call these, so the rules are one.
 */

type Err = { code?: string; message?: string } | null;
type Res<T = unknown> = { data: T; error: Err };
/** The small part of the Supabase client used here (so tests pass an in-memory one). */
export type RemovalDb = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: (table: string) => any;
  auth: { admin: { updateUserById: (id: string, attrs: Record<string, unknown>) => Promise<{ error: Err }> } };
  /** Database functions (the service-role client has it). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rpc?: (fn: string, args: Record<string, unknown>) => any;
  /** File storage (the `submissions` bucket). The service-role client has it; without it, assignment files count as not cleared. */
  storage?: {
    from: (bucket: string) => {
      list: (prefix: string, opts?: { limit?: number; offset?: number }) => Promise<{ data: { name: string }[] | null; error: Err }>;
      remove: (paths: string[]) => Promise<{ data?: unknown; error: Err }>;
    };
  };
};

/** `warning`: the change was made, but something after it did not finish (plain words for the admin). */
export type Outcome = { error: string | null; warning?: string; /** Nothing was changed yet: how many certificates the admin must choose about (keep or remove). */ certificates?: number };

const PROFILE_COLS = "id, email, name, role, status, block_reason, roll_number, is_test, created_at";
const NEW_COLS = ", removed_at, deleted_at";

/** A column the pending SQL adds is not there yet. */
function columnMissing(e: Err): boolean {
  if (!e) return false;
  return e.code === "42703" || e.code === "PGRST204" || /column .* does not exist|Could not find the '.*' column/i.test(e.message ?? "");
}
function tableMissing(e: Err): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || /does not exist|schema cache/i.test(e.message ?? "");
}

/** profiles update that writes the new columns when the database has them, and works without. */
async function updateProfile(db: RemovalDb, id: string, base: Record<string, unknown>, extra: Record<string, unknown>): Promise<Err> {
  const first: Res = await db.from("profiles").update({ ...base, ...extra }).eq("id", id);
  if (!first.error) return null;
  if (!columnMissing(first.error)) return first.error;
  const again: Res = await db.from("profiles").update(base).eq("id", id);
  return again.error;
}

async function loadTarget(db: RemovalDb, id: string): Promise<Target | null> {
  let r: Res<Target | null> = await db.from("profiles").select(PROFILE_COLS + NEW_COLS).eq("id", id).maybeSingle();
  if (r.error && columnMissing(r.error)) r = await db.from("profiles").select(PROFILE_COLS).eq("id", id).maybeSingle();
  if (r.error) throw new Error(r.error.message ?? "profile read failed");
  return r.data ?? null;
}

/** A deleted person who still has case papers (deleted before the clean-up covered them). Unreadable or no such table: false. */
async function hasCasePapers(db: RemovalDb, id: string): Promise<boolean> {
  const r: Res<{ id: string }[] | null> = await db.from("clinic_case_papers").select("id").eq("user_id", id).limit(1);
  return !r.error && Boolean(r.data?.length);
}

/**
 * Whether another person who is still here has this address now. Then the
 * records kept by address (invites, enquiries, emails) may be theirs and are
 * left alone. Null when it could not be read.
 */
async function addressInUse(db: RemovalDb, email: string, exceptId: string): Promise<boolean | null> {
  const r: Res<Target[] | null> = await db.from("profiles").select("id, status, block_reason").ilike("email", email.replace(/[\\%_]/g, (c) => `\\${c}`));
  if (r.error) return null;
  return (r.data ?? []).some((p) => p.id !== exceptId && removalOf(p) !== "deleted");
}

/** Super Admins who still have access. */
async function activeSupers(db: RemovalDb): Promise<number> {
  const r: Res<{ id: string; status: string | null }[] | null> = await db.from("profiles").select("id, status").eq("role", "admin");
  return (r.data ?? []).filter((p) => p.status !== "blocked").length;
}

/** Every phone of theirs is signed out (the app asks for sign-in on its next call). */
async function signOutPhones(db: RemovalDb, id: string, at: string): Promise<void> {
  const r: Res = await db.from("app_devices").update({ active: false, signed_out_at: at, push_token: null }).eq("user_id", id);
  if (r.error && !tableMissing(r.error)) console.error("removal: phones not signed out:", r.error.code, r.error.message);
}

const who = (actor: Actor & { email?: string | null }) => ({ id: actor.id, email: actor.email ?? null });

/**
 * Remove access (reversible). Blocks every request at once (the session
 * guard reads status on each one), bans the sign-in so no new session or
 * refresh works, clears the browser session and signs out every phone.
 */
export async function removeAccess(db: RemovalDb, actor: Actor & { email?: string | null }, targetId: string, note?: string | null, now = new Date()): Promise<Outcome> {
  const target = await loadTarget(db, targetId);
  const refused = checkRemoval("remove", actor, target, await activeSupers(db));
  if (refused) return { error: refused };
  const at = now.toISOString();
  // Already locked: the lock and its reason are kept, so Reopen gives back exactly that.
  const lock = target!.status === "blocked" ? { reason: target!.block_reason ?? null } : null;
  const err = await updateProfile(db, targetId, { status: "blocked", block_reason: removedReason(note, lock), active_session_token: null }, { removed_at: at, removed_by: actor.id });
  if (err) return { error: "Could not remove their access. Nothing was changed." };
  forgetWords();
  const ban = await db.auth.admin.updateUserById(targetId, { ban_duration: BAN_FOREVER });
  if (ban.error) console.error("removal: sign-in ban failed (the block still stops them):", ban.error.message);
  await signOutPhones(db, targetId, at);
  if (target!.role === "student") await freeOpdDays(db, targetId, actor.id, now);
  await audit(db as never, { action: "person.access_removed", targetType: "profile", targetId, details: { email: target!.email ?? null, role: target!.role, note: removalNote(removedReason(note)) }, actor: who(actor) });
  return { error: null };
}

/** Their coming OPD days are free, the travel partners are told, and the seats show as freed. Never stops the removal. */
async function freeOpdDays(db: RemovalDb, id: string, actor: string, now: Date): Promise<void> {
  try {
    const { daysAhead, studentLeft } = await import("@/lib/clinic/student-left");
    await studentLeft(db as never, await daysAhead(db as never, id, now.getTime()), actor, now.getTime());
  } catch (e) {
    console.warn("removal: OPD days not freed:", e instanceof Error ? e.message : e);
  }
}

/** Restore access after a removal. A deleted account can never be restored. */
export async function restoreAccess(db: RemovalDb, actor: Actor & { email?: string | null }, targetId: string): Promise<Outcome> {
  const target = await loadTarget(db, targetId);
  const refused = checkRemoval("restore", actor, target, await activeSupers(db));
  if (refused) return { error: refused };
  const lock = lockBefore(target!.block_reason);
  const err = await updateProfile(db, targetId, lock ? { status: "blocked", block_reason: lock.reason } : { status: "active", block_reason: null }, { removed_at: null, removed_by: null });
  if (err) return { error: "Could not restore their access." };
  const ban = await db.auth.admin.updateUserById(targetId, { ban_duration: "none" });
  if (ban.error) {
    // Their sign-in is still refused: put the block back so the screen and the truth agree.
    await updateProfile(db, targetId, { status: "blocked", block_reason: target!.block_reason ?? removedReason() }, {});
    return { error: "Could not turn their sign-in back on. Try again in a minute." };
  }
  forgetWords();
  await audit(db as never, { action: "person.access_restored", targetType: "profile", targetId, details: { email: target!.email ?? null, role: target!.role }, actor: who(actor) });
  return lock ? { error: null, warning: STILL_LOCKED } : { error: null };
}

/**
 * What the public page promises ("What we delete" on src/app/delete-account/page.tsx),
 * one line per group. A test reads the page and fails if a bullet there has no
 * group here, or a group has no delete step.
 */
export type DeleteGroup = "account" | "learning" | "doubts" | "assignments" | "phone";
export const DELETE_PROMISE: Record<DeleteGroup, string> = {
  account: "Your sign-in, name, email, phone number, profile photo and your parent's signed yes",
  learning: "Your progress, answers, test results, highlights and notes",
  doubts: "Doubts, replies and class wall posts you wrote",
  assignments: "Assignment answers, files and voice recordings you handed in",
  phone: "Your phone records (the app's phone id and push messages address) and notification settings",
};

/** Shown in place of the words of a doubt, reply or wall post whose writer deleted their account (the thread stays readable for the others in it). */
export const REMOVED_TEXT = "Deleted by the writer.";

type PlanStep = { group: DeleteGroup; table: string; col: string; blank?: Record<string, unknown> };

/**
 * Rows of theirs, by user column: deleted, or blanked (`blank`) where other
 * people's rows hang from them (replies under a doubt, reactions on a post,
 * a match or pair practice with another student). Tables missing on an older
 * database are skipped.
 */
export const DELETE_PLAN: readonly PlanStep[] = [
  { group: "account", table: "student_details", col: "user_id" },
  { group: "account", table: "app_roles", col: "user_id" },
  { group: "account", table: "staff_permissions", col: "user_id" },
  { group: "account", table: "idempotency_keys", col: "user_id" },
  { group: "account", table: "master_login_events", col: "user_id" },
  { group: "account", table: "certificate_email_queue", col: "user_id" },
  { group: "learning", table: "module_access", col: "student_id" },
  { group: "learning", table: "journal_shares", col: "shared_to" },
  { group: "doubts", table: "doubts_legacy", col: "student_id" },
  { group: "account", table: "credential_invites", col: "user_id" },
  { group: "account", table: "account_setup_tokens", col: "user_id" },
  // Letter, certificate and data requests (the postal address and the letter hang from the request).
  { group: "account", table: "course_request_addresses", col: "user_id" },
  { group: "account", table: "course_request_letters", col: "user_id" },
  { group: "account", table: "course_requests", col: "user_id" },
  // Calls with the admin (the admin's note hangs from the call).
  { group: "account", table: "call_notes", col: "user_id" },
  { group: "account", table: "call_bookings", col: "user_id" },
  // Their own words about VIBHA, also those on the website.
  { group: "account", table: "student_words", col: "user_id" },
  // Under 18 when joining, and the signed yes of a parent (the scans go in deleteFolder).
  { group: "account", table: "parent_age_answers", col: "user_id" },
  { group: "account", table: "parent_consents", col: "user_id" },
  // Progress, answers, test results, highlights and notes. Journal shares point at journal entries: they go first.
  { group: "learning", table: "journal_shares", col: "shared_by" },
  { group: "learning", table: "journal_entries", col: "user_id" },
  ...[
    "progress", "learn_progress", "learn_events", "answer_history", "answer_reviews", "written_answers", "review_cards", "card_reviews", "skill_state", "learn_saves", "study_marks",
    "library_notes", "confusions", "hint_ledger", "xp_ledger", "placement", "streaks", "streak_repairs",
    "league_weeks", "standing_snapshots", "weekly_points", "weekly_points_v2", "answer_weeks", "leaderboard_prefs", "ratings", "tip_dismissals", "attention_checks", "checkins", "competency_events",
    "supervision_entries", "corpus_dictations", "page_visits", "psych_user_acknowledgements", "ai_case_flags",
    "prep_answers", "prep_mock_attempts", "prep_interview_sessions", "prep_seen", "prep_profile",
    "quiz_attempts", "sct_attempts", "osce_attempts", "mse_attempts", "formulation_attempts", "sim_interview_grades", "sim_scores",
    "blitz_results", "daily_case_results", "sort_results", "lab_runs", "games2_results", "games2_run_steps", "games2_votes", "match_answers",
    "clinic_online_marks", "clinic_online_requests", "clinic_attendance", "clinic_case_logs", "clinic_case_extras", "clinic_case_quotas", "clinic_day_requests", "clinic_leave_requests",
    "clinic_leave_allowances", "clinic_leave_allowance_log", "clinic_opd_assignments", "clinic_opd_prefs", "clinic_team_members", "clinic_phone_sharing",
    // Their place in batches, courses and the OPD plan: without these a deleted person still counted and showed as a nameless row.
    "cohort_members", "course_enrollments", "lesson_grants", "access_blocks", "clinic_opd_students", "clinic_opd_student_staff", "clinic_opd_pairs", "clinic_travel", "clinic_day_taps", "clinic_session_leaves", "clinic_session_joins", "clinic_reflections", "clinic_partner_asks", "clinic_paper_waits", "clinic_session_answers", "clinic_opd_first_seen", "clinic_opd_away", "clinic_opd_away_ranges",
    "clinic_opd_round_prefs", "clinic_opd_round_invites", "clinic_opd_extra_interests", "clinic_opd_email_sends", "clinic_opd_events", "clinic_case_papers", "clinic_case_records", "clinic_attendance_removed",
    "cohort_goal_progress", "quest_progress", "practice_chains", "voice_metrics", "voice_sessions", "sct_panel_members",
  ].map((table) => ({ group: "learning" as const, table, col: "user_id" })),
  { group: "learning", table: "games2_team_members", col: "user_id", blank: { name: "" } },
  { group: "learning", table: "pair_messages", col: "sender_id", blank: { content: REMOVED_TEXT } },
  { group: "learning", table: "clinic_teams", col: "lead_id", blank: { lead_id: null } },
  // Team updates and private replies go altogether: what they wrote, and what was written to them.
  { group: "doubts", table: "clinic_team_replies", col: "author_id" },
  { group: "doubts", table: "clinic_team_replies", col: "member_id" },
  { group: "doubts", table: "clinic_team_updates", col: "author_id" },
  // Class discussion: others' replies, votes and reactions hang from these rows, so the words go and the row stays.
  { group: "doubts", table: "doubts", col: "user_id", blank: { title: REMOVED_TEXT, body: "", status: "hidden" } },
  { group: "doubts", table: "doubt_replies", col: "user_id", blank: { body: REMOVED_TEXT, hidden: true } },
  { group: "doubts", table: "doubt_votes", col: "user_id" },
  { group: "doubts", table: "doubt_followups", col: "user_id" },
  { group: "doubts", table: "wall_posts", col: "author_id", blank: { content: REMOVED_TEXT, is_anonymous: true } },
  { group: "doubts", table: "wall_replies", col: "author_id", blank: { content: REMOVED_TEXT, is_anonymous: true } },
  { group: "doubts", table: "wall_reactions", col: "author_id" },
  { group: "doubts", table: "wall_reports", col: "reported_by" },
  { group: "doubts", table: "formulation_wall_posts", col: "author_id", blank: { narrative: REMOVED_TEXT } },
  // Phone records and notification settings.
  ...["app_devices", "app_device_changes", "app_push_tickets", "app_notification_prefs", "app_reminder_prefs", "app_reminder_log", "notifications"].map((table) => ({ group: "phone" as const, table, col: "user_id" })),
];

/** Steps that need more than one query; listed so the page test can see every group is covered. */
export const DELETE_SPECIAL: Record<DeleteGroup, readonly string[]> = {
  account: ["profiles", "profile_photos and their pictures", "parent-consents bucket", "admin_audit_log details", "auth sign-in", "crm_contacts", "crm_activities", "link_form_submissions", "credential_invites by email", "email_inbound", "email_sends", "enquiries", "contacts", "clinic_opd_round_invites by email", "rate_limits", "app_deletion_requests"],
  learning: ["sim_sessions", "sim_turns", "sim_branches", "credentials (badges; certificates only when not kept)", "certificate files", "case paper files", "written-photos bucket"],
  doubts: [],
  assignments: ["submissions bucket", "submission_files", "submissions"],
  phone: [],
};

/** One clean-up step: a failure is logged and named, so the admin is told and can run it again. */
async function step(p: PromiseLike<Res>, what: string, failed: string[]): Promise<void> {
  let r: Res;
  try {
    r = await p;
  } catch (e) {
    r = { data: null, error: { message: e instanceof Error ? e.message : String(e) } };
  }
  if (!r.error) return;
  // Column first: "column ... does not exist" also reads like a missing table.
  if (columnMissing(r.error)) {
    // Skipped, but never silently: a wrong column name must show in the logs. (Postgres names the column, never a value.)
    console.warn(`account delete: ${what} skipped, column missing:`, r.error.code, r.error.message);
    return;
  }
  if (tableMissing(r.error)) return;
  console.error(`account delete: ${what} not cleared:`, r.error.code, r.error.message);
  failed.push(what);
}

/**
 * The roll number: the database refuses to change it until the pending SQL
 * (2026_12_13_roll_number_on_delete.sql) is pasted. Best effort, so a delete
 * never stalls on it; that SQL also clears it for accounts deleted before.
 */
async function clearRollNumber(db: RemovalDb, id: string): Promise<boolean> {
  const roll: Res = await db.from("profiles").update({ roll_number: null }).eq("id", id);
  if (roll.error) console.warn("account delete: roll number kept until 2026_12_13_roll_number_on_delete.sql is pasted:", roll.error.code);
  return !roll.error;
}

/** A deleted account, clean-up finished (address cleared), that still has its roll number. */
export function rollNumberPending(t: (Pick<Target, "id" | "email" | "status" | "block_reason" | "removed_at" | "deleted_at" | "roll_number">) | null | undefined): boolean {
  if (!t || removalOf(t) !== "deleted" || cleanupUnfinished(t)) return false;
  return Boolean((t.roll_number ?? "").trim());
}

/** Reads a list of rows; a missing table is an empty list, any other error is a failed step (null). */
async function readRows<T>(p: PromiseLike<Res<T[] | null>>, what: string, failed: string[]): Promise<T[] | null> {
  try {
    const r = await p;
    if (!r.error) return r.data ?? [];
    if (columnMissing(r.error)) {
      console.warn(`account delete: ${what} skipped, column missing:`, r.error.code, r.error.message);
      return [];
    }
    if (tableMissing(r.error)) return [];
    console.error(`account delete: ${what} not read:`, r.error.code, r.error.message);
  } catch (e) {
    console.error(`account delete: ${what} not read:`, e instanceof Error ? e.message : e);
  }
  failed.push(what);
  return null;
}

/**
 * Assignment work: the files and voice recordings in the `submissions` bucket
 * (every object under each of their own `<assignmentId>/<userId>/` folders,
 * handed in or not, plus any recorded path in that folder), then the file rows, then the
 * answers. Rows go only after their files are gone, so a failed run can be
 * repeated and still find the files.
 */
async function deleteSubmissions(db: RemovalDb, userId: string, failed: string[]): Promise<void> {
  const subs = await readRows<{ id: string; assignment_id: string; audio_storage_path: string | null }>(db.from("submissions").select("id, assignment_id, audio_storage_path").eq("user_id", userId), "submissions", failed);
  if (!subs) return;
  const files = !subs.length ? [] : await readRows<{ submission_id: string; storage_path: string }>(db.from("submission_files").select("submission_id, storage_path").in("submission_id", subs.map((x) => x.id)), "submission_files", failed);
  if (!files) return;
  const bucket = db.storage?.from("submissions");
  if (!bucket) {
    if (subs.length) failed.push("submissions bucket");
    return;
  }
  const paths = new Set<string>();
  const assignmentOf = new Map(subs.map((x) => [x.id, String(x.assignment_id)]));
  for (const x of subs) if (isOwnSubmissionPath(x.audio_storage_path, String(x.assignment_id), userId)) paths.add(x.audio_storage_path);
  for (const f of files) if (isOwnSubmissionPath(f.storage_path, assignmentOf.get(f.submission_id) ?? "", userId)) paths.add(f.storage_path);
  let ok = true;
  const names = async (folder: string): Promise<string[]> => {
    const out: string[] = [];
    for (let offset = 0; ; offset += 1000) {
      const listed = await bucket.list(folder, { limit: 1000, offset });
      if (listed.error) throw new Error(listed.error.message);
      out.push(...(listed.data ?? []).map((o) => o?.name).filter(Boolean));
      if ((listed.data ?? []).length < 1000) return out;
    }
  };
  try {
    // Every task folder in the bucket, not only the tasks they handed in: a file can be uploaded and never sent.
    const tasks = [...new Set([...subs.map((x) => String(x.assignment_id)), ...(await names(""))])];
    for (let i = 0; i < tasks.length; i += 10) {
      await Promise.all(
        tasks.slice(i, i + 10).map(async (a) => {
          const prefix = submissionPrefix(a, userId);
          for (const n of await names(prefix.slice(0, -1))) if (isOwnSubmissionPath(prefix + n, a, userId)) paths.add(prefix + n);
        }),
      );
    }
  } catch (e) {
    console.error("account delete: submission folder not listed:", e instanceof Error ? e.message : e);
    ok = false;
  }
  const all = [...paths];
  for (let i = 0; i < all.length; i += 100) {
    try {
      const removed = await bucket.remove(all.slice(i, i + 100));
      if (removed.error) throw new Error(removed.error.message);
    } catch (e) {
      console.error("account delete: submission files not removed:", e instanceof Error ? e.message : e);
      ok = false;
    }
  }
  if (!ok) {
    failed.push("submissions bucket");
    return;
  }
  if (!subs.length) return;
  const ids = subs.map((x) => x.id);
  await step(db.from("submission_files").delete().in("submission_id", ids), "submission_files", failed);
  await step(db.from("submissions").delete().eq("user_id", userId), "submissions", failed);
}

/** Every file in their folder `<userId>/` of a private store: photos of answers they wrote on paper, scans of a parent's signed yes. No store yet means no files. */
async function deleteFolder(db: RemovalDb, store: "written-photos" | "parent-consents", userId: string, failed: string[]): Promise<void> {
  const bucket = db.storage?.from(store);
  if (!bucket) return;
  try {
    for (let round = 0; round < 50; round++) {
      const listed = await bucket.list(userId, { limit: 1000 });
      if (listed.error) {
        if (/not.?found/i.test(listed.error.message ?? "")) return;
        throw new Error(listed.error.message);
      }
      const names = (listed.data ?? []).flatMap((o) => (o?.name ? [`${userId}/${o.name}`] : []));
      if (!names.length) return;
      const removed = await bucket.remove(names);
      if (removed.error) throw new Error(removed.error.message);
    }
  } catch (e) {
    console.error(`account delete: files in ${store} not removed:`, e instanceof Error ? e.message : e);
    failed.push(`${store} bucket`);
  }
}

/** The files behind their OPD case papers (private storage). False when any could not be removed: the rows then stay, so a second run finds them. */
async function deleteCasePapers(db: RemovalDb, userId: string, failed: string[], remove?: (key: string) => Promise<unknown>): Promise<boolean> {
  const papers = await readRows<{ r2_key: string | null }>(db.from("clinic_case_papers").select("r2_key").eq("user_id", userId), "clinic_case_papers", failed);
  if (!papers) return false;
  const keys = [...new Set(papers.map((p) => p.r2_key).filter((k): k is string => Boolean(k)))];
  if (!keys.length) return true;
  try {
    const store = remove ? null : (await import("@/lib/clinic/papers/storage")).paperStore();
    const del = (k: string): Promise<unknown> => (remove ? remove(k) : store!.remove(k));
    for (const k of keys) await del(k);
    return true;
  } catch (e) {
    console.error("account delete: case paper files not removed:", e instanceof Error ? e.message : e);
    failed.push("case paper files");
    return false;
  }
}

/** Their profile photo: the pictures first, then the row (it cascades only when the profile itself goes). */
async function deletePhoto(db: RemovalDb, userId: string, failed: string[]): Promise<void> {
  const row: Res<{ path: string | null } | null> = await db.from("profile_photos").select("path").eq("user_id", userId).maybeSingle();
  if (row.error) {
    if (!tableMissing(row.error)) failed.push("profile photo");
    return;
  }
  if (!row.data) return;
  try {
    const bucket = db.storage?.from("profile-photos");
    const listed = await bucket?.list(userId, { limit: 100 });
    if (!bucket || !listed || listed.error) throw new Error("not listed");
    const names = (listed.data ?? []).map((o) => `${userId}/${o.name}`);
    if (names.length && (await bucket.remove(names)).error) throw new Error("not removed");
  } catch (e) {
    console.error("account delete: profile photo:", e instanceof Error ? e.message : e);
    failed.push("profile photo");
    return;
  }
  await step(db.from("profile_photos").delete().eq("user_id", userId), "profile_photos", failed);
}

/** Personal words in a log line about them. The line itself (what happened, when, by whom) stays. */
const LOG_WORDS = ["email", "name", "note", "recipient"] as const;

/** The admin log lines about them, from "access removed" to certificates: the address, name and note go. */
async function scrubLog(db: RemovalDb, userId: string, failed: string[]): Promise<void> {
  type Line = { id: string; details: Record<string, unknown> | null };
  const lines = new Map<string, Line>();
  // Their own lines, and lines about something of theirs (a certificate) that name them.
  for (const col of ["target_id", "details->>user_id"]) {
    const rows = await readRows<Line>(allRows<Line>(() => db.from("admin_audit_log").select("id, details").eq(col, userId).order("id")) as PromiseLike<Res<Line[] | null>>, "admin log", failed);
    for (const r of rows ?? []) lines.set(String(r.id), r);
  }
  for (const { id, details } of lines.values()) {
    if (!details || typeof details !== "object" || !LOG_WORDS.some((k) => k in details)) continue;
    const kept = Object.fromEntries(Object.entries(details).filter(([k]) => !(LOG_WORDS as readonly string[]).includes(k)));
    await step(db.from("admin_audit_log").update({ details: kept }).eq("id", id), "admin log", failed);
  }
}

/** Certificate and badge PDFs. Badge files always go; certificate files (and the oldest kind of certificate, table `certificates`) only when nothing is kept. */
async function deleteCertificateFiles(db: RemovalDb, userId: string, all: boolean, failed: string[], remove?: (key: string) => Promise<unknown>): Promise<void> {
  const rows = await readRows<{ id: string; type: string | null; pdf_storage_path: string | null }>(db.from("credentials").select("id, type, pdf_storage_path").eq("user_id", userId), "certificate files", failed);
  for (const r of rows ?? []) {
    if (!r.pdf_storage_path || (r.type === "certificate" && !all)) continue;
    try {
      await (remove ?? (await import("@/lib/achievements/storage")).deleteCredentialAsset)(r.pdf_storage_path);
      await step(db.from("credentials").update({ pdf_storage_path: null }).eq("id", r.id), "certificate files", failed);
    } catch (e) {
      console.error("account delete: certificate file not removed:", e instanceof Error ? e.message : e);
      failed.push("certificate files");
    }
  }
  if (!all) return;
  const old = await readRows<{ id: string; pdf_storage_path: string | null }>(db.from("certificates").select("id, pdf_storage_path").eq("user_id", userId), "certificates (old)", failed);
  const paths = (old ?? []).map((r) => r.pdf_storage_path).filter((x): x is string => Boolean(x));
  if (paths.length) {
    const r = db.storage ? await db.storage.from("videos").remove(paths) : { error: { message: "no storage" } };
    if (r.error) {
      console.error("account delete: old certificate files not removed:", r.error.message);
      failed.push("certificate files");
      return;
    }
  }
  if (old?.length) await step(db.from("certificates").delete().eq("user_id", userId), "certificates (old)", failed);
}

/** Practice conversations with the simulated patient: turns and branches first, then the sessions. */
async function deleteSimSessions(db: RemovalDb, userId: string, failed: string[]): Promise<void> {
  const sessions = await readRows<{ id: string }>(db.from("sim_sessions").select("id").eq("user_id", userId), "sim_sessions", failed);
  if (!sessions || !sessions.length) return;
  const ids = sessions.map((x) => x.id);
  await step(db.from("sim_turns").delete().in("session_id", ids), "sim_turns", failed);
  await step(db.from("sim_branches").delete().in("parent_session_id", ids), "sim_branches", failed);
  await step(db.from("sim_branches").delete().in("new_session_id", ids), "sim_branches", failed);
  await step(db.from("sim_sessions").delete().eq("user_id", userId), "sim_sessions", failed);
}

/** Where they stopped in each lecture (rows of the settings table, by key). */
async function clearLecturePlaces(db: RemovalDb, userId: string, failed: string[]): Promise<void> {
  const q = db.from("admin_settings").delete();
  if (typeof q.like === "function") await step(q.like("key", `${LECTURE_PLACE}${userId}:%`), "lecture places", failed);
}

/** The address in the sign-in counters. Exact keys always; the per-network keys too where the client can match a pattern (they also run out within the hour). */
async function clearRateKeys(db: RemovalDb, email: string, failed: string[]): Promise<void> {
  await step(db.from("rate_limits").delete().in("key", [`login:${email}`, `login:app:fail:${email}`]), "rate_limits", failed);
  try {
    const q = db.from("rate_limits").delete();
    const mine = email.replace(/[\\%_]/g, (c) => `\\${c}`);
    if (typeof q.like === "function") await q.like("key", `login:app:fail:${mine}:%`);
    const perNetwork = db.from("rate_limits").delete();
    if (typeof perNetwork.like === "function") await perNetwork.like("key", `login:${mine}:%`);
  } catch {
    // Best effort: these rows hold the address for at most an hour.
  }
}

/**
 * A deleted account whose clean-up did not finish: it is marked deleted but
 * still holds its old address (cleared only as the very last step), so the
 * address-based clean-up can be run again.
 */
export function cleanupUnfinished(t: Pick<Target, "id" | "email" | "status" | "block_reason" | "removed_at" | "deleted_at"> | null | undefined): boolean {
  if (!t || removalOf(t) !== "deleted") return false;
  const e = (t.email ?? "").trim().toLowerCase();
  return e.length > 0 && e !== tombstoneEmail(t.id);
}

/** Shown when the account is deleted and blocked but some clean-up failed (which steps: the audit log). */
export const CLEANUP_WARNING = "Account deleted, but some clean-up did not finish. Press Delete again to finish.";

/**
 * Delete an account (permanent), as the public page promises
 * (src/app/delete-account/page.tsx, DELETE_PROMISE above). The person's auth
 * user is kept as an empty shell, never deleted: deleting it would cascade
 * through every table at once with no way to keep what must stay. Instead
 * the sign-in address is replaced, the password scrambled, the sign-in banned
 * for good, and every personal detail and every row of theirs deleted, or
 * blanked where other people's rows hang from it (a doubt others replied to
 * stays, with its words removed and a nameless "Deleted account" as writer).
 *
 * Kept: payment records (a paid enquiry, without name or phone), and an issued
 * certificate only when the admin chose "Keep certificate" (asked every time:
 * `certificates` in the answer says how many). Its contact details go; badges go.
 *
 * The old address stays on the profile until every clean-up step worked, so
 * a step that failed can be run again ("finish clean-up": the same call on an
 * account that is deleted but unfinished). Failed steps come back as
 * `warning`, never as a silent success.
 */
export async function deleteAccount(db: RemovalDb, actor: Actor & { email?: string | null }, targetId: string, typedName: string, opts: { requestId?: string | null; now?: Date; keepCertificates?: boolean; /** Deletes one case paper file from storage (tests pass their own). */ deletePaperFile?: (key: string) => Promise<unknown>; /** The same for a certificate or badge file. */ deleteCertificateFile?: (key: string) => Promise<unknown>; /** Deleting a whole batch: their place in it goes only when all else is gone, so a stopped run finds them again. */ placeLast?: boolean } = {}): Promise<Outcome> {
  const target = await loadTarget(db, targetId);
  // Finished earlier, but the roll number could not be cleared then: only that step runs again.
  const papersLeft = removalOf(target) === "deleted" && !cleanupUnfinished(target) && (await hasCasePapers(db, targetId));
  if (!papersLeft && rollNumberPending(target) && actor.role === "admin" && target!.id !== actor.id) {
    if (!nameMatches(typedName, target!)) return { error: REFUSE.nameMismatch };
    const ok = await clearRollNumber(db, targetId);
    await audit(db as never, { action: "person.account_cleanup", targetType: "profile", targetId, details: { role: target!.role, ...(ok ? {} : { unfinished: ["roll number"] }) }, actor: who(actor) });
    return ok ? { error: null } : { error: null, warning: CLEANUP_WARNING };
  }
  const finishing = (cleanupUnfinished(target) || papersLeft) && actor.role === "admin" && target!.id !== actor.id;
  if (!finishing) {
    const refused = checkRemoval("delete", actor, target, await activeSupers(db), typedName);
    if (refused) return { error: refused };
  } else if (!nameMatches(typedName, target!)) return { error: REFUSE.nameMismatch };
  // An issued certificate: the admin chooses, before anything changes.
  const certs: Res<{ id: string; pdf_storage_path?: string | null }[] | null> = await db.from("credentials").select("id").eq("user_id", targetId).eq("type", "certificate").eq("status", "issued");
  if (certs.error && !tableMissing(certs.error)) return { error: "Could not check their certificates. Nothing was changed. Try again." };
  const certCount = (certs.data ?? []).length;
  if (certCount && opts.keepCertificates === undefined) return { error: REFUSE.certificateChoice, certificates: certCount };
  const at = (opts.now ?? new Date()).toISOString();
  const failed: string[] = [];
  let oldEmail = (target!.email ?? "").trim().toLowerCase();
  if (oldEmail) {
    const taken = await addressInUse(db, oldEmail, targetId);
    if (taken === null) failed.push("address check");
    // Someone here has this address now: only what is tied to this account goes, never what is kept by address.
    if (taken !== false) oldEmail = "";
  }

  // 1. Profile first: from this moment every request of theirs is refused.
  //    The email stays until the end (the address-based steps need it on a re-run).
  if (!finishing) {
    const err = await updateProfile(
      db,
      targetId,
      { status: "blocked", block_reason: DELETED_MARK, role: "student", name: DELETED_NAME, mobile_number: null, alias: null, title: null, look: null, active_session_token: null, expires_at: at },
      { deleted_at: at, removed_at: target!.removed_at ?? at, removed_by: actor.id },
    );
    if (err) {
      // Some older databases lack alias/title/look: try the core fields alone.
      const core = await updateProfile(db, targetId, { status: "blocked", block_reason: DELETED_MARK, role: "student", name: DELETED_NAME, mobile_number: null, active_session_token: null, expires_at: at }, { deleted_at: at });
      if (core) return { error: "Could not delete the account. Nothing was changed." };
    }
  }

  forgetWords();

  // 2. The sign-in: a new address nobody owns, a random password, banned for good.
  const auth = await db.auth.admin.updateUserById(targetId, {
    email: tombstoneEmail(targetId),
    email_confirm: true,
    password: randomBytes(32).toString("base64url"),
    user_metadata: {},
    ban_duration: BAN_FOREVER,
  });
  if (auth.error) {
    console.error("account delete: sign-in not cleared (the block still stops them):", auth.error.message);
    failed.push("sign-in");
  }

  // Batches whose OPD plan loses a person are worked out again by the planner.
  const batches = (await readRows<{ cohort_id: string }>(db.from("cohort_members").select("cohort_id").eq("user_id", targetId), "cohort_members", failed)) ?? [];

  // Their coming OPD days first, while the rows are still there to say which. A whole batch that goes has nobody to tell.
  if (!opts.placeLast) await freeOpdDays(db, targetId, actor.id, opts.now ?? new Date());

  // 3. Case paper files first (their rows hold the only address of the file), then their rows (the plan above), assignment files, practice conversations.
  const papersGone = await deleteCasePapers(db, targetId, failed, opts.deletePaperFile);
  for (const p of DELETE_PLAN) {
    if (p.table === "clinic_case_papers" && !papersGone) continue;
    if (p.table === "cohort_members" && opts.placeLast) continue;
    const q = db.from(p.table);
    await step(p.blank ? q.update(p.blank).eq(p.col, targetId) : q.delete().eq(p.col, targetId), p.table, failed);
  }
  // Once more: a page made while the rows were still there is made again.
  forgetWords();
  await deleteSubmissions(db, targetId, failed);
  await deleteFolder(db, "written-photos", targetId, failed);
  await deleteFolder(db, "parent-consents", targetId, failed);
  await deleteSimSessions(db, targetId, failed);
  await deletePhoto(db, targetId, failed);
  await scrubLog(db, targetId, failed);
  for (const b of batches) {
    // Best effort: an older database has no planner, and the plan is checked again every night anyway.
    if (typeof db.rpc === "function") await Promise.resolve(db.rpc("clinic_opd_mark_dirty", { p_cohort: b.cohort_id, p_reason: "member" })).catch(() => undefined);
  }

  await clearLecturePlaces(db, targetId, failed);

  // 4. Certificates stay checkable by their number (never deleted; the database refuses it),
  //    without contact details. Badges are not certificates: they go.
  // The PDFs first (a kept certificate keeps its file): a file that could not go is found again by the next run.
  await deleteCertificateFiles(db, targetId, opts.keepCertificates === false, failed, opts.deleteCertificateFile);
  await step(db.from("credentials").update({ recipient_email: null, recipient_phone: null }).eq("user_id", targetId), "credentials", failed);
  // Not kept: the database never deletes a certificate, so it is withdrawn and its name goes. Its check page then finds nothing.
  if (opts.keepCertificates === false)
    await step(db.from("credentials").update({ status: "revoked", revoked_at: at, revoke_reason: DELETED_MARK, revoked_by: actor.id, student_name: DELETED_NAME, recipient_name: null, is_public: false, cohort_id: null, reason: null }).eq("user_id", targetId).eq("type", "certificate"), "certificates", failed);
  await step(db.from("credentials").delete().eq("user_id", targetId).neq("type", "certificate"), "credentials (badges)", failed);

  // Emails tied to this account, whatever address they went to.
  await step(db.from("email_sends").delete().eq("user_id", targetId).eq("status", "pending"), "email_sends (waiting, by account)", failed);
  await step(db.from("email_sends").update({ recipient: tombstoneEmail(targetId), name: null, body_text: null, html: null }).eq("user_id", targetId), "email_sends (by account)", failed);

  // 5. Records kept by address (skipped when another living person has it).
  if (oldEmail) {
    await step(db.from("credential_invites").delete().eq("email", oldEmail), "credential_invites by email", failed);
    // An enquiry record with a payment stays for the accounts, without a name or phone.
    const crm: Res<{ email: string; paid_at: string | null } | null> = await db.from("crm_contacts").select("email, paid_at").eq("email", oldEmail).maybeSingle();
    if (crm.error && !tableMissing(crm.error)) failed.push("crm_contacts");
    else if (crm.data && crm.data.paid_at) await step(db.from("crm_contacts").update({ name: null, phone: null, college: null }).eq("email", oldEmail), "crm_contacts", failed);
    else if (crm.data) await step(db.from("crm_contacts").delete().eq("email", oldEmail), "crm_contacts", failed);
    await step(db.from("crm_activities").delete().eq("email", oldEmail), "crm_activities", failed);
    await step(db.from("link_form_submissions").update({ name: null, email: null, phone: null, responses: {} }).eq("email", oldEmail), "link_form_submissions", failed);
    // Emails they sent us (full text), and the address on emails we sent them.
    await step(db.from("email_inbound").delete().eq("from_email", oldEmail), "email_inbound", failed);
    // Waiting emails are never sent; sent ones keep only that an email went out (the day's count), without the address or the words.
    await step(db.from("email_sends").delete().eq("recipient", oldEmail).eq("status", "pending"), "email_sends (waiting)", failed);
    await step(db.from("email_sends").update({ recipient: tombstoneEmail(targetId), name: null, body_text: null }).eq("recipient", oldEmail), "email_sends", failed);
    await step(db.from("email_sends").update({ html: null }).eq("recipient", tombstoneEmail(targetId)), "email_sends (copies)", failed);
    await step(db.from("certificate_email_queue").delete().eq("recipient", oldEmail), "certificate_email_queue", failed);
    await step(db.from("enquiries").delete().eq("email", oldEmail), "enquiries", failed);
    await step(db.from("contacts").delete().eq("email", oldEmail), "contacts", failed);
    await step(db.from("clinic_opd_round_invites").delete().eq("email", oldEmail), "clinic_opd_round_invites by email", failed);
    await step(db.from("master_login_events").delete().eq("email", oldEmail), "master_login_events by email", failed);
    await clearRateKeys(db, oldEmail, failed);
  }
  // Their own deletion requests are answered, and the stored address and reason go with the rest.
  await step(db.from("app_deletion_requests").update({ status: "done", handled_at: at, handled_by: actor.id, email: null, reason: null }).eq("user_id", targetId), "app_deletion_requests", failed);

  if (opts.placeLast && !failed.length) await step(db.from("cohort_members").delete().eq("user_id", targetId), "cohort_members", failed);

  // 6. Last: the address itself, only once everything else is clean.
  if (!failed.length) {
    const cleared = await updateProfile(db, targetId, { email: null }, {});
    if (cleared) {
      console.error("account delete: address not cleared:", cleared.code, cleared.message);
      failed.push("email");
    } else await clearRollNumber(db, targetId);
  }

  // Logged without the email, name or roll number: the log must not keep what was deleted.
  await audit(db as never, {
    action: finishing ? "person.account_cleanup" : "person.account_deleted",
    targetType: "profile",
    targetId,
    details: { role: target!.role, fromRequest: opts.requestId ?? null, ...(failed.length ? { unfinished: [...new Set(failed)] } : {}) },
    actor: who(actor),
  });
  return failed.length ? { error: null, warning: CLEANUP_WARNING } : { error: null };
}

/** The longest reason an admin can give the student. */
export const DECLINE_REASON_MAX = 300;
export const DECLINE_NOT_TOLD = "Declined. The account stays, but the student was not told. Write to them from Messages.";
type DeclineNotice = { userId: string; title: string; html: string; /** Once only per request. */ key: string; sentBy: string };

const escText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** What the student reads when their request is declined: kind words, and the reason when the admin wrote one. */
export function declineNotice(reason: string | null): { title: string; html: string } {
  return {
    title: "Your account stays open",
    html: ["We read your request to delete your account, and we are keeping it open for now.", ...(reason ? [`Reason: ${escText(reason)}`] : []), "If you would like to talk about it, please write to the VIBHA team."].map((p) => `<p>${p}</p>`).join(""),
  };
}

/** The bell notice and the phone notice. True when it was made. */
async function tellDeclined(n: DeclineNotice): Promise<boolean> {
  // Loaded at call time: the email and phone notice code is only needed here.
  const { batchIdFor, sendNotifications } = await import("@/lib/notify/send");
  const r = await sendNotifications({ userIds: [n.userId], title: n.title, html: n.html, sentBy: n.sentBy, batchId: batchIdFor(n.key) });
  return !r.error;
}

/** Say no to an app deletion request (the account stays as it is). The student is told, with the reason when one is given. */
export async function declineDeletionRequest(
  db: RemovalDb,
  actor: Actor & { email?: string | null },
  requestId: string,
  opts: { reason?: string | null; now?: Date; tell?: (n: DeclineNotice) => Promise<boolean> } = {},
): Promise<Outcome> {
  const now = opts.now ?? new Date();
  if (actor.role !== "admin") return { error: "Only a Super Admin can do this." };
  const r: Res<{ id: string; user_id: string; status: string } | null> = await db.from("app_deletion_requests").select("id, user_id, status").eq("id", requestId).maybeSingle();
  if (r.error && tableMissing(r.error)) return { error: "Deletion requests are not set up yet." };
  if (!r.data) return { error: "That request could not be found." };
  if (r.data.status !== "open") return { error: "That request was already handled." };
  const u: Res = await db.from("app_deletion_requests").update({ status: "declined", handled_at: now.toISOString(), handled_by: actor.id }).eq("id", requestId);
  if (u.error) return { error: "Could not update the request." };
  await audit(db as never, { action: "person.deletion_declined", targetType: "app_deletion_request", targetId: requestId, details: { userId: r.data.user_id }, actor: who(actor) });
  // Someone locked, ended or already deleted cannot open a notice.
  const person: Res<{ status: string } | null> = await db.from("profiles").select("status").eq("id", r.data.user_id).maybeSingle();
  if (!person.error && (!person.data || person.data.status === "blocked")) return { error: null };
  const reason = opts.reason?.trim().slice(0, DECLINE_REASON_MAX) || null;
  const told = await (opts.tell ?? tellDeclined)({ userId: r.data.user_id, ...declineNotice(reason), key: `deletion-declined:${requestId}`, sentBy: actor.id }).catch((e: unknown) => {
    console.error("deletion declined: notice not sent:", e instanceof Error ? e.message : e);
    return false;
  });
  return told ? { error: null } : { error: null, warning: DECLINE_NOT_TOLD };
}

// ---------------------------------------------------------------- reading

export type RemovalPerson = {
  id: string;
  name: string;
  email: string | null;
  role: "admin" | "view_admin" | "student" | "alumni";
  rollNumber: string | null;
  /** "active" (has access), "locked" (a plain pause), "removed" (can be restored). Deleted accounts are not listed. */
  state: "active" | "locked" | "removed";
  note: string | null;
  removedAt: string | null;
  /** The word to type to delete. */
  confirmWord: string;
  /** Issued certificates that still check as real: deleting asks whether to keep them. */
  certificates: number;
  isYou: boolean;
  /** Deleted, but its clean-up did not finish: only Delete (to finish) applies, never Restore. */
  unfinished?: boolean;
};

export type RemovalRequest = {
  id: string;
  userId: string;
  name: string;
  email: string | null;
  reason: string | null;
  status: DeletionRequestState;
  createdAt: string;
  handledAt: string | null;
  /** The account is already gone (deleted another way). */
  accountGone: boolean;
  confirmWord: string;
  certificates: number;
};

export type RemovalData = {
  people: RemovalPerson[];
  requests: RemovalRequest[];
  /** False until the deletion request table exists. */
  requestsReady: boolean;
  activeSupers: number;
};

type Row = Record<string, unknown>;
const ROLES = ["admin", "view_admin", "student", "alumni"] as const;

/** Everyone who can be removed (students and staff), plus the app's deletion requests. Read with the service role; callers check the admin. */
export async function loadRemovalData(db: RemovalDb, me: { id: string }): Promise<RemovalData> {
  let pr: Res<Row[] | null> = await allRows<Row>(() => db.from("profiles").select(PROFILE_COLS + ", removed_at, deleted_at").order("id"));
  if (pr.error && columnMissing(pr.error)) pr = await allRows<Row>(() => db.from("profiles").select(PROFILE_COLS).order("id"));
  if (pr.error) throw new Error(pr.error.message ?? "profiles read failed");
  const rows = (pr.data ?? []).filter((p) => !isHiddenAccount(p as { email?: string | null; is_test?: boolean | null }));
  const byId = new Map(rows.map((p) => [String(p.id), p]));

  const people: RemovalPerson[] = [];
  const cr: Res<Row[] | null> = await allRows<Row>(() => db.from("credentials").select("id, user_id").eq("type", "certificate").eq("status", "issued").order("id"));
  const certs = new Map<string, number>();
  for (const c of cr.data ?? []) if (c.user_id) certs.set(String(c.user_id), (certs.get(String(c.user_id)) ?? 0) + 1);
  const pp: Res<{ id: string; user_id: string }[] | null> = await allRows<{ id: string; user_id: string }>(() => db.from("clinic_case_papers").select("id, user_id").order("id"));
  const withPapers = new Set((pp.data ?? []).map((x) => String(x.user_id)));
  let supers = 0;
  for (const p of rows) {
    const state: Removal = removalOf(p as Target);
    if (state === "deleted") {
      // Listed only while its clean-up is unfinished (or case papers from an older delete are left), so Delete account can be run again to finish it.
      if (cleanupUnfinished(p as Target) || withPapers.has(String(p.id))) {
        people.push({ id: String(p.id), name: `${DELETED_NAME} (clean-up not finished)`, email: null, role: "student", rollNumber: (p.roll_number as string | null) ?? null, state: "removed", note: "Run Delete account again to finish.", removedAt: (p.deleted_at as string | null) ?? null, confirmWord: DELETED_NAME, certificates: certs.get(String(p.id)) ?? 0, isYou: false, unfinished: true });
      }
      continue;
    }
    const role = (ROLES as readonly string[]).includes(String(p.role)) ? (p.role as RemovalPerson["role"]) : "student";
    const locked = p.status === "blocked";
    if (role === "admin" && !locked) supers++;
    people.push({
      id: String(p.id),
      name: String(p.name ?? "").trim() || String(p.email ?? "").split("@")[0] || "No name",
      email: (p.email as string | null) ?? null,
      role,
      rollNumber: (p.roll_number as string | null) ?? null,
      state: state === "removed" ? "removed" : locked ? "locked" : "active",
      note: state === "removed" ? removalNote(p.block_reason as string | null) : null,
      removedAt: state === "removed" ? ((p.removed_at as string | null) ?? null) : null,
      confirmWord: confirmWord(p as Target),
      certificates: certs.get(String(p.id)) ?? 0,
      isYou: String(p.id) === me.id,
    });
  }
  people.sort((a, b) => a.name.localeCompare(b.name));

  const rq: Res<Row[] | null> = await db.from("app_deletion_requests").select(REQUEST_COLS).order("created_at", { ascending: false }).limit(500);
  const requestsReady = !(rq.error && tableMissing(rq.error));
  return { people, requests: requestsOf(rq.error ? [] : (rq.data ?? []), byId, certs), requestsReady, activeSupers: supers };
}

/** The deletion requests nobody answered, oldest first, without loading everybody (admin Today). None before the table exists; a read that fails is an error. */
export async function openDeletionRequests(db: RemovalDb): Promise<RemovalRequest[]> {
  const rq: Res<Row[] | null> = await db.from("app_deletion_requests").select(REQUEST_COLS).eq("status", "open").order("created_at").limit(500);
  if (rq.error && tableMissing(rq.error)) return [];
  if (rq.error) throw new Error(rq.error.message ?? "deletion requests read failed");
  const ids = [...new Set((rq.data ?? []).map((r) => String(r.user_id)))];
  if (!ids.length) return [];
  const [pr, cr] = await Promise.all([
    allRowsIn<Row>(ids, (c) => db.from("profiles").select(PROFILE_COLS).in("id", c).order("id")),
    allRowsIn<Row>(ids, (c) => db.from("credentials").select("id, user_id").eq("type", "certificate").eq("status", "issued").in("user_id", c).order("id")),
  ]);
  if (pr.error || cr.error) throw new Error((pr.error ?? cr.error)!.message ?? "profiles read failed");
  const byId = new Map((pr.data ?? []).filter((p) => !isHiddenAccount(p as { email?: string | null; is_test?: boolean | null })).map((p) => [String(p.id), p]));
  const certs = new Map<string, number>();
  for (const c of cr.data ?? []) certs.set(String(c.user_id), (certs.get(String(c.user_id)) ?? 0) + 1);
  return requestsOf(rq.data ?? [], byId, certs);
}

const REQUEST_COLS = "id, user_id, email, reason, status, created_at, handled_at";

function requestsOf(rows: readonly Row[], byId: ReadonlyMap<string, Row>, certs: ReadonlyMap<string, number>): RemovalRequest[] {
  return rows.map((r) => {
    const p = byId.get(String(r.user_id));
    const gone = !p || removalOf(p as Target) === "deleted";
    return {
      id: String(r.id),
      userId: String(r.user_id),
      name: gone ? DELETED_NAME : String(p!.name ?? "").trim() || String(p!.email ?? r.email ?? "").split("@")[0] || "No name",
      email: gone ? null : ((p!.email as string | null) ?? (r.email as string | null) ?? null),
      reason: (r.reason as string | null) ?? null,
      status: (["open", "done", "declined"].includes(String(r.status)) ? r.status : "open") as DeletionRequestState,
      createdAt: String(r.created_at ?? ""),
      handledAt: (r.handled_at as string | null) ?? null,
      accountGone: gone,
      confirmWord: gone ? "" : confirmWord(p as Target),
      certificates: certs.get(String(r.user_id)) ?? 0,
    };
  // A deleted person is never listed again, not even as a finished request.
  }).filter((r) => !r.accountGone);
}

/** Ids of removed and deleted accounts, for hiding them from students' lists. */
export async function loadRemovedIdsFrom(db: RemovalDb): Promise<Set<string>> {
  const r: Res<Row[] | null> = await allRows<Row>(() => db.from("profiles").select("id, status, block_reason").eq("status", "blocked").order("id"));
  return new Set((r.data ?? []).filter((p) => removalOf(p as Target) !== null).map((p) => String(p.id)));
}
