import { createHash } from "node:crypto";
import { z } from "zod";
import { once } from "@/lib/idempotency";
import { SAVE_KINDS } from "@/lib/save/outbox";
import { learnEventsSchema, storeLearnEvents } from "@/lib/learn/events-store";
import { saveLecturePosition } from "@/lib/course/save-place";
import { markLessonComplete } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { saveLearnState } from "@/app/(dashboard)/study/actions";
import { answerPractice } from "@/app/(dashboard)/study/map/actions";
import { bankItem } from "@/lib/learn/model/topics";
import { recordMyAnswers } from "@/lib/history/actions";
import { isHistoryTool, isServerMarked } from "@/lib/history/order";
import { readTry } from "@/lib/prep/written";
import { saveTry } from "@/lib/prep/written-server";
import type { LearnState } from "@/lib/learn/engine";

/**
 * Applies a batch of queued saves for the signed-in caller. One function for
 * both doors: the website's POST /api/save (browser outbox) and the mobile
 * app's POST /api/app/v1/save. Each save answers "ok" (stored), "retry" (keep
 * it and send again) or "drop" (it can never be stored).
 */

export const MAX_SAVE_BYTES = 256 * 1024;

const uuid = z.string().uuid();
const seconds = z.number().finite().min(0).max(24 * 60 * 60);
const payloads = {
  progress: z.object({ lessonId: uuid, watched: seconds, duration: seconds, /** Where to reopen, when they went back since `watched` (the app). */ place: seconds.optional().catch(undefined), /** How long ago it was made (ms); older app builds send none. */ age: z.number().finite().min(0).optional().catch(undefined) }),
  complete: z.object({ lessonId: uuid }),
  learn: z.object({ state: z.record(z.string(), z.unknown()) }),
  history: z.object({ tool: z.string().min(1).max(40), answers: z.array(z.object({ item: z.string().min(1).max(200), correct: z.boolean().nullable(), pick: z.number().int().min(0).max(19).nullable().optional() })).max(100) }),
  events: learnEventsSchema,
  // One answer from a study map practice round (the website's answerPractice).
  practice: z.object({ item: z.string().min(1).max(20), choice: z.union([z.number().int().min(0).max(10), z.boolean(), z.literal("skip")]), ms: z.number().int().min(0).max(3_600_000).optional() }),
  // One try at a long or short answer (src/lib/prep/written.ts); joined with the stored copy, never overwriting it.
  written: z.object({ try: z.record(z.string(), z.unknown()) }),
} as const;

export const saveItemsSchema = z.array(z.object({ id: z.string().min(1).max(80), kind: z.enum(SAVE_KINDS), payload: z.unknown() })).max(25);

export type SaveItemInput = z.infer<typeof saveItemsSchema>[number];
export type SaveStatus = "ok" | "retry" | "drop";
export type SaveItemResult = { id: string; status: SaveStatus; data?: Record<string, unknown> };

type Status = SaveStatus;
type Result = SaveItemResult;

const fromAction = (r: { ok: boolean; retry?: boolean }): Status => (r.ok ? "ok" : r.retry === false ? "drop" : "retry");

class NotKept extends Error {}
/**
 * A history save whose answer was lost comes again with the same id, and must not count as seen twice. The key is the
 * id with what it holds: a waiting save can take in newer answers under its old id, and those must never be lost.
 */
async function historyOnce(userId: string, id: string, p: z.infer<typeof payloads.history>): Promise<{ ok: boolean }> {
  const key = createHash("sha256").update(JSON.stringify([id, p])).digest("hex");
  try {
    return await once({ key, userId, scope: "save-history" }, async () => {
      const r = await recordMyAnswers(p.tool, p.answers);
      // Not stored: the key is freed, so the next try writes.
      if (!r.ok) throw new NotKept();
      return { ok: true };
    });
  } catch (e) {
    if (e instanceof NotKept) return { ok: false };
    throw e;
  }
}

export async function applySaves(profile: { id: string; role: string }, items: readonly SaveItemInput[]): Promise<SaveItemResult[]> {
  const learner = profile.role === "student" || profile.role === "alumni";
  const results: Result[] = [];
  // One at a time, in the order they were made (no two writes race for one row).
  for (const item of items) {
    const parsed = payloads[item.kind].safeParse(item.payload);
    if (!parsed.success) {
      results.push({ id: item.id, status: "drop" });
      continue;
    }
    try {
      switch (item.kind) {
        case "progress": {
          const p = parsed.data as z.infer<typeof payloads.progress>;
          const r = await saveLecturePosition(profile.id, p.lessonId, p.watched, p.duration, p.age, p.place);
          results.push({ id: item.id, status: fromAction(r), data: r.completed ? { completed: true } : undefined });
          break;
        }
        case "complete": {
          const p = parsed.data as z.infer<typeof payloads.complete>;
          const r = await markLessonComplete(p.lessonId);
          results.push({ id: item.id, status: fromAction(r), data: r.completed ? { completed: true } : undefined });
          break;
        }
        case "learn": {
          const p = parsed.data as z.infer<typeof payloads.learn>;
          const r = await saveLearnState(p.state as unknown as LearnState);
          results.push({ id: item.id, status: fromAction(r), data: r.clamped ? { clamped: true } : undefined });
          break;
        }
        case "history": {
          const p = parsed.data as z.infer<typeof payloads.history>;
          // Server-marked tools are written by their own actions only: drop, never retry.
          if (!isHistoryTool(p.tool) || isServerMarked(p.tool) || !p.answers.length) {
            results.push({ id: item.id, status: "drop" });
            break;
          }
          const r = await historyOnce(profile.id, item.id, p);
          results.push({ id: item.id, status: r.ok ? "ok" : "retry" });
          break;
        }
        case "practice": {
          // Graded and stored on the server; staff previews are graded, not stored.
          // The save's id is the idempotency key, so a retry after a partial
          // success stores once instead of double-counting.
          const p = parsed.data as z.infer<typeof payloads.practice>;
          if (!bankItem(p.item)) {
            results.push({ id: item.id, status: "drop" });
            break;
          }
          const r = await answerPractice(p, item.id);
          results.push({ id: item.id, status: r.saved ? "ok" : r.retry ? "retry" : "drop" });
          break;
        }
        case "written": {
          const t = readTry((parsed.data as z.infer<typeof payloads.written>).try);
          if (!t) {
            results.push({ id: item.id, status: "drop" });
            break;
          }
          const r = await saveTry(profile.id, t);
          // `device`: kept on the device only for now (the table is not there yet), so the screen never says "Saved" wrongly.
          results.push({ id: item.id, status: r.status, data: r.saved ? { try: r.saved } : r.unavailable ? { device: true } : undefined });
          break;
        }
        case "events": {
          // Staff previews are not part of the student model: accepted and not stored.
          const p = parsed.data as z.infer<typeof payloads.events>;
          results.push({ id: item.id, status: learner ? await storeLearnEvents(profile.id, p, item.id) : "ok" });
          break;
        }
      }
    } catch (e) {
      console.error(`api/save: ${item.kind} failed:`, e instanceof Error ? e.message : e);
      results.push({ id: item.id, status: "retry" });
    }
  }
  return results;
}
