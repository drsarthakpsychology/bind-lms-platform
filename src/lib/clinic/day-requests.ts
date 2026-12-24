import "server-only";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { refuseInEngineMode } from "./engine/guard";
import type { ClinicBatch, ClinicDayDecisionBody, ClinicDayDecisionRoundFields, ClinicDayRequest, ClinicDayRequestBody, ClinicDayRequestQueue, ClinicDayRequestRoundFields, ClinicMyTeam } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { assertSandbox, loadSettings, must, namesOf, requireCohort, studentCohort, todayOf, type Db } from "./data";
import { opdDays } from "./opd";
import { changeReplacements, decideChange, type ChangeDecided } from "./change-requests";
import { NOT_READY, WEEKDAY_NAMES, isWeekdayRow, loadTeams, myTeam, nextDaysLine, refuseInRoundMode, requestsOf, roundModeOf, soft, syncSchedule, timesOf, toDayRequest, ROUND_MODE, type DayRequestRow } from "./teams";
import { addDays, weekday } from "./time";

/**
 * Fixed weekday requests: a student asks to always come on one weekday
 * ("I can only come on Tuesdays"), the owner approves or rejects. One waiting
 * or approved request per student. An approved request moves the student's
 * OPD days (from the freeze window on) to that weekday, as many as their
 * team gets. The student can withdraw it at any time.
 */

const plural = (w: number) => `${WEEKDAY_NAMES[w]}s`;

export async function requestDay(db: Db, userId: string, body: ClinicDayRequestBody, now: number): Promise<ClinicMyTeam> {
  const c = await studentCohort(db, userId, body.cohortId);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  const mine = soft(await db.from("clinic_day_requests").select("*").eq("cohort_id", c.cohortId).eq("user_id", userId), [] as DayRequestRow[]);
  if (mine === null) throw new ApiFail("unavailable", "This is not open yet.");
  await refuseInRoundMode(db, c.cohortId);
  if (mine.some((r) => r.status === "pending" || (r.status === "approved" && isWeekdayRow(r)))) throw new ApiFail("conflict", "You already have a request. Withdraw it first to ask for another day.");
  const r = await db.from("clinic_day_requests").insert({ id: crypto.randomUUID(), cohort_id: c.cohortId, user_id: userId, weekday: body.weekday, reason: body.reason.trim() || null, status: "pending", created_at: new Date(now).toISOString() });
  if (r.error?.code === "23505") throw new ApiFail("conflict", "You already have a request. Withdraw it first to ask for another day.");
  must(r, null);
  tellAdminsWaiting(db, { kind: "requests_waiting", cohortId: c.cohortId, userId, what: "another OPD day" });
  return myTeam(db, userId, c.cohortId);
}

/** The student takes back their waiting or approved request. An approved one gives their team's days back. */
export async function withdrawDay(db: Db, userId: string, id: string, now: number): Promise<ClinicMyTeam> {
  const row = soft(await db.from("clinic_day_requests").select("*").eq("id", id).eq("user_id", userId).maybeSingle(), null as DayRequestRow | null);
  // A change request (round 13) is withdrawn through DELETE /clinic/opd/change-request/:id.
  if (!row || !isWeekdayRow(row)) throw new ApiFail("not_found");
  if (row.status !== "pending" && row.status !== "approved") throw new ApiFail("conflict", "This request is already closed.");
  const wasApproved = row.status === "approved";
  must(await db.from("clinic_day_requests").update({ status: "withdrawn" }).eq("id", id).eq("user_id", userId).in("status", ["pending", "approved"]), null);
  if (wasApproved) await syncSchedule(db, row.cohort_id, null, now, { onlyUsers: [userId], placeNew: false }).catch(() => null);
  return myTeam(db, userId, row.cohort_id);
}

/** A warning for the owner before approving: no OPD on that weekday at that time of day. */
function warningFor(r: DayRequestRow & { weekday: number }, batch: ClinicBatch | null, open: readonly { date: string; batch: ClinicBatch }[]): string | null {
  if (!batch) return "This student has not picked morning or evening yet.";
  if (!open.some((d) => d.batch === batch && weekday(d.date) === r.weekday)) return `There is no ${batch} OPD on ${plural(r.weekday)} in the OPD dates.`;
  return null;
}

type QueueRow = ClinicDayRequestQueue["requests"][number] & ClinicDayRequestRoundFields;

/**
 * The request queue. Older apps (no `kinds`) get fixed weekday requests only;
 * `kinds: "all"` adds change requests (round 13) with their kind, the date or
 * time of day asked about and, for a waiting date request, the replacement dates.
 */
export async function dayRequestQueue(db: Db, cohort: string | null | undefined, status: string | null, now: number, kinds: string | null = null): Promise<ClinicDayRequestQueue & { requests: QueueRow[] }> {
  const cohortId = await requireCohort(db, cohort);
  const allRows = await requestsOf(db, cohortId);
  if (allRows === null) return { v: 1, ready: false, requests: [] };
  const rows = kinds === "all" ? allRows : allRows.filter(isWeekdayRow);
  const want = status === "all" ? null : status && ["pending", "approved", "rejected", "withdrawn"].includes(status) ? status : "pending";
  const list = rows.filter((r) => !want || r.status === want).sort((a, b) => (want === "pending" ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));
  const names = await namesOf(db, list.map((r) => r.user_id));
  const prefs = must(await db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId), [] as { user_id: string; batch: ClinicBatch }[]);
  const batchOf = new Map(prefs.map((p) => [p.user_id, p.batch]));
  const loaded = await loadTeams(db, cohortId);
  const teamName = new Map<string, string>();
  if (loaded) for (const m of loaded.members) teamName.set(m.user_id, loaded.teams.find((t) => t.id === m.team_id)?.name ?? "");
  const s = await loadSettings(db, cohortId);
  const today = todayOf(now);
  const open = opdDays({ seats: s.seats, startDate: s.start_date, endDate: s.end_date, holidays: s.holidays, from: today });
  return {
    v: 1,
    ready: true,
    requests: await Promise.all(
      list.map(async (r): Promise<QueueRow> => {
        const base = {
          ...toDayRequest(r),
          userId: r.user_id,
          name: names.get(r.user_id)?.name ?? null,
          roll: names.get(r.user_id)?.roll ?? null,
          batch: batchOf.get(r.user_id) ?? null,
          teamName: teamName.get(r.user_id) || null,
          warning: r.status === "pending" && isWeekdayRow(r) ? warningFor(r, batchOf.get(r.user_id) ?? null, open) : null,
        };
        if (kinds !== "all") return base;
        const kind = r.kind ?? "weekday";
        const extra: ClinicDayRequestRoundFields = { kind, fromDate: r.from_date ?? null, toBatch: r.to_batch ?? null };
        // Waiting, or not approved with the date still to come (round 15: it can be changed to approved).
        if (kind === "date" && r.from_date && (r.status === "pending" || (r.status === "rejected" && r.from_date > today))) extra.replacements = await changeReplacements(db, cohortId, r.user_id, r.from_date, now).catch(() => []);
        return { ...base, ...extra };
      }),
    ),
  };
}

export async function decideDayRequest(db: Db, id: string, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields, actor: string, now: number): Promise<ChangeDecided> {
  const row = soft(await db.from("clinic_day_requests").select("*").eq("id", id).maybeSingle(), null as DayRequestRow | null);
  if (row === null) {
    // Either not found, or the table is not there yet: tell them apart.
    const probe = soft(await db.from("clinic_day_requests").select("id").limit(1), [] as { id: string }[]);
    if (probe === null) throw new ApiFail("unavailable", NOT_READY);
    throw new ApiFail("not_found");
  }
  await assertSandbox([row.cohort_id]);
  // A change request (round 13) has its own decision.
  if (!isWeekdayRow(row)) return decideChange(db, row, body, actor, now);
  const approve = body.decision === "approve";
  if (approve) await refuseInEngineMode(db, row.cohort_id);
  // A fixed weekday would be undone by nothing in round mode, and would change nothing: refused.
  if (approve && (await roundModeOf(db, row.cohort_id))) throw new ApiFail("conflict", ROUND_MODE);
  // A change of mind (round 12): approved to not approved, or not approved to approved. Older apps never send `change`.
  const changing = row.status !== "pending";
  if (changing) {
    if (!body.change || (row.status !== "approved" && row.status !== "rejected")) throw new ApiFail("conflict", row.status === "withdrawn" ? "The student withdrew this request." : "This request was already decided.");
    if ((row.status === "approved") === approve) throw new ApiFail("conflict", approve ? "This request is already approved." : "This request is already not approved.");
    if (approve) {
      const other = soft(await db.from("clinic_day_requests").select("id").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).in("status", ["pending", "approved"]).neq("id", row.id), [] as { id: string }[]);
      if (other?.length) throw new ApiFail("conflict", "This student has a newer request. Decide that one instead.");
    }
  }
  const settings = await loadSettings(db, row.cohort_id);
  if (approve) {
    // No OPD on that weekday at the student's time of day: approving would take away all their days.
    const pref = must(await db.from("clinic_opd_prefs").select("batch").eq("user_id", row.user_id).eq("cohort_id", row.cohort_id).maybeSingle(), null as { batch: ClinicBatch } | null);
    const from = addDays(todayOf(now), Math.max(0, settings.freeze_days));
    const open = opdDays({ seats: settings.seats, startDate: settings.start_date, endDate: settings.end_date, holidays: settings.holidays, from });
    if (pref && !open.some((d) => d.batch === pref.batch && weekday(d.date) === row.weekday)) {
      throw new ApiFail("conflict", `There is no ${pref.batch} OPD on ${plural(row.weekday)}, so this cannot be approved. Tap Not approve, or add OPD on ${plural(row.weekday)} first.`);
    }
  }
  const patch = { status: approve ? "approved" : "rejected", decided_by: actor, decided_at: new Date(now).toISOString(), decision_note: body.note?.trim() || null };
  const done = must(await db.from("clinic_day_requests").update(patch).eq("id", id).eq("status", row.status).select("*"), [] as DayRequestRow[])[0];
  if (!done) throw new ApiFail("conflict", "This request was already decided.");
  const what = `Your request to come on ${plural(row.weekday)}`;
  const note = patch.decision_note ? ` ${patch.decision_note}${/[.!?]$/.test(patch.decision_note) ? "" : "."}` : "";
  const word = changing ? "changed to " : "";
  if (!approve) {
    // Was approved: the student goes back to their team's days (from the freeze window on).
    const back = changing ? await syncSchedule(db, row.cohort_id, actor, now, { onlyUsers: [row.user_id], placeNew: false, notify: false }).then(() => true, () => false) : true;
    let days = "";
    if (changing && back) {
      const rows = must(await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").gte("date", todayOf(now)), [] as { date: string; batch: ClinicBatch }[]);
      const keys = rows.map((r) => `${r.date}|${r.batch}`).sort();
      days = keys.length ? ` You come with your team again. ${nextDaysLine(keys, timesOf(settings))}` : " You come with your team again.";
    }
    await notifyClinic({ userIds: [row.user_id], title: changing ? "OPD day request changed" : "OPD day request not approved", text: `${what}: ${word}not approved.${note}${days}`, sentBy: actor, link: "/opd" });
    if (!back) throw new ApiFail("conflict", "Changed to not approved. The schedule did not update. Press Update schedule.", { approved: false, scheduleUpdated: false });
    return toDayRequest(done);
  }
  // The schedule first (no separate notice), then one notice: approved, with the new days.
  const synced = await syncSchedule(db, row.cohort_id, actor, now, { onlyUsers: [row.user_id], placeNew: false, notify: false }).then(
    () => true,
    () => false,
  );
  let days = "";
  if (synced) {
    const rows = must(await db.from("clinic_opd_assignments").select("date, batch").eq("cohort_id", row.cohort_id).eq("user_id", row.user_id).eq("state", "published").gte("date", todayOf(now)), [] as { date: string; batch: ClinicBatch }[]);
    const keys = rows.map((r) => `${r.date}|${r.batch}`).sort();
    days = keys.length ? ` ${nextDaysLine(keys, timesOf(settings))}` : "";
  }
  await notifyClinic({ userIds: [row.user_id], title: changing ? "OPD day request changed" : "OPD day request approved", text: `${what}: ${word}approved.${note}${days}`, sentBy: actor, link: "/opd" });
  if (!synced) throw new ApiFail("conflict", "Approved. The schedule did not update. Press Update schedule.", { approved: true, scheduleUpdated: false });
  return toDayRequest(done);
}
