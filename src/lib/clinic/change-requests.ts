import "server-only";
import type { ClinicBatch, ClinicChangeRequestBody, ClinicDayDecisionBody, ClinicDayDecisionRoundFields, ClinicDayRequest, ClinicMakeupOption, ClinicMyRound } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { loadSettings, must, studentCohort, todayOf, type Db } from "./data";
import type { RoundPlan } from "./round-plan";
import { currentRound, internals, loadRounds, makeupFor, myRound, ROUNDS_NOT_READY } from "./rounds";
import { isWeekdayRow, loadTeams, nextDaysLine, soft, timesOf, toDayRequest, type DayRequestRow } from "./teams";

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
  const cur = currentRound(rounds);
  if (!cur || cur.status !== "published") throw new ApiFail("conflict", "You can ask for a change once your OPD schedule is out.");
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

/** Approve or not approve a change request (called from the request queue's decision route). */
export async function decideChange(db: Db, row: DayRequestRow, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ClinicDayRequest> {
  if (row.status !== "pending") throw new ApiFail("conflict", row.status === "withdrawn" ? "The student withdrew this request." : "This request was already decided.");
  const note = body.note?.trim() || null;
  const noteLine = note ? ` ${note}${/[.!?]$/.test(note) ? "" : "."}` : "";
  const settings = await loadSettings(db, row.cohort_id);
  const times = timesOf(settings);
  let applied: Record<string, unknown> | null = null;
  if (body.decision === "approve") {
    const rounds = await loadRounds(db, row.cohort_id);
    const cur = rounds ? currentRound(rounds) : null;
    if (row.kind === "date" || row.kind === "batch") {
      if (!cur || cur.status !== "published" || !cur.plan) throw new ApiFail("conflict", "There is no published schedule to change.");
    }
    if (row.kind === "date") {
      const from = row.from_date!;
      const to = body.apply?.toDate ?? null;
      if (to) {
        await internals.liveEdit(db, cur!.id, { action: "visit", userId: row.user_id, fromDate: from, toDate: to, notify: false }, actor, now);
      } else {
        const ctx = await internals.ctxFor(db, cur!, now);
        const a = must(await db.from("clinic_opd_assignments").select("id").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").eq("date", from), [] as { id: string }[]);
        if (a.some((x) => ctx.logged.has(x.id))) throw new ApiFail("conflict", "Cases are already logged for that day, so it stays.");
        const next = dropVisit(cur!.plan!, row.user_id, from);
        const rowByKey = new Map(next.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
        // Not in the plan any more (or before tomorrow): take the live row off directly.
        await internals.writeDays(db, ctx, next, new Set([row.user_id]), rowByKey, actor, now);
        for (const x of a) must(await db.from("clinic_opd_assignments").delete().eq("id", x.id).eq("state", "published"), null);
        await internals.savePlan(db, cur!, next, now);
      }
      applied = { fromDate: from, toDate: to };
    } else if (row.kind === "batch") {
      const want = row.to_batch!;
      const loaded = (await loadTeams(db, row.cohort_id)) ?? { teams: [], members: [] };
      let teamId = body.apply?.toTeamId ?? null;
      if (teamId) {
        if (!loaded.teams.some((t) => t.id === teamId && t.batch === want)) throw new ApiFail("bad_request", `Pick a ${want} team.`, { fields: ["apply.toTeamId"] });
      } else {
        const size = (id: string) => loaded.members.filter((m) => m.team_id === id).length;
        teamId = loaded.teams.filter((t) => t.batch === want).sort((a, b) => size(a.id) - size(b.id) || a.position - b.position)[0]?.id ?? null;
        if (!teamId) throw new ApiFail("conflict", `There is no ${want} team to move into.`);
      }
      const wasIn = loaded.members.some((m) => m.user_id === row.user_id);
      await internals.liveEdit(db, cur!.id, { action: wasIn ? "move" : "add", userId: row.user_id, toTeamId: teamId, notify: false }, actor, now);
      applied = { toBatch: want, toTeamId: teamId };
    }
  }
  const patch = { status: body.decision === "approve" ? "approved" : "rejected", decided_by: actor, decided_at: new Date(now).toISOString(), decision_note: note, ...(applied ? { applied } : {}) };
  const done = must(await db.from("clinic_day_requests").update(patch).eq("id", row.id).eq("status", "pending").select("*"), [] as DayRequestRow[])[0];
  if (!done) throw new ApiFail("conflict", "This request was already decided.");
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
