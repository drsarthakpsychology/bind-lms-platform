import "server-only";
import { allRows } from "@/lib/db/all-rows";
import { ApiFail } from "@/lib/app-api/respond";
import type {
  ClinicOpdBoard,
  ClinicOpdBoardList,
  ClinicOpdBoardRow,
  ClinicOpdDurationKey,
  ClinicOpdRules,
  ClinicOpdShift,
} from "@/lib/app-api/contract";
import { casesAskedOf, toSendOf } from "../case-count";
import { adminCohort, chunk, loadBundle, myVisits, seenCohorts, type Db } from "../data";
import { durationDays, missingOpdPrefs, shiftShown, type OpdStartRuleRow } from "../opd-store";
import { addDays, hhmm, localDate } from "../time";
import { can, type Who } from "../perm";
import { fmtSeat } from "./explain";
import { notReadyFail, softOpd } from "./guard";
import { loadCohort, type Loaded } from "./load";
import { planOpd } from "./plan";
import { casesLeft } from "./rank";
import { pendingRequests, rangeView, shown } from "./away-ranges";
import { impossibleDays, runView, type RunRow } from "./run";
import { splitViews, travelsWith } from "./pairs";
import type { EngineOutput } from "./types";

/**
 * The admin OPD board (GET /clinic/admin/opd/board): every student of one
 * cohort in eight lists with counts, search and sort, the seats still free,
 * the kept days that can no longer happen, the rules, the last run and a
 * waiting proposal. The lists come from today's facts: the pure planner is run
 * in memory (it writes nothing) so "waiting" and "cannot finish" are current.
 */

export const LISTS: ClinicOpdBoardList[] = ["to_schedule", "waiting", "cases_left", "papers_upload", "papers_review", "finished", "not_started", "changed_week"];
const DURATION_LABEL: Record<ClinicOpdDurationKey, string> = { "1m": "1 month", "2m": "2 months", "3m": "3 months", other: "Other" };

export function durationOf(key: ClinicOpdDurationKey | null | undefined, weeks: number | null | undefined): ClinicOpdBoardRow["duration"] {
  if (!key) return null;
  const label = key === "other" ? (weeks ? `${weeks} weeks` : "Other") : DURATION_LABEL[key];
  return { key, weeks: key === "other" ? (weeks ?? null) : null, label };
}

/** The planner rules of a cohort for the admin screens. */
export function rulesView(raw: Record<string, unknown>, startRules: readonly OpdStartRuleRow[]): ClinicOpdRules {
  const n = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && Number.isFinite(Number(v)) ? Number(v) : d);
  const kinds = Array.isArray(raw.doc_kinds) ? (raw.doc_kinds as string[]).filter((k): k is "case" | "mmcq" => k === "case" || k === "mmcq") : ["case" as const];
  return {
    mode: raw.engine_mode === "review" || raw.engine_mode === "auto" ? raw.engine_mode : "off",
    holdDays: n(raw.hold_days, 2),
    noticeDays: n(raw.notice_days, 2),
    changeBudget: n(raw.change_budget, 2),
    minGainDays: n(raw.min_gain_days, 2),
    maxPerWeek: n(raw.max_per_week, 6),
    bump: raw.bump === "off" ? "off" : "high_only",
    expectedCasesPerVisit: n(raw.expected_cases_per_visit, n(raw.cases_per_visit, 2)),
    weeklyRunDay: n(raw.weekly_run_day, 0),
    weeklyRunTime: typeof raw.weekly_run_time === "string" ? hhmm(raw.weekly_run_time) : "18:00",
    autoTopUps: raw.auto_topups !== false,
    docGraceDays: n(raw.doc_grace_days, 2),
    offlineDocDays: n(raw.offline_doc_days, 14),
    paperMaxMb: n(raw.paper_max_mb, 15),
    docKinds: kinds.length ? kinds : ["case"],
    // Only once the column exists (2026_12_20_opd_choices_lock.sql).
    // The OPD dates the admin set (students are asked only once both are set).
    startDate: typeof raw.start_date === "string" ? raw.start_date.slice(0, 10) : null,
    endDate: typeof raw.end_date === "string" ? raw.end_date.slice(0, 10) : null,
    ...("choices_lock_at" in raw ? { choicesLockAt: typeof raw.choices_lock_at === "string" ? new Date(raw.choices_lock_at).toISOString() : null } : {}),
    ...("choices_lock_on" in raw ? { choicesLockOn: typeof raw.choices_lock_on === "string" ? raw.choices_lock_on.slice(0, 10) : null } : {}),
    startRules: [...startRules].sort((a, b) => a.duration_key.localeCompare(b.duration_key)).map((r) => ({ durationKey: r.duration_key, startDate: r.start_date })),
    version: n(raw.plan_version, 0),
  };
}

type PaperCount = { due: number; overdue: number; toReview: number };

/**
 * What each student still has to send, counted as the student sees it (../case-count.ts toSendOf:
 * one PDF per OPD day, one per offline case), and what waits for the admin's check.
 */
async function paperCounts(db: Db, cohortId: string, userIds: readonly string[], now: number): Promise<Map<string, PaperCount>> {
  const out = new Map<string, PaperCount>();
  const [b, records, papers] = await Promise.all([
    loadBundle(db, cohortId, undefined, { now }),
    allRows(() => db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void").order("id")).then((r) => softOpd(r, [] as PaperRecord[]) ?? []),
    allRows(() => db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId).order("id")).then((r) => softOpd(r, [] as PaperLite[]) ?? []),
  ]);
  const dayOf = new Map(records.map((r) => [r.id, r.assignment_id ?? r.id]));
  const group = <T extends { user_id: string }>(rows: readonly T[]) => {
    const m = new Map<string, T[]>();
    for (const r of rows) (m.get(r.user_id) ?? m.set(r.user_id, []).get(r.user_id)!).push(r);
    return m;
  };
  const recBy = group(records);
  const papBy = group(papers);
  const today = localDate(now);
  for (const u of userIds) {
    const mine = papBy.get(u) ?? [];
    const { due, overdue, changes } = toSendOf({ visits: myVisits(b, u, today), records: recBy.get(u) ?? [], papers: mine, today });
    const toReview = new Set(mine.filter((p) => p.status === "submitted" || p.status === "under_review").map((p) => dayOf.get(p.case_id) ?? p.case_id)).size;
    out.set(u, { due: due + changes, overdue, toReview });
  }
  return out;
}

type PaperRecord = { id: string; user_id: string; source: string; completion: string; assignment_id: string | null; paper_due_on: string | null };
type PaperLite = { case_id: string; user_id: string; kind: string; status: string; version: number };

export type BoardQuery = { list?: string | null; q?: string | null; sort?: string | null };

/** Every row of the cohort (before list, search and sort). */
export async function boardRows(db: Db, loaded: Loaded, now: number): Promise<{ rows: ClinicOpdBoardRow[]; out: EngineOutput | null }> {
  const { input, bundle } = loaded;
  const today = input.today;
  let out: EngineOutput | null = null;
  try {
    out = planOpd(input);
  } catch (e) {
    console.warn("opd board preview failed:", e instanceof Error ? e.message : e);
  }
  const profiles = new Map(bundle.profiles.map((p) => [p.user_id, p]));
  const members = new Map(bundle.members.map((m) => [m.user_id, m]));
  const staff = new Map(bundle.staff.map((s) => [s.user_id, s]));
  const offline = new Map<string, number>();
  const done = new Map<string, number>();
  for (const r of bundle.records) {
    if (r.completion === "void") continue;
    done.set(r.user_id, (done.get(r.user_id) ?? 0) + 1);
    if (r.source !== "opd") offline.set(r.user_id, (offline.get(r.user_id) ?? 0) + 1);
  }
  const extrasOf = new Map(bundle.quotas.map((q) => [q.user_id, q.extras]));
  const papers = await paperCounts(db, bundle.cohortId, input.students.map((s) => s.userId), now);
  const weekAgo = now - 7 * 86_400_000;
  const changed = new Set(bundle.events.filter((e) => e.user_id && Date.parse(e.created_at) >= weekAgo && ["added", "removed", "moved"].includes(e.action)).map((e) => e.user_id!));
  const waiting = new Map((out?.waiting ?? []).map((w) => [w.userId, w]));
  const late = new Map((out?.cannotFinish ?? []).map((c) => [c.userId, c]));
  const broken = new Map((out?.cannotPlan ?? []).map((c) => [c.userId, c]));
  // Each student's stretches of days away, newest first (admin board only; before the update there are none to send).
  const rangesBy = new Map<string, ReturnType<typeof rangeView>[]>();
  if (loaded.ranges) for (const r of loaded.ranges.filter(shown).sort((x, y) => (x.from_date < y.from_date ? 1 : x.from_date > y.from_date ? -1 : 0))) rangesBy.set(r.user_id, [...(rangesBy.get(r.user_id) ?? []), rangeView(r)]);

  // Who each student travels with (admin links; admins only).
  const partners = travelsWith(new Map(Object.entries(bundle.pairs ?? {})), loaded.names);

  const rows = input.students.map((s): ClinicOpdBoardRow => {
    const p = profiles.get(s.userId);
    const name = loaded.names.get(s.userId);
    const required = Number.isFinite(s.required) ? s.required : casesAskedOf(null, [{ count: extrasOf.get(s.userId) ?? 0 }]);
    const doneN = done.get(s.userId) ?? 0;
    const remaining = Math.max(0, required - doneN);
    const next = input.current.filter((d) => d.userId === s.userId && d.date >= today && !d.logged).sort((a, b) => `${a.date}|${a.batch}`.localeCompare(`${b.date}|${b.batch}`))[0];
    const pc = papers.get(s.userId) ?? { due: 0, overdue: 0, toReview: 0 };
    const finished = s.status === "finished_by_admin" || (Number.isFinite(s.required) && casesLeft(s) <= 0 && remaining === 0);
    const active = s.status === "active";
    const lists: ClinicOpdBoardList[] = [];
    const notStarted = active && s.startDate > today;
    if (active && !finished && !notStarted && !next) lists.push("to_schedule");
    if (waiting.has(s.userId)) lists.push("waiting");
    if (active && remaining > 0) lists.push("cases_left");
    if (pc.due + pc.overdue > 0) lists.push("papers_upload");
    if (pc.toReview > 0) lists.push("papers_review");
    if (finished) lists.push("finished");
    if (notStarted) lists.push("not_started");
    if (changed.has(s.userId)) lists.push("changed_week");
    const note = broken.get(s.userId)?.reason ?? late.get(s.userId)?.reason ?? waiting.get(s.userId)?.text ?? null;
    return {
      userId: s.userId,
      name: name?.name ?? null,
      roll: name?.roll ?? null,
      status: s.status,
      priority: staff.get(s.userId)?.priority ?? "normal",
      duration: durationOf(p?.duration_key, p?.duration_weeks),
      shift: shiftShown<ClinicOpdShift>({ inTeam: Boolean(bundle.teams[s.userId]), answer: p?.shift, pick: members.get(s.userId)?.batch }),
      startDate: s.startDate,
      endDate: s.endDate,
      cases: { done: doneN, offline: offline.get(s.userId) ?? 0, required, remaining },
      next: next ? { date: next.date, batch: next.batch } : null,
      papers: pc,
      lists,
      note,
      staffNote: staff.get(s.userId)?.note?.trim() || null,
      ...(loaded.ranges ? { ranges: rangesBy.get(s.userId) ?? [] } : {}),
      // Every row says who they travel with (maybe nobody) once pairs exist, so an admin can link a first partner.
      ...(bundle.pairsReady || partners.has(s.userId) ? { travelsWith: partners.get(s.userId) ?? [] } : {}),
      prefs: missingOpdPrefs(p ?? null, members.get(s.userId)?.batch ?? null).length ? "waiting" : "filled",
      onList: p?.on_list ?? null,
    };
  });
  return { rows, out };
}

/** Search (name or roll, any part, any case), one list, and a sort. */
export function filterRows(rows: readonly ClinicOpdBoardRow[], q: BoardQuery): ClinicOpdBoardRow[] {
  const text = (q.q ?? "").trim().toLowerCase();
  const list = LISTS.includes(q.list as ClinicOpdBoardList) ? (q.list as ClinicOpdBoardList) : null;
  const out = rows.filter((r) => (!list || r.lists.includes(list)) && (!text || (r.name ?? "").toLowerCase().includes(text) || (r.roll ?? "").toLowerCase().includes(text)));
  const byName = (a: ClinicOpdBoardRow, b: ClinicOpdBoardRow) => (a.name ?? "").localeCompare(b.name ?? "") || a.userId.localeCompare(b.userId);
  const rank = { high: 0, normal: 1, low: 2 } as const;
  const sorts: Record<string, (a: ClinicOpdBoardRow, b: ClinicOpdBoardRow) => number> = {
    name: byName,
    start: (a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? "") || byName(a, b),
    end: (a, b) => (a.endDate ?? "9999").localeCompare(b.endDate ?? "9999") || byName(a, b),
    next: (a, b) => (a.next ? `${a.next.date}|${a.next.batch}` : "~").localeCompare(b.next ? `${b.next.date}|${b.next.batch}` : "~") || byName(a, b),
    remaining: (a, b) => b.cases.remaining - a.cases.remaining || byName(a, b),
    priority: (a, b) => rank[a.priority] - rank[b.priority] || byName(a, b),
  };
  return out.sort(sorts[q.sort ?? "name"] ?? byName);
}

export async function opdBoard(db: Db, who: Who, cohort: string | null | undefined, q: BoardQuery, now: number): Promise<ClinicOpdBoard> {
  const { cohortId } = await adminCohort(db, cohort);
  if (!cohortId) throw new ApiFail("not_found", "Make a cohort first.");
  const loaded = await loadCohort(db, cohortId, now);
  if (!loaded) throw await notReadyFail(db, cohortId);
  const list = await seenCohorts(db, cohortId);
  const me = list.find((c) => c.id === cohortId);
  const readOnly = Boolean(me?.completed);
  const { rows, out } = await boardRows(db, loaded, now);
  const counts = Object.fromEntries(LISTS.map((l) => [l, rows.filter((r) => r.lists.includes(l)).length])) as Record<ClinicOpdBoardList, number>;
  const nameOf = (id: string) => loaded.names.get(id)?.name ?? null;

  const runs = softOpd(await db.from("clinic_opd_runs").select("*").eq("cohort_id", cohortId).order("started_at", { ascending: false }).limit(10), [] as RunRow[]) ?? [];
  const actorNames = new Map<string, string | null>();
  for (const ids of chunk([...new Set(runs.map((r) => r.actor).filter((x): x is string => !!x))])) {
    const { data } = await db.from("profiles").select("id, name").in("id", ids);
    for (const p of (data ?? []) as { id: string; name: string | null }[]) actorNames.set(p.id, p.name);
  }
  const anyName = (id: string) => nameOf(id) ?? actorNames.get(id) ?? null;
  const last = runs.find((r) => r.status !== "running" && r.status !== "proposed") ?? null;
  const waitingRun = runs.find((r) => r.status === "proposed") ?? null;
  const proposalChanges = ((waitingRun?.proposal?.changes ?? []) as { userId: string; reason?: string; kind: string; from?: { date: string; batch: "morning" | "evening" } | null; to?: { date: string; batch: "morning" | "evening" } | null }[]).map((c) => ({
    userId: c.userId,
    name: nameOf(c.userId),
    text: c.kind === "moved" && c.from && c.to ? `Move ${fmtSeat(c.from)} to ${fmtSeat(c.to)}. ${c.reason ?? ""}`.trim() : c.kind === "added" && c.to ? `Add ${fmtSeat(c.to)}. ${c.reason ?? ""}`.trim() : c.from ? `Remove ${fmtSeat(c.from)}. ${c.reason ?? ""}`.trim() : (c.reason ?? ""),
  }));

  const s = loaded.settings;
  const fix = [
    ...impossibleDays(loaded.input, loaded.input.current).map((f) => ({ date: f.date, batch: f.batch, userId: f.userId, name: nameOf(f.userId), text: f.text })),
    ...loaded.strangers.map((f) => ({ date: f.date, batch: f.batch, userId: f.userId, name: nameOf(f.userId), text: "No longer a student of this cohort" })),
  ];
  const awayRequests = await pendingRequests(db, cohortId, nameOf);
  const dirtyReasons = Array.isArray(s.dirty_reasons) ? (s.dirty_reasons as unknown[]).map(String) : [];
  return {
    v: 1,
    cohortId,
    cohorts: [...list].sort((a, b) => Number(Boolean(a.completed || a.ended)) - Number(Boolean(b.completed || b.ended))).map((c) => ({ id: c.id, name: c.name, completed: Boolean(c.completed) || Boolean(c.ended) })),
    readOnly,
    canWrite: !readOnly && (await can(db, who, "opd.schedule", cohortId)),
    counts,
    rows: filterRows(rows, q),
    free: (out?.free ?? []).map((f) => ({ date: f.date, batch: f.batch, free: f.free, text: f.text })),
    needsFix: fix,
    rules: rulesView(s, loaded.bundle.startRules),
    lastRun: last ? runView(last, anyName) : null,
    proposal: waitingRun ? { ...runView(waitingRun, anyName), changes: proposalChanges } : null,
    dirty: s.dirty_at ? { since: s.dirty_at, reasons: dirtyReasons } : null,
    ...(awayRequests ? { awayRequests } : {}),
    ...(out ? { pairSplits: splitViews(out.pairSplits, nameOf) } : {}),
    prefsCount: prefsCountOf(rows),
  };
}

/** Students on the OPD list, and how many of them filled their OPD preferences (before any search or list). */
export function prefsCountOf(rows: readonly Pick<ClinicOpdBoardRow, "prefs" | "onList">[]): { filled: number; waiting: number; onList: number } {
  const on = rows.filter((r) => r.onList === true);
  const waiting = on.filter((r) => r.prefs === "waiting").length;
  return { filled: on.length - waiting, waiting, onList: on.length };
}

/** One student's board row (after a change on the student panel). */
export async function boardRowOf(db: Db, cohortId: string, userId: string, now: number): Promise<ClinicOpdBoardRow | null> {
  const loaded = await loadCohort(db, cohortId, now);
  if (!loaded) return null;
  const { rows } = await boardRows(db, loaded, now);
  return rows.find((r) => r.userId === userId) ?? null;
}

/** Internship end from a start date and a length (for the student's own card). */
export function endFrom(start: string | null, key: ClinicOpdDurationKey | null, weeks: number | null, override: string | null): string | null {
  if (override) return override;
  const days = durationDays(key, weeks);
  return start && days ? addDays(start, days - 1) : null;
}
