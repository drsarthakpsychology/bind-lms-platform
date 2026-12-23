import "server-only";
import { refuseInEngineMode } from "./engine/guard";
import type { ClinicBatch, ClinicChangeRequestBody, ClinicDayDecisionBody, ClinicDayDecisionRoundFields, ClinicDayRequest, ClinicMakeupOption, ClinicMyRound, ClinicPartnerChoice } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { loadSettings, must, studentCohort, todayOf, type Db } from "./data";
import { giveBackAll, rememberAll, teamsBack, type TeamBefore, type UserDays } from "./opd-day-memory";
import { applyEdit, makeupOptions, planStats, restoreVisit, type RoundInput, type RoundPlan } from "./round-plan";
import { internals, loadRounds, makeupFor, myRound, publishedRound, ROUNDS_NOT_READY } from "./rounds";
import { withDaysLock } from "./schedule-lock";
import { namesOfAll, partedFrom } from "./travel-partners";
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

/**
 * Takes one visit out of the published plan with no replacement: the student "needs a day" (shown on
 * the admin board, and given by the schedule's own repair as soon as a later day is free).
 */
function dropVisit(plan: RoundPlan, userId: string, date: string): RoundPlan {
  const gone = plan.visits.find((v) => v.userId === userId && v.date === date);
  if (!gone) return plan;
  return {
    ...plan,
    visits: plan.visits.filter((v) => v !== gone),
    people: plan.people.map((p) => (p.userId === userId ? { ...p, visits: Math.max(0, p.visits - 1) } : p)),
    needsDay: [...(plan.needsDay ?? []).filter((n) => !(n.userId === userId && n.date === date)), { userId, date, batch: gone.batch }].sort((a, b) => a.date.localeCompare(b.date) || a.userId.localeCompare(b.userId)),
  };
}

type Ctx = Awaited<ReturnType<typeof internals.ctxFor>>;
/** Kept on the request (`applied`): what was done, and everything needed to put it back exactly. */
type Applied = {
  fromDate?: string;
  toDate?: string | null;
  toBatch?: ClinicBatch;
  toTeamId?: string;
  fromTeamId?: string | null;
  /** One line for the admin: the team, and anything they still have to do. */
  told?: string;
  needsDay?: string[];
  days?: UserDays[];
  teams?: TeamBefore[];
};

/**
 * Who moves. Travel partners always stay together (owner), so a change that would part them moves
 * them all, once the admin has seen who. An older app does not show that, so it is told where to.
 */
function movers(ctx: Ctx, plan: RoundPlan, row: DayRequestRow, choice: ClinicPartnerChoice | undefined): string[] {
  const apart = partedFrom(plan, ctx.input.together, row.user_id, row.kind === "date" ? { kind: "date", date: row.from_date! } : { kind: "batch", to: row.to_batch! });
  if (!apart.length) return [row.user_id];
  if (choice === "together") return [row.user_id, ...apart];
  const name = (u: string) => ctx.names.get(u);
  throw new ApiFail("conflict", `${name(row.user_id) ?? "This student"} travels with ${namesOfAll(apart.map(name))}. Travel partners stay together, so approve this on the Requests page to move them together.`);
}

/**
 * The same days for travel partners moved together: only days all of them can come to, with a seat
 * for each. Days before `from` stay and count, so the one with the most days still to come goes
 * first and the others only take days from theirs.
 */
export function moveTogether(plan: RoundPlan, input: RoundInput, users: readonly string[], toTeamKey: string, from: string): RoundPlan {
  const mine = input.students.filter((s) => users.includes(s.userId));
  const away = [...new Set(mine.flatMap((s) => s.unavailable))].sort();
  const joined = mine.map((s) => s.joinedOn).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  const weekdays = [...new Set(mine.flatMap((s) => s.weekdays))].sort((a, b) => a - b);
  const students = input.students.map((s) => (users.includes(s.userId) ? { ...s, unavailable: away, joinedOn: joined, weekdays } : s));
  let next = plan;
  const batch = plan.teams.find((t) => t.key === toTeamKey)?.batch;
  const past = (u: string) => plan.visits.filter((v) => v.userId === u && v.date < from).length;
  const order = [...users].sort((a, b) => past(a) - past(b));
  let shared: Set<string> | null = null;
  order.forEach((userId, i) => {
    // Seats kept free for the partners still to come.
    const later = order.length - 1 - i;
    const theirs = shared;
    const days = input.days.map((d) => ({ ...d, seats: theirs && d.batch === batch && !theirs.has(d.date) ? 0 : d.seats - later }));
    // A lead who moves stops leading the old team (the scheduler moves only students who do not lead).
    const base = { ...next, teams: next.teams.map((t) => (t.leadId === userId ? { ...t, leadId: null } : t)) };
    const moved = applyEdit(base, { ...input, students, days }, { action: "move", userId, toTeamKey }, from);
    if (moved === base) throw new ApiFail("conflict", "That move is not possible right now. Reload and try again.");
    next = moved;
    shared ??= new Set(moved.visits.filter((v) => v.userId === userId && v.date >= from).map((v) => v.date));
  });
  return { ...next, stats: planStats(next, input) };
}

/** Which team: the one the admin picked, else a travel partner's own team, else the smallest with room. */
function pickTeam(ctx: Ctx, row: DayRequestRow, users: readonly string[], asked: string | null): { id: string; name: string } {
  const want = row.to_batch!;
  const size = (id: string) => ctx.live.members.filter((m) => m.team_id === id && !users.includes(m.user_id)).length;
  const fits = (id: string) => size(id) + users.length <= ctx.input.rule.max;
  const side = ctx.live.teams.filter((t) => t.batch === want);
  const mates = (ctx.input.together ?? []).find((g) => g.includes(row.user_id)) ?? [];
  const mateTeam = side.find((t) => ctx.live.members.some((m) => m.team_id === t.id && mates.includes(m.user_id) && !users.includes(m.user_id)));
  if (asked) {
    const t = side.find((x) => x.id === asked);
    if (!t) throw new ApiFail("bad_request", `Pick a ${want} team.`, { fields: ["apply.toTeamId"] });
    if (mateTeam && mateTeam.id !== t.id) throw new ApiFail("conflict", `Their travel partner is in ${mateTeam.name}. Travel partners stay together, so pick that team.`);
    return t;
  }
  if (!side.length) throw new ApiFail("conflict", `There is no ${want} team to move into.`);
  const open = side.filter((t) => fits(t.id)).sort((a, b) => size(a.id) - size(b.id) || a.position - b.position);
  // Their partner is in that team already: any other team would part them.
  if (mateTeam && !fits(mateTeam.id)) throw new ApiFail("conflict", `${mateTeam.name}, where their travel partner is, has no room. Make room there first.`);
  const t = mateTeam ?? open[0];
  if (!t) throw new ApiFail("conflict", `No ${want} team has room for ${users.length === 1 ? "one more student" : `${users.length} more students`}. Move them by hand in the Published tab.`);
  return t;
}

async function setTeams(db: Db, cohortId: string, list: readonly TeamBefore[], actor: string, now: number): Promise<void> {
  const stamp = new Date(now).toISOString();
  for (const b of list) {
    if (b.teamId) must(await db.from("clinic_team_members").upsert({ cohort_id: cohortId, user_id: b.userId, team_id: b.teamId, added_by: actor, added_at: stamp }, { onConflict: "cohort_id,user_id" }), null);
    else must(await db.from("clinic_team_members").delete().eq("cohort_id", cohortId).eq("user_id", b.userId), null);
    if (b.pref) must(await db.from("clinic_opd_prefs").upsert(b.pref, { onConflict: "user_id,cohort_id" }), null);
    else must(await db.from("clinic_opd_prefs").delete().eq("cohort_id", cohortId).eq("user_id", b.userId), null);
    // Their lead place again, unless the team has a new lead by now.
    if (b.lead && b.teamId) must(await db.from("clinic_teams").update({ lead_id: b.userId }).eq("id", b.teamId).is("lead_id", null), null);
  }
}

/** Applies an approved date or time of day request to the published schedule. Throws (and changes nothing) when it cannot. */
async function applyChange(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<Applied> {
  const rounds = await loadRounds(db, row.cohort_id);
  const cur = rounds ? publishedRound(rounds) : null;
  if (!cur || !cur.plan) throw new ApiFail("conflict", "There is no published schedule to change.");
  const plan = cur.plan;
  const ctx = await internals.ctxFor(db, cur, now);
  const rowByKey = new Map(plan.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
  if (row.kind === "date") {
    const from = row.from_date!;
    // Today or earlier cannot change, with or without a replacement.
    if (from <= todayOf(now)) throw new ApiFail("conflict", "That date has passed, so it cannot be changed.");
    const to = body.apply?.toDate ?? null;
    const toBatch = body.apply?.toBatch ?? null;
    // Nothing to take off (moved by hand, or a newer request already did it): refused, never stored as applied.
    const mine = (ctx.b.assignments as AssignmentRow[]).filter((a) => a.date === from);
    if (!mine.some((a) => a.user_id === row.user_id) && !plan.visits.some((v) => v.userId === row.user_id && v.date === from)) throw new ApiFail("conflict", `The student has no visit on ${fmtDay(from)} now, so there is nothing to change.`);
    const users = movers(ctx, plan, row, body.apply?.partners);
    if (mine.some((a) => users.includes(a.user_id) && ctx.logged.has(a.id))) throw new ApiFail("conflict", "Cases are already logged for that day, so it stays.");
    let next = plan;
    for (const u of users) {
      if (!to) next = dropVisit(next, u, from);
      else {
        if (!makeupOptions(next, ctx.input, u, from).some((o) => o.date === to)) throw new ApiFail("bad_request", users.length > 1 ? "That date does not fit all of them. Pick another." : "That date has no free seat. Pick another.", { fields: ["toDate"] });
        const moved = applyEdit(next, ctx.input, { action: "visit", userId: u, fromDate: from, toDate: to, ...(toBatch ? { toBatch } : {}) });
        if (moved === next) throw new ApiFail("conflict", "That move is not possible right now. Reload and try again.");
        next = moved;
      }
    }
    const days = await rememberAll(
      db,
      row.cohort_id,
      users,
      async () => {
        await internals.writeDays(db, ctx, next, new Set(users), rowByKey, actor, now);
        // A day the live schedule had but the plan did not.
        for (const a of mine) if (users.includes(a.user_id)) must(await db.from("clinic_opd_assignments").delete().eq("id", a.id).eq("date", from).eq("state", "published"), null);
        await internals.savePlan(db, cur, next, now);
      },
      now,
    );
    return { fromDate: from, toDate: to, ...(toBatch ? { toBatch } : {}), days, ...(to ? {} : { needsDay: [from], told: `${users.length > 1 ? "They need" : "The student needs"} a day in place of ${fmtDay(from)}.` }) };
  }
  const want = row.to_batch!;
  // Already there (a hand move or a newer request): moving again would move them twice.
  const inTeam = (u: string) => ctx.live.members.find((m) => m.user_id === u)?.team_id ?? null;
  if (ctx.live.teams.some((t) => t.id === inTeam(row.user_id) && t.batch === want)) throw new ApiFail("conflict", `The student is already in the ${want}, so there is nothing to change.`);
  // Not in a team yet: added to one, as "Add to schedule" does (nobody to part from).
  if (!inTeam(row.user_id)) {
    const team = pickTeam(ctx, row, [row.user_id], body.apply?.toTeamId ?? null);
    const teams = await teamsNow(db, ctx, plan, [row.user_id]);
    const days = await rememberAll(db, row.cohort_id, [row.user_id], () => internals.liveEdit(db, cur.id, { action: "add", userId: row.user_id, toTeamId: team.id, notify: false }, actor, now));
    return { toBatch: want, toTeamId: team.id, fromTeamId: null, days, teams, told: `Now in ${team.name}.` };
  }
  const users = movers(ctx, plan, row, body.apply?.partners);
  const team = pickTeam(ctx, row, users, body.apply?.toTeamId ?? null);
  const key = plan.teams.find((t) => t.teamId === team.id)?.key;
  if (!key) throw new ApiFail("conflict", "That team is not in this schedule.");
  const next = moveTogether(plan, ctx.input, users, key, ctx.window.from);
  const teams = await teamsNow(db, ctx, plan, users);
  const stamp = new Date(now).toISOString();
  let days: UserDays[];
  try {
    days = await rememberAll(
      db,
      row.cohort_id,
      users,
      async () => {
        for (const b of teams) {
          if (b.lead) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", b.teamId!).eq("lead_id", b.userId), null);
          must(await db.from("clinic_team_members").upsert({ cohort_id: row.cohort_id, user_id: b.userId, team_id: team.id, added_by: actor, added_at: stamp }, { onConflict: "cohort_id,user_id" }), null);
          must(await db.from("clinic_opd_prefs").upsert({ user_id: b.userId, cohort_id: row.cohort_id, batch: want, set_by: actor, updated_at: stamp }, { onConflict: "user_id,cohort_id" }), null);
        }
        await internals.writeDays(db, ctx, next, new Set(users), rowByKey, actor, now);
        await internals.savePlan(db, cur, next, now);
      },
      now,
    );
  } catch (e) {
    await setTeams(db, row.cohort_id, teams, actor, now).catch((x: unknown) => console.error("teams not put back:", x instanceof Error ? x.message : x));
    throw e;
  }
  const noLead = teams.filter((b) => b.lead).map((b) => ctx.live.teams.find((t) => t.id === b.teamId)?.name ?? "Their old team");
  const short = next.people.filter((p) => users.includes(p.userId) && p.visits < next.visitsEach).length > 0;
  const told = [`Now in ${team.name}${users.length > 1 ? `, together with ${namesOfAll(users.slice(1).map((u) => ctx.names.get(u)))}` : ""}.`, ...noLead.map((n) => `${n} has no lead now. Pick one.`), ...(short ? ["There were not enough free days: give them more in OPD."] : [])].join(" ");
  return { toBatch: want, toTeamId: team.id, fromTeamId: teams[0]!.teamId, days, teams, told };
}

/** Where these students stand now: team, lead, time of day and their line in the plan. */
async function teamsNow(db: Db, ctx: Ctx, plan: RoundPlan, users: readonly string[]): Promise<TeamBefore[]> {
  const prefs = must(await db.from("clinic_opd_prefs").select("*").eq("cohort_id", ctx.round.cohort_id).in("user_id", users), [] as (Record<string, unknown> & { user_id: string })[]);
  return users.map((userId) => {
    const teamId = ctx.live.members.find((m) => m.user_id === userId)?.team_id ?? null;
    const pref = prefs.find((p) => p.user_id === userId);
    const person = plan.people.find((p) => p.userId === userId);
    return { userId, teamId, lead: ctx.live.teams.some((t) => t.id === teamId && t.lead_id === userId), pref: pref ? { ...pref } : null, person: person ? { ...person } : null };
  });
}

/** Approve or not approve a change request (called from the request queue's decision route). */
export async function decideChange(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ChangeDecided> {
  return withDaysLock(db, row.cohort_id, async () => decideChangeIn(db, await freshRow(db, row), body, actor, now));
}

/** `told`: one more line for the admin (which team, what is still to do). */
export type ChangeDecided = ClinicDayRequest & { told?: string; needsDay?: string[] };
const decided = (r: DayRequestRow, a: Applied | null): ChangeDecided => ({ ...toDayRequest(r), ...(a?.told ? { told: a.told } : {}), ...(a?.needsDay ? { needsDay: a.needsDay } : {}) });

/** The request as it is now, read inside the lock. */
async function freshRow(db: Db, row: DayRequestRow): Promise<DayRequestRow> {
  const now_ = must(await db.from("clinic_day_requests").select("*").eq("id", row.id).maybeSingle(), null as DayRequestRow | null);
  if (!now_) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  return { ...now_ };
}

async function decideChangeIn(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ChangeDecided> {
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
  let applied: Applied | null = null;
  if (body.decision === "approve" && row.kind !== "other") {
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
  await tellMoved(db, row, applied, actor);
  return decided(done, applied);
}

/** A travel partner moved along is told too. */
async function tellMoved(db: Db, row: DayRequestRow, applied: Applied | null, actor: string): Promise<void> {
  const others = (applied?.days ?? []).map((d) => d.userId).filter((u) => u !== row.user_id);
  if (others.length) await notifyClinic({ userIds: others, title: "Your OPD days changed", text: "The student you travel with asked for a change, so your OPD days changed too. Open OPD to see them.", sentBy: actor, link: "/opd" });
}

/* ------------------------------------------- changing a decided request */

const BY_HAND = "Change the days by hand in the Published tab.";

/**
 * Undoes an applied date or time of day change on the published schedule.
 * Only days from tomorrow on change; past days and days with cases logged
 * never do. The days (and teams) come back exactly as they were kept when it was
 * approved, never planned again. Seats and away dates are checked, and anything that changed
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
  const list = applied.days;
  if (!list) throw new ApiFail("conflict", `This was approved before the earlier days were kept, so they cannot be put back exactly. ${BY_HAND}`);
  const awayOf = (u: string) => ctx.input.students.find((x) => x.userId === u)?.unavailable ?? [];
  const logged = (u: string, d: string) => (ctx.b.assignments as AssignmentRow[]).some((a) => a.user_id === u && a.date === d && ctx.logged.has(a.id));
  for (const { userId, mem } of list) {
    for (const d of mem.added.map((a) => a.date)) if (logged(userId, d)) throw new ApiFail("conflict", `Cases are already logged for ${fmtDay(d)}, so the change stays.`);
    const past = [...mem.removed.map((x) => x.date), ...mem.added.map((x) => x.date)].filter((d) => d < ctx.window.from).sort()[0];
    if (past) throw new ApiFail("conflict", `${fmtDay(past)} has passed, so the change stays.`);
    const away = mem.removed.map((x) => x.date).find((d) => awayOf(userId).includes(d));
    if (away) throw new ApiFail("conflict", `The student is away on ${fmtDay(away)}, so the change stays.`);
  }
  if (row.kind === "date") {
    const from = row.from_date!;
    const to = applied.toDate ?? null;
    if (to && !cur.plan.visits.some((v) => v.userId === row.user_id && v.date === to)) throw new ApiFail("conflict", `The student has no visit on ${fmtDay(to)} any more. ${BY_HAND}`);
    for (const { userId, mem } of list) for (const v of mem.removed) if (!restorable(cur.plan, ctx.input, userId, v.date, mem.added.map((a) => a.date))) throw new ApiFail("conflict", `${fmtDay(from)} has no free seat now, so the change stays.`);
    await giveBackAll(db, row.cohort_id, list, now);
    return;
  }
  const teams = applied.teams ?? [];
  for (const b of teams) if (ctx.live.members.find((m) => m.user_id === b.userId)?.team_id !== applied.toTeamId) throw new ApiFail("conflict", `The student's team changed since. ${BY_HAND}`);
  if (teams.some((b) => b.teamId && !ctx.live.teams.some((t) => t.id === b.teamId))) throw new ApiFail("conflict", `Their earlier team is gone. ${BY_HAND}`);
  const after = await teamsNow(db, ctx, cur.plan, teams.map((b) => b.userId));
  // Leading the new team by now: that place is given up before they go back.
  for (const a of after) if (a.lead) must(await db.from("clinic_teams").update({ lead_id: null }).eq("id", a.teamId!).eq("lead_id", a.userId), null);
  try {
    await setTeams(db, row.cohort_id, teams, actor, now);
    await giveBackAll(db, row.cohort_id, list, now, (p) => teamsBack({ ...p, teams: p.teams.map((t) => (after.some((a) => a.userId === t.leadId) ? { ...t, leadId: null } : t)) }, teams), true);
  } catch (e) {
    for (const b of teams) if (b.lead && b.teamId) await db.from("clinic_teams").update({ lead_id: null }).eq("id", b.teamId).eq("lead_id", b.userId);
    await setTeams(db, row.cohort_id, after, actor, now).catch((x: unknown) => console.error("teams not put back:", x instanceof Error ? x.message : x));
    throw e;
  }
}

/** The day has a seat for the student once the days given in its place are free again. */
function restorable(plan: RoundPlan, input: RoundInput, userId: string, date: string, added: readonly string[]): boolean {
  const r = restoreVisit({ ...plan, visits: plan.visits.filter((v) => !(v.userId === userId && (v.date === date || added.includes(v.date)))) }, input, userId, date);
  return r.ok || r.reason !== "full";
}

/** Take back a decision: the request waits again; an approved one has its days put back first. Refuses (and changes nothing) when the days cannot go back. */
export async function takeBackChange(db: Db, current: DayRequestRow, actor: string, now: number): Promise<void> {
  return withDaysLock(db, current.cohort_id, async () => takeBackChangeIn(db, await freshRow(db, current), actor, now));
}

async function takeBackChangeIn(db: Db, current: DayRequestRow, actor: string, now: number): Promise<void> {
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
async function changeDecided(db: Db, current: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ChangeDecided> {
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
  let applied: Applied | null = null;
  if (schedule) {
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
  await tellMoved(db, row, applied, actor);
  return decided(done, applied);
}
