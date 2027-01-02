import "server-only";
/**
 * Written answers on the server: saving a try (joined with the stored copy,
 * see ./written.ts), reading them back on any device, and the teacher's marks.
 * Service role, always with the caller's own user id. Until
 * migrations_pending/2026_12_23_written_answers.sql is run, reads are empty
 * and saves answer "drop": the device keeps its copy and sends it next time
 * the question is opened.
 */
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { sendNotifications } from "@/lib/notify/send";
import { adminSight } from "@/lib/people/sight";
import { joinTry, isEmptyTry, readTry, rowOf, scoreOf, summarise, type SummaryRow, type WrittenKind, type WrittenSummary, type WrittenTry } from "./written";

const TABLE = "written_answers";
const REVIEWS = "answer_reviews";
const BUCKET = "written-photos";

type Err = { code?: string; message?: string } | null | undefined;
const missing = (e: Err) => !!e && (e.code === "42P01" || e.code === "PGRST205" || /does not exist|schema cache|could not find/i.test(e.message ?? ""));

function admin() {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

export type SaveTryResult = { status: "ok" | "retry" | "drop"; saved?: WrittenTry; unavailable?: boolean };

/** Join one try with the stored copy and store it. Two devices saving at once both land: the second reads again and joins. */
export async function saveTry(userId: string, input: WrittenTry): Promise<SaveTryResult> {
  const db = admin();
  if (!db || !userId) return { status: "retry" };
  // A photo is only ever the student's own (uploadPhoto names it).
  const got: WrittenTry = input.photos ? { ...input, photos: { ...input.photos, v: input.photos.v.filter((p) => p.startsWith(`${userId}/`)) } } : input;
  if (isEmptyTry(got) && !got.body && !got.plan && !got.photos && !got.check) return { status: "ok", saved: got };
  const at = { user_id: userId, kind: got.kind, item: got.item, n: got.n };
  for (let i = 0; i < 5; i++) {
    const had = await db.from(TABLE).select("data, rev").match(at).maybeSingle();
    if (had.error) return missing(had.error) ? { status: "drop", unavailable: true } : { status: "retry" };
    const row = had.data as { data: unknown; rev: number } | null;
    const old = row ? readTry(row.data) : null;
    const next = joinTry(old, got);
    if (row && JSON.stringify(old) === JSON.stringify(next)) return { status: "ok", saved: next };
    const s = rowOf(next);
    const values = { data: next, words: s.words, covered: s.mark.covered, total: s.mark.total, done: s.mark.done, peeked: s.peeked, edited_at: new Date(Math.min(s.at || Date.now(), Date.now())).toISOString() };
    if (!row) {
      const { error } = await db.from(TABLE).insert({ ...at, ...values });
      if (!error) return { status: "ok", saved: next };
      if (error.code === "23505") continue; // another device made the row first
      if (error.code === "23514" || error.code === "23503") return { status: "drop" };
      return { status: "retry" };
    }
    const { data, error } = await db.from(TABLE).update({ ...values, rev: row.rev + 1 }).match({ ...at, rev: row.rev }).select("rev");
    if (error) return { status: error.code === "23514" ? "drop" : "retry" };
    if (data?.length) return { status: "ok", saved: next };
  }
  return { status: "retry" };
}

/** Every try of one question. */
export async function loadTries(userId: string, kind: WrittenKind, item: string): Promise<WrittenTry[]> {
  const db = admin();
  if (!db || !userId) return [];
  const { data } = await db.from(TABLE).select("data").match({ user_id: userId, kind, item }).order("n", { ascending: true });
  return ((data ?? []) as { data: unknown }[]).flatMap((r) => readTry(r.data) ?? []);
}

/** Everything the student has written, newest first, without the texts. */
export async function listWritten(userId: string): Promise<WrittenSummary[]> {
  const db = admin();
  if (!db || !userId) return [];
  const { data } = await db.from(TABLE).select("kind, item, n, words, covered, total, done, peeked, edited_at").eq("user_id", userId).order("edited_at", { ascending: false }).limit(1000);
  const rows = ((data ?? []) as { kind: WrittenKind; item: string; n: number; words: number; covered: number; total: number; done: boolean; peeked: boolean; edited_at: string }[]).map(
    (r): SummaryRow => ({ kind: r.kind, item: r.item, n: r.n, words: r.words, at: Date.parse(r.edited_at) || 0, mark: { covered: r.covered, total: r.total, done: r.done }, peeked: r.peeked }),
  );
  return summarise(rows);
}

/* -------------------------------------------------------------- photos */

const TYPES = [
  { ext: "jpg", type: "image/jpeg", is: (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", type: "image/png", is: (b: Buffer) => b.subarray(0, 4).toString("latin1") === "\x89PNG" },
  { ext: "webp", type: "image/webp", is: (b: Buffer) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
];
export const PHOTO_BYTES = 3 * 1024 * 1024;

export async function uploadPhoto(userId: string, base64: string): Promise<{ path: string } | { error: string }> {
  const bytes = Buffer.from(base64.replace(/^data:[^,]*,/, ""), "base64");
  const kind = TYPES.find((t) => t.is(bytes));
  if (!kind) return { error: "This is not a photo we can open. Take it again, or pick a JPG or PNG." };
  if (bytes.length > PHOTO_BYTES) return { error: "This photo is too big. Take it again from a little further away." };
  const db = admin();
  const path = `${userId}/${randomUUID()}.${kind.ext}`;
  const res = await db?.storage.from(BUCKET).upload(path, bytes, { contentType: kind.type, upsert: false });
  if (!res || res.error) return { error: res?.error && /not.?found/i.test(res.error.message) ? "Photos are not open yet. Type your answer for now." : "The photo did not go through. Try again." };
  return { path };
}

/** Links to photos, good for an hour. Only files in `ownerId`'s folder. */
export async function photoUrls(ownerId: string, paths: readonly string[]): Promise<Record<string, string>> {
  const own = paths.filter((p) => p.startsWith(`${ownerId}/`) && !p.includes(".."));
  const db = admin();
  if (!db || !own.length) return {};
  const { data } = await db.storage.from(BUCKET).createSignedUrls(own, 3600);
  return Object.fromEntries((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl]] : [])));
}

/* ----------------------------------------------------- teacher's marks */

export type Review = {
  id: string;
  userId: string;
  kind: WrittenKind;
  item: string;
  n: number;
  question: string;
  points: string[];
  marks: number[];
  body: string;
  photos: string[];
  ownTicks: number[];
  status: "sent" | "marked";
  ticks: number[] | null;
  comment: string | null;
  sentAt: string;
  markedAt: string | null;
};

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const numbers = (v: unknown): number[] => (Array.isArray(v) ? v.filter((x): x is number => typeof x === "number") : []);
function toReview(r: Record<string, unknown>): Review {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    kind: r.kind === "short" ? "short" : "long",
    item: String(r.item),
    n: Number(r.n),
    question: String(r.question ?? ""),
    points: strings(r.points),
    marks: numbers(r.marks),
    body: String(r.body ?? ""),
    photos: strings(r.photos),
    ownTicks: numbers(r.own_ticks),
    status: r.status === "marked" ? "marked" : "sent",
    ticks: r.ticks === null || r.ticks === undefined ? null : numbers(r.ticks),
    comment: typeof r.comment === "string" && r.comment ? r.comment : null,
    sentAt: String(r.sent_at ?? ""),
    markedAt: typeof r.marked_at === "string" ? r.marked_at : null,
  };
}

/** What the student sees of the teacher's marks, by try. */
export type MyReview = Pick<Review, "n" | "status" | "ticks" | "comment" | "markedAt">;

export async function myReviews(userId: string, kind: WrittenKind, item: string): Promise<MyReview[]> {
  const db = admin();
  if (!db || !userId) return [];
  const { data } = await db.from(REVIEWS).select("*").match({ user_id: userId, kind, item }).order("n", { ascending: true });
  return ((data ?? []) as Record<string, unknown>[]).map(toReview).map(({ n, status, ticks, comment, markedAt }) => ({ n, status, ticks, comment, markedAt }));
}

/** Send a try to the teacher as it is now. Sent again before it is marked: the newer copy replaces it. A marked one stays. */
export async function sendToTeacher(userId: string, t: WrittenTry, q: { question: string; points: string[]; marks: number[] }): Promise<{ ok: true } | { ok: false; error: string }> {
  const saved = await saveTry(userId, t);
  const now = saved.saved;
  if (saved.unavailable) return { ok: false, error: "Sending to your teacher is not open yet. Your answer is safe." };
  if (saved.status !== "ok" || !now) return { ok: false, error: "It did not go through. Your answer is safe. Try again." };
  if (!now.body?.v.trim() && !now.photos?.v.length) return { ok: false, error: "Write your answer or add a photo first." };
  const db = admin();
  if (!db) return { ok: false, error: "It did not go through. Try again." };
  const row = { question: q.question, points: q.points, marks: q.marks, body: now.body?.v ?? "", photos: now.photos?.v ?? [], own_ticks: now.check?.v.ticks ?? [], sent_at: new Date().toISOString() };
  const key = { user_id: userId, kind: now.kind, item: now.item, n: now.n };
  const again = await db.from(REVIEWS).update(row).match({ ...key, status: "sent" }).select("id");
  if (!again.error && again.data?.length) return { ok: true };
  const { error } = await db.from(REVIEWS).insert({ ...key, ...row });
  if (!error) {
    tellAdminsWaiting(db as unknown as Parameters<typeof tellAdminsWaiting>[0], { kind: "written_sent", userId, what: "written answer" });
    return { ok: true };
  }
  if (error.code === "23505") return { ok: false, error: "Your teacher has marked this try already. Improve it, then send the new one." };
  return { ok: false, error: missing(error) ? "Sending to your teacher is not open yet. Your answer is safe." : "It did not go through. Try again." };
}

export type ReviewCard = { id: string; student: string; question: string; status: "sent" | "marked"; sentAt: string; /** The first words of the answer; "A photo" when it is only pictures. */ words: string; score: string | null };

/** For the teacher: answers waiting (oldest first) or marked (newest first). */
export async function reviewList(status: "sent" | "marked"): Promise<ReviewCard[]> {
  const db = admin();
  if (!db) return [];
  const { data } = await db.from(REVIEWS).select("*").eq("status", status).order(status === "sent" ? "sent_at" : "marked_at", { ascending: status === "sent" }).limit(500);
  // Deleted people and hidden batches are in no admin list.
  const { hiddenPeople } = await adminSight();
  const list = ((data ?? []) as Record<string, unknown>[]).map(toReview).filter((r) => !hiddenPeople.has(r.userId));
  const names = await namesOf(list.map((r) => r.userId));
  return list.map((r) => ({ id: r.id, student: names.get(r.userId) ?? "Student", question: r.question, status: r.status, sentAt: r.sentAt, words: r.body.trim().replace(/\s+/g, " ").slice(0, 140) || "A photo", score: r.ticks ? `${scoreOf(r.marks, r.ticks)} of ${r.marks.reduce((a, b) => a + b, 0)}` : null }));
}

/** The waiting answers in full, oldest first, for admin Today: nothing more to ask for but the photos. Unlike the list, a read that fails is an error. None before the database step. */
export async function reviewsToMark(): Promise<(Review & { student: string })[]> {
  const db = createAdminClient();
  const [{ data, error }, { hiddenPeople }] = await Promise.all([db.from(REVIEWS).select("*").eq("status", "sent").order("sent_at").limit(500), adminSight()]);
  if (error && !missing(error)) throw new Error(error.message ?? "could not read the written answers");
  const list = ((data ?? []) as Record<string, unknown>[]).map(toReview).filter((r) => !hiddenPeople.has(r.userId));
  const names = await namesOf(list.map((r) => r.userId));
  return list.map((r) => ({ ...r, student: names.get(r.userId) ?? "Student" }));
}

export async function reviewsWaiting(): Promise<number> {
  const db = admin();
  if (!db) return 0;
  const [{ data }, { hiddenPeople }] = await Promise.all([db.from(REVIEWS).select("user_id").eq("status", "sent").limit(1000), adminSight()]);
  return ((data ?? []) as { user_id: string }[]).filter((r) => !hiddenPeople.has(r.user_id)).length;
}

async function namesOf(ids: string[]): Promise<Map<string, string>> {
  const db = admin();
  if (!db || !ids.length) return new Map();
  const { data } = await db.from("profiles").select("id, name").in("id", [...new Set(ids)]);
  return new Map(((data ?? []) as { id: string; name: string | null }[]).flatMap((p) => (p.name ? [[p.id, p.name] as const] : [])));
}

const UUID = /^[0-9a-f-]{36}$/i;

export async function reviewById(id: string): Promise<(Review & { student: string; photoUrls: string[] }) | null> {
  const db = admin();
  if (!db || !UUID.test(id)) return null;
  const { data } = await db.from(REVIEWS).select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const r = toReview(data as Record<string, unknown>);
  const [names, urls] = await Promise.all([namesOf([r.userId]), photoUrls(r.userId, r.photos)]);
  return { ...r, student: names.get(r.userId) ?? "Student", photoUrls: r.photos.flatMap((p) => urls[p] ?? []) };
}

/** The teacher's marks on the same point list, with a short comment. The student is told once; marks can be corrected later. */
export async function markReview(id: string, teacherId: string, ticks: number[], comment: string, /** `sentAt` of the copy the teacher opened. */ opened?: string): Promise<{ error: string | null }> {
  const db = admin();
  const r = db && (await reviewById(id));
  if (!db || !r) return { error: "This answer is not here any more." };
  if (opened && Date.parse(opened) !== Date.parse(r.sentAt)) return { error: "The student sent a newer copy. Open it again." };
  const own = [...new Set(ticks)].filter((i) => Number.isInteger(i) && i >= 0 && i < r.points.length).sort((a, b) => a - b);
  // The same sending the teacher looked at: a newer copy sent meanwhile is not marked unseen.
  const { data, error } = await db.from(REVIEWS).update({ status: "marked", ticks: own, comment: comment.trim().slice(0, 2000) || null, marked_by: teacherId, marked_at: new Date().toISOString() }).match({ id, sent_at: r.sentAt }).select("id");
  if (error) return { error: "The marks were not saved. Try again." };
  if (!data?.length) return { error: "The student sent a newer copy. Open it again." };
  if (r.status === "sent") {
    await sendNotifications({ userIds: [r.userId], title: "Your answer is marked", html: `<p>Your teacher marked your answer. Open it to see your marks.</p><p><a href="/prep/written/${r.kind}/${r.item}">See your marks</a></p>`, type: "message", sentBy: teacherId, link: `/prep/written/${r.kind}/${r.item}` }).catch(() => null);
  }
  return { error: null };
}
