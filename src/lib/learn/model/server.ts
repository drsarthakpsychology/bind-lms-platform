import "server-only";
/**
 * The student model's database side. Every write uses the service role
 * (students can only read their own rows). Every call distinguishes "the
 * tables are not installed yet" (migration 2026_11_learning_engine.sql
 * pending, so reads are empty and writes are dropped quietly) from "a read or
 * write failed for a passing reason" (a timeout, a dropped connection), which
 * must not be mistaken for an empty model.
 *
 * Writes are read-modify-write in the app. Two answers from the same student
 * landing at the same millisecond could lose one update; that is acceptable
 * for a learning signal (the next answer corrects it).
 */
import { createAdminClient } from "@/lib/supabase/server";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { clientIdMissing } from "@/lib/save/once";
import { isTransient, withRetry, type DbError } from "@/lib/save/retry";
import { loadHistory } from "@/lib/history/server";
import { topConfusions, type ConfusionPair, type ConfusionRow } from "./confusions";
import { isCalibrated } from "./elo";
import { MASTERY_STATES, type Mastery } from "./mastery";
import { makeRng, type Picked } from "./picker";
import { scorePlacement, type PlacementAnswer, type PlacementResult } from "./placement";
import {
  applyAttempts,
  buildMap,
  buildPractice,
  confusionKey,
  dueCount,
  itemsOfSkills,
  seedRows,
  weakSpots,
  type Attempt,
  type CardRow,
  type ItemRow,
  type ModelRows,
  type SkillRow,
  type StudentMapData,
  type WeakSpot,
} from "./student";

type Admin = ReturnType<typeof createAdminClient>;
type Json = Record<string, unknown>;

function admin(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

/** Postgres "no such table" or PostgREST "not in the schema cache" (the model SQL not pasted yet). */
function tableMissing(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = error.message ?? "";
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache|could not find/i.test(msg);
}

const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : d);
const str = (v: unknown) => (typeof v === "string" ? v : null);
const mastery = (v: unknown): Mastery => ((MASTERY_STATES as readonly string[]).includes(v as string) ? (v as Mastery) : "new");

function toSkill(r: Json): SkillRow {
  return {
    skill: String(r.skill),
    theta: num(r.theta),
    n: num(r.n),
    lastAt: str(r.last_at),
    mastery: mastery(r.mastery),
    correctDays: Array.isArray(r.correct_days) ? r.correct_days.filter((d): d is string => typeof d === "string").map((d) => d.slice(0, 10)) : [],
  };
}
function toItem(r: Json): ItemRow {
  return { item: String(r.item), b: num(r.b), n: num(r.n) };
}
function toCard(r: Json): CardRow {
  return { item: String(r.item), stability: num(r.stability, 1), difficulty: num(r.difficulty, 5), dueAt: str(r.due_at) ?? new Date(0).toISOString(), lastAt: str(r.last_at), reps: num(r.reps), lapses: num(r.lapses) };
}
function toConfusion(r: Json): ConfusionRow {
  return { chosen: String(r.chosen), correct: String(r.correct), n: num(r.n), lastAt: str(r.last_at) ?? new Date(0).toISOString(), skill: str(r.skill) };
}

/** One student's skill rows, every one. */
const allSkills = (db: Admin, userId: string) => allRows(() => db.from("skill_state").select("skill, theta, n, last_at, mastery, correct_days").eq("user_id", userId).order("skill"));

/** The outcome of one table read: `error.missing` is true only for a positively-identified missing table. */
type ReadOutcome<T> = { rows: T[]; error: { missing: boolean } | null };

async function rowsOf<T>(q: PromiseLike<{ data: unknown; error: unknown }>, map: (r: Json) => T): Promise<ReadOutcome<T>> {
  try {
    const { data, error } = await q;
    if (error) return { rows: [], error: { missing: tableMissing(error as { code?: string; message?: string } | null) } };
    if (!Array.isArray(data)) return { rows: [], error: { missing: false } };
    return { rows: (data as Json[]).map(map), error: null };
  } catch {
    return { rows: [], error: { missing: false } };
  }
}

/** The read status of a set of table reads. */
function readStatus(results: ReadOutcome<unknown>[]): "ready" | "missing" | "error" {
  let any = false;
  let transient = false;
  for (const r of results) {
    if (!r.error) continue;
    any = true;
    if (!r.error.missing) transient = true;
  }
  if (!any) return "ready";
  return transient ? "error" : "missing";
}

/** All of one student's model rows. `items` limits item_stats/review_cards to those ids. */
async function loadRows(db: Admin, userId: string, items?: string[]): Promise<{ rows: ModelRows; status: "ready" | "missing" | "error" }> {
  const itemIds = items ? [...new Set(items.filter(Boolean))] : undefined;
  // Every row (one read stops at 1000), and many item ids go in batches.
  const CARD_COLS = "item, stability, difficulty, due_at, last_at, reps, lapses";
  const statsQ = itemIds
    ? itemIds.length
      ? allRowsIn(itemIds, (c) => db.from("item_stats").select("item, b, n").in("item", c).order("item"))
      : null
    : allRows(() => db.from("item_stats").select("item, b, n").order("item"));
  const cardsQ = itemIds
    ? itemIds.length
      ? allRowsIn(itemIds, (c) => db.from("review_cards").select(CARD_COLS).eq("user_id", userId).in("item", c).order("item"))
      : null
    : allRows(() => db.from("review_cards").select(CARD_COLS).eq("user_id", userId).order("item"));
  const [skills, stats, cards, confusions] = await Promise.all([
    rowsOf(allSkills(db, userId), toSkill),
    statsQ ? rowsOf(statsQ, toItem) : Promise.resolve<ReadOutcome<ItemRow>>({ rows: [], error: null }),
    cardsQ ? rowsOf(cardsQ, toCard) : Promise.resolve<ReadOutcome<CardRow>>({ rows: [], error: null }),
    rowsOf(db.from("confusions").select("chosen, correct, n, last_at, skill").eq("user_id", userId).order("last_at", { ascending: false }).limit(500), toConfusion),
  ]);
  return {
    rows: {
      skills: new Map(skills.rows.map((r) => [r.skill, r])),
      items: new Map(stats.rows.map((r) => [r.item, r])),
      cards: new Map(cards.rows.map((r) => [r.item, r])),
      confusions: new Map(confusions.rows.map((r) => [confusionKey(r.chosen, r.correct), r])),
    },
    status: readStatus([skills, stats, cards, confusions]),
  };
}

const skillDb = (userId: string, r: SkillRow) => ({ user_id: userId, skill: r.skill, theta: r.theta, n: r.n, last_at: r.lastAt, mastery: r.mastery, correct_days: r.correctDays });

/** Run one write and answer whether it landed (a resolved `{error}` counts as a failure). */
async function safe(p: PromiseLike<{ error?: unknown }>): Promise<boolean> {
  try {
    const r = await p;
    return !r.error;
  } catch {
    return false;
  }
}

/** A failed write: sent again only when the failure was a passing one. One the database refuses would fail for ever. */
function failed(what: string, error: DbError): ModelWriteStatus {
  if (isTransient(error)) return "retry";
  console.error(`student model: ${what} refused:`, error?.code, error?.message);
  return "unavailable";
}

type ModelWrite = { skills: Json[]; items: Json[]; cards: Json[]; confusions: Json[] };

/**
 * Store one save's rows. First choice: the database function learn_model_save
 * (2026_12_23_learn_model_save.sql), which stores all of them or none, once
 * per save id. Until that file runs: one table after the other, each tried a
 * few times, with skill_state (it carries the save id) last, so a save is only
 * marked as stored when the rest of it is.
 */
async function writeModel(db: Admin, userId: string, w: ModelWrite, clientId: string | null): Promise<ModelWriteStatus> {
  if (typeof db.rpc === "function") {
    const r = await withRetry(() => db.rpc("learn_model_save", { p_user: userId, p_client: clientId, p_skills: w.skills, p_items: w.items, p_cards: w.cards, p_confusions: w.confusions }) as unknown as PromiseLike<{ error: DbError }>);
    if (!r.error) return "saved";
    if (r.error.code !== "PGRST202" && r.error.code !== "42883") return failed("save", r.error);
  }
  const put = (table: string, rows: Json[], onConflict: string) => withRetry(() => db.from(table).upsert(rows, { onConflict }) as unknown as PromiseLike<{ error: DbError }>);
  let refused = false;
  for (const [table, rows, key] of [["item_stats", w.items, "item"], ["review_cards", w.cards, "user_id,item"], ["confusions", w.confusions, "user_id,chosen,correct"]] as const) {
    if (!rows.length) continue;
    const { error } = await put(table, rows, key);
    if (!error) continue;
    if (failed(table, error) === "retry") return "retry";
    refused = true; // The other parts can still be stored.
  }
  if (!w.skills.length) return refused ? "unavailable" : "saved";
  let { error } = await put("skill_state", w.skills.map((r) => ({ ...r, client_id: clientId })), "user_id,skill");
  // The client_id column is not pasted yet: store as before.
  if (error && clientIdMissing(error)) ({ error } = await put("skill_state", w.skills, "user_id,skill"));
  return error ? failed("skill_state", error) : "saved";
}

/** What a model write means. "unavailable" = the model is not installed, or the database refuses the rows (drop, don't retry). */
export type ModelWriteStatus = "saved" | "retry" | "unavailable";

/**
 * Record graded answers: updates skill_state (ability + mastery), item_stats
 * (question difficulty), review_cards (spaced review) and confusions (mix-ups).
 * A passing failure is "retry" (nothing of this save is marked as stored), a
 * missing model or a refused write is "unavailable".
 */
export async function recordAttempts(userId: string, attempts: Attempt[], now = new Date(), clientId?: string | null): Promise<ModelWriteStatus> {
  const list = attempts.filter((a) => a.skill && Number.isFinite(a.outcome)).slice(0, 100);
  if (!userId || !list.length) return "saved";
  const db = admin();
  if (!db) return "unavailable";
  try {
    // Idempotency: a retried save that already landed (skill_state stamped with
    // this save id) is not applied again. A missing client_id column just skips
    // the check and stores as before.
    if (clientId) {
      const { data: prior } = await db.from("skill_state").select("skill").eq("user_id", userId).eq("client_id", clientId).limit(1);
      if (Array.isArray(prior) && prior.length > 0) return "saved";
    }
    // Also the difficulty of each skill's own questions, so mastery is judged on them.
    const { rows, status } = await loadRows(db, userId, [...list.map((a) => a.item ?? "").filter(Boolean), ...itemsOfSkills(new Set(list.map((a) => a.skill)))].slice(0, 300));
    if (status === "error") return "retry";
    if (status === "missing") return "unavailable";
    const next = applyAttempts(rows, list, now);
    const skillRows = [...next.changed.skills].map((k) => skillDb(userId, next.skills.get(k)!));
    const itemRows = [...next.changed.items].map((k) => {
      const r = next.items.get(k)!;
      return { item: r.item, b: r.b, n: r.n, updated_at: now.toISOString() };
    });
    const cardRows = [...next.changed.cards].map((k) => {
      const c = next.cards.get(k)!;
      return { user_id: userId, item: c.item, stability: c.stability, difficulty: c.difficulty, due_at: c.dueAt, last_at: c.lastAt, reps: c.reps, lapses: c.lapses };
    });
    const confRows = [...next.changed.confusions].map((k) => {
      const c = next.confusions.get(k)!;
      return { user_id: userId, chosen: c.chosen, correct: c.correct, n: c.n, last_at: c.lastAt, skill: c.skill ?? null };
    });
    return await writeModel(db, userId, { skills: skillRows, items: itemRows, cards: cardRows, confusions: confRows }, clientId ?? null);
  } catch {
    return "retry";
  }
}

/** One graded answer (see recordAttempts). */
export async function recordAttempt(
  userId: string,
  a: { skill: string; item?: string | null; outcome: number; chosen?: string | null; correct?: string | null; first?: boolean },
  now = new Date(),
  clientId?: string | null,
): Promise<ModelWriteStatus> {
  return recordAttempts(userId, [a], now, clientId);
}

/** Keep a history row in learn_events (same columns as the events API). Best-effort: a failed log never loses the answer. */
export async function logEvents(
  userId: string,
  events: { type: string; kind: string; ok: boolean | null; score: number | null; skill: string | null; item: string | null; prompt: string | null; path: string; ms?: number | null }[],
  now = new Date(),
) {
  const db = admin();
  if (!db || !events.length) return;
  await safe(db.from("learn_events").insert(events.map((e) => ({ user_id: userId, ms: null, ...e, prompt: e.prompt?.slice(0, 200) ?? null, created_at: now.toISOString() }))));
}

/* ------------------------------------------------------------ reads */

export type StudentMap = StudentMapData & {
  confusions: ConfusionPair[];
  weak: WeakSpot[];
  due: number;
  placement: PlacementResult | null;
  /** False when the model could not be read (a timeout, not a missing table): the map must say so. */
  ready: boolean;
};

const EMPTY_PLACEMENT = null;

export async function loadPlacement(userId: string): Promise<{ doneAt: string; result: PlacementResult } | null> {
  const db = admin();
  if (!db) return null;
  try {
    const { data, error } = await db.from("placement").select("done_at, result").eq("user_id", userId).maybeSingle();
    if (error || !data) return null;
    const result = data.result as PlacementResult | null;
    if (!result || !Array.isArray(result.topics)) return null;
    return { doneAt: String(data.done_at), result };
  } catch {
    return null;
  }
}

/** Everything the strengths & weaknesses map needs. */
export async function loadStudentMap(userId: string, titles: Record<string, string> = {}, now = new Date()): Promise<StudentMap> {
  const db = admin();
  const empty: StudentMap = { ...buildMap([], now, titles), confusions: [], weak: [], due: 0, placement: EMPTY_PLACEMENT, ready: true };
  if (!db || !userId) return empty;
  try {
    const [{ rows, status }, placed] = await Promise.all([loadRows(db, userId), loadPlacement(userId)]);
    if (status === "error") return { ...empty, ready: false };
    const skills = [...rows.skills.values()];
    return {
      ...buildMap(skills, now, titles, rows.items),
      confusions: topConfusions([...rows.confusions.values()], now, 3),
      weak: weakSpots(skills, now, 3, rows.items),
      due: dueCount(rows.cards.values(), now),
      placement: placed?.result ?? null,
      ready: true,
    };
  } catch {
    return { ...empty, ready: false };
  }
}

export type WeakSpotReport = { weak: WeakSpot[]; confusions: ConfusionPair[]; graded: number; calibrated: boolean; placement: PlacementResult | null; ready: boolean };

/**
 * A student's weakest skills and top mix-ups, for the admin student profile.
 * Call it only after checking the viewer is an admin.
 */
export async function loadWeakSpots(userId: string, k = 5, now = new Date()): Promise<WeakSpotReport> {
  const db = admin();
  const empty: WeakSpotReport = { weak: [], confusions: [], graded: 0, calibrated: false, placement: null, ready: true };
  if (!db || !userId) return empty;
  try {
    const [{ rows, status }, placed] = await Promise.all([loadRows(db, userId), loadPlacement(userId)]);
    if (status === "error") return { ...empty, ready: false };
    const skills = [...rows.skills.values()];
    const graded = skills.reduce((a, r) => a + r.n, 0);
    return { weak: weakSpots(skills, now, k, rows.items), confusions: topConfusions([...rows.confusions.values()], now, 3), graded, calibrated: isCalibrated(graded), placement: placed?.result ?? null, ready: true };
  } catch {
    return { ...empty, ready: false };
  }
}

/**
 * A Goldilocks practice session for this student (question ids, in order).
 * `round` is a fresh id per request, so the page can restart its runner.
 */
export async function loadPracticeSession(userId: string, topic?: string | null, size = 10, now = new Date()): Promise<{ picked: Picked[]; round: string }> {
  const db = admin();
  // Seeded per request (not per render) so each visit gets a fresh mix.
  const seed = (now.getTime() ^ hashOf(userId)) >>> 0;
  const rng = makeRng(seed);
  const round = seed.toString(36);
  const empty: ModelRows = { skills: new Map(), items: new Map(), cards: new Map(), confusions: new Map() };
  if (!db || !userId) return { picked: buildPractice(empty, now, rng, size, topic), round };
  try {
    const [{ rows, status }, history] = await Promise.all([loadRows(db, userId), loadHistory(userId, "learn")]);
    const ready = status !== "error";
    return { picked: buildPractice(rows, now, rng, size, topic, history.ready && ready ? history.map : undefined), round };
  } catch {
    return { picked: buildPractice(empty, now, rng, size, topic), round };
  }
}

function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Grade a placement on the server, store it, and seed starting abilities for
 * skills the student hasn't practised yet.
 */
export async function savePlacement(userId: string, answers: PlacementAnswer[], now = new Date()): Promise<PlacementResult> {
  const db = admin();
  if (!db || !userId) return scorePlacement(answers);
  try {
    const stats = await rowsOf(db.from("item_stats").select("item, b, n").in("item", answers.map((a) => a.item).slice(0, 40)), toItem);
    const b = new Map(stats.rows.map((s) => [s.item, s.b]));
    const result = scorePlacement(answers, (id) => b.get(id) ?? 0);
    const skills = await rowsOf(allSkills(db, userId), toSkill);
    const seeds = seedRows(result, new Map(skills.rows.map((r) => [r.skill, r])));
    await Promise.all([
      safe(db.from("placement").upsert({ user_id: userId, done_at: now.toISOString(), result }, { onConflict: "user_id" })),
      seeds.length ? safe(db.from("skill_state").upsert(seeds.map((r) => skillDb(userId, r)), { onConflict: "user_id,skill" })) : Promise.resolve(true),
    ]);
    return result;
  } catch {
    return scorePlacement(answers);
  }
}

/** Short summary for the optional "today" suggestion. */
export async function loadTodaySuggestion(userId: string, now = new Date()): Promise<{ due: number; weak: WeakSpot | null; placed: boolean; ready: boolean }> {
  const db = admin();
  if (!db || !userId) return { due: 0, weak: null, placed: false, ready: true };
  try {
    const [skills, cards, placed] = await Promise.all([
      rowsOf(allSkills(db, userId), toSkill),
      rowsOf(db.from("review_cards").select("item, stability, difficulty, due_at, last_at, reps, lapses").eq("user_id", userId).lte("due_at", now.toISOString()).limit(500), toCard),
      loadPlacement(userId),
    ]);
    if (readStatus([skills, cards]) === "error") return { due: 0, weak: null, placed: false, ready: false };
    return { due: dueCount(cards.rows, now), weak: weakSpots(skills.rows, now, 1)[0] ?? null, placed: !!placed, ready: true };
  } catch {
    return { due: 0, weak: null, placed: false, ready: false };
  }
}
