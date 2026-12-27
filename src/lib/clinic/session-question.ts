import "server-only";
import { z } from "zod";
import type { AdminSessionQuestion, MySessionAnswerBody, MySessionQuestion, OpenSessionQuestion } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { findPatientDetails, patientDetailsMessage } from "@/lib/privacy/patient-details";
import { stripMarkup } from "@/lib/sanitize";
import { assertSandbox, chunk, must, namesOf, type Db } from "./data";
import { needDay, notReady, softDay, type DayRes } from "./day-settings";
import { isOpdKind } from "./scannable";
import { addDays, instant, localDate } from "./time";
import { toSession } from "./timetable";
import { sessionTimes, trackingOf } from "./tracking";
import type { AttendanceRow, SessionRow } from "./types";

/**
 * One question after a class or discussion (owner, 26 Dec 2026). He writes it,
 * the students who were in answer in their own words, and only he reads the
 * answers. No right or wrong, no points, and nothing here touches attendance.
 * Open for a student from the moment they left or he ended the session, until
 * noon of the next day. When nothing was written he is asked once.
 */
const ANSWER_MAX = 600;
const CLOSES = "12:00";
export const questionSchema = z.object({ question: z.string().trim().min(3).max(300).nullable() }).strict();
const clientId = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);
export const answerSchema = z.union([z.object({ clientId, answer: z.string().trim().min(1).max(ANSWER_MAX) }).strict(), z.object({ clientId, skip: z.literal(true) }).strict()]);

type Question = { session_id: string; question: string | null; updated_at: string };
type Answer = { session_id: string; user_id: string; answer: string | null; skipped: boolean; client_id: string; answered_at: string };

const iso = (ms: number) => new Date(ms).toISOString();
const sessionOf = async (db: Db, id: string) => must((await db.from("clinic_sessions").select("*").eq("id", id).maybeSingle()) as DayRes<SessionRow>, null as SessionRow | null);
const untilOf = (s: SessionRow) => instant(addDays(s.date, 1), CLOSES);
/** He ended it, or it is long over. */
const overAt = (s: SessionRow): number => {
  const ended = trackingOf(s).endedAt;
  return ended ? Date.parse(ended) : sessionTimes(toSession(s)).closesAt;
};
const opens = (s: SessionRow, a: Pick<AttendanceRow, "out_at">): number => Math.min(overAt(s), a.out_at ? Date.parse(a.out_at) : Infinity);

/* ------------------------------------------------------------- student */

async function mine(db: Db, userId: string, sessionId: string): Promise<{ s: SessionRow; att: AttendanceRow | null }> {
  const [s, member, att] = await Promise.all([
    sessionOf(db, sessionId),
    db.from("cohort_members").select("cohort_id").eq("user_id", userId) as PromiseLike<DayRes<{ cohort_id: string }[]>>,
    db.from("clinic_attendance").select("*").eq("session_id", sessionId).eq("user_id", userId).maybeSingle() as PromiseLike<DayRes<AttendanceRow>>,
  ]);
  const of = new Set(must(member, []).map((m) => m.cohort_id));
  if (!s || !s.cohort_ids.some((c) => of.has(c))) throw new ApiFail("not_found", "That session was not found.");
  return { s, att: must(att, null as AttendanceRow | null) };
}

/** GET /clinic/sessions/:id/question */
export async function mySessionQuestion(db: Db, userId: string, sessionId: string, now: number): Promise<MySessionQuestion> {
  const { s, att } = await mine(db, userId, sessionId);
  const none: MySessionQuestion = { v: 1, ready: true, sessionId, title: s.title, question: null, until: null, canAnswer: false, answer: null, skipped: false };
  const q = (await db.from("clinic_session_questions").select("*").eq("session_id", sessionId).maybeSingle()) as DayRes<Question>;
  if (softDay(q, { session_id: "", question: null, updated_at: "" }) === null) return { ...none, ready: false };
  if (!q.data?.question || s.status === "cancelled" || !att?.in_at || now < opens(s, att)) return none;
  const a = needDay((await db.from("clinic_session_answers").select("*").eq("session_id", sessionId).eq("user_id", userId).maybeSingle()) as DayRes<Answer>, null as Answer | null);
  return { ...none, question: q.data.question, until: iso(untilOf(s)), canAnswer: now < untilOf(s), answer: a?.answer ?? null, skipped: a?.skipped ?? false };
}

/** POST /clinic/sessions/:id/question. Safe to send again; can be changed until noon of the next day. */
export async function answerSessionQuestion(db: Db, userId: string, sessionId: string, b: MySessionAnswerBody, now: number): Promise<MySessionQuestion> {
  const v = await mySessionQuestion(db, userId, sessionId, now);
  if (!v.ready) throw notReady();
  const had = must((await db.from("clinic_session_answers").select("*").eq("session_id", sessionId).eq("user_id", userId).maybeSingle()) as DayRes<Answer>, null as Answer | null);
  if (had?.client_id === b.clientId) return v;
  if (!v.question) throw new ApiFail("conflict", "There is no question for you here.");
  if (!v.canAnswer) throw new ApiFail("conflict", "This question is closed.", { reason: "too_late" });
  const answer = "answer" in b ? stripMarkup(b.answer).trim() : null;
  if (answer === "") throw new ApiFail("bad_request", "Write your answer.", { fields: ["answer"] });
  const patient = patientDetailsMessage(findPatientDetails(answer));
  if (patient) throw new ApiFail("bad_request", patient, { fields: ["answer"] });
  // A skip that waited on the phone never takes an answer away.
  if (answer === null && had?.answer) return v;
  needDay((await db.from("clinic_session_answers").upsert({ session_id: sessionId, user_id: userId, answer, skipped: answer === null, client_id: b.clientId, answered_at: iso(now) }, { onConflict: "session_id,user_id" })) as DayRes<null>, null);
  return mySessionQuestion(db, userId, sessionId, now);
}

/** GET /clinic/question: the newest question I was not asked yet. */
export async function openQuestion(db: Db, userId: string, now: number): Promise<OpenSessionQuestion> {
  const none: OpenSessionQuestion = { v: 1, open: null };
  const today = localDate(now);
  const rows = must((await db.from("clinic_sessions").select("*").in("date", [addDays(today, -1), today])) as DayRes<SessionRow[]>, []).filter((s) => s.status !== "cancelled" && !isOpdKind(s.kind) && now < untilOf(s));
  if (!rows.length) return none;
  const qs = softDay((await db.from("clinic_session_questions").select("session_id, question").in("session_id", rows.map((s) => s.id)).not("question", "is", null)) as DayRes<{ session_id: string }[]>, []);
  const list = rows.filter((s) => qs?.some((q) => q.session_id === s.id)).sort((a, b) => overAt(b) - overAt(a));
  for (const s of list) {
    // Someone of another batch: not theirs.
    const v = await mySessionQuestion(db, userId, s.id, now).catch((e: unknown) => {
      if (e instanceof ApiFail && e.code === "not_found") return null;
      throw e;
    });
    if (v?.question && v.canAnswer && !v.answer && !v.skipped) return { v: 1, open: { sessionId: s.id, title: v.title, question: v.question, until: v.until! } };
  }
  return none;
}

/* --------------------------------------------------------------- admin */

const present = async (db: Db, sessionId: string) => must((await db.from("clinic_attendance").select("*").eq("session_id", sessionId).not("in_at", "is", null)) as DayRes<AttendanceRow[]>, []);

async function classOf(db: Db, sessionId: string): Promise<SessionRow> {
  const s = await sessionOf(db, sessionId);
  if (!s) throw new ApiFail("not_found", "That session was not found.");
  if (isOpdKind(s.kind)) throw new ApiFail("conflict", "An OPD has no question. Students write a reflection for each case.");
  return s;
}

/** GET /clinic/admin/sessions/:id/question */
export async function adminSessionQuestion(db: Db, sessionId: string, canWrite: boolean, now: number): Promise<AdminSessionQuestion> {
  const s = await classOf(db, sessionId);
  const none: AdminSessionQuestion = { v: 1, ready: false, canWrite, sessionId, question: null, askNow: false, canChange: false, present: 0, skipped: 0, answers: [] };
  const [q, a, here] = await Promise.all([
    db.from("clinic_session_questions").select("*").eq("session_id", sessionId).maybeSingle() as PromiseLike<DayRes<Question>>,
    db.from("clinic_session_answers").select("*").eq("session_id", sessionId).order("answered_at") as PromiseLike<DayRes<Answer[]>>,
    present(db, sessionId),
  ]);
  const answers = softDay(a, []);
  if (!answers || softDay(q, { session_id: "", question: null, updated_at: "" }) === null) return none;
  const said = answers.filter((x) => x.answer);
  const names = await namesOf(db, said.map((x) => x.user_id));
  const open = s.status !== "cancelled" && now < untilOf(s);
  return {
    ...none,
    ready: true,
    question: q.data?.question ?? null,
    askNow: canWrite && open && !q.data && here.length > 0 && now >= overAt(s),
    canChange: canWrite && open && !answers.length,
    present: here.length,
    skipped: answers.filter((x) => x.skipped).length,
    answers: said.map((x) => ({ userId: x.user_id, name: names.get(x.user_id)?.name ?? null, roll: names.get(x.user_id)?.roll ?? null, answer: x.answer!, at: iso(Date.parse(x.answered_at)) })),
  };
}

type Send = typeof sendNotifications;

/** PUT /clinic/admin/sessions/:id/question. Written after the end: the students are asked at once. */
export async function writeSessionQuestion(db: Db, sessionId: string, question: string | null, actor: string, now: number, send: Send = sendNotifications): Promise<AdminSessionQuestion> {
  const s = await classOf(db, sessionId);
  await assertSandbox(s.cohort_ids);
  const v = await adminSessionQuestion(db, sessionId, true, now);
  if (!v.ready) throw notReady();
  const words = question === null ? null : stripMarkup(question).trim();
  if (words !== null && words.length < 3) throw new ApiFail("bad_request", "Write the question.", { fields: ["question"] });
  if (words === v.question && words !== null) return v;
  if (!v.canChange) throw new ApiFail("conflict", v.answers.length || v.skipped ? "Students have already answered, so the question stays." : "It is too late for a question on this session.");
  needDay((await db.from("clinic_session_questions").upsert({ session_id: sessionId, question: words, written_by: actor, updated_at: iso(now) }, { onConflict: "session_id" })) as DayRes<null>, null);
  if (words) await sendQuestion(db, sessionId, now, send);
  return adminSessionQuestion(db, sessionId, true, now);
}

const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/** Asks everyone who was in, once each, when the session is over. Quiet when there is nothing to ask. Never throws. */
export async function sendQuestion(db: Db, sessionId: string, now: number, send: Send = sendNotifications): Promise<number> {
  try {
    const s = await sessionOf(db, sessionId);
    if (!s || s.status === "cancelled" || isOpdKind(s.kind) || now < overAt(s) || now >= untilOf(s)) return 0;
    const q = softDay((await db.from("clinic_session_questions").select("*").eq("session_id", sessionId).maybeSingle()) as DayRes<Question>, null as Question | null);
    if (!q?.question) return 0;
    const done = new Set(must((await db.from("clinic_session_answers").select("user_id").eq("session_id", sessionId)) as DayRes<{ user_id: string }[]>, []).map((a) => a.user_id));
    const userIds = (await present(db, sessionId)).map((a) => a.user_id).filter((u) => !done.has(u));
    if (!userIds.length) return 0;
    const r = await send({ userIds, title: `One question about ${s.title}`, html: `<p>${esc(q.question)}</p><p>Open VIBHA to answer.</p>`, sentBy: null, batchId: batchIdFor(`session-question:${sessionId}`) });
    return r.created;
  } catch (e) {
    console.warn("session question not sent:", e instanceof Error ? e.message : e);
    return 0;
  }
}

/** The clock: sessions of today and yesterday that are over and have a question. */
export async function sendDueQuestions(db: Db, now: number, send: Send = sendNotifications): Promise<{ sessions: number; sent: number }> {
  const today = localDate(now);
  const rows = must((await db.from("clinic_sessions").select("*").in("date", [addDays(today, -1), today])) as DayRes<SessionRow[]>, []).filter((s) => s.status === "scheduled" && !isOpdKind(s.kind) && now >= overAt(s) && now < untilOf(s));
  let sent = 0;
  let sessions = 0;
  for (const ids of chunk(rows.map((s) => s.id))) {
    const qs = softDay((await db.from("clinic_session_questions").select("session_id").in("session_id", ids).not("question", "is", null)) as DayRes<{ session_id: string }[]>, []) ?? [];
    for (const q of qs) {
      sessions++;
      sent += await sendQuestion(db, q.session_id, now, send);
    }
  }
  return { sessions, sent };
}
