"use server";

/**
 * The website's door to the OPD preference round server actions
 * (src/lib/clinic/round-actions.ts). Same pass-through as ./bridge.ts:
 * "unavailable" becomes one calm sentence. One small read is added here
 * (`loadVisitChoices`), which the round actions do not have.
 */
import type { Res } from "@/components/clinic/result";
import { requireAdmin } from "@/lib/auth/guards";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import type {
  ClinicChangeRequestBody,
  ClinicChatLinkBody,
  ClinicDayDecisionBody,
  ClinicDayDecisionRoundFields,
  ClinicMakeupOption,
  ClinicRoundMakeBody,
  ClinicRoundOpenBody,
  ClinicRoundPatchBody,
  ClinicRoundPrefBody,
  ClinicRoundPreviewEdit,
  ClinicRoundLiveEdit,
} from "@/lib/app-api/contract";
import type { ClinicActionResult } from "@/lib/clinic/actions";
import { clinicDb } from "@/lib/clinic/db";
import * as A from "@/lib/clinic/round-actions";
import { makeupOptions } from "@/lib/clinic/round-plan";
import { internals } from "@/lib/clinic/rounds";
import { isUuid } from "@/lib/clinic/schemas";
import { localDate } from "@/lib/clinic/time";

const NOT_ON = "Not switched on yet.";

async function pass<T>(p: Promise<ClinicActionResult<T>>): Promise<Res<T>> {
  const r = await p;
  if (r.ok) return { ok: true, data: r.data };
  return { ok: false, code: r.code, error: r.code === "unavailable" ? NOT_ON : r.error };
}

/* student */
export async function loadMyRound() { return pass(A.clinicMyRound()); }
export async function saveRoundPref(body: ClinicRoundPrefBody) { return pass(A.clinicSaveRoundPref(body)); }
export async function askRoundChange(body: ClinicChangeRequestBody) { return pass(A.clinicAskChange(body)); }
export async function withdrawRoundChange(id: string) { return pass(A.clinicWithdrawChange(id)); }
export async function saveChatLink(body: ClinicChatLinkBody) { return pass(A.clinicSetChatLink(body)); }

/* admin */
export async function loadRoundAdmin(cohort: string) { return pass(A.clinicRoundAdmin(cohort)); }
export async function openRound(body: ClinicRoundOpenBody) { return pass(A.clinicOpenRound(body)); }
export async function patchRound(id: string, body: ClinicRoundPatchBody) { return pass(A.clinicPatchRound(id, body)); }
export async function remindRound(id: string) { return pass(A.clinicRemindRound(id)); }
export async function makeRound(id: string, body: ClinicRoundMakeBody) { return pass(A.clinicMakeRound(id, body)); }
export async function loadRoundPreview(id: string) { return pass(A.clinicRoundPreview(id)); }
export async function editRoundPreview(id: string, body: ClinicRoundPreviewEdit) { return pass(A.clinicEditPreview(id, body)); }
export async function publishRound(id: string, body: { notify?: boolean }) { return pass(A.clinicPublishRound(id, body)); }
export async function editLiveRound(id: string, body: ClinicRoundLiveEdit) { return pass(A.clinicLiveEdit(id, body)); }
export async function loadChangeRequests(cohort: string, status: string) { return pass(A.clinicChangeRequests(cohort, status)); }
export async function decideRoundChange(id: string, body: ClinicDayDecisionBody & ClinicDayDecisionRoundFields) { return pass(A.clinicDecideChange(id, body)); }

/** One student's own visit dates from today in a round's schedule (draft or published), each with the dates it could move to (a free seat, not a date they are away). Any admin may read. */
export type VisitChoices = { dates: { date: string; options: ClinicMakeupOption[] }[] };

export async function loadVisitChoices(roundId: string, userId: string): Promise<Res<VisitChoices>> {
  try {
    const me = await requireAdmin();
    if (!me) return { ok: false, code: "forbidden", error: MESSAGE.forbidden };
    if (!isUuid(roundId) || !isUuid(userId)) return { ok: false, code: "not_found", error: "That student is not in this schedule." };
    const db = clinicDb();
    const now = Date.now();
    const r = await internals.loadRound(db, roundId);
    if (!r.plan) return { ok: true, data: { dates: [] } };
    const ctx = await internals.ctxFor(db, r, now);
    const names = new Map(r.plan.teams.map((t) => [t.key, t.name]));
    const today = localDate(now);
    const own = r.plan.visits.filter((v) => v.userId === userId && v.date > today).map((v) => v.date).sort();
    const dates = own.map((date) => ({ date, options: makeupOptions(r.plan!, ctx.input, userId, date).map((o) => ({ ...o, teamName: names.get(o.teamKey) ?? null })) }));
    return { ok: true, data: { dates } };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.code === "unavailable" ? NOT_ON : e.message };
    console.error("clinic visit choices failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}
