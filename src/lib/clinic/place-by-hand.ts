import "server-only";
import type { ClinicBatch, ClinicPlaceBoard, ClinicPlaceBody, ClinicPlacePerson, ClinicPlaceResult, ClinicPlaceSession } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, chunk, fetchAll, must, opdSessionOf, todayOf, type Db } from "./data";
import { readRanges } from "./engine/away-ranges";
import { refuseInEngineMode, withoutLogged } from "./engine/guard";
import { matesOf } from "./move-together";
import { nameOfPerson, placeStop, placeWarnings } from "./place";
import { applyEdit } from "./round-plan";
import { listPrefs, type ListAwayRow, type ListRangeRow } from "./round-list";
import { internals, loadRounds, publishedRound, type AssignmentPlus, type MakeCtx } from "./rounds";
import { withDaysLock } from "./schedule-lock";
import { fmtDay } from "./opd-day-memory";
import { timesOf } from "./teams";
import { instant } from "./time";
import { namesOfAll } from "./travel-partners";

/**
 * The admin puts students on an open OPD day by hand, also a day with nobody (owner, 23 Dec 2026).
 * On the live published schedule only, through the same lock, writes and notices as every other
 * hand change (./rounds.ts). An extra visit is a day of kind "extra": the schedule never counts,
 * moves or trims it, but it takes a seat. A replaced day moves the student's visit in the plan.
 */
const EXTRA_NOT_READY = "Extra visits are not switched on yet. They start once the extra days database update is run. You can still replace another day.";

export const ALL_OK = ["time", "partner", "list", "fourth"] as const;

/** The seats of one session, when he set his own numbers (./free-seats.ts). Without it: the schedule's seats, 4 students at most. */
export type SeatsOf = (date: string, batch: ClinicBatch, planned: number) => number;

/** Dates away of everyone, also students not on the OPD list (their answers are not in the round). */
async function awayOf(db: Db, ctx: MakeCtx): Promise<Map<string, Set<string>>> {
  const cohortId = ctx.round.cohort_id;
  const rows = await fetchAll<ListAwayRow>(() => db.from("clinic_opd_away").select("user_id, date, kind").eq("cohort_id", cohortId).order("user_id").order("date")).catch(() => [] as ListAwayRow[]);
  const ranges = ((await readRanges(db, cohortId).catch(() => null)) ?? []) as ListRangeRow[];
  const list = listPrefs({ students: ctx.everyone.map((p) => ({ user_id: p.userId, shift: "both" as const })), away: rows, ranges, from: ctx.window.start, to: ctx.window.end });
  return new Map(ctx.everyone.map((p) => [p.userId, new Set([...(list.get(p.userId)?.unavailable ?? []), ...(ctx.prefOf.get(p.userId)?.unavailable ?? []), ...(ctx.leaveDates.get(p.userId) ?? [])])]));
}

export async function boardOf(db: Db, ctx: MakeCtx, now: number): Promise<ClinicPlaceBoard> {
  const { from, start, end } = ctx.window;
  const live = (ctx.b.assignments as AssignmentPlus[]).filter((a) => a.state === "published" && a.date >= start && a.date <= end);
  const names = new Map(ctx.everyone.map((p) => [p.userId, p.name]));
  const away = await awayOf(db, ctx);
  const done = internals.casesDone(ctx);
  const { caseTarget, casesPerVisit } = ctx.input;
  const plan = ctx.round.plan!;
  const sessions: ClinicPlaceSession[] = ctx.input.days
    .map((d) => {
      const extra = new Set(live.filter((a) => a.kind === "extra" && !a.extra_id && !ctx.logged.has(a.id) && a.date === d.date && a.batch === d.batch).map((a) => a.user_id));
      const users = new Set(live.filter((a) => a.date === d.date && a.batch === d.batch).map((a) => a.user_id));
      return {
        date: d.date,
        batch: d.batch,
        seats: d.seats + (ctx.extraAt.get(`${d.date}|${d.batch}`)?.length ?? 0),
        people: [...users].map((u) => ({ userId: u, name: names.get(u) ?? null, ...(extra.has(u) ? { off: true as const } : {}) })).sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || (a.batch === "morning" ? -1 : 1) - (b.batch === "morning" ? -1 : 1));
  const listed = new Set(ctx.people.map((p) => p.userId));
  const people: ClinicPlacePerson[] = ctx.everyone.map((p) => {
    const mine = live.filter((a) => a.user_id === p.userId).sort((a, b) => a.date.localeCompare(b.date));
    const ahead = mine.filter((a) => a.date >= from && !ctx.logged.has(a.id) && !started(ctx, a.date, a.batch, now));
    const inPlan = new Set(plan.visits.filter((v) => v.userId === p.userId).map((v) => v.date));
    return {
      userId: p.userId,
      name: p.name,
      roll: p.roll,
      timePref: ctx.input.students.find((s) => s.userId === p.userId)?.timePref ?? ctx.prefOf.get(p.userId)?.time_pref ?? null,
      joinedOn: p.joinedOn,
      onList: listed.has(p.userId),
      days: mine.map((a) => ({ date: a.date, batch: a.batch })),
      movable: ahead.filter((a) => a.kind !== "extra" && inPlan.has(a.date)).map((a) => a.date),
      away: [...(away.get(p.userId) ?? [])].sort(),
      partners: matesOf(ctx.input.together, p.userId),
      behind: listed.has(p.userId) && (done.get(p.userId) ?? 0) + ahead.length * casesPerVisit < caseTarget,
    };
  });
  return { v: 1, roundId: ctx.round.id, from, sessions, people };
}

/**
 * The published round, with today's sessions that have not started yet (the scheduler itself only
 * changes days from tomorrow, but "nobody is coming this evening" is today).
 */
export async function openRound(db: Db, id: string, now: number, seatsOf?: SeatsOf): Promise<MakeCtx> {
  const r = await internals.loadRound(db, id);
  await assertSandbox([r.cohort_id]);
  await refuseInEngineMode(db, r.cohort_id);
  const rounds = (await loadRounds(db, r.cohort_id)) ?? [];
  if (r.status !== "published" || !r.plan || publishedRound(rounds)?.id !== r.id) throw new ApiFail("conflict", "Only the newest published schedule can be changed here.");
  const ctx = await internals.ctxFor(db, r, now);
  const today = todayOf(now);
  const from = ctx.window.start > today ? ctx.window.start : today;
  const taken = (d: { date: string; batch: ClinicBatch }) => ctx.extraAt.get(`${d.date}|${d.batch}`)?.length ?? 0;
  const open = ctx.daysFrom(from).filter((d) => !started(ctx, d.date, d.batch, now));
  // As everywhere here, an extra visit takes a seat away from the day.
  const days = seatsOf ? open.map((d) => ({ ...d, seats: Math.max(0, seatsOf(d.date, d.batch, d.seats + taken(d)) - taken(d)) })) : open;
  return { ...ctx, input: { ...ctx.input, days }, window: { ...ctx.window, from } };
}

function started(ctx: MakeCtx, date: string, batch: ClinicBatch, now: number): boolean {
  return instant(date, opdSessionOf(ctx.b, date, batch)?.start_time ?? timesOf(ctx.b.settings)[batch].start) <= now;
}

/** GET /clinic/admin/opd/round/:id/place: every open session that has not started, and every student with what the admin needs to pick. */
export async function placeBoard(db: Db, id: string, now: number): Promise<ClinicPlaceBoard> {
  return boardOf(db, await openRound(db, id, now), now);
}

/** POST /clinic/admin/opd/round/:id/place */
export async function placeByHand(db: Db, id: string, body: ClinicPlaceBody, actor: string, now: number, seatsOf?: SeatsOf): Promise<ClinicPlaceResult> {
  const { cohort_id } = await internals.loadRound(db, id);
  return withDaysLock(db, cohort_id, async () => {
    const ctx = await openRound(db, id, now, seatsOf);
    if (body.date < ctx.window.from) throw new ApiFail("conflict", "That day is over. Pick a later day.");
    if (body.date === todayOf(now) && (body.action === "off" ? extraRows(ctx, body).some((a) => started(ctx, a.date, a.batch, now)) : started(ctx, body.date, body.batch, now))) throw new ApiFail("conflict", "That OPD session has started. Pick a later one.");
    const { told, undo } = body.action === "off" ? await takeOff(db, ctx, body, actor, now) : await add(db, ctx, body, actor, now, seatsOf ? Infinity : undefined);
    await internals.tellChanged(db, cohort_id, body.userIds, timesOf(ctx.b.settings), actor, now);
    return { board: await placeBoard(db, id, now), told, undo };
  });
}

async function add(db: Db, ctx: MakeCtx, body: Extract<ClinicPlaceBody, { action: "add" }>, actor: string, now: number, most?: number): Promise<Omit<ClinicPlaceResult, "board">> {
  const { userIds, date, batch } = body;
  const board = await boardOf(db, ctx, now);
  const stop = placeStop(board, userIds, date, batch, most);
  if (stop) throw new ApiFail("conflict", stop);
  const warn = placeWarnings(board, userIds, date, batch).filter((w) => !body.ok?.includes(w.code));
  if (warn.length) throw new ApiFail("conflict", warn.map((w) => w.text).join(" "), { status: "warnings", warnings: warn });
  const person = (u: string) => board.people.find((p) => p.userId === u)!;
  // Days taken off on the student page leave the live days but not the plan: they are gone here too, so their seat is free.
  const liveDays = new Set((ctx.b.assignments as AssignmentPlus[]).filter((a) => a.state === "published").map((a) => `${a.user_id}|${a.date}`));
  const plan = { ...ctx.round.plan!, visits: ctx.round.plan!.visits.filter((v) => v.date < ctx.window.from || liveDays.has(`${v.userId}|${v.date}`)) };
  const extra = userIds.filter((u) => !body.instead?.[u]);
  // Everyone is worked out before anything is saved: all of them come, or nothing changes.
  let next = plan;
  const was: { u: string; date: string; batch: ClinicBatch }[] = [];
  for (const u of userIds) {
    const fromDate = body.instead?.[u];
    if (!fromDate) continue;
    if (!person(u).movable.includes(fromDate)) throw new ApiFail("conflict", `${nameOfPerson(person(u))} has no such day to replace. Make it an extra visit, or pick another day.`, { fields: ["instead"] });
    const one = applyEdit(next, ctx.input, { action: "visit", userId: u, fromDate, toDate: date, toBatch: batch });
    if (one === next) throw new ApiFail("conflict", `${nameOfPerson(person(u))} cannot be moved to that day. Nothing was changed.`);
    was.push({ u, date: fromDate, batch: person(u).days.find((d) => d.date === fromDate)!.batch });
    next = one;
  }
  if (extra.length) {
    const stamp = new Date(now).toISOString();
    const res = await db.from("clinic_opd_assignments").insert(extra.map((u) => ({ cohort_id: ctx.round.cohort_id, user_id: u, date, batch, state: "published", source: "new", kind: "extra", published_at: stamp, created_by: actor, round_id: ctx.round.id })));
    if (res.error?.code === "23505") throw new ApiFail("conflict", "The schedule just changed. Reload and try again.");
    if (res.error && (res.error.code === "42703" || res.error.code === "PGRST204")) throw new ApiFail("unavailable", EXTRA_NOT_READY);
    must(res, null);
    await internals.syncOpdSessions(db, ctx.round.cohort_id, [{ date, batch }], timesOf(ctx.b.settings), actor);
  }
  if (was.length) {
    const rowByKey = new Map(next.teams.filter((t) => t.teamId).map((t) => [t.key, t.teamId!]));
    await internals.writeDays(db, ctx, next, new Set(was.map((w) => w.u)), rowByKey, actor, now);
    await internals.savePlan(db, ctx.round, next, now);
  }
  await note(db, ctx, [...extra.map((u) => ({ user_id: u, action: "extra_added", from_date: null, from_batch: null, to_date: date, to_batch: batch })), ...was.map((w) => ({ user_id: w.u, action: "moved", from_date: w.date, from_batch: w.batch, to_date: date, to_batch: batch }))], actor, now);
  const undo: ClinicPlaceBody[] = extra.length ? [{ action: "off", userIds: extra, date }] : [];
  const back = new Map<string, typeof was>();
  for (const w of was) back.set(`${w.date}|${w.batch}`, [...(back.get(`${w.date}|${w.batch}`) ?? []), w]);
  for (const g of back.values()) undo.push({ action: "add", userIds: g.map((w) => w.u), date: g[0]!.date, batch: g[0]!.batch, instead: Object.fromEntries(g.map((w) => [w.u, date])), ok: [...ALL_OK] });
  const names = (list: readonly string[]) => namesOfAll(list.map((u) => nameOfPerson(person(u))));
  const told = [`${names(userIds)} ${userIds.length === 1 ? "comes" : "come"} on ${fmtDay(date)}, ${batch}.`];
  if (extra.length) told.push(was.length ? `Extra visit: ${names(extra)}.` : "An extra visit.");
  for (const g of back.values()) told.push(`Instead of ${fmtDay(g[0]!.date)}${back.size > 1 || extra.length ? `: ${names(g.map((w) => w.u))}` : ""}.`);
  return { told: told.join(" "), undo };
}

const extraRows = (ctx: MakeCtx, body: { userIds: string[]; date: string }) => (ctx.b.assignments as AssignmentPlus[]).filter((a) => a.kind === "extra" && !a.extra_id && a.state === "published" && a.date === body.date && body.userIds.includes(a.user_id));

/** Takes an extra visit off again. Days of the schedule itself, days with cases and extra days students asked for are changed in their own place. */
async function takeOff(db: Db, ctx: MakeCtx, body: Extract<ClinicPlaceBody, { action: "off" }>, actor: string, now: number): Promise<Omit<ClinicPlaceResult, "board">> {
  const rows = extraRows(ctx, body);
  if (rows.length !== body.userIds.length) throw new ApiFail("conflict", "That is not an extra visit any more. Reload and try again.");
  const free = await withoutLogged(db, rows.map((a) => a.id));
  if (free.length !== rows.length) throw new ApiFail("conflict", "Cases are already logged for that day, so it stays.");
  for (const part of chunk(free)) must(await db.from("clinic_opd_assignments").delete().in("id", part).eq("state", "published"), null);
  await note(db, ctx, rows.map((a) => ({ user_id: a.user_id, action: "extra_removed", from_date: a.date, from_batch: a.batch, to_date: null, to_batch: null })), actor, now);
  const names = new Map(ctx.everyone.map((p) => [p.userId, p.name]));
  return {
    told: `${namesOfAll(body.userIds.map((u) => names.get(u)))} no longer ${rows.length === 1 ? "comes" : "come"} on ${fmtDay(body.date)}.`,
    undo: [{ action: "add", userIds: body.userIds, date: body.date, batch: rows[0]!.batch, ok: [...ALL_OK] }],
  };
}

/** The admin's OPD history. The students are told here, so the other senders skip these rows. */
async function note(db: Db, ctx: MakeCtx, rows: { user_id: string; action: string; from_date: string | null; from_batch: string | null; to_date: string | null; to_batch: string | null }[], actor: string, now: number): Promise<void> {
  const at = new Date(now).toISOString();
  const res = await db.from("clinic_opd_events").insert(rows.map((r) => ({ ...r, cohort_id: ctx.round.cohort_id, entity: "assignment", auto: false, actor, reason: "Put there by hand.", facts: {}, notified_at: at, emailed_at: at, email_key: "none" })));
  if (res.error) console.warn("opd hand change history not saved:", res.error.code, res.error.message);
}
