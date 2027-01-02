import "server-only";
import type { ClinicPaperDecision } from "@/lib/app-api/contract";
import type { Db } from "../data";
import { softAll } from "./records";

/**
 * What was decided about case papers before, for the student and the admin: the day, the decision and the words
 * that went with it. Read from the history rows every decision already leaves (clinic_opd_events). Nobody's name
 * is in it. Without that table there is simply nothing earlier to show.
 */
const WORD: Record<string, ClinicPaperDecision["decision"]> = {
  visit_accepted: "accepted",
  visit_sent_back: "sent_back",
  visit_taken_back: "taken_back",
  visit_asked_again: "asked_again",
  no_case_accepted: "accepted",
  no_case_back: "sent_back",
  no_case_waiting: "taken_back",
  paper_approved: "accepted",
  paper_changes: "sent_back",
  paper_rejected: "not_accepted",
  paper_taken_back: "taken_back",
};
type Row = { entity_id: string | null; action: string; reason: string | null; facts: { note?: string; cases?: unknown } | null; created_at: string };

/** Every decision of a batch (of one student), newest first, by the id of the paper it was made on. */
export async function paperDecisions(db: Db, cohortId: string, userId?: string): Promise<Map<string, ClinicPaperDecision[]>> {
  const out = new Map<string, ClinicPaperDecision[]>();
  const rows = await softAll<Row>(() => {
    const q = db.from("clinic_opd_events").select("id, entity_id, action, reason, facts, created_at").eq("cohort_id", cohortId).in("action", Object.keys(WORD));
    return (userId ? q.eq("user_id", userId) : q).order("id");
  }).catch(() => null);
  for (const r of [...(rows ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at))) {
    if (!r.entity_id || !WORD[r.action]) continue;
    const nos = Array.isArray(r.facts?.cases) ? (r.facts.cases as unknown[]).filter((n): n is number => typeof n === "number") : [];
    const one: ClinicPaperDecision = { at: r.created_at, decision: WORD[r.action]!, reason: r.reason ?? r.facts?.note ?? null, ...(nos.length ? { caseNos: nos } : {}) };
    out.set(r.entity_id, [...(out.get(r.entity_id) ?? []), one]);
  }
  return out;
}

/** The decisions on these papers that no longer stand: the one shown as the state of today is left out. */
export function earlierOf(all: ReadonlyMap<string, readonly ClinicPaperDecision[]>, paperIds: readonly string[], now: "accepted" | "sent_back" | "not_accepted" | null): ClinicPaperDecision[] {
  const list = paperIds.flatMap((id) => all.get(id) ?? []).sort((a, b) => b.at.localeCompare(a.at));
  return list[0] && list[0].decision === now ? list.slice(1) : list;
}
