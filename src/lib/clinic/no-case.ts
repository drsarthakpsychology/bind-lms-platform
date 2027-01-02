import "server-only";
import { z } from "zod";
import type { ClinicVisitCase, ClinicVisitDecideBody, ClinicVisitDecideResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { notifyClinic } from "@/lib/notify/clinic";
import { findPatientDetails, patientDetailsMessage } from "@/lib/privacy/patient-details";
import { assertSandbox, loadBundle, must, myVisits, todayOf, type Db } from "./data";
import { addStep, noCaseOn, type NoCase, type NoCaseBefore } from "./no-case-read";
import { giveBackDays, keptLine } from "./opd-day-memory";
import { NO_CASE_WORDS } from "./opd-day";
import { PAPERS_NOT_READY, applyRecordSync, assertCohortOpen, loadRecordSync, requireStaff, type Staff } from "./papers/records";
import { withDaysLock } from "./schedule-lock";
import { instant } from "./time";
import { NOT_THERE, countDay, dayPapers, daySession, fmtDay, myDay, myVisitCases, presentWords, setCount, uncountDay, undoCount, type Memory, type Notify } from "./visit-cases";
import type { AssignmentRow } from "./types";

/**
 * "I didn't get a case": the student went to the OPD and saw no patient. Sent in place of case PDFs, answered through the
 * same door (visit-cases.ts decideVisit) with the same words. Accept is the same step as for PDFs (countDay) with the
 * number 0: present that day, and no case counts, so what is still to do stays the same.
 *
 * Only for an own day that has come, with no leave, no absent mark, no cancelled OPD, and nothing sent or counted yet.
 * Sending late is as with PDFs: the last date is shown, and it is still taken after it.
 */
export const NO_CASE_MAX = 300;
export const noCaseSchema = z.object({ note: z.string().trim().max(NO_CASE_MAX).optional() }).strict();

const CHANGED = "This day just changed. Reload and try again.";
const GONE = "The student changed this. Reload the list.";

/** POST /clinic/opd/visits/:assignmentId/no-case. Sending the same again is safe. */
export async function sendNoCase(db: Db, userId: string, assignmentId: string, body: z.infer<typeof noCaseSchema>, now: number): Promise<ClinicVisitCase> {
  const a = await myDay(db, userId, assignmentId, now, "Send this on your OPD day or after it.");
  const note = body.note?.trim() || null;
  const patient = patientDetailsMessage(findPatientDetails(note ?? ""));
  if (patient) throw new ApiFail("bad_request", patient, { fields: ["note"] });
  const sync = await loadRecordSync(db, a.id);
  if (!sync) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  const had = await noCaseOn(db, a.id);
  const today = todayOf(now);
  const v = myVisits(await loadBundle(db, a.cohort_id, userId, { now }), userId, today).find((x) => x.assignmentId === a.id);
  if (!v) throw new ApiFail("not_found", "That OPD day was not found. Reload the page.");
  const session = must(await db.from("clinic_sessions").select("status").eq("id", v.sessionId ?? a.id).maybeSingle(), null as { status: string } | null);
  if (session?.status === "cancelled") throw new ApiFail("conflict", "This OPD was cancelled, so there is nothing to send.");
  if (v.state === "on_leave") throw new ApiFail("conflict", "You had leave on this day, so there is nothing to send.");
  if (v.state === "absent") throw new ApiFail("conflict", "You are marked absent for this day. If you came, write to the admin.");
  if (v.log) throw new ApiFail("conflict", "The admin already counted this day.");
  if (a.date === today && v.start && now < instant(a.date, v.start)) throw new ApiFail("conflict", "Your OPD has not begun yet.");
  const sent = await dayPapers(db, sync.records);
  if (sent.some((p) => p.status === "submitted" || p.status === "under_review" || p.status === "approved")) throw new ApiFail("conflict", "You already sent your cases for this day.");
  const again = had?.state === "waiting" && had.note === note && had.date === a.date;
  if (!again) {
    // PDFs that were sent back, and a number sent without a PDF, give way to this. They are remembered for "Take it back",
    // also when the words are changed while it stands.
    const live = had && had.state !== "gone" && had.date === a.date;
    const before = live ? had.before : { papers: sent.map((p) => ({ id: p.id, status: p.status })), records: sync.records.filter((r) => r.completion !== "void").map((r) => r.id) };
    const step = await addStep(db, { assignmentId: a.id, cohortId: a.cohort_id, userId, n: had?.n ?? 0 }, "no_case_sent", userId, { date: a.date, note, before }, now);
    // Two taps at the same moment: the other one is saved, which is as good.
    if (!step.ok) {
      if ((await noCaseOn(db, a.id))?.state !== "waiting") throw new ApiFail("conflict", CHANGED);
      return mine(db, userId, a, now);
    }
    try {
      if (sent.length) must(await db.from("clinic_case_papers").update({ status: "superseded", updated_at: new Date(now).toISOString() }).in("id", sent.map((p) => p.id)).in("status", ["changes_requested", "rejected"]), null);
      await setCount(db, a, 0, userId, now, []);
    } catch (e) {
      if (!live) await bringBack(db, a, before, userId, now).catch(() => undefined);
      await db.from("clinic_opd_events").delete().eq("id", step.rowId);
      throw e;
    }
    if (had?.state !== "waiting") tellAdminsWaiting(db, { kind: "case_pdfs", cohortId: a.cohort_id, userId, what: NO_CASE_WORDS.admin });
  }
  return mine(db, userId, a, now);
}

/** The day's PDFs and cases as they were before "I didn't get a case": what was sent back stands as sent back again, with its reason. */
async function bringBack(db: Db, a: AssignmentRow, before: NoCaseBefore, actor: string, now: number): Promise<void> {
  const gone = ((await loadRecordSync(db, a.id))?.records ?? []).filter((r) => before.records.includes(r.id) && r.completion === "void").map((r) => r.id);
  if (gone.length) await applyRecordSync(db, { insert: [], restore: gone, void: [], blocked: [] }, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: null, date: a.date, dueOn: null, actor }, now);
  for (const p of before.papers) must(await db.from("clinic_case_papers").update({ status: p.status, updated_at: new Date(now).toISOString() }).eq("id", p.id).eq("status", "superseded"), null);
}

/** DELETE the same address: taken back while it waits, and the day stands as it did before. */
export async function takeBackNoCase(db: Db, userId: string, assignmentId: string, now: number): Promise<ClinicVisitCase> {
  const a = await myDay(db, userId, assignmentId, now);
  const c = await noCaseOn(db, a.id);
  if (c && c.state !== "gone") {
    if (c.state === "accepted") throw new ApiFail("conflict", "This day is already accepted. Write to the admin to change it.");
    const step = await addStep(db, c, "no_case_gone", userId, {}, now);
    if (!step.ok) throw new ApiFail("conflict", CHANGED);
    try {
      await bringBack(db, a, c.before, userId, now);
    } catch (e) {
      await db.from("clinic_opd_events").delete().eq("id", step.rowId);
      throw e;
    }
  }
  return mine(db, userId, a, now);
}

const mine = async (db: Db, userId: string, a: AssignmentRow, now: number): Promise<ClinicVisitCase> => {
  const v = (await myVisitCases(db, userId, a.cohort_id, now)).visits.find((x) => x.assignmentId === a.id);
  if (!v) throw new ApiFail("conflict", CHANGED);
  return v;
};

/* ------------------------------------------------------------ admin */

async function loadClaim(db: Db, who: Staff, assignmentId: string): Promise<{ c: NoCase; a: AssignmentRow }> {
  const c = await noCaseOn(db, assignmentId);
  if (!c) throw new ApiFail("not_found", "That was not found. Reload the list.");
  await requireStaff(db, who, "opd.papers.review", c.cohortId);
  await assertSandbox([c.cohortId]);
  await assertCohortOpen(db, c.cohortId);
  const a = must(await db.from("clinic_opd_assignments").select("*").eq("id", assignmentId).eq("state", "published").maybeSingle(), null as AssignmentRow | null);
  if (!a || a.date !== c.date) throw new ApiFail("conflict", "This OPD day is not in the schedule any more. Reload the list.");
  if (c.state === "gone") throw new ApiFail("conflict", GONE);
  return { c, a };
}

/** The same decisions as for case PDFs. `id`: the OPD day. */
export async function decideNoCase(db: Db, who: Staff, id: string, body: ClinicVisitDecideBody, now: number, notify: Notify = notifyClinic): Promise<ClinicVisitDecideResult> {
  const first = await noCaseOn(db, id);
  return withDaysLock(db, first?.cohortId ?? id, async () => {
    const { c, a } = await loadClaim(db, who, id);
    switch (body.decision) {
      case "accept":
        // The number on the admin's screen. Cases there mean that it showed something else.
        if (body.cases) throw new ApiFail("conflict", GONE);
        return accept(db, who, c, a, body.present === true, now, notify);
      case "take_back":
        return takeBack(db, who, c, a, now, notify);
      case "absent":
        return absent(db, who, c, a, now, notify);
      // There is no file to remove: both ask the student to look at the day again.
      case "send_back":
      case "ask_again":
        return sendBack(db, who, c, a, body.note, now, notify);
    }
  });
}

async function accept(db: Db, who: Staff, c: NoCase, a: AssignmentRow, present: boolean, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  if (c.state === "accepted") return { state: "accepted", message: "Already accepted." };
  const log = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as { absent: boolean } | null);
  if (log && !log.absent) throw new ApiFail("conflict", "This day is already counted. Correct the number on the student's page.");
  // Taken first: a student who takes it back at this moment comes too late, or this does.
  const step = await addStep(db, c, "no_case_accepted", who.id, {}, now);
  if (!step.ok) throw new ApiFail("conflict", GONE);
  let m: Memory | null = null;
  try {
    m = await countDay(db, a, { cases: 0, actor: who.id, present, chosen: true, note: NO_CASE_WORDS.admin }, now);
    must(await db.from("clinic_opd_events").update({ facts: { n: c.n + 1, memory: m } }).eq("id", step.rowId), null);
  } catch (e) {
    if (m) await undoCount(db, a, m, now);
    await db.from("clinic_opd_events").delete().eq("id", step.rowId);
    throw e;
  }
  // An upload that was only begun is not a case of this day.
  await setCount(db, a, 0, who.id, now, []).catch(() => undefined);
  const { kept, word } = presentWords(m);
  await notify({ userIds: [a.user_id], title: "Your OPD day is accepted", text: `${fmtDay(a.date)}: you went and got no case.${kept === "absent" || kept === "no_session" ? "" : " You are marked present."}`, sentBy: who.id, link: "/opd" }).catch(() => 0);
  return { state: "accepted", message: `Accepted with 0 cases.${word}` };
}

async function sendBack(db: Db, who: Staff, c: NoCase, a: AssignmentRow, noteIn: string | undefined, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  const note = noteIn?.trim() ?? "";
  if (!note) throw new ApiFail("bad_request", "Write why, for the student.", { fields: ["note"] });
  if (c.state === "accepted") throw new ApiFail("conflict", "This was already accepted. Take it back first.");
  if (!(await addStep(db, c, "no_case_back", who.id, { note }, now)).ok) throw new ApiFail("conflict", GONE);
  await notify({ userIds: [a.user_id], title: "Your OPD day came back", text: `${fmtDay(a.date)}: ${note.replace(/\s*[\u2013\u2014]\s*/g, ", ").replace(/[.\s]*$/, ".")} Send it again in OPD.`, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
  return { state: "sent_back", message: "Sent back. The student is told why." };
}

/** Undo: a Send back waits again; an Accept gives back exactly what it did to the day. */
async function takeBack(db: Db, who: Staff, c: NoCase, a: AssignmentRow, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  if (c.state === "waiting") throw new ApiFail("conflict", "This is already waiting.");
  const m = c.memory as Memory | null;
  if (c.state === "accepted" && !m) throw new ApiFail("conflict", "This cannot be taken back here. Correct the day on the student's page.");
  const step = await addStep(db, c, "no_case_waiting", who.id, {}, now);
  if (!step.ok) throw new ApiFail("conflict", GONE);
  let message = "Taken back. It is waiting again.";
  if (m) {
    let kept: Awaited<ReturnType<typeof giveBackDays>>;
    try {
      kept = await giveBackDays(db, a.cohort_id, a.user_id, m.days, now);
    } catch (e) {
      await db.from("clinic_opd_events").delete().eq("id", step.rowId);
      throw e;
    }
    const { staying, clean } = await uncountDay(db, a, m, now);
    message = `${staying === null ? "Taken back. It is waiting again." : `The case count was corrected by hand since, so it stays at ${staying}.`}${clean ? " The attendance is undone." : " The attendance was changed by hand since, so it stays."}${keptLine(kept)}`;
  }
  await notify({ userIds: [a.user_id], title: "Your OPD day is waiting again", text: `${fmtDay(a.date)}: you do not have to send it again. The admin will look at it.`, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
  return { state: "waiting", message };
}

/** "Absent" after Accept: taken back, sent back with the reason, and the student is absent. */
async function absent(db: Db, who: Staff, c: NoCase, a: AssignmentRow, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  const quiet: Notify = async () => 0;
  if (c.state === "accepted") await takeBack(db, who, c, a, now, quiet);
  await sendBack(db, who, (await noCaseOn(db, a.id))!, a, NOT_THERE, now, quiet);
  const { row } = await daySession(db, a, who.id);
  if (!row) throw new ApiFail("conflict", "That OPD session was cancelled, so there is no attendance to change.");
  const { bulkMark } = await import("./tracking-admin");
  await bulkMark(db, row.id, { userIds: [a.user_id], action: "absent", overrideLeave: true }, who.id, now);
  await notify({ userIds: [a.user_id], title: "Your OPD day changed", text: `${fmtDay(a.date)}: ${NOT_THERE}`, sentBy: who.id, link: "/opd" }).catch(() => 0);
  return { state: "sent_back", message: "Marked absent." };
}
