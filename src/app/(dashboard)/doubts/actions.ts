"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireSession, requireSuperAdmin, requireSuperAdminSandbox } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { kindFor } from "@/lib/doubts/classify";
import { DOUBTS_OFF, doubtsClosed } from "@/lib/doubts/gate";
import { rateLimitWrite } from "@/lib/rate-limit";
import { findPatientDetailsBy, patientDetailsMessage, type PatientDetail } from "@/lib/privacy/patient-details";
import { notifyAdminsOfDoubt, notifyAskerOfReply } from "@/lib/notify/doubts";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { currentTestScope } from "@/lib/test-mode/server";
import { TEST_MODE_REFUSED } from "@/lib/test-mode/rules";
import { acceptConduct } from "@/lib/wall/conduct";
import { cleanPlace, encodePlace, plainTopic, type DoubtPlace } from "@/lib/doubts/place";
import { loadMySpots, type DoubtListItem } from "@/lib/doubts/data";
import { loadConduct, type ConductState } from "@/lib/wall/conduct";
import { canMarkSolved, canParticipate, isUuid, type DoubtRow } from "./visibility";

type R = { error: string | null; id?: string; /** What seems to name a patient: refused until the writer says it is a false alarm. */ patient?: PatientDetail[] };
/** Half an emoji, where a long text was cut in the middle of it: the database refuses the whole text because of it. */
const whole = (s: string) => s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "");
const clean = (s: string, max: number) => whole(s.replace(/\s+/g, " ").trim().slice(0, max));
/** The same, with the writer's own lines kept. */
const cleanLines = (s: string, max: number) => whole(s.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max));

type Me = NonNullable<Awaited<ReturnType<typeof requireSession>>>;

/** The signed-in caller, when Doubts is open to them (People -> Access can switch it off per student). Their own private concern (`doubtId`) always is. */
async function doubtsCaller(doubtId?: string): Promise<{ me: Me } | { error: string }> {
  const me = await requireSession();
  if (!me) return { error: "Please log in again." };
  if (await doubtsClosed(me, isUuid(doubtId) ? doubtId : undefined)) return { error: DOUBTS_OFF };
  return { me };
}

/** A student's post that seems to name a patient, refused. The words are never logged. The VIBHA team may write phone numbers and emails. */
function namesPatient(me: Me, falseAlarm: boolean | undefined, ...texts: string[]): R | null {
  if (falseAlarm || me.role === "admin" || me.role === "view_admin") return null;
  const patient = findPatientDetailsBy(me.name, ...texts);
  return patient.length ? { error: patientDetailsMessage(patient), patient } : null;
}

/** Load a doubt and check the caller may see it (same rule as the thread page). */
async function loadVisibleDoubt(doubtId: string, me: Me): Promise<DoubtRow | null> {
  if (!isUuid(doubtId)) return null;
  const { data } = await createAdminClient().from("doubts").select("user_id, kind, status, cohort_id").eq("id", doubtId).maybeSingle();
  if (!data) return null;
  const d = data as DoubtRow;
  const isAdmin = me.role === "admin";
  const cohortIds = isAdmin ? [] : (await loadMyCohorts(me.id)).map((c) => c.id);
  return canParticipate(d, { id: me.id, isAdmin, cohortIds }) ? d : null;
}

/** A reply that belongs to this doubt and is not hidden. */
async function replyOnDoubt(replyId: string, doubtId: string): Promise<boolean> {
  if (!isUuid(replyId)) return false;
  const { data } = await createAdminClient().from("doubt_replies").select("doubt_id, hidden").eq("id", replyId).maybeSingle();
  return Boolean(data && data.doubt_id === doubtId && !data.hidden);
}

function refresh(id?: string) {
  revalidatePath("/doubts");
  if (id) revalidatePath(`/doubts/${id}`);
  revalidatePath("/admin");
}

/** How long a resent doubt counts as the same one (a phone retry comes within seconds). */
const SAME_WINDOW_MS = 10 * 60_000;

/** This student's doubt with the same words, posted in the last few minutes, if any. */
async function sameDoubtJustNow(userId: string, title: string, body: string): Promise<string | null> {
  const since = new Date(Date.now() - SAME_WINDOW_MS).toISOString();
  const { data } = await createAdminClient().from("doubts").select("id").eq("user_id", userId).eq("title", title).eq("body", body).gte("created_at", since).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data?.id ? String(data.id) : null;
}

/** The row id of one send: the same student and clientId give the same id, so a resend can never post twice. */
function idFor(userId: string, clientId: string): string {
  const h = createHash("sha256").update(`doubt:${userId}:${clientId}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The signed-in student's doubts asked from pages and questions, with any answer, for the Ask button. */
export async function myDoubtSpots(): Promise<{ owner: string; items: DoubtListItem[]; conduct: ConductState } | null> {
  const who = await doubtsCaller();
  if ("error" in who || who.me.role === "admin" || who.me.role === "view_admin") return null;
  const [items, conduct] = await Promise.all([loadMySpots(who.me.id), loadConduct(who.me)]);
  return { owner: who.me.id, items, conduct };
}

/** Post a new doubt. If it reads like a complaint it's filed privately for the admin. */
export async function askDoubt(input: {
  title: string;
  body: string;
  topic?: string;
  cohortId?: string | null;
  markAs?: "doubt" | "complaint";
  /** The app's id for this doubt, the same on every try. */
  clientId?: string;
  /** The student pressed I agree on the posting rules just now (the app sends it with the post). */
  acceptConduct?: boolean;
  /** Asked from a page or a question (the Ask button). */
  place?: DoubtPlace;
  /** Kept words sent later: refused when someone else is signed in by now. */
  expectUser?: string;
  /** Saw the patient details warning and says it is wrong. The admin sees a mark. */
  falseAlarm?: boolean;
}): Promise<R> {
  const me = await requireSession();
  if (!me) return { error: "Please log in again." };
  const title = clean(input.title, 200);
  const body = cleanLines(input.body, 5000);
  const place = cleanPlace(input.place);
  const kind = kindFor(title, body, place?.wrong ? "doubt" : input.markAs);
  // Doubts switched off closes the board, never a private message to the school.
  if (kind !== "complaint" && (await doubtsClosed(me))) return { error: DOUBTS_OFF };
  if (input.expectUser && input.expectUser !== me.id) return { error: "That was written on another account." };
  if (!(await rateLimitWrite(`doubt:${me.id}`, 20))) return { error: "Slow down a moment and try again." };
  if (title.length < 3) return { error: "Write a short title for your doubt." };
  // A private concern goes only to the VIBHA team, and may hold the student's own number.
  const patient = input.markAs === "complaint" ? null : namesPatient(me, input.falseAlarm, title, body);
  if (patient) return patient;
  // Never blocks the post: before the SQL is pasted nothing is stored.
  if (input.acceptConduct) await acceptConduct(me.id);
  // Try again after a lost answer: the same doubt from this student a moment ago is the one already posted.
  // (From the Ask button the id below does this, and two questions may get the same words.)
  const fixedId = input.clientId ? idFor(me.id, input.clientId) : null;
  if (input.clientId && !place) {
    const same = await sameDoubtJustNow(me.id, title, body);
    if (same) return { error: null, id: same };
  }

  // The student picks their cohort implicitly: a doubt goes to the cohort they
  // belong to (the first one). Complaints carry no cohort. They go to the admin.
  const cohorts = await loadMyCohorts(me.id);
  const cohortId = kind === "complaint" ? null : (input.cohortId && cohorts.some((c) => c.id === input.cohortId) ? input.cohortId : cohorts[0]?.id ?? null);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("doubts")
    .insert({ ...(fixedId ? { id: fixedId } : {}), user_id: me.id, title, body, topic: place ? encodePlace(place) : input.topic ? plainTopic(clean(input.topic, 60)) : null, kind, cohort_id: cohortId, status: "open" })
    .select("id")
    .single();
  // Already posted by an earlier try.
  if (error?.code === "23505" && fixedId) return { error: null, id: fixedId };
  if (error || !data) return { error: error?.code === "42P01" ? "The doubts board isn't set up yet. Ask your admin to run the new database step." : "Couldn't post it. Try again." };
  await notifyAdminsOfDoubt({ doubtId: data.id as string, title, body, kind, askerId: me.id });
  refresh();
  return { error: null, id: data.id as string };
}

/** Answer someone's doubt. */
/**
 * `key`: the same for every try of one answer. The row's id is made from it, so a try whose answer got lost is never
 * posted a second time, also with other words (`earlier`: the words of the first try stand there).
 */
export async function replyToDoubt(doubtId: string, body: string, falseAlarm?: boolean, key?: string): Promise<R & { earlier?: boolean }> {
  const who = await doubtsCaller(doubtId);
  if ("error" in who) return { error: who.error };
  const { me } = who;
  if (!(await rateLimitWrite(`doubtreply:${me.id}`, 40))) return { error: "Slow down a moment and try again." };
  const text = cleanLines(body, 5000);
  if (text.length < 1) return { error: "Write your answer first." };
  const d = await loadVisibleDoubt(doubtId, me);
  if (!d) return { error: "That doubt isn't open to you." };
  const patient = d.kind === "complaint" ? null : namesPatient(me, falseAlarm, text);
  if (patient) return patient;
  // Test mode: the admin answers only their test student; the test student answers only its own posts.
  const scope = await currentTestScope();
  if (scope && d.user_id !== scope.testUserId) return { error: TEST_MODE_REFUSED };
  const replyId = typeof key === "string" && /^[A-Za-z0-9_-]{8,100}$/.test(key) ? idFor(me.id, `reply:${doubtId}:${key}`) : null;
  const id = replyId ?? randomUUID();
  const admin = createAdminClient();
  // The student writes again on their private concern: it waits for the school again, also when it was solved.
  const wroteBack = d.kind === "complaint" && d.user_id === me.id;
  if (wroteBack && d.status === "solved") {
    const again = await admin.from("doubts").update({ status: "open", solved_reply_id: null, updated_at: new Date().toISOString() }).eq("id", doubtId).eq("status", "solved");
    if (again.error) return { error: "Couldn't post your answer. Try again." };
  }
  const { error } = await admin.from("doubt_replies").insert({ id, doubt_id: doubtId, user_id: me.id, body: text });
  if (replyId && error?.code === "23505") {
    const { data: first } = await admin.from("doubt_replies").select("body").eq("id", replyId).maybeSingle();
    return { error: null, ...(first && first.body !== text ? { earlier: true } : {}) };
  }
  if (error) return { error: "Couldn't post your answer. Try again." };
  if (wroteBack) await notifyAdminsOfDoubt({ doubtId, title: "", body: "", kind: "complaint", askerId: me.id, again: true });
  else await notifyAskerOfReply({ doubtId, replierId: me.id, body: text, teamReplyId: me.role === "admin" ? id : undefined });
  refresh(doubtId);
  return { error: null };
}

/** "This helped" on an answer (toggles). */
export async function voteReply(doubtId: string, replyId: string, on: boolean): Promise<R> {
  const who = await doubtsCaller(doubtId);
  if ("error" in who) return { error: who.error };
  const { me } = who;
  if (!(await rateLimitWrite(`doubtvote:${me.id}`, 60))) return { error: "Slow down a moment and try again." };
  const d = await loadVisibleDoubt(doubtId, me);
  if (!d || !(await replyOnDoubt(replyId, doubtId))) return { error: "That answer isn't open to you." };
  const scope = await currentTestScope();
  if (scope && d.user_id !== scope.testUserId) return { error: TEST_MODE_REFUSED };
  const admin = createAdminClient();
  if (on) await admin.from("doubt_votes").upsert({ reply_id: replyId, user_id: me.id }, { onConflict: "reply_id,user_id", ignoreDuplicates: true });
  else await admin.from("doubt_votes").delete().eq("reply_id", replyId).eq("user_id", me.id);
  refresh(doubtId);
  return { error: null };
}

/** The asker (or admin) marks an answer as the one that solved it. */
export async function markSolved(doubtId: string, replyId: string | null): Promise<R> {
  const who = await doubtsCaller(doubtId);
  if ("error" in who) return { error: who.error };
  const { me } = who;
  if (!isUuid(doubtId)) return { error: "That doubt is gone." };
  const admin = createAdminClient();
  const { data: d } = await admin.from("doubts").select("user_id, status").eq("id", doubtId).maybeSingle();
  if (!d) return { error: "That doubt is gone." };
  if (!canMarkSolved(d, { id: me.id, isAdmin: me.role === "admin" })) {
    return { error: d.status === "hidden" ? "That doubt is gone." : "Only the person who asked can mark it solved." };
  }
  if (replyId !== null && !(await replyOnDoubt(replyId, doubtId))) return { error: "That answer isn't on this doubt." };
  // Test mode: the admin changes only their test student's posts.
  if (d.user_id !== me.id) {
    const scope = await currentTestScope();
    if (scope && d.user_id !== scope.testUserId) return { error: TEST_MODE_REFUSED };
  }
  const { error } = await admin.from("doubts").update({ solved_reply_id: replyId, status: replyId ? "solved" : "open", updated_at: new Date().toISOString() }).eq("id", doubtId);
  if (error) return { error: "Couldn't save that. Try again." };
  refresh(doubtId);
  return { error: null };
}

/** The asker turns their own post into a private concern for the admin. Never back: what was written privately stays private. */
export async function reclassifyMine(doubtId: string, kind: "doubt" | "complaint", cohortId: string | null): Promise<R> {
  const who = await doubtsCaller();
  if ("error" in who) return { error: who.error };
  const { me } = who;
  if (!isUuid(doubtId) || (kind !== "doubt" && kind !== "complaint")) return { error: "You can only change your own post." };
  const admin = createAdminClient();
  const { data: d } = await admin.from("doubts").select("user_id, kind").eq("id", doubtId).maybeSingle();
  if (!d) return { error: "You can only change your own post." };
  // Someone else's post: only the Super Admin, and in test mode only the test student's.
  if (d.user_id !== me.id) {
    if (!(await requireSuperAdminSandbox())) return { error: "You can only change your own post." };
    const scope = await currentTestScope();
    if (scope && d.user_id !== scope.testUserId) return { error: TEST_MODE_REFUSED };
  }
  if (d.kind === "complaint" && kind === "doubt") return { error: "A private message stays private. Ask it as a new doubt instead." };
  // Only a cohort the caller belongs to (admins: any); otherwise their first
  // cohort, like askDoubt.
  let cohort: string | null = null;
  if (kind === "doubt") {
    if (me.role === "admin") cohort = cohortId && isUuid(cohortId) ? cohortId : null;
    else {
      const mine = await loadMyCohorts(me.id);
      cohort = cohortId && mine.some((c) => c.id === cohortId) ? cohortId : (mine[0]?.id ?? null);
    }
  }
  const change = admin.from("doubts").update({ kind, cohort_id: cohort }).eq("id", doubtId);
  const { error } = await (kind === "doubt" ? change.eq("kind", "doubt") : change);
  if (error) return { error: "Couldn't change it. Try again." };
  refresh(doubtId);
  return { error: null };
}

/** Admin: hide a post, or an answer, from the board. */
export async function adminHideDoubt(doubtId: string, hidden: boolean): Promise<R> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const admin = createAdminClient();
  // Showing a post again brings back its solved state, not just "open".
  const { data: d } = hidden ? { data: null } : await admin.from("doubts").select("solved_reply_id").eq("id", doubtId).maybeSingle();
  const { error } = await admin.from("doubts").update({ status: hidden ? "hidden" : d?.solved_reply_id ? "solved" : "open" }).eq("id", doubtId);
  if (error) return { error: "Couldn't change it. Try again." };
  refresh(doubtId);
  return { error: null };
}
export async function adminHideReply(doubtId: string, replyId: string, hidden: boolean): Promise<R> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  await createAdminClient().from("doubt_replies").update({ hidden }).eq("id", replyId);
  refresh(doubtId);
  return { error: null };
}

const REPORT_NOT_READY = "Reporting isn't set up yet. Ask your admin to run the new database step.";

/**
 * A student reports a doubt, an answer, or the person who wrote it. It lands in
 * the same reports list as the class wall (wall_reports, new optional columns).
 * The student never learns more about the writer than the page already shows:
 * the writer is looked up here, on the server.
 */
export async function reportDoubt(input: { doubtId: string; replyId?: string | null; about?: "content" | "person"; reason?: string }): Promise<R> {
  const who = await doubtsCaller();
  if ("error" in who) return { error: who.error };
  const { me } = who;
  if (!(await rateLimitWrite(`doubtreport:${me.id}`, 10))) return { error: "Slow down a moment and try again." };
  const replyId = input.replyId ?? null;
  const about = input.about === "person" ? "person" : "content";
  const d = await loadVisibleDoubt(input.doubtId, me);
  if (!d || (replyId !== null && !(await replyOnDoubt(replyId, input.doubtId)))) return { error: "That one isn't open to you." };
  // Test mode: same rule as answering and voting, only the test student's own posts.
  const scope = await currentTestScope();
  if (scope && d.user_id !== scope.testUserId) return { error: TEST_MODE_REFUSED };
  const admin = createAdminClient();
  let writerId = d.user_id;
  if (replyId) {
    const { data: r } = await admin.from("doubt_replies").select("user_id").eq("id", replyId).maybeSingle();
    if (!r) return { error: "That answer is gone." };
    writerId = r.user_id as string;
  }
  if (writerId === me.id) return { error: "That one is yours, so there is nothing to report." };
  const reason = clean(input.reason ?? "", 500) || (about === "person" ? "person reported from Doubts" : "flagged by a cohort member");
  // Every check is done above, so the server saves it (as askDoubt and replyToDoubt do).
  // The student's own session would be refused for lectures-only members, who can still use Doubts.
  // The reporter is always the signed-in person, never a value from the caller.
  const row = { doubt_id: input.doubtId, doubt_reply_id: replyId, reported_user_id: writerId, about, reported_by: me.id, reason };
  const { error } = await admin.from("wall_reports").insert(row);
  if (error) {
    // Already reported by this student and still open: nothing more to do.
    if (error.code === "23505") return { error: null };
    // The new columns are not there yet (the database step has not been run).
    if (error.code === "42703" || error.code === "PGRST204" || error.code === "42P01" || /column|schema cache/i.test(error.message)) return { error: REPORT_NOT_READY };
    return { error: "Couldn't send your report. Try again." };
  }
  tellAdminsWaiting(admin as unknown as Parameters<typeof tellAdminsWaiting>[0], { kind: "posts_reported", userId: me.id, what: "report" });
  return { error: null };
}
