import "server-only";
import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { batchIdFor } from "@/lib/notify/send";
import type { ClinicOpdRun, ClinicOpdRunStatus, ClinicOpdRunTrigger, ClinicOpdViolation } from "@/lib/app-api/contract";
import { isTestCohort } from "@/lib/test-mode/rules";
import type { Db } from "../data";
import { applyArgs, decideRun, runSummary, violationRows, type ApplyArgs, type EngineMode } from "../opd-store";
import { addDays, hhmm, localDate, localTime, weekday } from "../time";
import { checkPlan } from "./check";
import { fmtSeat } from "./explain";
import { cohortCompleted, modeOf, opdSettingsRaw, softOpd } from "./guard";
import { cohortName, loadCohort, opdEndTime, type Loaded } from "./load";
import type { SessionRow } from "../types";
import { callApply, type ApplyResult } from "./apply";
import { sendScheduleNotices, type NoticeReport } from "./notify";
import { inputHash, planOpd } from "./plan";
import { lastDateOf } from "./rank";
import type { EngineInput, EngineOutput, Shift, Violation } from "./types";

/**
 * One planner run for one cohort: load, plan, ALWAYS check the plan with the
 * independent checker, and only then write it through clinic_opd_apply.
 *
 *   refused by the checker or the database: nothing is written, the current days
 *     stay, the run is stored as refused with the broken rules, and the Super
 *     Admins get one in-app notice naming student, date and rule, plus the kept
 *     days that can no longer happen (to fix by hand).
 *   same input as the last applied run: nothing to do (no write, no notice).
 *   Show me first (review): the plan is stored as a proposal; Apply writes it.
 *   On (auto): written at once, then the students are told.
 *
 * Before the OPD planning update everything here answers "not_ready" and does nothing.
 */

export type PlanDeps = { db: Db; now: number; notify: (i: NotifyInput) => Promise<NotifyReport> };

export type RunOutcome = {
  status: ClinicOpdRunStatus | "off" | "not_ready" | "completed" | "busy" | "skipped";
  runId: string | null;
  counts?: { added: number; moved: number; removed: number; students: number };
  violations?: ClinicOpdViolation[];
  error?: string | null;
  notices?: NoticeReport;
};

/** A run still "running" after this long is taken over (it crashed). */
export const STALE_RUN_MS = 5 * 60_000;
/** A marked cohort waits this long after its last mark (a burst of logs plans once). */
export const DIRTY_DELAY_MS = 2 * 60_000;
/** The daily top-up (missed days, start dates arriving) runs on the first tick at or after this India time. */
export const DAILY_FROM = "07:00";

type RunRow = {
  id: string;
  cohort_id: string;
  trigger: ClinicOpdRunTrigger;
  status: ClinicOpdRunStatus;
  input_hash: string | null;
  summary: Record<string, unknown> | null;
  proposal: Record<string, unknown> | null;
  violations: ClinicOpdViolation[] | null;
  error: string | null;
  actor: string | null;
  reasons?: string[] | null;
  started_at: string;
  finished_at: string | null;
};

/* ------------------------------------------------------------ helpers */

/** Kept days that can no longer happen: approved leave, a closed session, after the last date. The admin fixes these by hand. */
export function impossibleDays(input: EngineInput, days: readonly { userId: string; date: string; batch: Shift }[]): { userId: string; date: string; batch: Shift; text: string }[] {
  const students = new Map(input.students.map((s) => [s.userId, s]));
  const sessions = new Map(input.sessions.map((s) => [`${s.date}|${s.batch}`, s]));
  const holidays = new Set(input.holidays ?? []);
  const cancelled = new Set((input.cancelled ?? []).map((c) => `${c.date}|${c.batch}`));
  const out: { userId: string; date: string; batch: Shift; text: string }[] = [];
  for (const d of days) {
    if (d.date < input.today) continue;
    const s = students.get(d.userId);
    const sess = sessions.get(`${d.date}|${d.batch}`);
    const last = s ? lastDateOf(s, input.rules) : null;
    let text: string | null = null;
    if (s?.leave?.includes(d.date)) text = "On approved leave that day";
    else if (holidays.has(d.date) || sess?.closedReason === "holiday") text = "That date is a holiday";
    else if (cancelled.has(`${d.date}|${d.batch}`) || sess?.closedReason === "cancelled") text = "That session is cancelled";
    else if (!sess || !sess.open) text = "There is no OPD session then";
    else if (last && d.date > last) text = "After the internship ends";
    if (text) out.push({ userId: d.userId, date: d.date, batch: d.batch, text });
  }
  return out.sort((a, b) => `${a.date}|${a.batch}|${a.userId}`.localeCompare(`${b.date}|${b.batch}|${b.userId}`));
}

export function countsOf(out: Pick<EngineOutput, "stats">) {
  return { added: out.stats.added, moved: out.stats.moved, removed: out.stats.removed, students: out.stats.students };
}

async function finishRun(db: Db, runId: string, patch: Record<string, unknown>, now: number): Promise<void> {
  const { error } = await db.from("clinic_opd_runs").update({ finished_at: new Date(now).toISOString(), ...patch }).eq("id", runId);
  if (error) console.error("opd run not finished:", error.code, error.message);
}

/** Clears "needs re-planning" only when nothing marked it again while this run was working. */
async function clearDirty(db: Db, cohortId: string, seen: string | null): Promise<void> {
  if (!seen) return;
  await db.from("clinic_opd_settings").update({ dirty_at: null, dirty_reasons: [] }).eq("cohort_id", cohortId).eq("dirty_at", seen);
}

/** Starts a run row: one per cohort at a time. A run stuck as running for 5 minutes is taken over. */
async function claimRun(db: Db, cohortId: string, row: Record<string, unknown>, now: number): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const id = crypto.randomUUID();
    const { error } = await db.from("clinic_opd_runs").insert({ id, cohort_id: cohortId, status: "running", started_at: new Date(now).toISOString(), ...row });
    if (!error) return id;
    if (error.code !== "23505") throw new Error(`opd run not started: ${error.message}`);
    const cutoff = new Date(now - STALE_RUN_MS).toISOString();
    const took = await db.from("clinic_opd_runs").update({ status: "failed", error: "Stopped: it ran too long.", finished_at: new Date(now).toISOString() }).eq("cohort_id", cohortId).eq("status", "running").lt("started_at", cutoff).select("id");
    if (!took.data?.length) return null;
  }
  return null;
}

/**
 * After a write, the facts the next run would see (with the new days' ids and
 * the moves just counted) are hashed and kept as the last applied hash, so a
 * run with nothing new is skipped instead of planning again. Only when no other
 * write came in between (the version is still the one this write made) and no
 * change was marked meanwhile.
 */
async function rememberSettled(db: Db, cohortId: string, now: number, version: number | undefined): Promise<void> {
  if (version === undefined) return;
  try {
    const after = await loadCohort(db, cohortId, now);
    // A change marked while the plan was being made is already in these facts but was not planned for:
    // keeping their hash would skip the re-plan it needs. Only facts with no mark waiting are "settled".
    if (!after || after.settings.plan_version !== version || after.settings.dirty_at) return;
    await db.from("clinic_opd_settings").update({ last_applied_hash: inputHash(after.input) }).eq("cohort_id", cohortId).eq("plan_version", version).is("dirty_at", null);
  } catch (e) {
    console.warn("opd settled hash not kept:", e instanceof Error ? e.message : e);
  }
}

/** The Super Admins (real, not blocked). */
async function superAdmins(db: Db): Promise<string[]> {
  const { data } = await db.from("profiles").select("id, status, is_test").eq("role", "admin");
  return ((data ?? []) as { id: string; status?: string | null; is_test?: boolean | null }[]).filter((p) => p.status !== "blocked" && p.is_test !== true).map((p) => p.id);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** The alert for a refused or failed run: what broke (student, date, rule) and the days to fix by hand. Sent once per run. */
export function alertText(cohort: string | null, violations: readonly ClinicOpdViolation[], fix: readonly { name: string | null; date: string; batch: Shift; text: string }[], error: string | null): { title: string; lines: string[] } {
  const lines = [`Automatic OPD planning did not finish for ${cohort?.trim() || "a cohort"}. Nothing was changed. The current days stay. Open OPD and press Plan again now after fixing it.`];
  for (const v of violations.slice(0, 8)) {
    const where = v.date ? `${v.batch ? fmtSeat({ date: v.date, batch: v.batch }) : v.date}` : null;
    lines.push([v.name ?? (v.userId ? "A student" : null), where, `${v.rule}: ${v.text}`].filter(Boolean).join(", "));
  }
  if (violations.length > 8) lines.push(`And ${violations.length - 8} more. Open OPD to see them all.`);
  if (error) lines.push(error);
  if (fix.length) {
    lines.push("These kept days can no longer happen. Fix them by hand:");
    for (const f of fix.slice(0, 8)) lines.push(`${f.name ?? "A student"}, ${fmtSeat(f)}: ${f.text}.`);
    if (fix.length > 8) lines.push(`And ${fix.length - 8} more.`);
  }
  return { title: "OPD planning needs you", lines };
}

async function alertAdmins(deps: PlanDeps, cohortId: string, runId: string, violations: readonly ClinicOpdViolation[], fix: readonly { name: string | null; date: string; batch: Shift; text: string }[], error: string | null): Promise<void> {
  try {
    const admins = await superAdmins(deps.db);
    if (!admins.length) return;
    const msg = alertText(await cohortName(deps.db, cohortId).catch(() => null), violations, fix, error);
    const res = await deps.notify({
      userIds: admins,
      title: msg.title,
      html: `${msg.lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p><a href="/admin/clinic/opd-board?cohort=${cohortId}">Open OPD</a></p>`,
      type: "message",
      sentBy: null,
      batchId: batchIdFor(`opd-alert:${runId}`),
    });
    if (!res.error || res.alreadySent) await deps.db.from("clinic_opd_runs").update({ alerted_at: new Date(deps.now).toISOString() }).eq("id", runId);
  } catch (e) {
    console.error("opd alert not sent:", e instanceof Error ? e.message : e);
  }
}

const named = (loaded: Loaded) => (id: string) => loaded.names.get(id)?.name ?? null;

/* --------------------------------------------------------------- run */

export type RunOpts = {
  trigger: ClinicOpdRunTrigger;
  actor: string | null;
  reasons?: string[];
  /** Keep a run row even when nothing changed (the weekly and daily runs, and "Plan now"). */
  record?: boolean;
};

export async function runPlanner(deps: PlanDeps, cohortId: string, opts: RunOpts): Promise<RunOutcome> {
  const { db, now } = deps;
  const raw = await opdSettingsRaw(db, cohortId);
  if (!raw) return { status: "not_ready", runId: null };
  const mode: EngineMode = modeOf(raw);
  if (mode === "off") return { status: "off", runId: null };
  if ((await cohortCompleted(db, cohortId)).completed) return { status: "completed", runId: null };

  const loaded = await loadCohort(db, cohortId, now);
  if (!loaded) return { status: "not_ready", runId: null };
  const { input, settings } = loaded;
  const dirtySeen = settings.dirty_at;
  const manual = opts.trigger === "manual";
  const record = manual || Boolean(opts.record);

  // Nothing changed since the last applied plan, or since a plan that was refused or is waiting for Apply.
  let hash: string | null = null;
  try {
    hash = inputHash(input);
  } catch {
    hash = null;
  }
  const latest = softOpd(await db.from("clinic_opd_runs").select("*").eq("cohort_id", cohortId).neq("status", "running").order("started_at", { ascending: false }).limit(1), [] as RunRow[])?.[0] ?? null;
  const sameAsApplied = hash !== null && hash === settings.last_applied_hash;
  const sameAsLatest = hash !== null && latest?.input_hash === hash && (latest.status === "refused" || latest.status === "proposed" || latest.status === "noop");
  if (sameAsApplied || (sameAsLatest && !manual)) {
    await clearDirty(db, cohortId, dirtySeen);
    if (!record) return { status: "skipped", runId: null };
    if (manual && latest?.status === "proposed" && latest.input_hash === hash) return { status: "proposed", runId: latest.id };
  }

  const runId = await claimRun(db, cohortId, { trigger: opts.trigger, reasons: (opts.reasons ?? []).slice(0, 50), mode, seed: input.seed, plan_version_before: settings.plan_version, input_hash: hash, actor: opts.actor }, now);
  if (!runId) return { status: "busy", runId: null };

  if (sameAsApplied || (sameAsLatest && !manual)) {
    await finishRun(db, runId, { status: "noop" }, now);
    return { status: "noop", runId };
  }

  let out: EngineOutput;
  try {
    out = planOpd(input);
  } catch (e) {
    const error = `The planner could not read this cohort's data: ${e instanceof Error ? e.message : String(e)}`.slice(0, 2000);
    console.error("opd plan failed:", error);
    await finishRun(db, runId, { status: "failed", error }, now);
    await clearDirty(db, cohortId, dirtySeen);
    await alertAdmins(deps, cohortId, runId, [], [], error);
    return { status: "failed", runId, error };
  }

  // The gate: an independent check of every plan, before any write.
  let violations: Violation[];
  try {
    violations = checkPlan(input, out);
  } catch (e) {
    violations = [{ rule: "checker", text: `The check itself failed: ${e instanceof Error ? e.message : String(e)}` }];
  }
  const decision = decideRun(mode, null, out, violations);
  const counts = countsOf(out);
  const summary = { ...runSummary(out), counts };

  if (decision.kind === "refused") return refuse(deps, loaded, runId, decision.violations.map((v) => v), summary, null, dirtySeen);
  if (decision.kind === "noop") {
    await finishRun(db, runId, { status: "noop", summary, input_hash: out.inputHash }, now);
    await clearDirty(db, cohortId, dirtySeen);
    return { status: "noop", runId, counts };
  }
  const args = applyArgs(out, { cohortId, version: settings.plan_version, runId, actor: opts.actor, dirtySeen });
  if (decision.kind === "propose") {
    // One waiting proposal per cohort: an older one is replaced.
    await db.from("clinic_opd_runs").update({ status: "discarded", finished_at: new Date(now).toISOString(), error: "Replaced by a newer plan." }).eq("cohort_id", cohortId).eq("status", "proposed");
    const proposal = { args, changes: out.changes.map((c) => ({ userId: c.userId, kind: c.kind, code: c.code, from: c.from, to: c.to, reason: c.reason })), inputHash: out.inputHash, version: settings.plan_version };
    await finishRun(db, runId, { status: "proposed", summary, proposal, input_hash: out.inputHash }, now);
    await clearDirty(db, cohortId, dirtySeen);
    return { status: "proposed", runId, counts };
  }
  return write(deps, loaded, runId, args, out, summary, dirtySeen);
}

async function refuse(deps: PlanDeps, loaded: Loaded, runId: string, violations: Violation[], summary: Record<string, unknown>, error: string | null, dirtySeen: string | null): Promise<RunOutcome> {
  const nameOf = named(loaded);
  const rows = violationRows(violations, nameOf) as ClinicOpdViolation[];
  // Nothing was written: the kept days are the current ones.
  const fix = impossibleDays(loaded.input, loaded.input.current).map((f) => ({ ...f, name: nameOf(f.userId) }));
  console.error(`opd plan refused (${loaded.bundle.cohortId}):`, rows.map((r) => `${r.rule} ${r.userId ?? ""} ${r.date ?? ""}: ${r.text}`).join(" | "));
  await finishRun(deps.db, runId, { status: "refused", violations: rows, summary: { ...summary, needsFix: fix }, error }, deps.now);
  await clearDirty(deps.db, loaded.bundle.cohortId, dirtySeen);
  await alertAdmins(deps, loaded.bundle.cohortId, runId, rows, fix, error);
  return { status: "refused", runId, violations: rows, error };
}

const DB_RULE: Record<string, string> = {
  stale: "The days changed while planning",
  refused: "The database refused a change",
  conflict: "A student would have two days on one date",
  over_seats: "A session would be over its seats",
  completed: "The cohort is completed",
  engine_off: "Automatic planning was switched off",
};

/** The database's refusal as rule lines for the admin. */
export function dbViolations(r: ApplyResult): Violation[] {
  const rule = DB_RULE[r.status] ?? "Database";
  if (r.sessions?.length) return r.sessions.map((s) => ({ rule, date: s.date, batch: s.batch, text: `${s.used} people for ${s.seats} seats.` }));
  if (r.rows?.length) return r.rows.map((x) => ({ rule, userId: x.user_id, date: x.date, batch: x.batch, text: x.why ?? "refused" }));
  return [{ rule, text: r.message ?? r.status }];
}

async function write(deps: PlanDeps, loaded: Loaded, runId: string, args: ApplyArgs, out: EngineOutput | null, summary: Record<string, unknown>, dirtySeen: string | null): Promise<RunOutcome> {
  const { db, now } = deps;
  const cohortId = loaded.bundle.cohortId;
  const r = await callApply(db, args);
  if (r.ok) {
    const fix = out ? impossibleDays(loaded.input, out.schedule).map((f) => ({ ...f, name: named(loaded)(f.userId) })) : [];
    await db.from("clinic_opd_runs").update({ summary: { ...summary, needsFix: fix } }).eq("id", runId);
    await rememberSettled(db, cohortId, now, r.version);
    const notices = await sendScheduleNotices(db, cohortId, now, deps.notify).catch((e: unknown) => ({ sent: 0, held: 0, quiet: 0, errors: [e instanceof Error ? e.message : String(e)] }));
    return { status: "applied", runId, counts: summary.counts as RunOutcome["counts"], notices };
  }
  if (r.status === "stale") {
    // The days changed while planning (an admin edit): nothing written; the next tick plans again.
    await finishRun(db, runId, { status: "stale", summary, error: "The days changed while planning. It will plan again." }, now);
    return { status: "stale", runId };
  }
  if (r.status === "not_ready" || r.status === "engine_off" || r.status === "completed") {
    await finishRun(db, runId, { status: "discarded", summary, error: r.status }, now);
    return { status: "discarded", runId, error: r.status };
  }
  if (r.status === "error") {
    await finishRun(db, runId, { status: "failed", summary, error: (r.message ?? "error").slice(0, 2000) }, now);
    await alertAdmins(deps, cohortId, runId, [], [], "The database did not save the plan. Nothing was changed.");
    return { status: "failed", runId, error: r.message ?? null };
  }
  return refuse(deps, loaded, runId, dbViolations(r), summary, null, dirtySeen);
}

/* ------------------------------------------------------ Show me first */

export const FACTS_CHANGED = "The facts changed since this plan was made. Plan again now.";

/** Apply a waiting proposal (the admin pressed Apply). Refused when anything the plan depends on changed since it was made. */
export async function applyProposal(deps: PlanDeps, runId: string, actor: string): Promise<RunOutcome> {
  const { db, now } = deps;
  const run = softOpd(await db.from("clinic_opd_runs").select("*").eq("id", runId).maybeSingle(), null as RunRow | null);
  if (!run) return { status: "not_ready", runId: null };
  if (run.status !== "proposed" || !run.proposal) return { status: run.status, runId, error: "This plan is no longer waiting. Plan again now." };
  const loaded = await loadCohort(db, run.cohort_id, now);
  if (!loaded) return { status: "not_ready", runId: null };
  // The plan was made for the facts of that moment. Any change since (a log, leave, a quota, a mark waiting,
  // another day) can make it wrong even when the days themselves did not change: refused, nothing written.
  if (inputHash(loaded.input) !== run.proposal.inputHash || loaded.settings.dirty_at) {
    await finishRun(db, runId, { status: "stale", error: FACTS_CHANGED }, now);
    return { status: "stale", runId, error: FACTS_CHANGED };
  }
  const args = { ...(run.proposal.args as ApplyArgs), p_actor: actor, p_run: runId };
  // Claim it so two presses never apply twice.
  const claimed = await db.from("clinic_opd_runs").update({ decided_by: actor, decided_at: new Date(now).toISOString() }).eq("id", runId).eq("status", "proposed").is("decided_at", null).select("id");
  if (!claimed.data?.length) return { status: run.status, runId, error: "This plan is already being applied." };
  const r = await callApply(db, args);
  if (r.ok) {
    await rememberSettled(db, run.cohort_id, now, r.version);
    const notices = await sendScheduleNotices(db, run.cohort_id, now, deps.notify).catch(() => undefined);
    return { status: "applied", runId, counts: (run.summary?.counts as RunOutcome["counts"]) ?? undefined, notices };
  }
  if (r.status === "stale") {
    await finishRun(db, runId, { status: "stale", error: FACTS_CHANGED }, now);
    return { status: "stale", runId, error: FACTS_CHANGED };
  }
  return refuse(deps, loaded, runId, dbViolations(r), run.summary ?? {}, null, null);
}

export async function discardProposal(db: Db, runId: string, actor: string, now: number): Promise<RunOutcome> {
  const rows = softOpd(await db.from("clinic_opd_runs").update({ status: "discarded", decided_by: actor, decided_at: new Date(now).toISOString(), finished_at: new Date(now).toISOString() }).eq("id", runId).eq("status", "proposed").select("id"), [] as { id: string }[]);
  if (rows === null) return { status: "not_ready", runId: null };
  return { status: rows.length ? "discarded" : "noop", runId };
}

/* ------------------------------------------------------------- views */

export function runView(row: RunRow, nameOf: (id: string) => string | null = () => null): ClinicOpdRun {
  const c = (row.summary?.counts ?? {}) as Partial<ClinicOpdRun["counts"]>;
  return {
    id: row.id,
    trigger: row.trigger,
    status: row.status,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    counts: { added: c.added ?? 0, moved: c.moved ?? 0, removed: c.removed ?? 0, students: c.students ?? 0 },
    violations: (row.violations ?? []).map((v) => ({ ...v, name: v.name ?? (v.userId ? nameOf(v.userId) : null) })),
    error: row.status === "failed" || row.status === "stale" ? row.error : null,
    by: row.actor ? nameOf(row.actor) : null,
  };
}

export type { RunRow };

/* -------------------------------------------------------------- cron */

/** The date of this week's automatic run (on or before today), or null when it is still to come today. */
export function weeklyDue(now: number, day: number, time: string, lastOn: string | null): string | null {
  const today = localDate(now);
  let on = addDays(today, -((weekday(today) - day + 7) % 7));
  if (on === today && localTime(now) < hhmm(time)) on = addDays(on, -7);
  return !lastOn || lastOn < on ? on : null;
}

/** Longest a marked cohort waits: a run at most this long after the first waiting mark, however often marks come. */
export const DIRTY_MAX_WAIT_MS = 10 * 60_000;

/**
 * A marked cohort is planned 2 minutes after its newest mark (a burst plans once), but never later than
 * 10 minutes after the first waiting mark. dirty_since counts only when it is from after the last run
 * (before 2026_12_20_opd_marks_and_notices.sql there is none and the newest mark is used).
 */
export function dirtyDue(row: Record<string, unknown>, now: number): boolean {
  const at = typeof row.dirty_at === "string" ? Date.parse(row.dirty_at) : NaN;
  if (!Number.isFinite(at)) return false;
  if (now - at >= DIRTY_DELAY_MS) return true;
  const since = typeof row.dirty_since === "string" ? Date.parse(row.dirty_since) : NaN;
  const lastRun = typeof row.last_run_at === "string" ? Date.parse(row.last_run_at) : -Infinity;
  const first = Number.isFinite(since) && since >= lastRun && since <= at ? since : at;
  return now - first >= DIRTY_MAX_WAIT_MS;
}

export type CronReport = { ok: boolean; cohorts: number; runs: { cohortId: string; trigger: string; status: string }[]; notices: number; errors: string[]; note?: string };

/**
 * GET /api/internal/cron?task=opd-plan (every 10 minutes). For each cohort the
 * planner runs: send the notices waiting, then at most one run: the weekly run
 * at the set day and time (once a week), else the daily top-up after 7 am (once
 * a day: missed days, start dates arriving), else a re-plan of a cohort marked
 * 2 minutes ago or more. Quiet before the update.
 */
export async function runOpdCron(deps: PlanDeps): Promise<CronReport> {
  const { db, now } = deps;
  const report: CronReport = { ok: true, cohorts: 0, runs: [], notices: 0, errors: [] };
  const all = softOpd(await db.from("clinic_opd_settings").select("*"), [] as Record<string, unknown>[]);
  if (all === null || (all.length && typeof all[0]!.engine_mode !== "string")) return { ...report, note: "the OPD planning database update is not run yet" };
  const on = all.filter((r) => modeOf(r) !== "off");
  report.cohorts = on.length;
  const today = localDate(now);
  for (const row of on) {
    const cohortId = String(row.cohort_id);
    try {
      const cohort = softOpd(await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle(), null as { name?: string; is_test?: boolean | null; completed_at?: string | null } | null);
      if (!cohort || cohort.completed_at) continue;
      if (isTestCohort({ name: cohort.name ?? "", is_test: cohort.is_test ?? null })) continue;
      const n = await sendScheduleNotices(db, cohortId, now, deps.notify);
      report.notices += n.sent;
      report.errors.push(...n.errors.map((e) => `${cohortId}: ${e}`));

      const day = typeof row.weekly_run_day === "number" ? row.weekly_run_day : 0;
      const time = typeof row.weekly_run_time === "string" ? row.weekly_run_time : "18:00";
      const weekOn = weeklyDue(now, day, time, (row.last_weekly_on as string | null) ?? null);
      if (weekOn) {
        const prev = (row.last_weekly_on as string | null) ?? null;
        const q = db.from("clinic_opd_settings").update({ last_weekly_on: weekOn }).eq("cohort_id", cohortId);
        const claimed = await (prev ? q.lt("last_weekly_on", weekOn) : q.is("last_weekly_on", null)).select("cohort_id");
        if (claimed.data?.length) {
          const r = await runPlanner(deps, cohortId, { trigger: "weekly", actor: null, reasons: [`weekly:${weekOn}`], record: true });
          // Another run was working: give the week's slot back so the next tick runs it.
          if (r.status === "busy") await db.from("clinic_opd_settings").update({ last_weekly_on: prev }).eq("cohort_id", cohortId).eq("last_weekly_on", weekOn);
          report.runs.push({ cohortId, trigger: "weekly", status: r.status });
          continue;
        }
      }
      const topUps = row.auto_topups !== false;
      const once = async (key: string) => {
        const done = softOpd(await db.from("clinic_opd_runs").select("id").eq("cohort_id", cohortId).contains("reasons", [key]).limit(1), [] as { id: string }[]);
        return Boolean(done && !done.length);
      };
      // A missed visit: on the first tick after that session ends, once per session (only when someone had a day in it).
      if (topUps) {
        let ran = false;
        for (const batch of ["morning", "evening"] as const) {
          const had = softOpd(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("state", "published").eq("date", today).eq("batch", batch).limit(1), [] as { id: string }[]);
          if (!had?.length) continue;
          const sessions = softOpd(await db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).eq("date", today), [] as SessionRow[]) ?? [];
          if (localTime(now) < opdEndTime(sessions, row, today, batch)) continue;
          const key = `missed:${today}:${batch}`;
          if (!(await once(key))) continue;
          const r = await runPlanner(deps, cohortId, { trigger: "missed", actor: null, reasons: [key], record: true });
          report.runs.push({ cohortId, trigger: "missed", status: r.status });
          ran = true;
          break;
        }
        if (ran) continue;
      }
      if (topUps && localTime(now) >= DAILY_FROM) {
        const key = `daily:${today}`;
        if (await once(key)) {
          const r = await runPlanner(deps, cohortId, { trigger: "missed", actor: null, reasons: [key], record: true });
          report.runs.push({ cohortId, trigger: "missed", status: r.status });
          continue;
        }
      }
      if (topUps && dirtyDue(row, now)) {
        const reasons = Array.isArray(row.dirty_reasons) ? (row.dirty_reasons as unknown[]).map(String) : [];
        const trigger: ClinicOpdRunTrigger = reasons.includes("finish") ? "finish" : "dirty";
        const r = await runPlanner(deps, cohortId, { trigger, actor: null, reasons });
        report.runs.push({ cohortId, trigger, status: r.status });
      }
    } catch (e) {
      report.errors.push(`${cohortId}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  report.ok = report.errors.length === 0;
  return report;
}

/** The real thing: the database, the real sender, the clock. */
export async function runOpdCronNow(): Promise<CronReport> {
  const [{ createAdminClient }, { sendNotifications }] = await Promise.all([import("@/lib/supabase/server"), import("@/lib/notify/send")]);
  return runOpdCron({ db: createAdminClient() as unknown as Db, now: Date.now(), notify: sendNotifications });
}
