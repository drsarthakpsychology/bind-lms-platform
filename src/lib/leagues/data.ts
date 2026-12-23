import "server-only";
import { DbUnreachableError, isDbUnreachable } from "@/lib/db/unreachable";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { isHiddenAccount } from "@/lib/people/hidden";
import { loadBoardHiddenIds } from "@/lib/people/hidden-ids";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { normalise } from "@/lib/learn/engine";
import { displayName } from "@/lib/learn/leaderboard";
import { loadCohortMapSafe } from "@/lib/standing/cohort-map";
import { difficultyOf, firstTryCorrect, leaguePoints, type AnswerEvent, type Difficulty, type PointsBreakdown } from "./points";
import { assignGroups, clampTier, closeGroup, type Closed, type Grouped, type Tier } from "./tiers";
import { istMidnightUtc, previousWeek } from "./week";

/**
 * Reading league data with the server key. Every reader degrades: a missing
 * table (migration not run yet) gives empty data, never an error page.
 */

type Admin = ReturnType<typeof createAdminClient>;

/**
 * `strict`: throw (DbUnreachableError) when a read failed because the database
 * could not be reached, instead of answering empty, zero or "not there yet".
 * For the jobs that SAVE results; pages keep the soft answer.
 */
export type ReadOptions = { strict?: boolean };

/** In a strict read, an outage error stops everything; any other error keeps its soft answer. */
function outage(opts: ReadOptions, what: string, error: unknown): void {
  if (opts.strict && isDbUnreachable(error)) {
    const text = error instanceof Error ? error.message : String((error as { message?: unknown } | null)?.message ?? error);
    throw new DbUnreachableError(`league data: the ${what} read failed (${text})`);
  }
}

export type Student = {
  id: string;
  /** Real name (cohort board). */
  fullName: string;
  /** Alias if set, else first name and initial (platform boards). */
  publicName: string;
  /** First name and initial. */
  shortName: string;
  alias: string | null;
  title: string | null;
  look: string | null;
  cohortIds: string[];
};

/** Every visible student (test and robot accounts are left out). */
export async function loadStudents(admin: Admin = createAdminClient(), opts: ReadOptions = {}): Promise<Student[]> {
  let rows: Record<string, unknown>[] = [];
  const full = await allRows(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason, alias, title, look").eq("role", "student").order("id"));
  if (!full.error) rows = (full.data ?? []) as Record<string, unknown>[];
  else {
    outage(opts, "profiles", full.error);
    // The alias/title/look columns aren't there yet.
    const basic = await allRows(() => admin.from("profiles").select("id, name, email, role, is_test, status, block_reason").eq("role", "student").order("id"));
    if (basic.error) outage(opts, "profiles", basic.error);
    rows = (basic.data ?? []) as Record<string, unknown>[];
  }
  // The cohort map is the last good one when its read fails. With none at all:
  // a job stops (strict), a page shows students without a cohort board. Here
  // "no cohort" never widens what anyone sees: it only hides the cohort board.
  const cohorts = await loadCohortMapSafe().catch((e: unknown) => {
    if (opts.strict) throw e;
    return new Map<string, string[]>();
  });
  // Ended batches (until reopened) and people who have not started yet are on no board.
  const off = await loadBoardHiddenIds().catch(() => new Set<string>());
  return rows
    .filter((p) => !off.has(p.id as string) && !isHiddenAccount(p as { email?: string | null; is_test?: boolean | null }) && !isRemovedAccount(p as { status?: string | null; block_reason?: string | null }))
    .map((p) => {
      const email = String(p.email ?? "");
      const name = (p.name as string | null) ?? null;
      const alias = typeof p.alias === "string" && p.alias.trim() ? p.alias.trim() : null;
      const short = displayName(name, email);
      return {
        id: p.id as string,
        fullName: name?.trim() || short,
        publicName: alias ?? short,
        shortName: short,
        alias,
        title: typeof p.title === "string" && p.title ? p.title : null,
        look: typeof p.look === "string" && p.look ? p.look : null,
        cohortIds: cohorts.get(p.id as string) ?? [],
      };
    });
}

/** Item difficulty from item_stats (the student model keeps b and n there). */
async function loadDifficulty(admin: Admin): Promise<(item: string) => Difficulty> {
  try {
    // Only the columns difficultyOf reads (item_stats keeps item, b and n).
    const { data, error } = await allRows(() => admin.from("item_stats").select("item, b, n").order("item"));
    if (error || !data) return () => 1;
    const map = new Map<string, Difficulty>();
    for (const r of data as Record<string, unknown>[]) {
      const id = String(r.item ?? r.item_id ?? r.id ?? "");
      if (!id) continue;
      const num = (k: string) => (typeof r[k] === "number" ? (r[k] as number) : null);
      map.set(id, difficultyOf({ b: num("b"), n: num("n"), pCorrect: num("p_correct") ?? num("correct_rate"), rating: num("rating") ?? num("elo") }));
    }
    return (item) => map.get(item) ?? 1;
  } catch {
    return () => 1;
  }
}

export type PointsOptions = ReadOptions;

/**
 * League points for the IST days from `from` (inclusive) to `to` (exclusive),
 * for everyone (or only `only`).
 */
export async function pointsBetween(admin: Admin, from: string, to: string, only?: string[], opts: PointsOptions = {}): Promise<Map<string, PointsBreakdown>> {
  const [map] = await pointsWindows(admin, [[from, to]], only, opts);
  return map;
}

/** League points for several windows at once (one read of the data). */
export async function pointsWindows(admin: Admin, windows: readonly (readonly [string, string])[], only?: string[], opts: PointsOptions = {}): Promise<Map<string, PointsBreakdown>[]> {
  if (!windows.length) return [];
  const lo = windows.reduce((a, w) => (w[0] < a ? w[0] : a), windows[0][0]);
  const hi = windows.reduce((a, w) => (w[1] > a ? w[1] : a), windows[0][1]);
  const start = istMidnightUtc(lo).toISOString();
  const end = istMidnightUtc(hi).toISOString();
  // Every row counts (the API stops at 1000 a read, so these are read page by
  // page in a stable order). Only the XP history leaves the learn state.
  const learnCols = "user_id, history:state->history";
  const ledgerCols = "user_id, source, amount, created_at";
  const eventCols = "user_id, type, item, ok, created_at";
  const learnQ = (q: ReturnType<Admin["from"]>) => q.select(learnCols);
  const ledgerQ = (q: ReturnType<Admin["from"]>) => q.select(ledgerCols).gte("created_at", start).lt("created_at", end);
  const eventsQ = (q: ReturnType<Admin["from"]>) => q.select(eventCols).not("item", "is", null).not("ok", "is", null).gte("created_at", start).lt("created_at", end);
  const [learn, ledger, events, difficulty] = await Promise.all(
    only?.length
      ? ([
          allRowsIn(only, (c) => learnQ(admin.from("learn_progress")).in("user_id", c).order("user_id")),
          allRowsIn(only, (c) => ledgerQ(admin.from("xp_ledger")).in("user_id", c).order("id")),
          allRowsIn(only, (c) => eventsQ(admin.from("learn_events")).in("user_id", c).order("id")),
          loadDifficulty(admin),
        ] as const)
      : ([
          allRows(() => learnQ(admin.from("learn_progress")).order("user_id")),
          allRows(() => ledgerQ(admin.from("xp_ledger")).order("id")),
          allRows(() => eventsQ(admin.from("learn_events")).order("id")),
          loadDifficulty(admin),
        ] as const),
  );

  if (opts.strict) {
    for (const [name, r] of [["learn_progress", learn], ["xp_ledger", ledger], ["learn_events", events]] as const) {
      if (r.error) outage(opts, name, r.error);
    }
  }

  type L = { source: string; amount: number; at: string };
  // Push into each person's list (copying the list on every row was quadratic).
  const push = <V,>(m: Map<string, V[]>, k: string, v: V) => {
    const list = m.get(k);
    if (list) list.push(v);
    else m.set(k, [v]);
  };
  const led = new Map<string, L[]>();
  if (!ledger.error) for (const r of ledger.data ?? []) push(led, r.user_id as string, { source: String(r.source), amount: Number(r.amount) || 0, at: String(r.created_at) });
  const ev = new Map<string, AnswerEvent[]>();
  if (!events.error) for (const r of events.data ?? []) push(ev, r.user_id as string, { item: `${r.type}:${r.item}`, ok: r.ok === true, at: String(r.created_at) });
  const hist = new Map((learn.error ? [] : (learn.data ?? [])).map((r) => [r.user_id as string, normalise({ history: r.history }).history]));
  const ids = new Set<string>([...hist.keys(), ...led.keys(), ...ev.keys()]);
  const diff = (item: string) => difficulty(item.slice(item.indexOf(":") + 1));
  return windows.map(([from, to]) => {
    const a = istMidnightUtc(from).getTime();
    const b = istMidnightUtc(to).getTime();
    const inside = (at: string) => {
      const t = Date.parse(at);
      return t >= a && t < b;
    };
    const out = new Map<string, PointsBreakdown>();
    for (const id of ids) {
      const firstTries = firstTryCorrect((ev.get(id) ?? []).filter((e) => inside(e.at)));
      const ledgerRows = (led.get(id) ?? []).filter((r) => inside(r.at));
      out.set(id, leaguePoints({ history: hist.get(id) ?? {}, ledger: ledgerRows, firstTries, difficulty: diff }, from, to));
    }
    return out;
  });
}

export type WeekRow = { week: string; user_id: string; tier: number; group_no: number; points: number; final_rank: number | null; result: string | null };

export async function loadWeekRows(admin: Admin, week: string, opts: ReadOptions = {}): Promise<{ rows: WeekRow[]; ready: boolean }> {
  try {
    const { data, error } = await allRows(() => admin.from("league_weeks").select("week, user_id, tier, group_no, points, final_rank, result").eq("week", week).order("user_id"));
    // Strict: an outage is not "the table is not there yet".
    if (error) outage(opts, "league_weeks", error);
    if (error) return { rows: [], ready: false };
    return { rows: (data ?? []) as WeekRow[], ready: true };
  } catch (e) {
    if (opts.strict && isDbUnreachable(e)) throw e;
    return { rows: [], ready: false };
  }
}

/** The most recent week before `week` that has league rows. */
async function lastWeekWithRows(admin: Admin, week: string, opts: ReadOptions = {}): Promise<string | null> {
  try {
    const { data, error } = await admin.from("league_weeks").select("week").lt("week", week).order("week", { ascending: false }).limit(1);
    if (error) outage(opts, "league_weeks", error);
    if (error || !data?.length) return null;
    return String(data[0].week);
  } catch (e) {
    if (opts.strict && isDbUnreachable(e)) throw e instanceof DbUnreachableError ? e : new DbUnreachableError(`league data: the league_weeks read failed (${e instanceof Error ? e.message : String(e)})`);
    return null;
  }
}

/** Close a set of week rows: group them, rank on `points`, decide who moves. */
export function closeRows(rows: readonly WeekRow[], points: ReadonlyMap<string, number>): Closed[] {
  const groups = new Map<number, WeekRow[]>();
  for (const r of rows) {
    const g = groups.get(r.group_no);
    if (g) g.push(r);
    else groups.set(r.group_no, [r]);
  }
  const out: Closed[] = [];
  for (const g of groups.values()) out.push(...closeGroup(g.map((r) => ({ userId: r.user_id, tier: clampTier(r.tier), points: points.get(r.user_id) ?? r.points }))));
  return out;
}

/**
 * Each student's tier going into `week`: from last week's result if it was
 * closed, otherwise by closing last week on the fly (the Monday job may not
 * have run yet). New students start in Neuron.
 */
export async function tiersFor(admin: Admin, week: string, opts: ReadOptions = {}): Promise<{ tiers: Map<string, Tier>; closed: Map<string, Closed>; from: string | null }> {
  const tiers = new Map<string, Tier>();
  const closed = new Map<string, Closed>();
  const prev = await lastWeekWithRows(admin, week, opts);
  if (!prev) return { tiers, closed, from: null };
  const { rows } = await loadWeekRows(admin, prev, opts);
  if (!rows.length) return { tiers, closed, from: null };
  const done = rows.every((r) => r.result);
  if (done || prev !== previousWeek(week)) {
    for (const r of rows) {
      const t = clampTier(r.tier);
      const next = r.result === "promoted" ? Math.min(5, t + 1) : r.result === "relegated" ? Math.max(1, t - 1) : t;
      tiers.set(r.user_id, next as Tier);
      if (r.result && r.final_rank) closed.set(r.user_id, { userId: r.user_id, tier: t, points: r.points, rank: r.final_rank, result: r.result as Closed["result"], nextTier: next as Tier });
    }
    return { tiers, closed, from: prev };
  }
  const pts = await pointsBetween(admin, prev, week, undefined, opts);
  for (const c of closeRows(rows, new Map([...pts].map(([k, v]) => [k, v.total])))) {
    tiers.set(c.userId, c.nextTier);
    closed.set(c.userId, c);
  }
  return { tiers, closed, from: prev };
}

export type LeagueWeekState = {
  week: string;
  groups: Grouped[];
  /** True when the groups come from league_weeks (the weekly job has run). */
  persisted: boolean;
  /** Last week's results (Monday's news). */
  closed: Map<string, Closed>;
};

/** Who is in which group this week, for everyone in `students`. */
export async function leagueGroups(admin: Admin, week: string, students: readonly Student[], opts: ReadOptions = {}): Promise<LeagueWeekState> {
  const { rows, ready } = await loadWeekRows(admin, week, opts);
  // Strict (the job): last week's tiers from a failed read are never used, so
  // nobody is regrouped or dropped to the first tier because of an outage.
  const prior = await tiersFor(admin, week, opts).catch((e: unknown) => {
    if (opts.strict && isDbUnreachable(e)) throw e;
    return { tiers: new Map<string, Tier>(), closed: new Map<string, Closed>(), from: null };
  });
  if (ready && rows.length) {
    const known = new Set(rows.map((r) => r.user_id));
    const groups: Grouped[] = rows.map((r) => ({ userId: r.user_id, tier: clampTier(r.tier), groupNo: r.group_no }));
    // Students who joined after Monday play in the smallest Neuron group.
    const late = students.filter((s) => !known.has(s.id));
    if (late.length) {
      const sizes = new Map<number, number>();
      for (const g of groups) if (g.tier === 1) sizes.set(g.groupNo, (sizes.get(g.groupNo) ?? 0) + 1);
      const target = [...sizes].sort((a, b) => a[1] - b[1])[0]?.[0] ?? Math.max(0, ...groups.map((g) => g.groupNo)) + 1;
      for (const s of late) groups.push({ userId: s.id, tier: 1, groupNo: target });
    }
    return { week, groups, persisted: true, closed: prior.closed };
  }
  const placements = students.map((s) => ({ userId: s.id, tier: prior.tiers.get(s.id) ?? (1 as Tier) }));
  return { week, groups: assignGroups(placements, week), persisted: false, closed: prior.closed };
}
