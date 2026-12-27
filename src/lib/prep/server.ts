import "server-only";
/**
 * Prep's database side. Writes use the service role; students only read their
 * own rows. Every call is wrapped: if the prep tables (2026_11_prep.sql) or the
 * learning-engine tables don't exist yet, reads come back empty and a failed
 * write is logged (never silently dropped), so /prep still works while the
 * operator can see that progress is not being persisted.
 */
import { createAdminClient } from "@/lib/supabase/server";
import { recordAttempts } from "@/lib/learn/model/server";
import { specById } from "@/content/prep/specs";
import { PRIOR_B, fromPrepItem, isGoal, prepItem, prepSkill, subjectOfSkill } from "./catalog";
import type { SkillSnap } from "./plan";
import type { Paper } from "./sampling";
import { bestPerUser, standing, type DiagnosticResult, type MockScore, type Standing } from "./scoring";
import { MOCK_GRACE_MS } from "./grace";
import type { PrepExam, PrepQuestion, Subject } from "./types";

type Admin = ReturnType<typeof createAdminClient>;
type Row = Record<string, unknown>;

function admin(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

async function rows(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<Row[]> {
  try {
    const { data, error } = await q;
    return error || !Array.isArray(data) ? [] : (data as Row[]);
  } catch {
    return [];
  }
}

async function one(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<Row | null> {
  try {
    const { data, error } = await q;
    return error || !data || typeof data !== "object" ? null : (data as Row);
  } catch {
    return null;
  }
}

async function safe(p: PromiseLike<{ error: unknown }>): Promise<boolean> {
  try {
    const { error } = await p;
    if (error) {
      const msg = typeof error === "object" && error && "message" in error ? String((error as { message: unknown }).message) : String(error);
      console.warn("[prep] write failed, progress may not be saved:", msg);
    }
    return !error;
  } catch (e) {
    console.warn("[prep] write failed, progress may not be saved:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

/** Rows per database read (the API's own cap is 1000; asking for more silently returns 1000). */
const PAGE = 1000;

/**
 * Every row of one student's list, past the 1000-row cap: the first page, then
 * the rest a few pages at a time in parallel (a student with 3,000 rows waits
 * for two round trips, not three). `page(from, to)` must use a stable order.
 */
export async function allRows(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>, max = 12_000): Promise<Row[]> {
  const first = await rows(page(0, PAGE - 1));
  if (first.length < PAGE) return first;
  const out = [...first];
  for (let from = PAGE; from < max; from += PAGE * 4) {
    const starts = [0, 1, 2, 3].map((k) => from + k * PAGE).filter((x) => x < max);
    const got = await Promise.all(starts.map((x) => rows(page(x, x + PAGE - 1))));
    for (const g of got) out.push(...g);
    if (got.some((g) => g.length < PAGE)) break;
  }
  return out;
}

const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : d);
const str = (v: unknown) => (typeof v === "string" ? v : null);

/* --------------------------------------------------------- profile */

export type PrepProfile = { goal: PrepExam | null; diagnostic: DiagnosticResult | null; diagnosticAt: string | null };
const NO_PROFILE: PrepProfile = { goal: null, diagnostic: null, diagnosticAt: null };

export async function loadProfile(userId: string): Promise<PrepProfile> {
  const db = admin();
  if (!db || !userId) return NO_PROFILE;
  const r = await one(db.from("prep_profile").select("goal, diagnostic, diagnostic_at").eq("user_id", userId).maybeSingle());
  if (!r) return NO_PROFILE;
  const d = r.diagnostic as DiagnosticResult | null;
  return { goal: isGoal(r.goal) ? r.goal : null, diagnostic: d && Array.isArray(d.topics) ? d : null, diagnosticAt: str(r.diagnostic_at) };
}

export async function saveGoal(userId: string, goal: PrepExam, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db) return false;
  return safe(db.from("prep_profile").upsert({ user_id: userId, goal, updated_at: now.toISOString() }, { onConflict: "user_id" }));
}

/** Store the starting check. With no goal (exam tracks off) a stored goal is left as it was, for when tracks return. */
export async function saveDiagnostic(userId: string, goal: PrepExam | null, result: DiagnosticResult, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db) return false;
  return safe(db.from("prep_profile").upsert({ user_id: userId, ...(goal ? { goal } : {}), diagnostic: result, diagnostic_at: now.toISOString(), updated_at: now.toISOString() }, { onConflict: "user_id" }));
}

/* ----------------------------------------------------- the model */

/** This student's prep abilities, per subject. */
export async function loadSkills(userId: string): Promise<Map<Subject, SkillSnap>> {
  const out = new Map<Subject, SkillSnap>();
  const db = admin();
  if (!db || !userId) return out;
  for (const r of await rows(db.from("skill_state").select("skill, theta, n, last_at").eq("user_id", userId).like("skill", "prep-%").limit(200))) {
    const s = subjectOfSkill(String(r.skill));
    if (s) out.set(s, { theta: num(r.theta), n: num(r.n), lastAt: str(r.last_at) });
  }
  return out;
}

const B_TTL = 5 * 60_000;
const bCache = new Map<string, { b: number | null; at: number }>();

/**
 * Calibrated difficulty for prep questions (by bank id). Kept in this server's
 * memory for 5 minutes (it moves slowly, with every student's answers), and
 * what is missing is read in parallel chunks, not one chunk after another.
 */
export async function loadItemB(ids: string[], now = Date.now()): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (!ids.length) return out;
  const missing: string[] = [];
  for (const id of ids) {
    const c = bCache.get(id);
    if (c && now - c.at < B_TTL) {
      if (c.b !== null) out.set(id, c.b);
    } else missing.push(id);
  }
  if (!missing.length) return out;
  const db = admin();
  if (!db) return out;
  const chunks: string[][] = [];
  for (let i = 0; i < missing.length; i += 300) chunks.push(missing.slice(i, i + 300));
  const results = await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const { data, error } = await db.from("item_stats").select("item, b").in("item", chunk.map(prepItem));
        return error || !Array.isArray(data) ? null : { chunk, data: data as Row[] };
      } catch {
        return null;
      }
    }),
  );
  if (bCache.size > 50_000) bCache.clear();
  for (const r of results) {
    if (!r) continue; // a failed read is not remembered as "no difficulty"
    const found = new Set<string>();
    for (const row of r.data) {
      const id = fromPrepItem(String(row.item));
      if (!id) continue;
      const b = num(row.b);
      out.set(id, b);
      found.add(id);
      bCache.set(id, { b, at: now });
    }
    for (const id of r.chunk) if (!found.has(id)) bCache.set(id, { b: null, at: now });
  }
  return out;
}

/** For tests: forget the remembered difficulties. */
export function clearItemBCache() {
  bCache.clear();
}

export type PrepCard = { id: string; dueAt: string; lapses: number };

/** Spaced-review cards for prep questions. */
export async function loadCards(userId: string): Promise<PrepCard[]> {
  const db = admin();
  if (!db || !userId) return [];
  return (await allRows((a, b) => db.from("review_cards").select("item, due_at, lapses").eq("user_id", userId).like("item", "prep:%").order("item").range(a, b), 6000)).flatMap((r) => {
    const id = fromPrepItem(String(r.item));
    return id ? [{ id, dueAt: str(r.due_at) ?? new Date(0).toISOString(), lapses: num(r.lapses) }] : [];
  });
}

/** How often each question has been seen. */
export async function loadSeen(userId: string): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  const db = admin();
  if (!db || !userId) return out;
  for (const r of await allRows((a, b) => db.from("prep_seen").select("item, n").eq("user_id", userId).order("item").range(a, b), 10_000)) out.set(String(r.item), num(r.n, 1));
  return out;
}

/** How often and when each question was last seen (for the answer history order). */
export async function loadSeenRows(userId: string): Promise<Map<string, { n: number; at: string | null }>> {
  const out = new Map<string, { n: number; at: string | null }>();
  const db = admin();
  if (!db || !userId) return out;
  for (const r of await allRows((a, b) => db.from("prep_seen").select("item, n, last_at").eq("user_id", userId).order("item").range(a, b), 10_000)) out.set(String(r.item), { n: num(r.n, 1), at: str(r.last_at) });
  return out;
}

/** The question this student saw last (any mode), for resuming before prep_answers exists. */
export async function loadLastSeen(userId: string): Promise<string | null> {
  const db = admin();
  if (!db || !userId) return null;
  const r = (await rows(db.from("prep_seen").select("item").eq("user_id", userId).order("last_at", { ascending: false }).limit(1)))[0];
  return r ? String(r.item) : null;
}

async function markSeen(db: Admin, userId: string, ids: string[], now: Date) {
  const list = [...new Set(ids)].slice(0, 300);
  if (!list.length) return;
  const have = new Map((await rows(db.from("prep_seen").select("item, n").eq("user_id", userId).in("item", list))).map((r) => [String(r.item), num(r.n, 1)]));
  await safe(db.from("prep_seen").upsert(list.map((item) => ({ user_id: userId, item, n: (have.get(item) ?? 0) + 1, last_at: now.toISOString() })), { onConflict: "user_id,item" }));
}

export type PrepAnswer = { q: PrepQuestion; outcome: number; ms?: number | null };

/**
 * Record graded prep answers in the shared student model (skill
 * "prep-<subject>:apply", item "prep:<id>") and mark them seen. A question new
 * to the model starts at its author difficulty, so the first answers already
 * count for more (or less) on hard (or easy) questions.
 */
export async function recordPrep(userId: string, answers: PrepAnswer[], now = new Date()): Promise<void> {
  const db = admin();
  if (!db || !userId || !answers.length) return;
  const list = answers.slice(0, 200);
  await safe(
    db.from("item_stats").upsert(
      [...new Map(list.map((a) => [a.q.id, a.q])).values()].map((q) => ({ item: prepItem(q.id), b: PRIOR_B[q.difficulty], n: 0, updated_at: now.toISOString() })),
      { onConflict: "item", ignoreDuplicates: true },
    ),
  );
  for (let i = 0; i < list.length; i += 100) {
    await recordAttempts(
      userId,
      list.slice(i, i + 100).map((a) => ({ skill: prepSkill(a.q.subject), item: prepItem(a.q.id), outcome: a.outcome, options: a.q.options.length, fast: typeof a.ms === "number" && a.ms > 0 && a.ms < 30_000 && a.outcome >= 1 })),
      now,
    );
  }
  await markSeen(db, userId, list.map((a) => a.q.id), now);
}

/** Graded prep answers so far (sum of n over prep skills). */
export function answeredCount(skills: Map<Subject, SkillSnap>): number {
  let n = 0;
  for (const s of skills.values()) n += s.n;
  return n;
}

/* ------------------------------------------------------------ mocks */

export type MockMeta = { id: string; specId: string; startedAt: string; submittedAt: string | null; score: number | null; max: number | null };

/** Start a mock: store the paper and the deadline. Returns the attempt id, or null when not stored. */
export async function startAttempt(userId: string, paper: Paper, minutes: number, now = new Date()): Promise<{ id: string; deadline: string } | null> {
  const db = admin();
  const deadline = new Date(now.getTime() + minutes * 60_000).toISOString();
  if (!db || !userId) return null;
  const r = await one(db.from("prep_mock_attempts").insert({ user_id: userId, spec_id: paper.specId, started_at: now.toISOString(), deadline_at: deadline, paper }).select("id").single());
  return r?.id ? { id: String(r.id), deadline } : null;
}

/**
 * True while this student has an unsubmitted mock that is still inside its
 * time (plus the grace) and whose paper contains this question: its answer must stay hidden
 * until they submit (or the clock runs out).
 */
export async function liveMockHolds(userId: string, questionId: string, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId) return false;
  const list = await rows(db.from("prep_mock_attempts").select("paper").eq("user_id", userId).is("submitted_at", null).gt("deadline_at", new Date(now.getTime() - MOCK_GRACE_MS).toISOString()).limit(20));
  return list.some((r) => {
    const sections = (r.paper as Paper | null)?.sections;
    return Array.isArray(sections) && sections.some((sec) => Array.isArray(sec?.ids) && sec.ids.includes(questionId));
  });
}

export type StoredAttempt = { id: string; specId: string; paper: Paper; deadline: string; submittedAt: string | null; result: MockScore | null; standing: Standing | null; answers: Record<string, unknown>; marked: string[]; late: boolean };

export async function loadAttempt(userId: string, id: string): Promise<StoredAttempt | null> {
  const db = admin();
  if (!db || !userId || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const r = await one(db.from("prep_mock_attempts").select("id, spec_id, paper, deadline_at, submitted_at, result, answers, marked, late").eq("id", id).eq("user_id", userId).maybeSingle());
  if (!r) return null;
  const paper = r.paper as Paper | null;
  if (!paper || !Array.isArray(paper.sections)) return null;
  const result = (r.result as { score?: MockScore; standing?: Standing } | null) ?? null;
  return {
    id: String(r.id),
    specId: String(r.spec_id),
    paper,
    deadline: str(r.deadline_at) ?? new Date(0).toISOString(),
    submittedAt: str(r.submitted_at),
    result: result?.score ?? null,
    standing: result?.standing ?? null,
    answers: (r.answers as Record<string, unknown>) ?? {},
    late: r.late === true,
    marked: Array.isArray(r.marked) ? (r.marked as unknown[]).filter((x): x is string => typeof x === "string") : [],
  };
}

/** Where this score sits among other students' best scores on the same mock. */
export async function standingFor(userId: string, specId: string, score: number): Promise<Standing> {
  const db = admin();
  if (!db) return standing(score, []);
  const list = await allRows((a, b) => db.from("prep_mock_attempts").select("user_id, score").eq("spec_id", specId).not("submitted_at", "is", null).not("score", "is", null).not("late", "is", true).order("id").range(a, b), 20_000);
  return standing(score, bestPerUser(list.map((r) => ({ user: String(r.user_id), score: num(r.score) })), userId));
}

export async function finishAttempt(
  userId: string,
  id: string,
  data: { answers: Record<string, number | null>; marked: string[]; times: Record<string, number>; score: MockScore; standing: Standing | null; late: boolean },
  now = new Date(),
): Promise<boolean | "already"> {
  const db = admin();
  if (!db || !userId) return false;
  try {
    const { data: rows, error } = await db
      .from("prep_mock_attempts")
      .update({ submitted_at: now.toISOString(), answers: data.answers, marked: data.marked, times: data.times, score: data.score.score, max_score: data.score.max, result: { score: data.score, standing: data.standing }, late: data.late })
      .eq("id", id)
      .eq("user_id", userId)
      .is("submitted_at", null)
      .select("id");
    if (error) return false;
    // No row changed: another submit (a second tab, or the timer) got there first.
    return Array.isArray(rows) && rows.length === 0 ? "already" : true;
  } catch {
    return false;
  }
}

export async function loadMockHistory(userId: string, limit = 20): Promise<MockMeta[]> {
  const db = admin();
  if (!db || !userId) return [];
  return (await rows(db.from("prep_mock_attempts").select("id, spec_id, started_at, submitted_at, score, max_score").eq("user_id", userId).order("started_at", { ascending: false }).limit(limit)))
    .filter((r) => specById(String(r.spec_id)))
    .map((r) => ({ id: String(r.id), specId: String(r.spec_id), startedAt: String(r.started_at), submittedAt: str(r.submitted_at), score: r.score === null ? null : num(r.score), max: r.max_score === null ? null : num(r.max_score) }));
}

/** An in-progress mock, with its paper, original deadline and saved answers, for resuming after a refresh. */
export type UnfinishedMock = { id: string; paper: Paper; deadline: string; answers: Record<string, number | null>; marked: string[] };

/**
 * The current in-progress mock for a pattern, if any: the latest attempt that
 * is not submitted and still inside its time (plus the grace window). The
 * deadline returned is the original one, so the remaining timer keeps running
 * rather than starting again.
 */
export async function loadUnfinishedMock(userId: string, specId: string, now = new Date()): Promise<UnfinishedMock | null> {
  const db = admin();
  if (!db || !userId || !specId) return null;
  const list = await rows(
    db
      .from("prep_mock_attempts")
      .select("id, paper, deadline_at, answers, marked, spec_id")
      .eq("user_id", userId)
      .eq("spec_id", specId)
      .is("submitted_at", null)
      .order("updated_at", { ascending: false })
      .limit(1),
  );
  const r = list[0];
  if (!r) return null;
  const paper = r.paper as Paper | null;
  if (!paper || !Array.isArray(paper.sections) || !paper.sections.some((s) => Array.isArray(s?.ids) && s.ids.length)) return null;
  const deadline = str(r.deadline_at);
  if (!deadline) return null;
  // A mock whose time (plus the grace window) has run out is finished, not resumable.
  if (Date.parse(deadline) <= now.getTime() - MOCK_GRACE_MS) return null;
  const raw = r.answers as Record<string, unknown> | null;
  const answers: Record<string, number | null> = {};
  if (raw) for (const [k, v] of Object.entries(raw)) answers[k] = v === null ? null : typeof v === "number" ? v : null;
  return {
    id: String(r.id),
    paper: { specId: String(r.spec_id), sections: paper.sections.map((s) => ({ title: s.title, ids: s.ids, wanted: s.wanted })) },
    deadline,
    answers,
    marked: Array.isArray(r.marked) ? (r.marked as unknown[]).filter((x): x is string => typeof x === "string") : [],
  };
}

/**
 * Autosave an in-progress mock: replace the attempt's answers and marks. The
 * whole map is set (never appended), so a retried save stores the same thing;
 * the deadline is never touched, and a submitted attempt is never written again.
 */
export async function saveMockProgress(userId: string, attemptId: string, answers: Record<string, number | null>, marked: string[], now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId || !attemptId) return false;
  return safe(db.from("prep_mock_attempts").update({ answers, marked, updated_at: now.toISOString() }).eq("id", attemptId).eq("user_id", userId).is("submitted_at", null));
}

/** Abandon an in-progress mock (the student starts a new one): mark it submitted with no result, so it is no longer resumable and its questions are released. */
export async function abandonMockAttempt(userId: string, attemptId: string, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId || !attemptId) return false;
  return safe(db.from("prep_mock_attempts").update({ submitted_at: now.toISOString() }).eq("id", attemptId).eq("user_id", userId).is("submitted_at", null));
}

/* -------------------------------------------------------- interviews */

export type InterviewItem = { id: string; answer: string; covered: string[]; flags: string[]; pct: number; feedback?: string | null; /** Not finished yet: `answer` is what is typed so far. */ open?: boolean };

/** Parse the stored `items` jsonb into typed items, dropping anything malformed. */
function normalizeItems(v: unknown): InterviewItem[] {
  if (!Array.isArray(v)) return [];
  return (v as Row[]).flatMap((it) => {
    const id = typeof it.id === "string" ? it.id : "";
    const answer = typeof it.answer === "string" ? it.answer : "";
    const covered = Array.isArray(it.covered) ? (it.covered as unknown[]).filter((x): x is string => typeof x === "string") : [];
    const flags = Array.isArray(it.flags) ? (it.flags as unknown[]).filter((x): x is string => typeof x === "string") : [];
    const pct = num(it.pct);
    const feedback = typeof it.feedback === "string" ? it.feedback : null;
    return id ? [{ id, answer, covered, flags, pct, feedback, ...(it.open === true ? { open: true } : {}) }] : [];
  });
}

/** One finished panel (the app's single write). Complete by definition. */
export async function saveInterview(userId: string, goal: PrepExam | null, items: InterviewItem[], score: number, now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId || !items.length) return false;
  return safe(db.from("prep_interview_sessions").insert({ user_id: userId, goal, created_at: now.toISOString(), updated_at: now.toISOString(), items, score, complete: true }));
}

/**
 * Save one question of an interview: a finished answer, or (item.open) the
 * words typed so far, which never replace a finished answer. `panel` is every
 * question of the interview in order, so it can be opened whole on another
 * device. The row is written only if nobody changed it since it was read.
 */
export async function saveInterviewProgress(userId: string, sessionId: string, item: InterviewItem, panel: readonly string[] = [], now = new Date()): Promise<boolean> {
  const db = admin();
  if (!db || !userId || !sessionId) return false;
  for (let attempt = 0; attempt < 3; attempt++) {
    const list = await rows(db.from("prep_interview_sessions").select("id, items, complete, updated_at").eq("user_id", userId).eq("session_id", sessionId).limit(1));
    const row = list[0];
    if (item.open && row?.complete === true) return true;
    const had = normalizeItems(row?.items);
    if (item.open && had.some((x) => x.id === item.id && !x.open)) return true;
    const blank = (id: string): InterviewItem => ({ id, answer: "", covered: [], flags: [], pct: 0, feedback: null, open: true });
    // In panel order; a finished interview takes no blanks.
    const ids = row?.complete === true ? had.map((x) => x.id) : [...panel, ...had.map((x) => x.id).filter((id) => !panel.includes(id))];
    if (!ids.includes(item.id)) ids.push(item.id);
    const items = ids.map((id) => (id === item.id ? item : (had.find((x) => x.id === id) ?? blank(id))));
    const stamp = now.toISOString();
    if (!row) {
      if (await safe(db.from("prep_interview_sessions").insert({ user_id: userId, session_id: sessionId, goal: null, complete: false, created_at: stamp, updated_at: stamp, items, score: null }))) return true;
      continue; // Made by another save a moment ago, or a failed write: read again.
    }
    const q = db.from("prep_interview_sessions").update({ items, updated_at: stamp }).eq("id", row.id);
    if ((await rows(q.eq("updated_at", row.updated_at).select("id"))).length) return true;
  }
  return false;
}

/** Finish an interview, or end it early: the score comes once from the finished answers. One with no finished answer is closed empty: it counts nowhere, but no device can open it again. */
export async function completeInterview(userId: string, sessionId: string, now = new Date()): Promise<{ saved: boolean; score: number }> {
  const db = admin();
  if (!db || !userId || !sessionId) return { saved: false, score: 0 };
  const list = await rows(db.from("prep_interview_sessions").select("id, complete, items, score").eq("user_id", userId).eq("session_id", sessionId).limit(1));
  const row = list[0];
  const stamp = now.toISOString();
  const empty = { complete: true, items: [], score: null, updated_at: stamp };
  // Words still on their way when "Start again" was pressed find it closed.
  if (!row) {
    await safe(db.from("prep_interview_sessions").insert({ user_id: userId, session_id: sessionId, goal: null, created_at: stamp, ...empty }));
    return { saved: false, score: 0 };
  }
  const items = normalizeItems(row.items).filter((x) => !x.open);
  if (!items.length) return { saved: row.complete === true || (await safe(db.from("prep_interview_sessions").update(empty).eq("id", row.id))), score: 0 };
  const score = Math.round(items.reduce((a, x) => a + x.pct, 0) / items.length);
  if (row.complete === true && num(row.score) === score) return { saved: true, score };
  const saved = await safe(db.from("prep_interview_sessions").update({ complete: true, items, score, updated_at: now.toISOString() }).eq("id", row.id));
  return { saved, score };
}

/** The most recent panel this student started but never finished, if any. */
export async function loadUnfinishedInterview(userId: string): Promise<{ sessionId: string; items: InterviewItem[]; at: number } | null> {
  const db = admin();
  if (!db || !userId) return null;
  const list = await rows(db.from("prep_interview_sessions").select("session_id, items, updated_at").eq("user_id", userId).eq("complete", false).order("updated_at", { ascending: false }).limit(1));
  const row = list[0];
  if (!row || typeof row.session_id !== "string" || !row.session_id) return null;
  const items = normalizeItems(row.items);
  if (!items.length) return null;
  return { sessionId: row.session_id, items, at: Date.parse(String(row.updated_at)) || 0 };
}

/** Interview ids this student has already answered (finished panels), and how many. */
export async function loadInterviewHistory(userId: string): Promise<{ sessions: number; seen: Set<string>; /** The last finished ones, newest first. */ ended: string[] }> {
  const db = admin();
  if (!db || !userId) return { sessions: 0, seen: new Set(), ended: [] };
  const list = await rows(db.from("prep_interview_sessions").select("items, session_id").eq("user_id", userId).eq("complete", true).order("created_at", { ascending: false }).limit(100));
  const seen = new Set<string>();
  for (const r of list) for (const it of normalizeItems(r.items)) seen.add(it.id);
  return { sessions: list.filter((r) => normalizeItems(r.items).length).length, seen, ended: list.flatMap((r) => (typeof r.session_id === "string" ? [r.session_id] : [])) };
}
