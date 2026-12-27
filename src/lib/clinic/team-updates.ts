import { hoursWords } from "@/lib/times";
import "server-only";
import type { ClinicBatch, ClinicTeamMate, ClinicTeamPage, ClinicTeamReply, ClinicTeamReplyBody, ClinicTeamUpdate, ClinicTeamUpdatesAdmin } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { isEnded } from "@/lib/cohorts/ended";
import { validNumber, type TeamNumber } from "@/lib/profile-number/rules";
import { readNumber, teamNumbersOf } from "@/lib/profile-number/store";
import { assertSandbox, chunk, cohortList, fetchAll, loadSettings, must, namesOf, studentCohort, type Db } from "./data";
import { soft, timesOf, type TeamRow } from "./teams";

/**
 * My team, teammates' numbers and team lead updates. The one place that
 * decides who sees what (tables: 2026_12_23_team_updates.sql, server only).
 *
 *   A number goes to the team its owner is in now, once the owner has seen the
 *     page that says so and unless the admin hid it (@/lib/profile-number).
 *     Other numbers are never even read.
 *   A student sees the updates of the lead their team has NOW, and nothing else.
 *   A reply is one student's private conversation: that student, the lead and
 *     the admin. Lead attendance marking does not exist: this file writes
 *     messages only.
 *
 * Before the SQL runs, numbers stay hidden and every write answers 503.
 */

export const EDIT_MINUTES = 10;
export const UPDATES_A_DAY = 10;
export const REPLIES_A_DAY = 20;
const NOT_ON = "Team updates are not switched on yet.";
const LINK = "/team";
const LINK_LABEL = "Open My team";

type UpdateRow = { id: string; cohort_id: string; team_id: string | null; team_name: string; author_id: string; body: string; created_at: string; edited_at: string | null; removed_at: string | null };
type ReplyRow = { id: string; update_id: string; member_id: string | null; author_id: string; from_role: "member" | "lead" | "admin"; body: string; created_at: string; removed_at: string | null };

const on = <T>(v: T | null): T => {
  if (v === null) throw new ApiFail("unavailable", NOT_ON);
  return v;
};
const clean = (s: string) => s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const newestFirst = <T extends { created_at: string; id: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id);
const oldestFirst = <T extends { created_at: string; id: string }>(a: T, b: T) => newestFirst(b, a);

type Mine = { cohortId: string; team: TeamRow | null; ids: string[] };

/** My current team (archived teams are not teams any more). `ready: false` before the teams step. */
async function myPlace(db: Db, userId: string, cohort: string | null | undefined): Promise<(Mine & { ready: boolean }) | null> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return null;
  const none = { cohortId: c.cohortId, team: null, ids: [] };
  const mine = soft(await db.from("clinic_team_members").select("team_id").eq("cohort_id", c.cohortId).eq("user_id", userId), [] as { team_id: string }[]);
  if (mine === null) return { ...none, ready: false };
  if (!mine[0]) return { ...none, ready: true };
  const team = must(await db.from("clinic_teams").select("*").eq("id", mine[0].team_id).maybeSingle(), null as TeamRow | null);
  if (!team || team.archived_at) return { ...none, ready: true };
  const ids = must(await db.from("clinic_team_members").select("user_id").eq("team_id", team.id), [] as { user_id: string }[]).map((m) => m.user_id);
  return { cohortId: c.cohortId, team, ids, ready: true };
}

/**
 * What this student may see of the numbers among `ids`: only of the team they are in now, and only while the batch
 * runs. The one rule, also for the OPD day. Null before the database step.
 */
async function numbersIn(db: Db, place: Mine | null, userId: string, ids: readonly string[]): Promise<Map<string, TeamNumber> | null> {
  const mates = ids.filter((id) => id !== userId && place?.ids.includes(id));
  if (!place?.team || !mates.length) return new Map();
  // Read here and not with the other "has it ended" helpers: those say "no" when they cannot read, and here a doubt shows nothing.
  const { data: batch, error } = await db.from("cohorts").select("*").eq("id", place.cohortId).maybeSingle();
  if (error || !batch || isEnded(batch)) return new Map();
  return teamNumbersOf(db, mates);
}
export async function numbersFor(db: Db, userId: string, cohortId: string, ids: readonly string[]): Promise<Map<string, string>> {
  const all = await numbersIn(db, await myPlace(db, userId, cohortId), userId, ids);
  return new Map([...(all ?? [])].flatMap(([id, n]) => (n.state === "shown" ? [[id, n.phone] as const] : [])));
}

async function repliesOf(db: Db, updateIds: readonly string[]): Promise<ReplyRow[]> {
  const out: ReplyRow[] = [];
  for (const part of chunk(updateIds)) out.push(...(await fetchAll<ReplyRow>(() => db.from("clinic_team_replies").select("*").in("update_id", part).order("created_at").order("id"))));
  return out.sort(oldestFirst);
}

type Viewer = { userId: string; role: "member" | "lead" | "admin"; now: number };

/** Rows to what one viewer may see. The caller has already picked the updates; this picks the replies. */
async function shape(db: Db, updates: readonly UpdateRow[], viewer: Viewer, teamNames: Map<string, string>): Promise<ClinicTeamUpdate[]> {
  const admin = viewer.role === "admin";
  const replies = (await repliesOf(db, updates.map((u) => u.id))).filter((r) => admin || (!r.removed_at && (viewer.role === "lead" || r.member_id === null || r.member_id === viewer.userId)));
  const names = await namesOf(db, [...updates.map((u) => u.author_id), ...replies.map((r) => r.author_id), ...replies.flatMap((r) => (r.member_id ? [r.member_id] : []))]);
  const name = (id: string) => names.get(id)?.name ?? null;
  return updates.map((u) => {
    const own = viewer.role === "lead" && u.author_id === viewer.userId;
    return {
      id: u.id,
      teamId: u.team_id,
      teamName: (u.team_id ? teamNames.get(u.team_id) : null) ?? u.team_name,
      authorName: name(u.author_id),
      text: u.body,
      at: u.created_at,
      edited: Boolean(u.edited_at),
      canEdit: own && viewer.now - Date.parse(u.created_at) < EDIT_MINUTES * 60_000,
      canDelete: own,
      removed: Boolean(u.removed_at),
      replies: replies
        .filter((r) => r.update_id === u.id)
        .map((r): ClinicTeamReply => ({
          id: r.id,
          authorName: r.from_role === "admin" ? "Admin" : name(r.author_id),
          from: r.from_role,
          memberId: r.member_id,
          memberName: r.member_id ? name(r.member_id) : null,
          mine: r.author_id === viewer.userId,
          text: r.body,
          at: r.created_at,
          removed: Boolean(r.removed_at),
        })),
    };
  });
}

/* ----------------------------------------------------------- student */

const EMPTY: ClinicTeamPage = { v: 1, ready: false, updatesReady: false, cohortId: null, team: null, members: [], share: null, hasNumber: false, canPost: false, updates: [] };

export async function teamPage(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicTeamPage> {
  const place = await myPlace(db, userId, cohort);
  if (!place) return EMPTY;
  const step = soft(await db.from("clinic_phone_sharing").select("user_id").eq("user_id", userId), [] as { user_id: string }[]);
  const own = await readNumber(userId, db);
  const me = must(await db.from("profiles").select("mobile_number").eq("id", userId).maybeSingle(), null as { mobile_number: string | null } | null);
  const base: ClinicTeamPage = { ...EMPTY, ready: place.ready, updatesReady: step !== null, cohortId: place.cohortId, share: own.told && !own.hidden, hasNumber: validNumber(me?.mobile_number) !== null };
  const team = place.team;
  if (!team) return base;
  const times = timesOf(await loadSettings(db, place.cohortId));
  const t = times[team.batch as ClinicBatch];
  const [names, numbers] = [await namesOf(db, place.ids), await numbersIn(db, place, userId, place.ids)];
  const members: ClinicTeamMate[] = place.ids
    .map((id) => {
      const n = numbers?.get(id);
      return { userId: id, name: names.get(id)?.name ?? null, lead: id === team.lead_id, me: id === userId, phone: n?.state === "shown" ? n.phone : null, ...(n && n.state !== "shown" ? { number: n.state } : {}) };
    })
    .sort((a, b) => Number(b.lead) - Number(a.lead) || (a.name ?? "").localeCompare(b.name ?? ""));
  const canPost = team.lead_id === userId;
  let updates: ClinicTeamUpdate[] = [];
  if (team.lead_id) {
    const rows = soft(await db.from("clinic_team_updates").select("*").eq("team_id", team.id).eq("author_id", team.lead_id).is("removed_at", null).order("created_at", { ascending: false }).limit(50), [] as UpdateRow[]);
    if (rows) updates = await shape(db, [...rows].sort(newestFirst), { userId, role: canPost ? "lead" : "member", now }, new Map([[team.id, team.name]]));
  }
  return { ...base, team: { id: team.id, name: team.name, batch: team.batch, time: `${hoursWords(t.start, t.end)}` }, members, canPost, updates };
}

/** Only older apps still send a yes or no. The team always sees the number now, so a No must not look as if it worked. */
export function setShare(): never {
  throw new ApiFail("conflict", "Your OPD team always sees your number now. Is there a reason why it should not? Write to Kavya.");
}

async function sentSince(db: Db, table: "clinic_team_updates" | "clinic_team_replies", userId: string, now: number): Promise<number> {
  return on(soft(await db.from(table).select("id").eq("author_id", userId).gte("created_at", new Date(now - 86_400_000).toISOString()), [] as { id: string }[])).length;
}

const GONE = "That update is not there any more.";

/** An update I may see right now: my team's, written by the lead it has now, not removed. */
async function visible(db: Db, userId: string, cohort: string | null | undefined, id: string): Promise<{ place: Mine; row: UpdateRow; lead: boolean }> {
  const place = await myPlace(db, userId, cohort);
  const row = on(soft(await db.from("clinic_team_updates").select("*").eq("id", id), [] as UpdateRow[]))[0];
  const team = place?.team;
  if (!place || !team || !row || row.removed_at || row.team_id !== team.id || row.author_id !== team.lead_id) throw new ApiFail("not_found", GONE);
  return { place, row, lead: team.lead_id === userId };
}

async function tell(userIds: readonly string[], title: string, text: string, sentBy: string): Promise<void> {
  // Never the words of the message: a student moved later must not keep them in a notice.
  if (userIds.length) await notifyClinic({ userIds, title, text, sentBy, link: LINK, linkLabel: LINK_LABEL });
}

export async function postUpdate(db: Db, userId: string, text: string, cohort: string | null | undefined, now: number): Promise<ClinicTeamPage> {
  const place = await myPlace(db, userId, cohort);
  const team = place?.team;
  if (!place || !team || team.lead_id !== userId) throw new ApiFail("forbidden", "Only your team lead can write an update.");
  if ((await sentSince(db, "clinic_team_updates", userId, now)) >= UPDATES_A_DAY) throw new ApiFail("rate_limited", `You can post ${UPDATES_A_DAY} updates a day.`);
  on(soft(await db.from("clinic_team_updates").insert({ id: crypto.randomUUID(), removed_at: null, edited_at: null, cohort_id: place.cohortId, team_id: team.id, team_name: team.name, author_id: userId, body: clean(text), created_at: new Date(now).toISOString() }), []));
  await tell(place.ids.filter((id) => id !== userId), "Update from your team lead", `Your team lead posted an update for ${team.name}.`, userId);
  return teamPage(db, userId, cohort, now);
}

export async function editUpdate(db: Db, userId: string, id: string, text: string, cohort: string | null | undefined, now: number): Promise<ClinicTeamPage> {
  const { row, lead } = await visible(db, userId, cohort, id);
  if (!lead) throw new ApiFail("forbidden", "Only your team lead can change it.");
  if (now - Date.parse(row.created_at) >= EDIT_MINUTES * 60_000) throw new ApiFail("conflict", `An update can be changed for ${EDIT_MINUTES} minutes. Delete it and write a new one.`);
  on(soft(await db.from("clinic_team_updates").update({ body: clean(text), edited_at: new Date(now).toISOString() }).eq("id", id), []));
  return teamPage(db, userId, cohort, now);
}

export async function deleteUpdate(db: Db, userId: string, id: string, cohort: string | null | undefined, now: number): Promise<ClinicTeamPage> {
  const { lead } = await visible(db, userId, cohort, id);
  if (!lead) throw new ApiFail("forbidden", "Only your team lead can delete it.");
  on(soft(await db.from("clinic_team_updates").update({ removed_at: new Date(now).toISOString(), removed_by: userId }).eq("id", id), []));
  return teamPage(db, userId, cohort, now);
}

/** A member writes to the lead; the lead answers one member who wrote. */
export async function reply(db: Db, userId: string, id: string, body: ClinicTeamReplyBody, cohort: string | null | undefined, now: number): Promise<ClinicTeamPage> {
  const { place, row, lead } = await visible(db, userId, cohort, id);
  const memberId = lead ? body.memberId : userId;
  if (!memberId) throw new ApiFail("bad_request", "Pick who to answer.", { fields: ["memberId"] });
  if (lead) {
    const wrote = (await repliesOf(db, [id])).some((r) => r.member_id === memberId);
    if (!wrote || !place.ids.includes(memberId)) throw new ApiFail("not_found", "That student is not in this conversation.");
  }
  if ((await sentSince(db, "clinic_team_replies", userId, now)) >= (lead ? REPLIES_A_DAY * 5 : REPLIES_A_DAY)) throw new ApiFail("rate_limited", "That is enough replies for today. Try again tomorrow.");
  on(soft(await db.from("clinic_team_replies").insert({ id: crypto.randomUUID(), removed_at: null, update_id: row.id, member_id: memberId, author_id: userId, from_role: lead ? "lead" : "member", body: clean(body.text), created_at: new Date(now).toISOString() }), []));
  if (lead) await tell([memberId], "Your team lead replied", "Your team lead answered your message.", userId);
  else await tell([row.author_id], "A teammate replied", "A teammate replied to your update.", userId);
  return teamPage(db, userId, cohort, now);
}

/* ------------------------------------------------------------- admin */

export type AdminFilter = { cohort?: string | null; team?: string | null; q?: string | null };

/** Every team's updates and conversations, newest first. Ended batches are left out. */
export async function adminUpdates(db: Db, adminId: string, filter: AdminFilter, now: number): Promise<ClinicTeamUpdatesAdmin> {
  const cohorts = (await cohortList(db)).filter((c) => (filter.cohort ? c.id === filter.cohort : !c.ended));
  const ids = cohorts.map((c) => c.id);
  const none: ClinicTeamUpdatesAdmin = { v: 1, ready: true, teams: [], updates: [] };
  if (!ids.length) return none;
  const probe = soft(await db.from("clinic_team_updates").select("id").limit(1), [] as { id: string }[]);
  if (probe === null) return { ...none, ready: false };
  const rows = await fetchAll<UpdateRow>(() => db.from("clinic_team_updates").select("*").in("cohort_id", ids).order("created_at", { ascending: false }).order("id"));
  const teamRows = soft(await db.from("clinic_teams").select("*").in("cohort_id", ids).order("position"), [] as TeamRow[]) ?? [];
  const used = new Set(rows.map((r) => r.team_id));
  const cohortName = new Map(cohorts.map((c) => [c.id, c.name]));
  const teams = teamRows.filter((t) => !t.archived_at || used.has(t.id)).map((t) => ({ id: t.id, name: t.name, cohortName: cohortName.get(t.cohort_id) ?? "" }));
  const teamNames = new Map(teamRows.map((t) => [t.id, t.name]));
  const picked = filter.team ? rows.filter((r) => r.team_id === filter.team) : rows;
  const q = (filter.q ?? "").trim().toLowerCase();
  let updates = await shape(db, [...(q ? picked : picked.slice(0, 200))].sort(newestFirst), { userId: adminId, role: "admin", now }, teamNames);
  if (q) updates = updates.filter((u) => [u.teamName, u.authorName, u.text, ...u.replies.flatMap((r) => [r.authorName, r.memberName, r.text])].some((s) => s?.toLowerCase().includes(q))).slice(0, 200);
  return { v: 1, ready: true, teams, updates };
}

/** The admin answers one student's conversation, or (no memberId) writes under the update to the whole team. */
export async function adminReply(db: Db, adminId: string, id: string, body: ClinicTeamReplyBody, now: number): Promise<void> {
  const row = on(soft(await db.from("clinic_team_updates").select("*").eq("id", id), [] as UpdateRow[]))[0];
  if (!row || row.removed_at) throw new ApiFail("not_found", GONE);
  await assertSandbox([row.cohort_id]);
  const team = row.team_id ? must(await db.from("clinic_teams").select("*").eq("id", row.team_id).maybeSingle(), null as TeamRow | null) : null;
  // Only the team as it is now can still read it.
  if (!team || team.archived_at || team.lead_id !== row.author_id) throw new ApiFail("conflict", "That team or its lead has changed, so students no longer see this update.");
  const members = must(await db.from("clinic_team_members").select("user_id").eq("team_id", team.id), [] as { user_id: string }[]).map((m) => m.user_id);
  const to = body.memberId ?? null;
  if (to && (!members.includes(to) || !(await repliesOf(db, [id])).some((r) => r.member_id === to))) throw new ApiFail("not_found", "That student is not in this conversation any more.");
  on(soft(await db.from("clinic_team_replies").insert({ id: crypto.randomUUID(), removed_at: null, update_id: id, member_id: to, author_id: adminId, from_role: "admin", body: clean(body.text), created_at: new Date(now).toISOString() }), []));
  await tell(to ? [...new Set([to, row.author_id])] : members, "The admin replied", `The admin wrote to you in ${team.name}.`, adminId);
}

export async function adminRemove(db: Db, adminId: string, kind: "update" | "reply", id: string, now: number): Promise<void> {
  const table = kind === "update" ? "clinic_team_updates" : "clinic_team_replies";
  const found = on(soft(await db.from(table).select("*").eq("id", id), [] as (UpdateRow | ReplyRow)[]))[0];
  if (!found) throw new ApiFail("not_found", "That message is not there any more.");
  const updateId = "update_id" in found ? found.update_id : found.id;
  const parent = on(soft(await db.from("clinic_team_updates").select("cohort_id").eq("id", updateId), [] as { cohort_id: string }[]))[0];
  await assertSandbox([parent?.cohort_id]);
  on(soft(await db.from(table).update({ removed_at: new Date(now).toISOString(), removed_by: adminId }).eq("id", id), []));
}
