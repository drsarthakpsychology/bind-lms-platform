"use server";

import { isGone } from "@/lib/people/visible";
import { appUrl as liveAppUrl } from "@/lib/app-url";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { deriveName, generateCredential, sendCredentialEmails, sendResendEmail } from "@/lib/auth/roster";
import { parseEmails } from "@/lib/cohorts/rules";
import { matchNames, pasteDuplicates, splitPeople, type NameMatch } from "../students/people-paste";
import { isTestCohort } from "@/lib/test-mode/rules";
import { allRows } from "@/lib/db/all-rows";
import { markOpdDirty } from "@/lib/clinic/engine/guard";
import { completeCohort as completeOpdCohort } from "@/lib/clinic/engine/ops";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "@/lib/clinic/data";
import { addedAtFor, saveMembers } from "@/lib/cohorts/joining";
import { rememberStatus, statusBefore } from "@/lib/cohorts/reopen";
import { isEnded } from "@/lib/cohorts/ended";
import { clinicDb } from "@/lib/clinic/db";
import { setOpdList } from "@/lib/clinic/engine/prefs-refill";

type Result = { error: string | null };

/** Cohort saved, course roster not: handouts and tasks may not open yet. Saving again is safe. */
const ROSTER_NOT_SAVED = "In the cohort, but the course list did not save, so handouts and tasks may not open yet. Save again.";
const SCOPE_NOT_SAVED = "Account made, but Lectures only or Full did not save. Set it on their page.";
const APP_URL = () => liveAppUrl();

function refresh(cohortId?: string) {
  revalidatePath("/admin/cohorts");
  if (cohortId) revalidatePath(`/admin/cohorts/${cohortId}`);
  revalidatePath("/admin/students");
}

/** Run `fn` over items, a few at a time (account creation is one call each). */
async function inBatches<T, R>(items: T[], size: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

/* ---------------------------------------------------------------- cohorts */

export async function createCohort(form: { name: string; startsOn?: string; status?: string; courseId?: string | null }): Promise<Result & { id?: string }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const name = form.name.trim();
  if (!name) return { error: "Give the cohort a name." };
  if (isTestCohort({ name })) return { error: "That name is kept for test mode. Pick another." };
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cohorts")
    .insert({
      name,
      starts_on: form.startsOn || null,
      status: ["upcoming", "active", "ended"].includes(form.status ?? "") ? form.status : "upcoming",
      course_id: form.courseId || null,
    })
    .select("id")
    .single();
  if (error) return { error: /duplicate|unique/i.test(error.message) ? "A cohort with that name already exists." : error.message };
  refresh();
  return { error: null, id: data.id as string };
}

export async function updateCohort(id: string, patch: { name?: string; status?: string; startsOn?: string | null; endsOn?: string | null }): Promise<Result> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) {
    if (!patch.name.trim()) return { error: "The name can't be empty." };
    row.name = patch.name.trim();
  }
  if (patch.status !== undefined) {
    if (!["upcoming", "active", "ended"].includes(patch.status)) return { error: "Unknown status." };
    row.status = patch.status;
  }
  // Ended is more than a status: the ended day is kept with it, so every list agrees (src/lib/cohorts/ended.ts).
  if (row.status !== undefined && row.status !== "ended") {
    const { data: now } = await createAdminClient().from("cohorts").select("*").eq("id", id).maybeSingle();
    if (now && isEnded(now)) return { error: "This batch has ended. Reopen it first." };
  }
  if (row.status === "ended") return { error: "Use End batch to end it: you choose what happens to the records." };
  if (patch.startsOn !== undefined) row.starts_on = patch.startsOn || null;
  if (patch.endsOn !== undefined) row.ends_on = patch.endsOn || null;
  const { error } = await createAdminClient().from("cohorts").update(row).eq("id", id);
  if (error) return { error: error.message };
  refresh(id);
  return { error: null };
}

/* ----------------------------------------------------- adding people fast */

export type AddRow = { email: string; outcome: "created" | "added" | "already" | "failed"; mailed: boolean; reason?: string };

/**
 * Add people to a cohort by email. New emails get an account (no password is
 * ever shown or sent; they set their own from the login link). Existing
 * accounts are just added to the cohort. Optionally emails the login link to
 * everyone who hasn't set up their account yet.
 */
export async function addPeopleToCohort(
  cohortId: string,
  emailsText: string,
  opts: { sendEmail: boolean; scope: "full" | "lectures_only"; /** Their first day (YYYY-MM-DD), when it is not today: nothing counts before it. */ joinsOn?: string | null; /** Also put them on the OPD list. */ opd?: boolean },
): Promise<{ error: string | null; rows: AddRow[]; invalid: string[]; /** Asked for OPD, and whether it worked. */ opd?: "on" | "failed" }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized.", rows: [], invalid: [] };
  const { valid, invalid } = parseEmails(emailsText);
  if (!valid.length) return { error: invalid.length ? "None of those look like email addresses." : "Paste at least one email.", rows: [], invalid };
  if (valid.length > 300) return { error: "Add up to 300 at a time.", rows: [], invalid };

  const addedAt = addedAtFor(opts.joinsOn, Date.now());
  if (!addedAt) return { error: "Pick a real first day.", rows: [], invalid };

  const admin = createAdminClient();
  const { data: cohort } = await admin.from("cohorts").select("id, course_id").eq("id", cohortId).maybeSingle();
  if (!cohort) return { error: "That cohort doesn't exist.", rows: [], invalid };

  const { data: existing } = await admin.from("profiles").select("id, email").in("email", valid);
  const idByEmail = new Map((existing ?? []).map((p) => [String(p.email).toLowerCase(), p.id as string]));
  const { data: current } = await admin.from("cohort_members").select("user_id").eq("cohort_id", cohortId);
  const inCohort = new Set((current ?? []).map((m) => m.user_id as string));

  // 1. Make accounts for new emails, a few at a time.
  const created = new Set<string>();
  const failures = new Map<string, string>();
  await inBatches(
    valid.filter((e) => !idByEmail.has(e)),
    6,
    async (email) => {
      const { data, error } = await admin.auth.admin.createUser({ email, password: generateCredential(), email_confirm: true, user_metadata: { name: deriveName(email) } });
      if (error || !data.user) {
        failures.set(email, error?.message ?? "Couldn't make the account.");
        return;
      }
      idByEmail.set(email, data.user.id);
      created.add(email);
    },
  );
  const newIds = [...created].map((e) => idByEmail.get(e)!);
  if (newIds.length) {
    const scoped = await admin.from("profiles").update({ scope: opts.scope }).in("id", newIds);
    if (scoped.error) for (const e of created) failures.set(e, SCOPE_NOT_SAVED);
    await admin
      .from("credential_invites")
      .upsert([...created].map((email) => ({ email, name: deriveName(email), status: "pending", error_reason: null, sent_at: null })), { onConflict: "email" });
  }

  // 2. Put everyone in the cohort (and on its course roster, so handouts and
  //    assignments open for them too).
  const ids = valid.map((e) => idByEmail.get(e)).filter((x): x is string => Boolean(x));
  if (ids.length) {
    const { error } = await saveMembers((mark) =>
      admin
        .from("cohort_members")
        .upsert(ids.map((user_id) => ({ cohort_id: cohortId, user_id, added_by: me.id, added_at: addedAt, ...(mark && opts.joinsOn ? { first_day: opts.joinsOn } : {}) })), { onConflict: "cohort_id,user_id", ignoreDuplicates: true }),
    );
    if (error) return { error: error.message, rows: [], invalid };
    if (cohort.course_id) {
      const enrolled = await admin
        .from("course_enrollments")
        .upsert(ids.map((user_id) => ({ user_id, course_id: cohort.course_id })), { onConflict: "user_id,course_id", ignoreDuplicates: true });
      // Membership saved, the course roster did not: say so on each row (adding again is safe).
      if (enrolled.error) for (const e of valid) if (idByEmail.has(e) && !failures.has(e)) failures.set(e, ROSTER_NOT_SAVED);
    }
  }

  // 3. Email the login link to everyone here who hasn't set up their account.
  const mailed = new Set<string>();
  if (opts.sendEmail) {
    const { data: invites } = await admin.from("credential_invites").select("email, setup_completed_at").in("email", valid);
    const done = new Set((invites ?? []).filter((i) => i.setup_completed_at).map((i) => String(i.email)));
    const toMail = valid.filter((e) => idByEmail.has(e) && !done.has(e));
    // Missing invite rows (accounts made elsewhere) get one so the send is logged.
    const known = new Set((invites ?? []).map((i) => String(i.email)));
    const missing = toMail.filter((e) => !known.has(e));
    if (missing.length) {
      await admin.from("credential_invites").upsert(missing.map((email) => ({ email, name: deriveName(email), status: "pending" })), { onConflict: "email" });
    }
    const quarter = Math.ceil(toMail.length / 4) || 1;
    const parts = [0, 1, 2, 3].map((k) => toMail.slice(k * quarter, (k + 1) * quarter)).filter((p) => p.length);
    const results = await Promise.all(
      parts.map((p) => sendCredentialEmails(p, { admin, appUrl: APP_URL(), sendEmail: sendResendEmail, sentBy: me.id })),
    );
    for (const r of results) for (const x of r.results) {
      if (x.ok) mailed.add(x.email);
      else failures.set(x.email, `Account ready, email failed: ${x.reason ?? "unknown"}`);
    }
  }

  const rows: AddRow[] = valid.map((email) => {
    const id = idByEmail.get(email);
    if (!id) return { email, outcome: "failed", mailed: false, reason: failures.get(email) };
    const outcome = created.has(email) ? "created" : inCohort.has(id) ? "already" : "added";
    return { email, outcome, mailed: mailed.has(email), reason: failures.get(email) };
  });
  // 4. The OPD list. Their place in the batch is already saved, so a failure here is said, not thrown.
  const onOpd = rows.filter((r) => idByEmail.has(r.email)).map((r) => r.email);
  let opd: "on" | "failed" | undefined;
  if (opts.opd && onOpd.length) {
    opd = await setOpdList(clinicDb(), { cohortId, onList: true, emails: onOpd }, { id: me.id, email: me.email ?? null }, Date.now()).then(
      (r) => (r.changed === onOpd.length ? ("on" as const) : ("failed" as const)),
      () => "failed" as const,
    );
  }
  refresh(cohortId);
  return { error: null, rows, invalid, ...(opd ? { opd } : {}) };
}

/**
 * The Add people panel: names OR emails. Emails go straight to
 * addPeopleToCohort (the one add-people path); names are matched to existing
 * students first, and any that don't match exactly once come back as
 * "unmatched" so the admin can paste an email instead.
 */
export async function addPeopleFromPaste(
  cohortId: string,
  text: string,
  opts: { sendEmail: boolean; scope: "full" | "lectures_only"; joinsOn?: string | null; opd?: boolean },
): Promise<{ error: string | null; rows: AddRow[]; invalid: string[]; unmatched: NameMatch[]; opd?: "on" | "failed" }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized.", rows: [], invalid: [], unmatched: [] };
  const { emails, names } = splitPeople(text);
  let matched: NameMatch[] = [];
  if (names.length) {
    const admin = createAdminClient();
    const { data } = await allRows(() => admin.from("profiles").select("name, email, is_test, status, block_reason").eq("role", "student").order("id"));
    matched = matchNames(names, (data ?? []).filter((p) => !isGone(p)).map((p) => ({ name: (p.name as string | null) ?? null, email: (p.email as string | null) ?? null })));
  }
  const unmatched = matched.filter((m) => !m.email);
  const all = [...emails, ...matched.filter((m) => m.email).map((m) => m.email!)];
  if (!all.length) {
    return { error: unmatched.length ? "No one matched. Paste their email instead." : "Paste at least one name or email.", rows: [], invalid: [], unmatched };
  }
  const res = await addPeopleToCohort(cohortId, all.join("\n"), opts);
  return { ...res, unmatched };
}

/* ------------------------------------ two-stage paste: review, then confirm */

export type ReviewOutcome = "new" | "existing" | "already" | "duplicate";

export type ReviewRow = { email: string; outcome: ReviewOutcome };

/**
 * PREVIEW step for the paste path (reads only, writes nothing). Splits the
 * paste, matches names to existing students, and says what Confirm will do per
 * resolved email: make a new account, add an existing student to the cohort,
 * skip someone already in the cohort, or collapse a repeated entry. Also says
 * how many login links would go out, so the review can show the email count.
 */
export async function previewPeopleFromPaste(
  cohortId: string,
  text: string,
  opts: { sendEmail: boolean },
): Promise<{ error: string | null; rows: ReviewRow[]; unmatched: NameMatch[]; emailCount: number }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized.", rows: [], unmatched: [], emailCount: 0 };

  const admin = createAdminClient();
  const { data: cohort } = await admin.from("cohorts").select("id").eq("id", cohortId).maybeSingle();
  if (!cohort) return { error: "That cohort doesn't exist.", rows: [], unmatched: [], emailCount: 0 };

  const { emails, names } = splitPeople(text);
  let matched: NameMatch[] = [];
  if (names.length) {
    const { data } = await allRows(() => admin.from("profiles").select("name, email, is_test, status, block_reason").eq("role", "student").order("id"));
    matched = matchNames(names, (data ?? []).filter((p) => !isGone(p)).map((p) => ({ name: (p.name as string | null) ?? null, email: (p.email as string | null) ?? null })));
  }
  const unmatched = matched.filter((m) => !m.email);
  const resolved = [...emails, ...matched.filter((m) => m.email).map((m) => m.email!)];
  if (!resolved.length) {
    return { error: unmatched.length ? "No one matched. Paste their email instead." : "Paste at least one name or email.", rows: [], unmatched, emailCount: 0 };
  }
  if (resolved.length > 300) return { error: "Add up to 300 at a time.", rows: [], unmatched, emailCount: 0 };

  // One row per email. An email pasted more than once (or a name that lands on
  // an email already in the paste) is shown once, marked "duplicate".
  const dup = new Set(pasteDuplicates(text));
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const e of resolved) {
    if (seen.has(e)) {
      dup.add(e);
      continue;
    }
    seen.add(e);
    unique.push(e);
  }

  const { data: existing } = await admin.from("profiles").select("id, email").in("email", unique);
  const idByEmail = new Map((existing ?? []).map((p) => [String(p.email).toLowerCase(), p.id as string]));
  const { data: current } = await admin.from("cohort_members").select("user_id").eq("cohort_id", cohortId);
  const inCohort = new Set((current ?? []).map((m) => m.user_id as string));

  const rows: ReviewRow[] = unique.map((email) => {
    if (dup.has(email)) return { email, outcome: "duplicate" };
    const id = idByEmail.get(email);
    if (!id) return { email, outcome: "new" };
    return { email, outcome: inCohort.has(id) ? "already" : "existing" };
  });

  // How many login links would go out: every new account, plus every existing
  // person here who hasn't finished setup. "duplicate" rows still send once.
  let emailCount = 0;
  if (opts.sendEmail) {
    const { data: invites } = await admin.from("credential_invites").select("email, setup_completed_at").in("email", unique);
    const done = new Set((invites ?? []).filter((i) => i.setup_completed_at).map((i) => String(i.email)));
    emailCount = rows.filter((r) => {
      const id = idByEmail.get(r.email);
      return id ? !done.has(r.email) : true; // a new account is always emailed
    }).length;
  }

  return { error: null, rows, unmatched, emailCount };
}

/** Email a fresh login link to one person. */
export async function sendLoginLink(email: string): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const admin = createAdminClient();
  await admin.from("credential_invites").upsert({ email, name: deriveName(email), status: "pending" }, { onConflict: "email", ignoreDuplicates: true });
  const r = await sendCredentialEmails([email], { admin, appUrl: APP_URL(), sendEmail: sendResendEmail, sentBy: me.id });
  return { error: r.sent ? null : (r.results[0]?.reason ?? "The email didn't send.") };
}

/* ------------------------------------------------------------- membership */

/** What a removed membership held, so Undo puts back the very same row (the join date is used to pick a person's latest cohort). */
export type RemovedMembership = { addedAt: string; addedBy: string | null; /** The first day an admin picked, if any. */ firstDay?: string };

export async function removeFromCohort(cohortId: string, userId: string): Promise<Result & { was?: RemovedMembership }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const { data, error } = await createAdminClient().from("cohort_members").delete().eq("cohort_id", cohortId).eq("user_id", userId).select("*");
  if (error) return { error: error.message };
  refresh(cohortId);
  revalidatePath(`/admin/students/${userId}`);
  // The OPD planner frees the days of a student who left (only while it runs the cohort).
  await markOpdDirty(createAdminClient() as unknown as Db, cohortId, "member", Date.now());
  const row = (data ?? [])[0] as { added_at?: string | null; added_by?: string | null; first_day?: string | null } | undefined;
  return { error: null, was: row?.added_at ? { addedAt: row.added_at, addedBy: row.added_by ?? null, ...(row.first_day ? { firstDay: row.first_day } : {}) } : undefined };
}

/** Change someone's first day in a batch. Everything counted by day follows it: attendance, leaves used, OPD days, reminders. */
export async function setJoinDay(cohortId: string, userId: string, day: string): Promise<Result> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const at = addedAtFor(day, Date.now());
  if (!day || !at) return { error: "Pick a real day." };
  const { data, error } = await saveMembers((mark) => createAdminClient().from("cohort_members").update({ added_at: at, ...(mark ? { first_day: day } : {}) }).eq("cohort_id", cohortId).eq("user_id", userId).select("user_id"));
  if (error) return { error: "Not saved. Try again." };
  if (!(data ?? []).length) return { error: "They are not in this batch any more." };
  await markOpdDirty(createAdminClient() as unknown as Db, cohortId, "member", Date.now());
  refresh(cohortId);
  revalidatePath(`/admin/students/${userId}`);
  return { error: null };
}

/** Undo for removeFromCohort: the same membership row, with its first join date. Nothing else was deleted, so this is the whole reversal. */
export async function restoreToCohort(cohortId: string, userId: string, was: RemovedMembership): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  // The join date comes back from the browser: a real date is kept (it may be a first day still to come, up to a year ahead), anything else becomes now.
  const at = Date.parse(String(was?.addedAt ?? ""));
  const addedAt = Number.isFinite(at) && at < Date.now() + 366 * 86_400_000 ? new Date(at).toISOString() : new Date().toISOString();
  const addedBy = was?.addedBy === null ? null : typeof was?.addedBy === "string" && /^[0-9a-f-]{36}$/i.test(was.addedBy) ? was.addedBy : me.id;
  const firstDay = was?.firstDay && addedAtFor(String(was.firstDay), Date.now()) ? String(was.firstDay) : null;
  const { error } = await saveMembers((mark) =>
    createAdminClient()
      .from("cohort_members")
      .upsert({ cohort_id: cohortId, user_id: userId, added_at: addedAt, added_by: addedBy, ...(mark && firstDay ? { first_day: firstDay } : {}) }, { onConflict: "cohort_id,user_id", ignoreDuplicates: true }),
  );
  if (error) return { error: `Not put back. ${error.message} Add them again from the cohort page.` };
  await markOpdDirty(createAdminClient() as unknown as Db, cohortId, "member", Date.now());
  refresh(cohortId);
  revalidatePath(`/admin/students/${userId}`);
  return { error: null };
}

/**
 * Set exactly which cohorts a person is in. New cohorts are added first and
 * old ones dropped after, so a failed add never leaves the person in no
 * cohort (which would quietly switch them to the old enrolment rules).
 */
export async function setPersonCohorts(userId: string, cohortIds: string[]): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const admin = createAdminClient();
  const { data: cur, error: readError } = await admin.from("cohort_members").select("cohort_id").eq("user_id", userId);
  if (readError) return { error: "Could not read this person's cohorts. Nothing was changed. Press Try again." };
  const have = new Set((cur ?? []).map((c) => c.cohort_id as string));
  const want = new Set(cohortIds);
  const drop = [...have].filter((c) => !want.has(c));
  const add = [...want].filter((c) => !have.has(c));
  let rosterFailed = false;
  if (add.length) {
    const { error } = await admin.from("cohort_members").insert(add.map((cohort_id) => ({ cohort_id, user_id: userId, added_by: me.id })));
    if (error) return { error: "Could not add this person to the new cohort. Nothing was changed. Press Try again." };
    const { data: cs, error: csError } = await admin.from("cohorts").select("course_id").in("id", add);
    const courses = [...new Set((cs ?? []).map((c) => c.course_id as string | null).filter(Boolean))] as string[];
    if (csError) rosterFailed = true;
    else if (courses.length) {
      const enrolled = await admin.from("course_enrollments").upsert(courses.map((course_id) => ({ user_id: userId, course_id })), { onConflict: "user_id,course_id", ignoreDuplicates: true });
      if (enrolled.error) rosterFailed = true;
    }
  }
  if (drop.length) {
    const { error } = await admin.from("cohort_members").delete().eq("user_id", userId).in("cohort_id", drop);
    if (error) {
      refresh();
      return { error: add.length ? "Added to the new cohort, but could not take them out of the old one. Press Try again." : "Could not take this person out of that cohort. Press Try again." };
    }
  }
  refresh();
  revalidatePath(`/admin/students/${userId}`);
  return { error: rosterFailed ? ROSTER_NOT_SAVED : null };
}

/** Full platform, or lectures only. */
export async function setPersonScope(userId: string, scope: "full" | "lectures_only"): Promise<Result> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const { error } = await createAdminClient().from("profiles").update({ scope }).eq("id", userId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/students/${userId}`);
  return { error: null };
}

/* --------------------------------------------------------------- lectures */

/** Up to this many lectures change in one save (a whole course at once). */
const MAX_LESSONS = 1000;

/** Every page that shows who holds which lecture, so a change shows everywhere at the next look. */
function refreshLectures(cohortId?: string, userId?: string) {
  refresh(cohortId);
  revalidatePath("/admin");
  revalidatePath("/admin/activity");
  revalidatePath("/admin/courses", "layout");
  if (userId) revalidatePath(`/admin/students/${userId}`);
  // Students' own Lectures pages read access fresh on every visit; this drops any cached page too.
  revalidatePath("/courses", "layout");
}

/** A taken-away lecture must not keep playing from this server's cached "yes" (other servers drop theirs within a minute). */
async function stopPlayback(lessonIds: string[], userId?: string) {
  try {
    const { forgetStreamVerdicts } = await import("@/lib/media/stream-cache");
    forgetStreamVerdicts(lessonIds, userId);
  } catch {
    // The cache expires by itself within a minute.
  }
}

/**
 * Share (or stop sharing) lectures with a cohort. Saved at once, no Apply
 * step. Answers how many lectures the cohort has after the save, read back
 * from the database, so the screen can say exactly what is saved.
 */
export async function setCohortLessons(cohortId: string, lessonIds: string[], shared: boolean): Promise<Result & { sharedCount?: number }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const ids = [...new Set(lessonIds.filter((x) => typeof x === "string" && x))];
  if (!ids.length) return { error: null };
  if (ids.length > MAX_LESSONS) return { error: `Change up to ${MAX_LESSONS} lectures at a time.` };
  const admin = createAdminClient();
  const { error } = shared
    ? await admin.from("lesson_cohorts").upsert(ids.map((lesson_id) => ({ lesson_id, cohort_id: cohortId })), { onConflict: "lesson_id,cohort_id", ignoreDuplicates: true })
    : await admin.from("lesson_cohorts").delete().eq("cohort_id", cohortId).in("lesson_id", ids);
  if (error) return { error: error.message };
  if (!shared) await stopPlayback(ids);
  refreshLectures(cohortId);
  const { count, error: countErr } = await admin.from("lesson_cohorts").select("lesson_id", { count: "exact", head: true }).eq("cohort_id", cohortId);
  return countErr || typeof count !== "number" ? { error: null } : { error: null, sharedCount: count };
}

/**
 * Give (or take back) lectures for one person, outside their cohort. Saved
 * at once. Taking one back removes it everywhere they could reach it: their
 * lecture lists, search and video (see stopPlayback). It stays open only if
 * one of their cohorts also has it, and the answer says so.
 */
export async function setPersonLessons(
  userId: string,
  lessonIds: string[],
  granted: boolean,
): Promise<Result & { openCount?: number; stillViaCohort?: string[] }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const ids = [...new Set(lessonIds.filter((x) => typeof x === "string" && x))];
  if (!ids.length) return { error: null };
  if (ids.length > MAX_LESSONS) return { error: `Change up to ${MAX_LESSONS} lectures at a time.` };
  const admin = createAdminClient();
  const { error } = granted
    ? await admin.from("lesson_grants").upsert(ids.map((lesson_id) => ({ lesson_id, user_id: userId, granted_by: me.id })), { onConflict: "lesson_id,user_id", ignoreDuplicates: true })
    : await admin.from("lesson_grants").delete().eq("user_id", userId).in("lesson_id", ids);
  if (error) return { error: error.message };
  if (!granted) await stopPlayback(ids, userId);
  refreshLectures(undefined, userId);
  try {
    const { loadPersonLectures } = await import("@/lib/cohorts/admin-data");
    const { held } = await loadPersonLectures(userId);
    const want = new Set(ids);
    return {
      error: null,
      openCount: held.filter((h) => h.open).length,
      ...(granted ? {} : { stillViaCohort: held.filter((h) => want.has(h.id) && h.fromCohorts.length).map((h) => h.id) }),
    };
  } catch {
    return { error: null };
  }
}

/** Give (or take back) one lecture for one person (older screens). */
export async function setPersonLesson(userId: string, lessonId: string, granted: boolean): Promise<Result & { openCount?: number; stillViaCohort?: string[] }> {
  return setPersonLessons(userId, [lessonId], granted);
}

/** Let a student fill the details form again (for example after a typo). */
export async function reopenDetails(userId: string): Promise<Result> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const { error } = await createAdminClient().from("student_details").update({ confirmed_at: null }).eq("user_id", userId);
  if (error) return { error: error.message };
  revalidatePath(`/admin/students/${userId}`);
  return { error: null };
}

/**
 * Mark a batch ended or reopen it ("Mark batch ended" / "Reopen batch"). An
 * ended batch keeps its students' access (lectures, resources, certificates,
 * history) but every automatic message stops (src/lib/cohorts/ended.ts) and
 * OPD planning is view only. Recorded in the OPD history. Before the OPD
 * planning database update it sets the status alone, which the automatic
 * senders read the same way.
 */
export async function setCohortCompleted(cohortId: string, completed: boolean, reason?: string): Promise<Result> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  try {
    await completeOpdCohort(createAdminClient() as unknown as Db, me, cohortId, completed ? { complete: true, reason } : { reopen: true, reason }, Date.now());
  } catch (e) {
    if (e instanceof ApiFail && e.code === "unavailable") {
      const admin = createAdminClient();
      const { data: cur } = await admin.from("cohorts").select("status, starts_on").eq("id", cohortId).maybeSingle();
      if (completed && cur?.status !== "ended") await rememberStatus(admin, cohortId, cur?.status, me.id, reason);
      const { error } = await admin.from("cohorts").update({ status: completed ? "ended" : await statusBefore(admin, cohortId, cur?.starts_on, Date.now()) }).eq("id", cohortId);
      if (error) return { error: "Not saved. Nothing was changed. Try again." };
    } else return { error: e instanceof ApiFail ? e.message : "Not saved. Nothing was changed. Try again." };
  }
  refresh(cohortId);
  return { error: null };
}
