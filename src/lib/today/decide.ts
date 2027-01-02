import "server-only";
import { z } from "zod";
import type { TodayDay, TodayDecideBody, TodayDecideResult, TodayUndoResult } from "@/lib/app-api/contract-today";
import { acceptSubmission, askRedo, rejectSubmission } from "@/app/(dashboard)/admin/submissions/actions";
import { reviewFail } from "@/app/api/app/v1/admin/submissions/review-fail";
import { ApiFail } from "@/lib/app-api/respond";
import { isSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { decideDayRequest } from "@/lib/clinic/day-requests";
import type { Db } from "@/lib/clinic/data";
import { reviewPaper, reviewSchema } from "@/lib/clinic/papers/review";
import { fmtDay } from "@/lib/clinic/opd-day-memory";
import { placeByHand } from "@/lib/clinic/place-by-hand";
import { decideRequest, requestDecideSchema } from "@/lib/clinic/requests";
import { placeSchema } from "@/lib/clinic/round-schemas";
import { decideLeaving, leavingDecisionSchema, takeBackLeaving } from "@/lib/clinic/session-leave";
import { bulkMark, undoOpdMarks } from "@/lib/clinic/tracking-admin";
import { decideVisit, visitDecideSchema } from "@/lib/clinic/visit-cases";
import { keepDecision } from "@/lib/course/task-history";
import { decideRequest as decideCourse, decideSchema as courseSchema } from "@/lib/course-end/store";
import { holdDecision, undoHeld, type HoldDeps, type Send } from "@/lib/notify/hold";
import { sendNotifications } from "@/lib/notify/send";
import { notifyClinic } from "@/lib/notify/clinic";
import { NUDGE_TEXTS, sendNudge } from "@/lib/people/nudge";
import { declineDeletionRequest, type RemovalDb } from "@/lib/people/removal";
import { markReview } from "@/lib/prep/written-server";
import { TEST_MODE_REFUSED } from "@/lib/test-mode/rules";
import { adminInTestMode } from "@/lib/test-mode/server";
import { giveSeat, confirmDays, moreDays, undoDayPart, type DayUndo } from "./day-parts";
import { forgetLater } from "./later";
import { putBack, withWayBack, type PutBack } from "./put-back";

/**
 * One door for the cards that tell a student something: the same decisions as the pages of each
 * kind (they are called here, never copied), with the notice held for ten seconds
 * (src/lib/notify/hold.ts). The older doors stay as they are and tell at once.
 */
const day = placeSchema.options[0].shape;
const uuid = z.string().uuid();
const users = z.array(uuid).min(1).max(100);
const place = z.object({ door: z.literal("place"), cohortId: z.string().uuid(), roundId: z.string().uuid(), userId: z.string().uuid(), date: day.date, batch: day.batch, ok: day.ok }).strict();
export const todayDecideSchema = z.discriminatedUnion("door", [
  requestDecideSchema.extend({ door: z.literal("request"), day: z.object({ date: day.date, batch: day.batch }).strict().optional() }),
  visitDecideSchema.omit({ present: true }).extend({ door: z.literal("paper"), paperId: z.string().uuid(), decision: z.enum(["accept", "send_back", "take_back", "ask_again"]) }),
  courseSchema.extend({ door: z.literal("course") }),
  place,
  z.object({ door: z.literal("offline"), paperId: uuid, ...reviewSchema.shape, decision: z.enum(["approve", "changes", "reject"]) }).strict(),
  z.object({ door: z.literal("task"), id: uuid, decision: z.enum(["accept", "redo", "reject"]), note: z.string().trim().max(2000).optional(), marks: z.number().int().min(0).max(1000).nullable().optional() }).strict(),
  z.object({ door: z.literal("written"), id: uuid, ticks: z.array(z.number().int().min(0).max(100)).max(100), comment: z.string().max(2000), sentAt: z.string().max(40).optional() }).strict(),
  z.object({ door: z.literal("keep"), requestId: uuid, note: z.string().trim().min(1).max(500) }).strict(),
  z.object({ door: z.literal("leaving"), sessionId: uuid, ...leavingDecisionSchema.shape }).strict(),
  z.object({ door: z.literal("absent"), sessionId: uuid, userIds: users, note: z.string().trim().max(200).optional() }).strict(),
  z.object({ door: z.literal("remind"), sessionId: uuid, userIds: users }).strict(),
  z.object({ door: z.literal("seat"), cohortId: uuid, date: day.date, batch: day.batch, userId: uuid, instead: day.date.optional(), others: users.max(20).optional(), swaps: z.record(uuid, day.date).optional() }).strict(),
  z.object({ door: z.literal("cancelled"), cohortId: uuid, sessionId: uuid, picks: z.array(z.object({ userId: uuid, date: day.date, batch: day.batch }).strict()).min(1).max(40) }).strict(),
  z.object({ door: z.literal("moreDays"), assignmentId: uuid, days: z.number().int().min(1).max(14) }).strict(),
]);
export const todayUndoSchema = z.object({ id: z.string().uuid() }).strict();

function keyOf(b: TodayDecideBody): string {
  switch (b.door) {
    case "request":
      return `${b.source}:${b.id}`;
    case "paper":
    case "offline":
      return `paper:${b.paperId}`;
    case "course":
    case "task":
    case "written":
      return `${b.door}:${b.id}`;
    case "place":
      return `needsDay:${b.cohortId}:${b.userId}`;
    case "keep":
      return `deletion:${b.requestId}`;
    case "leaving":
      return `leaving:${b.sessionId}:${b.userId}`;
    case "absent":
    case "remind":
      return `opdDay:${b.sessionId}`;
    case "seat":
      return `freeSeat:${b.cohortId}:${b.date}:${b.batch}`;
    case "cancelled":
      return `cancelled:${b.sessionId}`;
    case "moreDays":
      return `moreDays:${b.assignmentId}`;
  }
}

/** What is kept with a hold: how to take it back. */
type Undo = Extract<TodayDecideBody, { door: "request" | "paper" | "course" }> | { door: "rows"; back: PutBack } | { door: "leaving"; sessionId: string; userId: string } | { door: "marks"; sessionId: string; undoId: string } | { door: "nothing" } | DayUndo | { door: "place"; roundId: string; steps: z.infer<typeof placeSchema>[] };
type Did = { message: string; stillOwed: string[]; undo: Undo | null };
/** Some doors work in test mode for the clinic only, as their own pages. */
async function noTest(me: Profile): Promise<void> {
  if (await adminInTestMode(me)) throw new ApiFail("forbidden", TEST_MODE_REFUSED);
}

const only = (me: Profile) => {
  if (!isSuperAdmin(me)) throw new ApiFail("forbidden");
};

async function takeBack(db: Db, me: Profile, undo: Exclude<Undo, { door: "place" }>, now: number): Promise<string> {
  switch (undo.door) {
    case "rows":
      await putBack(db, undo.back);
      // The history of a hand-in says that the decision was undone.
      if (undo.back.table === "submissions") for (const r of undo.back.rows) await keepDecision(db, { submissionId: String(r.id), decision: "taken_back", by: me.id });
      return "Taken back. It is waiting again.";
    case "leaving":
      await takeBackLeaving(db, undo.sessionId, undo.userId, me.id, now);
      return "Taken back. It is waiting again.";
    case "marks":
      await undoOpdMarks(db, undo.sessionId, undo.undoId, me.id, now);
      return "Taken back. Nobody is marked.";
    case "nothing":
      return "Not sent.";
    case "day":
      return undoDayPart(db, undo, me.id, now);
    default:
      return (await run(db, me, undo, now)).message;
  }
}

async function run(db: Db, me: Profile, b: TodayDecideBody, now: number): Promise<Did> {
  switch (b.door) {
    case "request": {
      only(me);
      const { door, day: to, ...body } = b;
      const undo: Undo = { door, source: b.source, id: b.id, decision: "take_back" };
      // A day he picked goes through the day change's own decision: the one door of the Requests page cannot carry it.
      if (b.source === "change" && b.decision === "approve" && to) {
        const r = await decideDayRequest(db, b.id, { decision: "approve", ...(b.note ? { note: b.note } : {}), apply: { toDate: to.date, toBatch: to.batch, ...(b.partners ? { partners: b.partners } : {}) } }, me.id, now);
        return { message: `Accepted.${r.told ? ` ${r.told}` : ""}`, stillOwed: r.needsDay ?? [], undo };
      }
      const r = await decideRequest(db, body, me.id, now);
      return { message: r.message, stillOwed: r.giveDay?.dates ?? [], undo };
    }
    case "paper": {
      const { door, paperId, ...body } = b;
      if (b.decision !== "ask_again") return { message: (await decideVisit(db, me, paperId, body, now)).message, stillOwed: [], undo: { door, paperId, decision: "take_back" } };
      const p = (await db.from("clinic_case_papers").select("user_id, cohort_id").eq("id", paperId).maybeSingle()) as { data: { user_id: string; cohort_id: string } | null };
      if (!p.data) throw new ApiFail("not_found", "That PDF was not found. Reload the list.");
      const x = await withWayBack(db, "clinic_case_papers", { user_id: p.data.user_id, cohort_id: p.data.cohort_id }, () => decideVisit(db, me, paperId, body, now));
      // An accepted day lost its cases and attendance with it: no exact way back.
      const accepted = x.back.rows.some((r) => r.was.status === "approved");
      return { message: x.result.message, stillOwed: [], undo: accepted ? null : { door: "rows", back: x.back } };
    }
    case "course": {
      only(me);
      await noTest(me);
      const { door, ...body } = b;
      const r = await decideCourse(db, body, { id: me.id, email: me.email }, now);
      return { message: r.message, stillOwed: [], undo: { door, id: b.id, decision: "take_back" } };
    }
    case "place": {
      only(me);
      const r = await placeByHand(db, b.roundId, { action: "add", userIds: [b.userId], date: b.date, batch: b.batch, ...(b.ok ? { ok: b.ok } : {}) }, me.id, now);
      return { message: r.told, stillOwed: [], undo: { door: "place", roundId: b.roundId, steps: r.undo } };
    }
    case "offline": {
      const { door: _d, paperId, ...body } = b;
      void _d;
      const p = (await db.from("clinic_case_papers").select("case_id").eq("id", paperId).maybeSingle()) as { data: { case_id: string } | null };
      const rec = p.data ? ((await db.from("clinic_case_records").select("source").eq("id", p.data.case_id).maybeSingle()) as { data: { source: string } | null }) : null;
      if (!rec?.data) throw new ApiFail("not_found", "That paper was not found.");
      // The papers of an OPD day also count cases and attendance: they have their own door.
      if (rec.data.source === "opd") throw new ApiFail("bad_request", "These papers are of an OPD day. Load again.");
      const x = await withWayBack(db, "clinic_case_papers", { id: paperId }, () => reviewPaper(db, me, paperId, body, now));
      return { message: b.decision === "approve" ? "Accepted. The student is told." : "Sent back. The student is told why.", stillOwed: [], undo: { door: "rows", back: x.back } };
    }
    case "task": {
      only(me);
      await noTest(me);
      const x = await withWayBack(db, "submissions", { id: b.id }, async () => {
        const r = b.decision === "accept" ? await acceptSubmission(b.id, { marks: b.marks ?? null, feedback: b.note ?? null }) : b.decision === "redo" ? await askRedo(b.id, b.note ?? "") : await rejectSubmission(b.id, b.note ?? "");
        if (r.error) throw reviewFail(r.error);
      });
      return { message: b.decision === "accept" ? "Accepted. The student is told." : b.decision === "redo" ? "Asked to do it again. The student is told why." : "Not accepted. The student is told why.", stillOwed: [], undo: { door: "rows", back: x.back } };
    }
    case "written": {
      only(me);
      await noTest(me);
      const x = await withWayBack(db, "answer_reviews", { id: b.id }, async () => {
        const r = await markReview(b.id, me.id, b.ticks, b.comment, b.sentAt);
        if (r.error) throw new ApiFail("conflict", r.error);
      });
      return { message: "Marks sent. The student is told.", stillOwed: [], undo: { door: "rows", back: x.back } };
    }
    case "keep": {
      only(me);
      await noTest(me);
      const x = await withWayBack(db, "app_deletion_requests", { id: b.requestId }, async () => {
        // The notice below tells the student, so the usual one stays quiet.
        const r = await declineDeletionRequest(db as unknown as RemovalDb, { id: me.id, role: me.role, email: me.email }, b.requestId, { now: new Date(now), tell: async () => true });
        if (r.error) throw new ApiFail(/not be found/.test(r.error) ? "not_found" : "conflict", r.error);
      });
      const userId = String(x.before[0]!.user_id);
      await sendNotifications({ userIds: [userId], title: "Your account stays", html: `<p>We did not delete your account. ${plain(b.note)}</p><p>You can ask again at any time.</p>`, type: "message", sentBy: me.id, alsoEmail: true }).catch(() => undefined);
      return { message: "The account stays. The student gets your reason.", stillOwed: [], undo: { door: "rows", back: x.back } };
    }
    case "leaving": {
      only(me);
      const { door, sessionId, ...body } = b;
      return { message: (await decideLeaving(db, sessionId, body, me.id, now)).message, stillOwed: [], undo: { door, sessionId, userId: b.userId } };
    }
    case "absent": {
      only(me);
      const r = await bulkMark(db, b.sessionId, { userIds: b.userIds, action: "absent", ...(b.note ? { note: b.note } : {}) }, me.id, now);
      if (!r.changed || !r.undoId) throw new ApiFail("conflict", "Nobody was marked. Load again.");
      const s = r.live.session;
      const marked = r.live.rows.filter((x) => b.userIds.includes(x.userId) && x.markedAbsent).map((x) => x.userId);
      await notifyClinic({ userIds: marked, title: "You are marked absent", text: `OPD on ${fmtDay(s.date)}: you are marked absent, because no cases came.${b.note ? ` ${b.note}` : ""} If you came, write to us.`, sentBy: me.id, link: "/opd" }).catch(() => 0);
      return { message: `${marked.length} marked absent.`, stillOwed: [], undo: { door: "marks", sessionId: b.sessionId, undoId: r.undoId } };
    }
    case "remind": {
      only(me);
      await noTest(me);
      return { message: (await sendNudge(me.id, { kind: "pdf", userIds: b.userIds, ...NUDGE_TEXTS.pdf, alsoEmail: false }, now)).message, stillOwed: [], undo: { door: "nothing" } };
    }
    case "seat":
      only(me);
      return { ...(await giveSeat(db, b, me.id, now)), stillOwed: [] };
    case "cancelled":
      only(me);
      return { ...(await confirmDays(db, b, me.id, now)), stillOwed: [] };
    case "moreDays":
      only(me);
      return { ...(await moreDays(db, b, me.id, now)), stillOwed: [] };
  }
}

const plain = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/** Whose card it is. */
async function studentOf(db: Db, b: TodayDecideBody): Promise<string | null> {
  if ("userId" in b) return b.userId;
  if (b.door === "absent" || b.door === "remind" || b.door === "cancelled") return null;
  const [table, id] =
    b.door === "paper" || b.door === "offline"
      ? ["clinic_case_papers", b.paperId]
      : b.door === "keep"
        ? ["app_deletion_requests", b.requestId]
        : b.door === "moreDays"
          ? ["clinic_opd_assignments", b.assignmentId]
          : [b.door === "course" ? "course_requests" : b.door === "task" ? "submissions" : b.door === "written" ? "answer_reviews" : { leave: "clinic_leave_requests", range: "clinic_opd_away_ranges", change: "clinic_day_requests", online: "clinic_online_requests" }[b.source], b.id];
  const of = async (t: string) => ((await db.from(t).select("user_id").eq("id", id).maybeSingle()) as { data: { user_id: string } | null }).data?.user_id ?? null;
  // "I got no case" stands under its OPD day.
  return (await of(table!)) ?? (b.door === "paper" ? of("clinic_opd_assignments") : null);
}

/** Their OPD days now. Null when they cannot be read: the answer then names no new day. */
async function daysOf(db: Db, userId: string): Promise<TodayDay[] | null> {
  const r = (await db.from("clinic_opd_assignments").select("date, batch").eq("user_id", userId).eq("state", "published").order("date")) as { data: TodayDay[] | null; error: unknown };
  return r.error ? null : (r.data ?? []).map((x) => ({ date: x.date, batch: x.batch }));
}

const movesDays = (b: TodayDecideBody) => b.door === "place" || b.door === "seat" || (b.door === "request" && b.source !== "online");

export async function decideToday(db: Db, me: Profile, b: TodayDecideBody, now: number, deps: HoldDeps = {}): Promise<TodayDecideResult> {
  const key = keyOf(b);
  const userId = await studentOf(db, b);
  const before = userId && movesDays(b) ? await daysOf(db, userId) : null;
  const work = () => run(db, me, b, now);
  // A take back is told at once.
  const holds = !("decision" in b && b.decision === "take_back");
  const { result, hold } = holds ? await holdDecision(db, { adminId: me.id, itemKey: key, userId: () => userId, undo: (r) => r.undo }, work, now, deps) : { result: await work(), hold: null };
  await forgetLater(db, key);
  const after = before && userId ? await daysOf(db, userId) : null;
  const had = new Set((before ?? []).map((d) => `${d.date}|${d.batch}`));
  return { key, message: result.message, undo: hold, newDays: (after ?? []).filter((d) => !had.has(`${d.date}|${d.batch}`)), stillOwed: result.stillOwed };
}

/** Undo within the ten seconds. */
export async function undoToday(db: Db, me: Profile, id: string, now: number, send?: Send): Promise<TodayUndoResult> {
  const r = await undoHeld(
    db,
    me.id,
    id,
    async (kept) => {
      const undo = kept as Undo | null;
      if (!undo) throw new ApiFail("conflict", "This cannot be taken back.");
      if (undo.door === "place") {
        let told = "";
        for (const s of undo.steps) told = (await placeByHand(db, undo.roundId, placeSchema.parse(s), me.id, now)).told;
        return { result: told, everyone: true };
      }
      // A day change puts back everyone it moved. A leave or paper puts back this student only.
      const alone = undo.door === "paper" || (undo.door === "request" && undo.source !== "change");
      return { result: await takeBack(db, me, undo, now), everyone: !alone };
    },
    send,
  );
  return { key: r.itemKey, message: r.result };
}
