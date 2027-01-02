import type { AdminTodayData, TodayCard, TodayLive } from "@/lib/app-api/contract-today";
import * as C from "@/lib/today/cards";
import { inOrder } from "@/lib/today/order";
import type { QueueActions } from "@/app/(dashboard)/admin/_v2/today-queue";

/** Made-up Today for the fixture page and the tests: every kind once, made by the same card makers as the real one. */

const NOW = Date.parse("2026-12-23T06:30:00Z");
const TODAY = "2026-12-23";
const batch = { id: "00000000-0000-4000-8000-00000000000c", name: "Batch 2" };
const ctx = { now: NOW, batch, act: true };
const ago = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const p = (n: number, name: string) => ({ userId: `00000000-0000-4000-8000-00000000000${n}`, name, roll: `VSP-04${n}` });

const live = (x: Partial<TodayLive> & Pick<TodayLive, "id" | "title" | "start" | "end" | "state">, expected: number, came: number, onLeave = 0): TodayLive => ({
  type: "session", date: TODAY, place: "Room 2", onlineLink: null, opdBatch: null, batches: [batch], tracking: null,
  counts: { expected, in: came, out: 0, late: 0, onLeave, missing: 0 }, people: [], heldUp: [], papers: null, ...x,
});

export function sampleCards(c: { now: number; batch: typeof batch; act: boolean } = ctx): TodayCard[] {
  const day = { date: "2026-12-29", batch: "morning" as const, seats: 1 };
  const request = { userId: p(1, "").userId, name: "Asha Rao", roll: "VSP-041", createdAt: ago(5), leaves: null, partners: null } as object;
  const none = { start: "11:00", leaves: null, partners: [], free: [day], from: { date: "2026-12-24", batch: "morning" as const } };
  const call = { ...p(2, "Dev Patel"), id: "call1", minutes: 15, topic: "study", reason: "My OPD file", phone: "", note: null };
  return [
    C.sessionStartCard(c, live({ id: "s3", title: "Class 9, interviewing", start: "10:00", end: "13:00", state: "now" }, 48, 0)),
    C.concernCard(c, { id: "d1", need: { reason: "new", lastAt: ago(2) } } as never),
    C.requestCard(c, { ...request, id: "r1", source: "leave", section: "opd", what: "OPD leave", reason: "College exam", about: { date: TODAY, start: "17:00", opdDays: [TODAY] } } as never, none),
    C.requestCard(c, { ...request, id: "r2", source: "change", section: "opd", what: "Another day", reason: "Travel", about: { date: "2026-12-26", change: { kind: "date" }, opdDays: [] } } as never, none),
    C.requestCard(c, { ...request, id: "r3", source: "online", section: "online", what: "Class 10", reason: "Out of town", about: { date: "2026-12-27", start: "10:00", opdDays: [] } } as never, none),
    C.callCard(c, { ...call, status: "booked", startsAt: new Date(NOW + 15 * 60_000).toISOString() } as never),
    C.callCard(c, { ...call, id: "call2", status: "over", startsAt: ago(20) } as never),
    C.freeSeatCard(c, { date: "2026-12-25", batch: "evening", seats: 3, free: 1, freed: true, people: [], suggestUntil: new Date(NOW + 30 * 3_600_000).toISOString(), suggestions: [{ ...p(3, "Diya Nair") }] } as never)!,
    C.visitCard(c, { ...p(4, "Kabir Mehta"), paperId: "pp1", date: "2026-12-22", batch: "morning", sessionId: "s0", sentAt: ago(12), cases: 2, fileName: null, files: [], check: null } as never, { done: 3, total: 8 }, null)!,
    C.opdDayCard(c, { sessionId: "s-1", date: "2026-12-21", batch: "evening", end: "20:00" }, [{ ...p(5, "Meera Shah"), assignmentId: null, reachedAt: null, leftAt: null, notThere: false, remindedAt: null }], false),
    C.cancelledCard(c, { sessionId: "s-2", title: "OPD", date: "2026-12-26", batch: "morning", people: [{ ...p(5, "Meera Shah"), suggest: { date: "2026-12-30", batch: "morning" } }] } as never, null),
    C.needsDayCard(c, { ...p(6, "Riya Sen"), dates: ["2026-12-22"] } as never, { roundId: "round", free: [day], start: null }),
    C.reportCard(c, { id: "w1", doubtId: "d2", replyId: null, kind: "post", about: "content", authorId: p(2, "").userId, author: "Dev Patel", at: ago(9), reason: "It names a real person", where: "Mood and affect", text: "..." } as never),
    C.leftEarlyCard(c, { sessionId: "s-3", who: p(7, "Sana Iyer"), title: "Class 8", end: "13:00", inAt: ago(26), leftAt: ago(24), reason: "A train", over: true }),
    C.letterCard(c, { ...p(1, "Asha Rao"), id: "l1", kind: "letter", createdAt: ago(30), neededBy: TODAY, purpose: "Masters application", addressedTo: null, about: null, delivery: null, standing: null } as never),
    C.letterCard(c, { ...p(2, "Dev Patel"), id: "l2", kind: "certificate", createdAt: ago(20), neededBy: null, purpose: null, addressedTo: null, about: null, delivery: "post", standing: null } as never),
    C.taskCard(c, { id: "t1", user_id: p(3, "").userId, studentName: "Diya Nair", submitted_at: ago(8), is_late: true, text_content: "x", note: null, linkUrl: null, audio_storage_path: null, files: [], assignmentTitle: "Mental state examination", lessonTitle: "Lecture 12", lessonId: "l", courseTitle: "Psychopathology", redoCount: 0 }, 1),
    C.writtenCard(c, { id: "a1", userId: p(4, "").userId, student: "Kabir Mehta", sentAt: ago(7), question: "What is thought disorder?", points: [], marks: [], body: "", ownTicks: [], photos: [] } as never),
    C.emailsCard(c, [{ id: "e1", to: "a@example.com", name: "Riya Sen", studentId: null, subject: "Your OPD", why: "Mailbox full", at: ago(10), canResend: true } as never])!,
    C.deletionCard(c, { ...p(5, "Meera Shah"), id: "x1", createdAt: ago(40), reason: "I finished", certificates: 1, confirmWord: "Meera" } as never),
  ];
}

export function sampleToday(over: Partial<AdminTodayData> = {}): AdminTodayData {
  const cards = over.cards ?? inOrder(sampleCards());
  const byKind: AdminTodayData["counts"]["byKind"] = {};
  for (const c of cards) byKind[c.kind] = (byKind[c.kind] ?? 0) + 1;
  return {
    v: 1, now: new Date(NOW).toISOString(), today: TODAY, canWrite: true, laterReady: true, batches: [batch], cohortId: null, notRead: [],
    live: [
      live({ id: "s1", type: "opd", opdBatch: "morning", title: "OPD", start: "11:00", end: "14:00", state: "now", people: [{ ...p(1, "Asha Rao"), state: "wait", inAt: null, outAt: null, late: false, reachedAt: ago(1), leftAt: null }], heldUp: [{ ...p(2, "Dev Patel"), reachesAt: "12:30", reason: "Traffic", note: null, at: ago(1) }] }, 3, 1),
      live({ id: "s2", type: "opd", opdBatch: "evening", title: "OPD", start: "17:00", end: "20:00", state: "next" }, 2, 0, 1),
      live({ id: "s3", title: "Class 9, interviewing", start: "10:00", end: "13:00", state: "now" }, 48, 31),
    ],
    cards, cut: 0, later: [], done: { count: 0, items: [] },
    counts: { waiting: cards.length, byKind, dueToday: null, laterToday: 0, laterTomorrow: 0, enquiries: 8 },
    missing: [], closed: [], notYet: [], endedHidden: {},
    ...over,
  };
}

/** The fixture changes nothing: every press says so. */
export const noActions: QueueActions = {
  decide: async () => { "use server"; return { ok: false, error: "This is a sample. Nothing is saved." }; },
  undo: async () => { "use server"; return { ok: false, error: "This is a sample. Nothing is saved." }; },
};
