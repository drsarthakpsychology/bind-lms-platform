import "server-only";
import { z } from "zod";
import type { TodayDay, TodayDecideBody, TodayDecideResult, TodayUndoResult } from "@/lib/app-api/contract-today";
import { ApiFail } from "@/lib/app-api/respond";
import { isSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { decideDayRequest } from "@/lib/clinic/day-requests";
import type { Db } from "@/lib/clinic/data";
import { placeByHand } from "@/lib/clinic/place-by-hand";
import { decideRequest, requestDecideSchema } from "@/lib/clinic/requests";
import { placeSchema } from "@/lib/clinic/round-schemas";
import { decideVisit, visitDecideSchema } from "@/lib/clinic/visit-cases";
import { decideRequest as decideCourse, decideSchema as courseSchema } from "@/lib/course-end/store";
import { holdDecision, undoHeld, type HoldDeps, type Send } from "@/lib/notify/hold";
import { TEST_MODE_REFUSED } from "@/lib/test-mode/rules";
import { adminInTestMode } from "@/lib/test-mode/server";
import { forgetLater } from "./later";

/**
 * One door for the cards that tell a student something: the same decisions as the pages of each
 * kind (they are called here, never copied), with the notice held for ten seconds
 * (src/lib/notify/hold.ts). The older doors stay as they are and tell at once.
 */
const day = placeSchema.options[0].shape;
const place = z.object({ door: z.literal("place"), cohortId: z.string().uuid(), roundId: z.string().uuid(), userId: z.string().uuid(), date: day.date, batch: day.batch, ok: day.ok }).strict();
export const todayDecideSchema = z.discriminatedUnion("door", [
  requestDecideSchema.extend({ door: z.literal("request"), day: z.object({ date: day.date, batch: day.batch }).strict().optional() }),
  visitDecideSchema.omit({ present: true }).extend({ door: z.literal("paper"), paperId: z.string().uuid(), decision: z.enum(["accept", "send_back", "take_back", "ask_again"]) }),
  courseSchema.extend({ door: z.literal("course") }),
  place,
]);
export const todayUndoSchema = z.object({ id: z.string().uuid() }).strict();

const keyOf = (b: TodayDecideBody): string => (b.door === "request" ? `${b.source}:${b.id}` : b.door === "paper" ? `paper:${b.paperId}` : b.door === "course" ? `course:${b.id}` : `needsDay:${b.cohortId}:${b.userId}`);

/** What is kept with a hold: how to take it back. */
type Undo = Exclude<TodayDecideBody, { door: "place" }> | { door: "place"; roundId: string; steps: z.infer<typeof placeSchema>[] };
type Did = { message: string; stillOwed: string[]; undo: Undo | null };

const only = (me: Profile) => {
  if (!isSuperAdmin(me)) throw new ApiFail("forbidden");
};

async function run(db: Db, me: Profile, b: TodayDecideBody, now: number): Promise<Did> {
  switch (b.door) {
    case "request": {
      only(me);
      const { door, day: to, ...body } = b;
      const undo: Undo = { door, source: b.source, id: b.id, decision: "take_back" };
      // A day he picked goes through the day change's own decision: the one door of the Requests page cannot carry it.
      if (b.source === "change" && b.decision === "approve" && to) {
        const r = await decideDayRequest(db, b.id, { decision: "approve", ...(b.note ? { note: b.note } : {}), apply: { toDate: to.date, toBatch: to.batch, ...(b.partners ? { partners: b.partners } : {}) } }, me.id, now);
        return { message: `Approved.${r.told ? ` ${r.told}` : ""}`, stillOwed: r.needsDay ?? [], undo };
      }
      const r = await decideRequest(db, body, me.id, now);
      return { message: r.message, stillOwed: r.giveDay?.dates ?? [], undo };
    }
    case "paper": {
      const { door, paperId, ...body } = b;
      const r = await decideVisit(db, me, paperId, body, now);
      // Asking again takes the PDFs away, and that has no way back.
      return { message: r.message, stillOwed: [], undo: b.decision === "ask_again" ? null : { door, paperId, decision: "take_back" } };
    }
    case "course": {
      only(me);
      // This door works in test mode for the clinic only, as its own page.
      if (await adminInTestMode(me)) throw new ApiFail("forbidden", TEST_MODE_REFUSED);
      const { door, ...body } = b;
      const r = await decideCourse(db, body, { id: me.id, email: me.email }, now);
      return { message: r.message, stillOwed: [], undo: { door, id: b.id, decision: "take_back" } };
    }
    case "place": {
      only(me);
      const r = await placeByHand(db, b.roundId, { action: "add", userIds: [b.userId], date: b.date, batch: b.batch, ...(b.ok ? { ok: b.ok } : {}) }, me.id, now);
      return { message: r.told, stillOwed: [], undo: { door: "place", roundId: b.roundId, steps: r.undo } };
    }
  }
}

/** Whose card it is. */
async function studentOf(db: Db, b: TodayDecideBody): Promise<string | null> {
  if (b.door === "place") return b.userId;
  const table = b.door === "paper" ? "clinic_case_papers" : b.door === "course" ? "course_requests" : { leave: "clinic_leave_requests", range: "clinic_opd_away_ranges", change: "clinic_day_requests", online: "clinic_online_requests" }[b.source];
  const r = (await db.from(table).select("user_id").eq("id", b.door === "paper" ? b.paperId : b.id).maybeSingle()) as { data: { user_id: string } | null };
  return r.data?.user_id ?? null;
}

/** Their OPD days now. Null when they cannot be read: the answer then names no new day. */
async function daysOf(db: Db, userId: string): Promise<TodayDay[] | null> {
  const r = (await db.from("clinic_opd_assignments").select("date, batch").eq("user_id", userId).eq("state", "published").order("date")) as { data: TodayDay[] | null; error: unknown };
  return r.error ? null : (r.data ?? []).map((x) => ({ date: x.date, batch: x.batch }));
}

const movesDays = (b: TodayDecideBody) => b.door === "place" || (b.door === "request" && b.source !== "online");

export async function decideToday(db: Db, me: Profile, b: TodayDecideBody, now: number, deps: HoldDeps = {}): Promise<TodayDecideResult> {
  const key = keyOf(b);
  const userId = await studentOf(db, b);
  const before = userId && movesDays(b) ? await daysOf(db, userId) : null;
  const work = () => run(db, me, b, now);
  // A take back is told at once, and what cannot be undone has nothing to wait for.
  const holds = b.door === "place" || (b.decision !== "take_back" && b.decision !== "ask_again");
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
      return { result: (await run(db, me, undo, now)).message, everyone: undo.door === "request" && undo.source === "change" };
    },
    send,
  );
  return { key: r.itemKey, message: r.result };
}
