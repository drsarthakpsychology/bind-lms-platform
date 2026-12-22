"use server";

/**
 * The website's door to the OPD teams server actions (src/lib/clinic/team-actions.ts).
 * Same pass-through as ./bridge.ts: "unavailable" becomes one calm sentence.
 */
import type { Res } from "@/components/clinic/result";
import type { ClinicActionResult } from "@/lib/clinic/actions";
import * as A from "@/lib/clinic/team-actions";
import type { TeamMessageBody } from "@/lib/clinic/teams";
import type { ClinicBuildTeamsBody, ClinicDayDecisionBody, ClinicDayRequestBody, ClinicTeamEditBody, ClinicTimesBody } from "@/lib/app-api/contract";

const NOT_ON = "Not switched on yet.";

async function pass<T>(p: Promise<ClinicActionResult<T>>): Promise<Res<T>> {
  const r = await p;
  if (r.ok) return { ok: true, data: r.data };
  return { ok: false, code: r.code, error: r.code === "unavailable" ? NOT_ON : r.error };
}

/* student */
export async function loadMyTeam() { return pass(A.clinicMyTeam()); }
export async function askFixedDay(body: ClinicDayRequestBody) { return pass(A.clinicRequestDay(body)); }
export async function withdrawFixedDay(id: string) { return pass(A.clinicWithdrawDay(id)); }

/* admin */
export async function loadTeams(cohort: string) { return pass(A.clinicTeams(cohort)); }
export async function makeTeams(body: ClinicBuildTeamsBody) { return pass(A.clinicBuildTeams(body)); }
export async function changeTeam(body: ClinicTeamEditBody) { return pass(A.clinicEditTeam(body)); }
export async function saveTeamTimes(body: ClinicTimesBody) { return pass(A.clinicSaveTimes(body)); }
export async function messageTeam(body: TeamMessageBody) { return pass(A.clinicMessageTeam(body)); }
export async function loadDayRequests(cohort: string, status: string) { return pass(A.clinicDayRequests(cohort, status)); }
export async function decideFixedDay(id: string, body: ClinicDayDecisionBody) { return pass(A.clinicDecideDay(id, body)); }
export async function loadTeamSchedule(cohort: string) { return pass(A.clinicTeamSchedule(cohort)); }
export async function updateTeamSchedule(body: { cohortId: string; notify?: boolean }) { return pass(A.clinicUpdateSchedule(body)); }
