import "server-only";
import { refuseInEngineMode } from "./engine/guard";
import type { ClinicBatch, ClinicChangeRequestBody, ClinicDayDecisionBody, ClinicDayDecisionRoundFields, ClinicDayRequest, ClinicMakeupOption, ClinicMyRound } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { loadSettings, must, studentCohort, todayOf, type Db } from "./data";
import { makeupOptions, restoreVisit, type RoundPlan } from "./round-plan";
import { internals, loadRounds, makeupFor, myRound, publishedRound, ROUNDS_NOT_READY } from "./rounds";
import { isWeekdayRow, loadTeams, nextDaysLine, soft, timesOf, toDayRequest, type DayRequestRow } from "./teams";
import type { AssignmentRow } from "./types";

/**
 * Change requests after an OPD schedule is published (round 13): "I cannot
 * come on one of my dates", "Move me to the evening / morning", "Something
 * else". Stored in clinic_day_requests with a `kind`, next to the older fixed
 * weekday requests. Nothing changes until the admin approves; approving
 * applies the change at once and tells the student once.
 */

const WAITING = "You already have a request waiting. Withdraw it first to ask again.";

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** POST /clinic/opd/change-request */
export async function askChange(db: Db, userId: string, body: ClinicChangeRequestBody, now: number): Promise<ClinicMyRound> {
  const c = await studentCohort(db, userId, body.cohortId);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  const rounds = await loadRounds(db, c.cohortId);
  if (rounds === null) throw new ApiFail("unavailable", ROUNDS_NOT_READY);
  // The schedule they have now: the newest published round (the next period may already be collecting answers).
  const cur = publishedRound(rounds);
  if (!cur) throw new ApiFail("conflict", "You can ask for a change once your OPD schedule is out.");
  const mine = must(await db.from("clinic_day_requests").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId), [] as DayRequestRow[]);
  if (mine.some((r) => r.status === "pending")) throw new ApiFail("conflict", WAITING);
  let fromDate: string | null = null;
  let toBatch: ClinicBatch | null = null;
  if (body.kind === "date") {
    if (!body.fromDate) throw new ApiFail("bad_request", "Pick the date you cannot come.", { fields: ["fromDate"] });
    const day = must(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", c.cohortId).eq("user_id", userId).eq("state", "published").eq("date", body.fromDate), [] as { id: string }[]);
    if (!day.length || body.fromDate <= todayOf(now)) throw new ApiFail("bad_request", "Pick one of your coming OPD dates.", { fields: ["fromDate"] });
    fromDate = body.fromDate;
  } else if (body.kind === "batch") {
    const loaded = await loadTeams(db, c.cohortId);
    const mineTeam = loaded?.members.find((m) => m.user_id === userId);
    const now_ = mineTeam ? loaded!.teams.find((t) => t.id === mineTeam.team_id)?.batch : undefined;
    const want: ClinicBatch | undefined = body.toBatch ?? (now_ === "morning" ? "evening" : now_ === "evening" ? "morning" : undefined);
    if (!want) throw new ApiFail("bad_request", "Pick morning or evening.", { fields: ["toBatch"] });
    if (now_ === want) throw new ApiFail("bad_request", `You are already in the ${want}.`, { fields: ["toBatch"] });
    toBatch = want;
  }
  const r = await db.from("clinic_day_requests").insert({
    id: crypto.randomUUID(),
    cohort_id: c.cohortId,
    user_id: userId,
    weekday: null,
    kind: body.kind,
    round_id: cur.id,
    from_date: fromDate,
    to_batch: toBatch,
    reason: body.reason.trim() || null,
    status: "pending",
    created_at: new Date(now).toISOString(),
  });
  if (r.error?.code === "23505") throw new ApiFail("conflict", WAITING);
  must(r, null);
  return myRound(db, userId, c.cohortId, now);
}

/** DELETE /clinic/opd/change-request/:id: withdraw a waiting change request. */
export async function withdrawChange(db: Db, userId: string, id: string, now: number): Promise<ClinicMyRound> {
  const row = soft(await db.from("clinic_day_requests").select("*").eq("id", id).eq("user_id", userId).maybeSingle(), null as DayRequestRow | null);
  if (!row || isWeekdayRow(row)) throw new ApiFail("not_found");
  if (row.status !== "pending") throw new ApiFail("conflict", "This request is already closed.");
  const done = must(await db.from("clinic_day_requests").update({ status: "withdrawn" }).eq("id", id).eq("user_id", userId).eq("status", "pending").select("id"), [] as { id: string }[]);
  if (!done.length) throw new ApiFail("conflict", "This request is already closed.");
  return myRound(db, userId, row.cohort_id, now);
}

/** Replacement dates with a free seat for one of the student's dates, best first. */
export async function changeReplacements(db: Db, cohortId: string, userId: string, date: string, now: number): Promise<ClinicMakeupOption[]> {
  const list = await makeupFor(db, cohortId, userId, date, now);
  return list.sort((a, b) => Number(b.ticked) - Number(a.ticked) || Math.abs(Date.parse(a.date) - Date.parse(date)) - Math.abs(Date.parse(b.date) - Date.parse(date)));
}

/** Takes one visit out of the published plan, with no replacement. */
function dropVisit(plan: RoundPlan, userId: string, date: string): RoundPlan {
  return {
    ...plan,
    visits: plan.visits.filter((v) => !(v.userId === userId && v.date === date)),
    people: plan.people.map((p) => (p.userId === userId ? { ...p, visits: Math.max(0, p.visits - 1) } : p)),
  };
}

/** Applies an approved date or time of day request to the published schedule. Throws (and changes nothing) when it cannot. */
async function applyChange(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<Record<string, unknown>> {
  const rounds = await loadRounds(db, row.cohort_id);
  const cur = rounds ? publishedRound(rounds) : null;
  if (!cur || !cur.plan) throw new ApiFail("conflict", "There is no published schedule to change.");
  if (row.kind === "date") {
    const from = row.from_date!;
    // Today or earlier cannot change, with or without a replacement.
    if (from <= todayOf(now)) throw new ApiFail("conflict", "That date has passed, so it cannot be changed.");
    const to = body.apply?.toDate ?? null;
    const toBatch = body.apply?.toBatch ?? null;
    if (to) {
      await internals.liveEdit(db, cur.id, { action: "visit", userId: row.user_id, fromDate: from, toDate: to, ...(toBatch ? { toBatch } : {}), notify: false }, actor, now);
    } else {
      const ctx = await internals.ctxFor(db, cur, now);
      const a = must(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").eq("date", from), [] as { id: string }[]);
      // Nothing to take off (moved by hand, or a newer request already did it): refused, never stored as applied.
      if (!a.length && !cur.plan.visits.some((v) => v.userId === row.user_id && v.date === from)) throw new ApiFail("conflict", `The student has no visit on ${fmtDay(from)} now, so there is nothing to change.`);
      if (a.some((x) => ctx.logged.has(x.id))) throw new ApiFail("conflict", "Cases are already logged for that day, so it stays.");
      const next = dropVisit(cur.plan, row.user_id, from);
      const rowByKey = new Map(next.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
      await internals.writeDays(db, ctx, next, new Set([row.user_id]), rowByKey, actor, now);
      for (const x of a) must(await db.from("clinic_opd_assignments").delete().eq("id", x.id).eq("state", "published"), null);
      await internals.savePlan(db, cur, next, now);
    }
    return { fromDate: from, toDate: to, ...(toBatch ? { toBatch } : {}) };
  }
  const want = row.to_batch!;
  const loaded = (await loadTeams(db, row.cohort_id)) ?? { teams: [], members: [] };
  // Already there (a hand move or a newer request): moving again would move them twice.
  const nowIn = loaded.members.find((m) => m.user_id === row.user_id)?.team_id;
  if (nowIn && loaded.teams.some((t) => t.id === nowIn && t.batch === want)) throw new ApiFail("conflict", `The student is already in the ${want}, so there is nothing to change.`);
  let teamId = body.apply?.toTeamId ?? null;
  if (teamId) {
    if (!loaded.teams.some((t) => t.id === teamId && t.batch === want)) throw new ApiFail("bad_request", `Pick a ${want} team.`, { fields: ["apply.toTeamId"] });
  } else {
    const size = (id: string) => loaded.members.filter((m) => m.team_id === id).length;
    teamId = loaded.teams.filter((t) => t.batch === want).sort((a, b) => size(a.id) - size(b.id) || a.position - b.position)[0]?.id ?? null;
    if (!teamId) throw new ApiFail("conflict", `There is no ${want} team to move into.`);
  }
  // The team they came from (read before the move), so a later change of mind can move them back.
  const fromTeamId = loaded.members.find((m) => m.user_id === row.user_id)?.team_id ?? null;
  await internals.liveEdit(db, cur.id, { action: fromTeamId ? "move" : "add", userId: row.user_id, toTeamId: teamId, notify: false }, actor, now);
  return { toBatch: want, toTeamId: teamId, fromTeamId };
}

/** Approve or not approve a change request (called from the request queue's decision route). */
export async function decideChange(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ClinicDayRequest> {
  // In a cohort the OPD planner runs, a date or time of day is changed on the OPD board, not here.
  if (body.decision === "approve" && row.kind !== "other") await refuseInEngineMode(db, row.cohort_id);
  // A change of mind (round 15) on a decided request. Older apps never send `change`, so they still get "Already decided".
  if (row.status !== "pending" && body.change && (row.status === "approved" || row.status === "rejected")) return changeDecided(db, row, body, actor, now);
  if (row.status !== "pending") throw new ApiFail("conflict", row.status === "withdrawn" ? "The student withdrew this request." : "Already decided. Reload to see it.");
  const note = body.note?.trim() || null;
  const noteLine = note ? ` ${note}${/[.!?]$/.test(note) ? "" : "."}` : "";
  const settings = await loadSettings(db, row.cohort_id);
  const times = timesOf(settings);
  // Claim first: of two admins deciding at once, one wins and the other is told it is already decided.
  const stamp = new Date(now).toISOString();
  const claimed = must(
    await db.from("clinic_day_requests").update({ status: body.decision === "approve" ? "approved" : "rejected", decided_by: actor, decided_at: stamp, decision_note: note }).eq("id", row.id).eq("status", "pending").select("*"),
    [] as DayRequestRow[],
  )[0];
  if (!claimed) throw new ApiFail("conflict", "Already decided. Reload to see it.");
  let done: DayRequestRow = claimed;
  if (body.decision === "approve" && row.kind !== "other") {
    let applied: Record<string, unknown>;
    try {
      applied = await applyChange(db, row, body, actor, now);
    } catch (e) {
      // Nothing was changed for the student: the request waits again.
      await db.from("clinic_day_requests").update({ status: "pending", decided_by: null, decided_at: null, decision_note: null }).eq("id", row.id).eq("status", "approved").eq("decided_at", stamp);
      if (e instanceof ApiFail && e.code !== "server_error") throw e;
      console.error("clinic change request: apply failed:", e instanceof Error ? e.message : e);
      throw new ApiFail("conflict", "The change could not be made. The request is waiting again; try once more.");
    }
    done = must(await db.from("clinic_day_requests").update({ applied }).eq("id", row.id).select("*"), [] as DayRequestRow[])[0] ?? claimed;
  }
  const what = row.kind === "date" && row.from_date ? `Your request about ${fmtDay(row.from_date)}` : row.kind === "batch" && row.to_batch ? `Your request to move to the ${row.to_batch}` : "Your OPD change request";
  let days = "";
  if (body.decision === "approve" && row.kind !== "other") {
    const rows = must(await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").gte("date", todayOf(now)), [] as { date: string; batch: ClinicBatch }[]);
    const keys = rows.map((r) => `${r.date}|${r.batch}`).sort();
    days = keys.length ? ` ${nextDaysLine(keys, times)}` : "";
  }
  await notifyClinic({
    userIds: [row.user_id],
    title: body.decision === "approve" ? "OPD change approved" : "OPD change not approved",
    text: `${what}: ${body.decision === "approve" ? "approved" : "not approved"}.${noteLine}${days}`,
    sentBy: actor,
    link: "/opd",
  });
  return toDayRequest(done);
}

/* ------------------------------------------- changing a decided request */

type Applied = { fromDate?: string; toDate?: string | null; toBatch?: ClinicBatch; toTeamId?: string; fromTeamId?: string | null };
const BY_HAND = "Change the days by hand in the Published tab.";

/**
 * Undoes an applied date or time of day change on the published schedule.
 * Only days from tomorrow on change; past days and days with cases logged
 * never do. Seats and away dates are checked again, and anything that changed
 * since (a hand move, a newer schedule) makes it refuse instead of guessing.
 * Throws (and changes nothing) when it cannot.
 */
async function undoChange(db: Db, row: DayRequestRow, actor: string, now: number): Promise<void> {
  if (row.kind === "date" || row.kind === "batch") await refuseInEngineMode(db, row.cohort_id);
  const applied = (row.applied ?? null) as Applied | null;
  if (!applied) throw new ApiFail("conflict", `This change cannot be undone here. ${BY_HAND}`);
  const rounds = await loadRounds(db, row.cohort_id);
  const cur = rounds ? publishedRound(rounds) : null;
  if (!cur || !cur.plan) throw new ApiFail("conflict", "There is no published schedule to change.");
  if (row.round_id && row.round_id !== cur.id) throw new ApiFail("conflict", `This request was for an older schedule. ${BY_HAND}`);
  const ctx = await internals.ctxFor(db, cur, now);
  const userId = row.user_id;
  if (row.kind === "date") {
    const from = row.from_date!;
    if (from < ctx.window.from) throw new ApiFail("conflict", `${fmtDay(from)} has passed, so the change stays.`);
    const away = ctx.input.students.find((x) => x.userId === userId)?.unavailable ?? [];
    if (away.includes(from)) throw new ApiFail("conflict", `The student is away on ${fmtDay(from)}, so the change stays.`);
    const to = applied.toDate ?? null;
    if (to) {
      if (!cur.plan.visits.some((v) => v.userId === userId && v.date === to)) throw new ApiFail("conflict", `The student has no visit on ${fmtDay(to)} any more. ${BY_HAND}`);
      if (to < ctx.window.from) throw new ApiFail("conflict", `${fmtDay(to)} has passed, so the change stays.`);
      if ((ctx.b.assignments as AssignmentRow[]).some((a) => a.user_id === userId && a.date === to && ctx.logged.has(a.id))) throw new ApiFail("conflict", `Cases are already logged for ${fmtDay(to)}, so the change stays.`);
      if (!makeupOptions(cur.plan, ctx.input, userId, to).some((o) => o.date === from)) throw new ApiFail("conflict", `${fmtDay(from)} has no free seat now, so the change stays.`);
      await internals.liveEdit(db, cur.id, { action: "visit", userId, fromDate: to, toDate: from, notify: false }, actor, now);
      return;
    }
    const r = restoreVisit(cur.plan, ctx.input, userId, from);
    if (!r.ok) {
      const why = { no_team: "The student is not in a team now", has_visit: `The student already has a visit on ${fmtDay(from)}`, away: `The student is away on ${fmtDay(from)}`, full: `${fmtDay(from)} has no free seat now` }[r.reason];
      throw new ApiFail("conflict", r.reason === "has_visit" ? `${why}.` : `${why}, so the change stays.`);
    }
    const rowByKey = new Map(r.plan.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
    await internals.writeDays(db, ctx, r.plan, new Set([userId]), rowByKey, actor, now);
    await internals.savePlan(db, cur, r.plan, now);
    return;
  }
  // Time of day: back to the team they came from (or the smallest team of that time of day).
  const mine = ctx.live.members.find((m) => m.user_id === userId);
  if (!mine || (applied.toTeamId && mine.team_id !== applied.toTeamId)) throw new ApiFail("conflict", `The student's team changed since. ${BY_HAND}`);
  if ("fromTeamId" in applied && applied.fromTeamId === null) throw new ApiFail("conflict", `The student was not in a team before. ${BY_HAND}`);
  const back: ClinicBatch = row.to_batch === "morning" ? "evening" : "morning";
  const size = (id: string) => ctx.live.members.filter((m) => m.team_id === id).length;
  const teamId = (applied.fromTeamId && ctx.live.teams.some((t) => t.id === applied.fromTeamId && t.batch === back) ? applied.fromTeamId : null) ?? ctx.live.teams.filter((t) => t.batch === back).sort((a, b) => size(a.id) - size(b.id) || a.position - b.position)[0]?.id ?? null;
  if (!teamId) throw new ApiFail("conflict", `There is no ${back} team to move back into.`);
  await internals.liveEdit(db, cur.id, { action: "move", userId, toTeamId: teamId, notify: false }, actor, now);
}

/** Take back a decision: the request waits again; an approved one has its days put back first. Refuses (and changes nothing) when the days cannot go back. */
export async function takeBackChange(db: Db, current: DayRequestRow, actor: string, now: number): Promise<void> {
  const row: DayRequestRow = { ...current };
  if (row.status !== "approved" && row.status !== "rejected") throw new ApiFail("conflict", row.status === "pending" ? "This request is already waiting." : "The student withdrew this request.");
  const back = { status: "pending", decided_by: null, decided_at: null, decision_note: null };
  const claimed = await db.from("clinic_day_requests").update(back).eq("id", row.id).eq("status", row.status).select("id");
  if (claimed.error?.code === "23505") throw new ApiFail("conflict", "This student has a newer request. Decide that one instead.");
  if (!must(claimed, [] as { id: string }[]).length) throw new ApiFail("conflict", "This request just changed. Reload to see it.");
  if (row.status === "approved" && (row.kind === "date" || row.kind === "batch")) {
    try {
      await undoChange(db, row, actor, now);
    } catch (e) {
      await db.from("clinic_day_requests").update({ status: row.status, decided_by: row.decided_by, decided_at: row.decided_at, decision_note: row.decision_note }).eq("id", row.id).eq("status", "pending");
      throw e;
    }
    must(await db.from("clinic_day_requests").update({ applied: null }).eq("id", row.id), null);
  }
  await notifyClinic({ userIds: [row.user_id], title: "OPD request waiting again", text: "The admin took back the decision on your OPD request. It is waiting again.", sentBy: actor, link: "/opd" });
}

/**
 * Turns a decided change request the other way, with a note the student sees.
 * Not approved to approved applies the change now (checked like a new approval);
 * approved to not approved undoes it (see undoChange). If the schedule part
 * fails, the request keeps its old decision and nothing changed for the student.
 */
async function changeDecided(db: Db, current: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ClinicDayRequest> {
  // A copy: the old decision is put back from it if the schedule part fails.
  const row: DayRequestRow = { ...current };
  const approve = body.decision === "approve";
  if ((row.status === "approved") === approve) throw new ApiFail("conflict", approve ? "This request is already approved." : "This request is already not approved.");
  const note = body.note?.trim() || null;
  if (!note) throw new ApiFail("bad_request", "Write a short note for the student: why it changed.", { fields: ["note"] });
  const schedule = row.kind === "date" || row.kind === "batch";
  // Both ways (approving, and taking an approval back, which puts the old day back) would write days
  // directly: in a cohort the OPD planner runs, that is done on the OPD board instead.
  if (schedule) await refuseInEngineMode(db, row.cohort_id);
  if (approve) {
    // Any other request still open or approved would be applied twice over: decide that one instead.
    const other = soft(await db.from("clinic_day_requests").select("id").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).in("status", ["pending", "approved"]).neq("id", row.id), [] as { id: string }[]);
    if (other?.length) throw new ApiFail("conflict", "This student has a newer request. Decide that one instead.");
  }
  if (approve && schedule) {
    const rounds = await loadRounds(db, row.cohort_id);
    const cur = rounds ? publishedRound(rounds) : null;
    if (cur && row.round_id && row.round_id !== cur.id) throw new ApiFail("conflict", `This request was for an older schedule. ${BY_HAND}`);
  }
  const stamp = new Date(now).toISOString();
  const claimed = must(
    await db.from("clinic_day_requests").update({ status: approve ? "approved" : "rejected", decided_by: actor, decided_at: stamp, decision_note: note }).eq("id", row.id).eq("status", row.status).select("*"),
    [] as DayRequestRow[],
  )[0];
  if (!claimed) throw new ApiFail("conflict", "This request just changed. Reload to see it.");
  let done: DayRequestRow = claimed;
  if (schedule) {
    let applied: Record<string, unknown> | null = null;
    try {
      if (approve) applied = await applyChange(db, row, body, actor, now);
      else await undoChange(db, row, actor, now);
    } catch (e) {
      // Nothing changed for the student: the old decision is put back.
      await db.from("clinic_day_requests").update({ status: row.status, decided_by: row.decided_by, decided_at: row.decided_at, decision_note: row.decision_note }).eq("id", row.id).eq("decided_at", stamp);
      if (e instanceof ApiFail && e.code !== "server_error") throw e;
      console.error("clinic change request: change failed:", e instanceof Error ? e.message : e);
      throw new ApiFail("conflict", "The change could not be made. The decision stays as it was; try once more.");
    }
    done = must(await db.from("clinic_day_requests").update({ applied }).eq("id", row.id).select("*"), [] as DayRequestRow[])[0] ?? claimed;
  }
  const what = row.kind === "date" && row.from_date ? `Your request about ${fmtDay(row.from_date)}` : row.kind === "batch" && row.to_batch ? `Your request to move to the ${row.to_batch}` : "Your OPD change request";
  let days = "";
  if (schedule) {
    const settings = await loadSettings(db, row.cohort_id);
    const rows = must(await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").gte("date", todayOf(now)), [] as { date: string; batch: ClinicBatch }[]);
    const keys = rows.map((r) => `${r.date}|${r.batch}`).sort();
    days = keys.length ? ` ${nextDaysLine(keys, timesOf(settings))}` : "";
  }
  await notifyClinic({
    userIds: [row.user_id],
    title: "OPD change request changed",
    text: `${what}: changed to ${approve ? "approved" : "not approved"}. ${note}${/[.!?]$/.test(note) ? "" : "."}${days}`,
    sentBy: actor,
    link: "/opd",
  });
  return toDayRequest(done);
}
