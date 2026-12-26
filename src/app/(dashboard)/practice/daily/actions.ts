"use server";

import { addDays, istToday } from "@/lib/learn/engine";
import { weeklyDrip } from "@/lib/cases/fresh";
import { ownerTag } from "@/lib/cases/progress";
import { CASES, caseById } from "@/lib/games/daily/cases";
import {
  apply,
  cleanLog,
  dailyPick,
  hintUsesAllowance,
  MAX_HINTS,
  pickPractice,
  pointsUsed,
  replay,
  scoreOf,
  summariseCohort,
  targetDifficulty,
  xpFor,
  type Action,
  type CohortStats,
  type PracticeRecord,
} from "@/lib/games/daily/engine";
import { nextVersion, STALE_MOVE } from "@/lib/games/daily/save";
import { buildView, restOf, type CaseRest, type CaseView } from "@/lib/games/daily/view";
import { halfDoneDays } from "@/lib/games/daily/half-server";
import { classicColumns, cleanWLog, hasWorkup, isWorkupLog, playsAsWorkup, replayW, type WAction, type WorkupCase, type WProgress } from "@/lib/games/daily/workup/engine";
import { buildWorkupView, stageAhead, type WorkupView } from "@/lib/games/daily/workup/view";
import type { StageAhead } from "@/lib/games/daily/workup/local";
import { refusalW } from "@/lib/games/daily/workup/refusal";
import { admin, cohortPeers, currentPlayer, isMissing } from "@/lib/games/server";
import { hintedItems, hintStatus, spendHint, type HintStatus } from "@/lib/hints/server";
import { itemKey } from "@/lib/hints/rules";
import { myDays, myStreak } from "@/lib/points/data";
import { awardXp, XP_SOURCES } from "@/lib/leagues/xp";
import type { DailyCase } from "@/lib/games/daily/types";
import { flagAiCase, getAiPracticeCase, loadAiCase } from "@/lib/ai-cases";
import { AI_TOPICS } from "@/lib/ai-cases/criteria";
import { rateLimit } from "@/lib/rate-limit";
import { availableProviders, isEnabled, PROVIDER_PRIORITY, PROVIDERS } from "@/lib/ai/router";
import { allRows, allRowsIn } from "@/lib/db/all-rows";

export type DailyMeta = {
  day: string;
  /** Case number shown to players ("Case #6"). */
  number: number;
  streak: number;
  playedDays: string[];
  /** Hints left today (free, bought and spare), counted on the server. */
  hints: HintStatus | null;
  /** The batch today (`mine`: which share this student is in). Shown as shares only (batch-result.tsx). */
  cohort: (CohortStats & { scope: "batch" | "everyone"; mine?: "quick" | "solved" | "missed" | null }) | null;
  /** False when results can't be saved yet (table missing): the browser keeps them. */
  stored: boolean;
};

/** A move in either game: the clue game or the full work-up. */
export type AnyAction = Action | WAction;

export type MoveResult =
  | {
      ok: true;
      view: CaseView;
      /** The full work-up, when this case is played as one (newer screens ask with `format: "workup"`). */
      workup?: WorkupView;
      /** The answers of the open stage, when the screen asked for them (`ahead`): its taps then show at once and are sent together at its end. */
      ahead?: StageAhead | null;
      meta: DailyMeta;
      log: AnyAction[];
      justFinished: boolean;
      xp: number;
      /** True when the XP went into the server ledger (a solved daily case, or a practice case paid once), so the browser must not add it again. */
      xpSaved: boolean;
    }
  | { ok: false; error: string; /** Another move on this case was saved first: reload the case, then try again. */ stale?: true };


/** More than any stage has taps. */
const MAX_BATCH = 40;
const LAUNCH = "2026-11-01";
const TABLE = "daily_case_results";

function caseNumber(day: string) {
  return Math.max(1, Math.round((Date.parse(day) - Date.parse(LAUNCH)) / 86400000) + 1);
}

function todaysCase(day: string) {
  return dailyPick(day, CASES);
}

/** `updated_at` is the row's version: a save only lands on the version it was played from. */
type Row = { log: unknown; hints: number; status: string; updated_at?: string | null };

/** `finished`: also take a finished practice row from an earlier day (for "Show the other clues"). */
async function loadRow(userId: string, mode: string, day: string, caseId: string, finished = false): Promise<{ row: Row | null; stored: boolean; day: string }> {
  try {
    const { data, error } = await admin().from(TABLE).select("log, hints, status, updated_at").eq("user_id", userId).eq("mode", mode).eq("day", day).eq("case_id", caseId).maybeSingle();
    if (error) return { row: null, stored: !isMissing(error), day };
    if (!data && mode === "practice") {
      // A practice case left half way on an earlier day carries on where it was (the same row).
      let q = admin().from(TABLE).select("log, hints, status, updated_at, day").eq("user_id", userId).eq("mode", "practice").eq("case_id", caseId);
      if (!finished) q = q.eq("status", "playing");
      const { data: open } = await q.order("updated_at", { ascending: false }).limit(1).maybeSingle();
      if (open) return { row: open as Row, stored: true, day: String((open as { day: string }).day) };
    }
    return { row: (data as Row | null) ?? null, stored: true, day };
  } catch {
    return { row: null, stored: false, day };
  }
}

async function meta(userId: string, day: string, stored: boolean, withCohort: boolean): Promise<DailyMeta> {
  const hintsP = hintStatus(userId).catch(() => null);
  const base: DailyMeta = { day, number: caseNumber(day), streak: 0, playedDays: [], hints: null, cohort: null, stored };
  if (!stored) return { ...base, hints: await hintsP };
  try {
    const db = admin();
    const myDaysRead = myDays(userId);
    const [{ data: days }, half, hints] = await Promise.all([
      db.from(TABLE).select("day").eq("user_id", userId).eq("mode", "daily").neq("status", "playing").order("day", { ascending: false }).limit(400),
      halfDoneDays(db, userId),
      hintsP,
    ]);
    // The first half (risk and a first diagnosis) is the day done; the rest of the work-up any time.
    const playedDays = [...new Set([...(days ?? []).map((r) => String(r.day)), ...half])].sort().reverse();
    const out: DailyMeta = {
      ...base,
      playedDays,
      // The one streak of the whole platform, rest day included; a case finished a moment ago counts at once.
      streak: (await myStreak(userId, { history: Object.fromEntries(playedDays.map((d) => [d, 1])), streak: { count: 0, best: 0, lastDay: null, freezes: 0 } }, myDaysRead)).days,
      hints,
    };
    if (withCohort) {
      const peers = await cohortPeers(userId);
      const q = () => db.from(TABLE).select("user_id, status, clues, score").eq("mode", "daily").eq("day", day).neq("status", "playing");
      const { data: rows } = peers ? await allRowsIn(peers, (c) => q().in("user_id", c).order("id")) : await allRows(() => q().order("id"));
      const stats = summariseCohort((rows ?? []).map((r) => ({ status: String(r.status), clues: Number(r.clues), score: Number(r.score) })));
      const own = (rows ?? []).find((r) => r.user_id === userId);
      out.cohort = { ...stats, scope: peers ? "batch" : "everyone", mine: !own ? null : own.status !== "solved" ? "missed" : Number(own.clues) <= 3 ? "quick" : "solved" };
    }
    return out;
  } catch {
    return { ...base, hints: await hintsP };
  }
}

/** The case a move or a request is about (today's for "daily"). */
async function findCase(input: { mode: "daily" | "practice" | "replay"; caseId?: string }): Promise<{ ok: true; c: DailyCase; mode: "daily" | "practice"; isAi: boolean } | { ok: false; error: string }> {
  const daily = todaysCase(istToday());
  const mode = input.mode === "practice" ? "practice" : "daily";
  // AI cases ("ai-…") play in practice mode only, through the same engine.
  const isAi = mode === "practice" && typeof input.caseId === "string" && input.caseId.startsWith("ai-");
  let c: DailyCase | undefined;
  if (mode === "daily") c = daily;
  else if (isAi) c = (await loadAiCase(input.caseId!))?.daily;
  else if (typeof input.caseId === "string") c = caseById(input.caseId);
  if (!c) return { ok: false, error: "That case isn't available." };
  if (mode === "practice" && c.id === daily.id) return { ok: false, error: "That's today's daily case. Play it from the Daily tab." };
  return { ok: true, c, mode, isAi };
}

/**
 * The clues and tests the student never opened, sent only when they ask
 * ("Show the other clues") and only once the case is over.
 */
export async function dailyRest(input: { mode: "daily" | "practice"; caseId?: string; log?: unknown }): Promise<{ ok: true; rest: CaseRest } | { ok: false; error: string }> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const found = await findCase(input);
  if (!found.ok) return found;
  const { row, stored } = await loadRow(me.id, found.mode, istToday(), found.c.id, true);
  const raw: unknown = stored ? (row?.log ?? []) : input.log;
  const c = found.c;
  // A work-up row: older app builds ask for the rest once it is over.
  const progress = hasWorkup(c) && isWorkupLog(raw) ? { ...replay(c, []).progress, status: replayW(c, cleanWLog(raw)).progress.status } : replay(c, cleanLog(raw)).progress;
  const rest = restOf(c, progress);
  return rest ? { ok: true, rest } : { ok: false, error: "Finish the case first." };
}

/** The clue game's view of a work-up row, for older app builds: the start, or the reveal once it is over. */
function classicOfWorkup(c: DailyCase, w: WProgress, mode: "daily" | "practice", isAdmin: boolean, isAi: boolean): CaseView {
  const p = { ...replay(c, []).progress, hints: w.hints, status: w.status };
  return buildView(c, p, mode, isAdmin, { ai: isAi });
}

const OLD_APP = "This case is open as a full work-up. Update the app or open it on the website to carry on.";

/**
 * Play one move (or just load, when `action` is missing). The server replays
 * the stored log; the browser's log is used only when nothing can be stored.
 * `format: "workup"` (newer screens) plays a case that has a work-up as the
 * staged work-up; older app builds keep the clue game on the same row.
 */
export async function dailyMove(input: { mode: "daily" | "practice" | "replay"; caseId?: string; log?: unknown; action?: AnyAction; /** The taps of a stage and the move that ends it, in order. All count, or none. */ actions?: AnyAction[]; format?: "workup"; ahead?: boolean }): Promise<MoveResult> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const day = istToday();
  if (input.mode === "replay") return replayMove(me, day, input);
  const found = await findCase(input);
  if (!found.ok) return found;
  const { c, mode, isAi } = found;

  const { row, stored, day: rowDay } = await loadRow(me.id, mode, day, c.id);
  // Hints are charged per case by the hint counter; this is the case's key there.
  const hintItem = itemKey("daily", mode, rowDay, c.id);
  const rawLog: unknown = stored ? (row?.log ?? []) : input.log;
  const wantsWorkup = input.format === "workup" || (input.action as { t?: string } | undefined)?.t === "w";
  const actions = wantsWorkup && Array.isArray(input.actions) ? input.actions.slice(0, MAX_BATCH) : undefined;
  // A clue game with any move on this row (started on an older screen) stays a clue game, finished or not.
  if (hasWorkup(c) && playsAsWorkup(c, rawLog, wantsWorkup)) {
    if (!wantsWorkup && input.action) return { ok: false, error: OLD_APP };
    return workupMove(me, { c, mode, isAi, day, rowDay, stored, row, hintItem, rawLog, action: wantsWorkup ? input.action : undefined, actions, ahead: input.ahead === true });
  }
  if ((input.action as { t?: string } | undefined)?.t === "w") return { ok: false, error: "That move isn't allowed." };

  let baseLog = cleanLog(rawLog);
  if (!stored) {
    // The browser's log can't add hints the server never granted (the first hint is free, so it needs no grant).
    const granted = (await hintedItems(me.id, hintItem).catch(() => new Map<string, number>())).get(hintItem) ?? 0;
    let seen = 0;
    baseLog = baseLog.filter((a) => a.t !== "hint" || ++seen <= granted + 1);
  }
  const before = replay(c, baseLog);
  let progress = before.progress;
  let log = before.log;

  if (input.action) {
    const action = cleanLog([input.action])[0];
    if (!action) return { ok: false, error: "That move isn't allowed." };
    if (action.t === "hint") {
      if (progress.status !== "playing" || progress.hints >= MAX_HINTS) return { ok: false, error: "No more hints for this case." };
      // The first hint is free. The second and third each use one of the day's hints (steps 1 and 2 there).
      const n = progress.hints + 1;
      if (hintUsesAllowance(n)) {
        const spent = await spendHint(me.id, { game: "daily", item: hintItem, step: n - 1 });
        if (!spent.ok) return { ok: false, error: spent.error };
      }
    }
    const next = apply(c, progress, action);
    if (next !== progress) {
      progress = next;
      log = [...log, action];
    } else if (action.t === "clue") {
      return { ok: false, error: "Make a guess to open the next clue." };
    }
  }

  const justFinished = before.progress.status === "playing" && progress.status !== "playing";
  const score = scoreOf(progress);
  const xp = justFinished ? xpFor(mode, score) : 0;

  if (stored && (input.action || !row)) {
    const saved = await saveRow({ userId: me.id, mode, day: rowDay, caseId: c.id, prev: row, log, status: progress.status, clues: progress.clues, points: pointsUsed(progress), score, hints: progress.hints, justFinished, xp });
    if (saved === "stale" && input.action) return { ok: false, error: STALE_MOVE, stale: true };
  }

  const paid = await payXp(me.id, { justFinished, mode, solved: progress.status === "solved", xp, day, caseId: c.id });
  const m = await meta(me.id, day, stored, mode === "daily" && progress.status !== "playing");
  return { ok: true, view: buildView(c, progress, mode, me.admin, { ai: isAi }), meta: m, log, justFinished, xp: paid.xp, xpSaved: paid.saved };
}

/**
 * Save the row only if it is still the version the move was played from
 * (compare and set on `updated_at`): an update that matches no row, or an
 * insert that finds a row already there, is "stale", so a second move sent at
 * the same time can't overwrite the first one's log.
 */
async function saveRow(r: { userId: string; mode: string; day: string; caseId: string; prev: Row | null; log: unknown[]; status: string; clues: number; points: number; score: number; hints: number; justFinished: boolean; xp: number }): Promise<"ok" | "stale" | "failed"> {
  try {
    const now = new Date().toISOString();
    const fields = {
      log: r.log,
      status: r.status,
      clues: r.clues,
      points: r.points,
      score: r.score,
      hints: r.hints,
      ...(r.justFinished ? { xp_earned: r.xp, finished_at: now } : {}),
      updated_at: nextVersion(r.prev?.updated_at, Date.parse(now)),
    };
    if (r.prev) {
      let q = admin().from(TABLE).update(fields).eq("user_id", r.userId).eq("mode", r.mode).eq("day", r.day).eq("case_id", r.caseId);
      q = r.prev.updated_at ? q.eq("updated_at", r.prev.updated_at) : q.is("updated_at", null);
      const { data, error } = await q.select("id");
      if (error) {
        console.warn("dailyMove: save failed:", error.message);
        return "failed";
      }
      return (data ?? []).length ? "ok" : "stale";
    }
    const { error } = await admin()
      .from(TABLE)
      .insert({ user_id: r.userId, mode: r.mode, day: r.day, case_id: r.caseId, ...fields });
    if (error) {
      if ((error as { code?: string }).code === "23505") return "stale";
      console.warn("dailyMove: save failed:", error.message);
      return "failed";
    }
    return "ok";
  } catch (e) {
    console.warn("dailyMove: save failed:", e instanceof Error ? e.message : e);
    return "failed";
  }
}

/**
 * A solved daily case pays into the ledger (once per day), which is what the
 * "daily cases solved" milestones and league points count. A finished
 * practice case pays once per case per student (ref: the case id), so
 * replaying a finished case earns nothing more; the browser never adds
 * practice XP. `xp` is what was paid now (0 for a replay or no ledger).
 */
async function payXp(userId: string, r: { justFinished: boolean; mode: string; solved: boolean; xp: number; day: string; caseId: string }): Promise<{ saved: boolean; xp: number }> {
  if (!r.justFinished || r.xp <= 0) return { saved: false, xp: r.xp };
  if (r.mode === "practice") {
    const res = await awardXp(userId, XP_SOURCES.dailyPractice, r.xp, r.caseId);
    return { saved: res.ok, xp: res.ok && !res.duplicate ? r.xp : 0 };
  }
  if (!r.solved) return { saved: false, xp: r.xp };
  return { saved: (await awardXp(userId, XP_SOURCES.dailyCase, r.xp, r.day)).ok, xp: r.xp };
}

/**
 * "Investigate any case": any written work-up, played again outside the daily
 * slot. Nothing is saved and no XP is paid: the browser keeps the log and the
 * server only replays and scores it. Today's daily case stays dated and
 * private until the student has finished it as today's case, so a replay can
 * never spoil it, change the streak or pay daily XP. The daily cases of the
 * coming fortnight are held back too, and replays have no hints (they would
 * spend the student's real hints for nothing).
 */
async function replayMove(me: { id: string; admin: boolean }, day: string, input: { caseId?: string; log?: unknown; action?: AnyAction; actions?: AnyAction[]; ahead?: boolean }): Promise<MoveResult> {
  const c = typeof input.caseId === "string" ? caseById(input.caseId) : undefined;
  if (!c || !hasWorkup(c) || upcomingDaily(day).has(c.id)) return { ok: false, error: "That case isn't available." };
  if (c.id === todaysCase(day).id) {
    const { row } = await loadRow(me.id, "daily", day, c.id);
    if (!row || row.status === "playing") return { ok: false, error: "That's today's case. Finish it as today's case first, then you can investigate it again." };
  }
  const actions = Array.isArray(input.actions) ? input.actions.slice(0, MAX_BATCH) : undefined;
  for (const x of actions ?? (input.action ? [input.action] : [])) {
    const t = (x as { t?: string } | undefined)?.t;
    if (t === "hint") return { ok: false, error: "Hints are not used when you investigate a case again." };
    if (t !== "w" && t !== "giveup") return { ok: false, error: "That move isn't allowed." };
  }
  return workupMove(me, { c, mode: "practice", isAi: false, day, rowDay: day, stored: false, row: null, hintItem: itemKey("daily", "replay", day, c.id), rawLog: input.log, action: input.action, actions, ahead: input.ahead === true, replay: true });
}

/** The work-ups a student may investigate again: who and where only, never the diagnosis. */
export async function investigateList(): Promise<{ ok: true; cases: InvestigateItem[] } | { ok: false; error: string }> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const day = istToday();
  const held = upcomingDaily(day);
  const today = todaysCase(day).id;
  const cases = CASES.filter((c) => hasWorkup(c) && c.id !== today && !held.has(c.id)).map((c) => ({ id: c.id, who: c.opening?.who ?? "A patient", setting: c.setting, difficulty: c.difficulty, guided: !!c.workup?.ideal }));
  return { ok: true, cases };
}

/** The daily cases of the next fortnight (not today's): kept out of replays so none is seen before its day. */
const HOLD_DAYS = 14;
function upcomingDaily(day: string): Set<string> {
  const out = new Set<string>();
  for (let i = 1; i <= HOLD_DAYS; i++) out.add(todaysCase(addDays(day, i)).id);
  return out;
}

export type InvestigateItem = { id: string; who: string; setting: string; difficulty: 1 | 2 | 3; guided: boolean };

/** One move of the staged work-up, scored on the server from the replayed log. */
async function workupMove(
  me: { id: string; admin: boolean },
  x: { c: WorkupCase; mode: "daily" | "practice"; isAi: boolean; day: string; rowDay: string; stored: boolean; row: Row | null; hintItem: string; rawLog: unknown; action?: AnyAction; actions?: AnyAction[]; ahead?: boolean; replay?: boolean },
): Promise<MoveResult> {
  const { c, mode, stored, hintItem } = x;
  let baseLog = cleanWLog(x.rawLog);
  if (x.replay) baseLog = baseLog.filter((a) => a.t !== "hint");
  else if (!stored) {
    const granted = (await hintedItems(me.id, hintItem).catch(() => new Map<string, number>())).get(hintItem) ?? 0;
    let seen = 0;
    baseLog = baseLog.filter((a) => a.t !== "hint" || ++seen <= granted + 1);
  }
  const before = replayW(c, baseLog);
  let progress = before.progress;
  let log = before.log;

  const moves = x.actions?.length ? x.actions : x.action ? [x.action] : [];
  for (const raw of moves) {
    const action = cleanWLog([raw])[0];
    if (!action) return { ok: false, error: "That move isn't allowed." };
    if (action.t === "hint") {
      if (progress.status !== "playing" || progress.hints >= MAX_HINTS || progress.stage > 5) return { ok: false, error: "No more hints for this case." };
      const n = progress.hints + 1;
      if (hintUsesAllowance(n)) {
        const spent = await spendHint(me.id, { game: "daily", item: hintItem, step: n - 1 });
        if (!spent.ok) return { ok: false, error: spent.error };
      }
    }
    const next = replayW(c, [...log, action]);
    // Over the family's test budget in an investigation is its own message, not "no picks left".
    if (next.log.length === log.length) return { ok: false, error: refusalW(c, progress, action), ...(moves.length > 1 ? { stale: true as const } : {}) };
    progress = next.progress;
    log = next.log;
  }

  const justFinished = before.progress.status === "playing" && progress.status !== "playing";
  const cols = classicColumns(c, progress);
  if (x.replay) {
    // A replay is never saved and never pays.
    const m = await meta(me.id, x.day, false, false);
    const wv = buildWorkupView(c, progress);
    return { ok: true, view: classicOfWorkup(c, progress, mode, me.admin, false), workup: { ...wv, hints: { ...wv.hints, next: null } }, ...(x.ahead ? { ahead: stageAhead(c, progress) } : {}), meta: m, log, justFinished, xp: 0, xpSaved: false };
  }
  const xp = justFinished ? xpFor(mode, cols.score) : 0;
  // Nothing is saved until the first work-up move, so loading alone leaves an older clue game untouched.
  if (stored && moves.length) {
    const saved = await saveRow({ userId: me.id, mode, day: x.rowDay, caseId: c.id, prev: x.row, log, ...cols, justFinished, xp });
    if (saved === "stale") return { ok: false, error: STALE_MOVE, stale: true };
  }
  const paid = await payXp(me.id, { justFinished, mode, solved: progress.status === "solved", xp, day: x.day, caseId: c.id });
  const m = await meta(me.id, x.day, stored, mode === "daily" && progress.status !== "playing");
  return { ok: true, view: classicOfWorkup(c, progress, mode, me.admin, x.isAi), workup: buildWorkupView(c, progress), ...(x.ahead ? { ahead: stageAhead(c, progress) } : {}), meta: m, log, justFinished, xp: paid.xp, xpSaved: paid.saved };
}

/**
 * Pick the next practice case for this player (adapts to recent scores).
 * Fresh cases (src/lib/cases): a case left half way comes first; then one
 * never played (this week's new ones first, at the level aimed for); a
 * played one only once every case is played (`recycled`). `current` is the
 * case just finished, never picked again straight away.
 */
export async function nextPractice(localHistory: PracticeRecord[] = [], current?: string): Promise<{ ok: true; caseId: string; target: number; recycled: boolean } | { ok: false; error: string }> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const day = istToday();
  const daily = todaysCase(day).id;
  let history: PracticeRecord[] = Array.isArray(localHistory) ? localHistory.filter((h) => h && typeof h.id === "string").slice(-50) : [];
  let open: string | null = null;
  try {
    const db = admin();
    const [{ data, error }, { data: playing }] = await Promise.all([
      db.from(TABLE).select("case_id, score, status, updated_at").eq("user_id", me.id).eq("mode", "practice").neq("status", "playing").order("updated_at", { ascending: true }).limit(500),
      db.from(TABLE).select("case_id, updated_at").eq("user_id", me.id).eq("mode", "practice").eq("status", "playing").order("updated_at", { ascending: false }).limit(20),
    ]);
    if (!error && data?.length) history = data.map((r) => ({ id: String(r.case_id), score: Number(r.score), difficulty: caseById(String(r.case_id))?.difficulty ?? 1, solved: r.status === "solved" }));
    const done = new Set(history.map((h) => h.id));
    open = (playing ?? []).map((r) => String(r.case_id)).find((id) => id !== daily && id !== current && !done.has(id) && caseById(id)) ?? null;
  } catch {
    /* use the browser's history */
  }
  const target = targetDifficulty(history);
  if (open) return { ok: true, caseId: open, target, recycled: false };
  const asRows = new Map(history.map((h, i) => [h.id, { item: h.id, seen: 1, ok: h.solved ?? h.score >= 50, at: i, due: null }]));
  const week = weeklyDrip(CASES.map((c) => c.id), ownerTag(me.id), asRows, Date.now());
  const pool = CASES.filter((c) => c.id !== current);
  const id = pickPractice(pool.length ? pool : CASES, history, daily, Math.random(), week);
  if (!id) return { ok: false, error: "No practice cases left." };
  const played = new Set(history.map((h) => h.id));
  return { ok: true, caseId: id, target, recycled: played.has(id) };
}

/**
 * An AI-made practice case ("AI case"). Reuses a stored case the student
 * hasn't played; otherwise one is made and checked by rules. Can take up to
 * half a minute when a new one has to be made.
 */
export async function nextAiCase(input: { topic?: string | null; setting?: "indian" | "global" | null; exclude?: string[] } = {}): Promise<{ ok: true; caseId: string } | { ok: false; error: string }> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const topic = AI_TOPICS.some((t) => t.id === input.topic) ? input.topic! : null;
  const setting = input.setting === "indian" || input.setting === "global" ? input.setting : null;
  let exclude = Array.isArray(input.exclude) ? input.exclude.filter((x) => typeof x === "string" && x.startsWith("ai-")).slice(-100) : [];
  try {
    const { data } = await admin().from(TABLE).select("case_id").eq("user_id", me.id).eq("mode", "practice").like("case_id", "ai-%").limit(300);
    if (data?.length) exclude = [...new Set([...exclude, ...data.map((r) => String(r.case_id))])];
  } catch {
    /* use the browser's list */
  }
  let history: { score: number }[] = [];
  try {
    const { data } = await admin().from(TABLE).select("score").eq("user_id", me.id).eq("mode", "practice").neq("status", "playing").order("updated_at", { ascending: false }).limit(10);
    history = (data ?? []).map((r) => ({ score: Number(r.score) }));
  } catch {
    /* default level */
  }
  const avg = history.length ? history.reduce((a, r) => a + r.score, 0) / history.length : 50;
  const difficulty = avg >= 70 ? 3 : avg >= 40 ? 2 : 1;
  const got = await getAiPracticeCase({ userId: me.id, topic, setting, difficulty, exclude });
  if (!got) {
    // No stored case and no case could be made. When no AI provider key is
    // set on this site, say so to admins (students get the calm line only).
    const off = !isEnabled() ? "AI is switched off on this site (AI_ENABLED is false)." : availableProviders().length === 0 ? `No AI key is set on this site. Add one of: ${AI_KEY_NAMES}.` : null;
    if (off) console.warn(`[ai-cases] AI case cannot run: ${off}`);
    if (off && me.admin) return { ok: false, error: `AI cases are off. ${off}` };
    return { ok: false, error: "An AI case could not be made just now. Try again, or use Today's case or Practice." };
  }
  return { ok: true, caseId: got.case.id };
}

/** The env var names of the AI providers that can write a case, in the order they are tried. */
const AI_KEY_NAMES = PROVIDER_PRIORITY.json.map((id) => PROVIDERS.find((p) => p.id === id)?.apiKeyEnv).filter(Boolean).join(", ");

/** A student says an AI case looks wrong. It leaves practice until an admin checks it. */
export async function flagAiCaseAction(input: { caseId: string; reason: string }): Promise<{ ok: boolean; message: string }> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, message: "Please sign in again." };
  if (typeof input.caseId !== "string" || !input.caseId.startsWith("ai-")) return { ok: false, message: "Only AI cases can be reported here." };
  if (!(await rateLimit(`ai-case-flag:${me.id}`, 10, 60 * 60 * 1000))) return { ok: false, message: "Too many reports in an hour. Try later." };
  const reason = String(input.reason ?? "").trim().slice(0, 500);
  const res = await flagAiCase(input.caseId, me.id, reason || "No reason given");
  if (res === "ok") return { ok: true, message: "Thanks. An admin will check this case." };
  if (res === "already") return { ok: true, message: "You've already reported this case. Thanks." };
  return { ok: false, message: "Reports can't be saved yet. Tell your faculty instead." };
}
