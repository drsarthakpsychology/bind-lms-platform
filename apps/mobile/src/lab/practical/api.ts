import { useQuery } from "@tanstack/react-query";

import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { toast } from "@/lib/toast";
import { LAB_PRACTICAL_PREFIX } from "@/lib/sign-out-clean";
import { prefs } from "@/lib/storage";
import { labKeys } from "../data";
import type { LabHome } from "../types";
import type { ClassOut, DesignReveal, DoneRun, LabRecordLite, PracticalView, ReportGrade, ReportText, RunOut, StepCheck } from "./types";

/**
 * A practical, from the server (GET /lab/:id/practical). Every answer is
 * marked there; each write answers with the run as it now stands, which goes
 * straight into the cached view so the screen never waits for a reload.
 */

const seg = encodeURIComponent;
export const practicalKey = (id: string) => ["lab", "practical", id] as const;
const classKey = (id: string) => ["lab", "practical", id, "class"] as const;

export const usePractical = (id: string) => useQuery({ queryKey: practicalKey(id), queryFn: () => api.get<PracticalView>(`/lab/${seg(id)}/practical`, { query: { probe: 1 } }), staleTime: 5 * 60_000 });
export const useClassData = (id: string, enabled: boolean) => useQuery({ queryKey: classKey(id), queryFn: () => api.get<ClassOut>(`/lab/${seg(id)}/practical/class`), staleTime: 5 * 60_000, enabled, retry: 1 });

// probe=1: this build shows one square at test in Spot the change (builds without it are sent the version with all squares).

/** Put the run (and the record, when sent) into the cached view and the Lab list. */
function keep(id: string, run: RunOut, record?: LabRecordLite) {
  queryClient.setQueryData<PracticalView>(practicalKey(id), (old) => (old ? { ...old, run, record: record ?? old.record } : old));
  if (record) queryClient.setQueryData<LabHome>(labKeys.lab, (old) => (old ? { ...old, records: { ...old.records, [id]: { ...(old.records[id] ?? { last: "", result: {}, recheckDue: null }), ...record } } } : old));
}

export function saveFailed(e: unknown) {
  toast.show(e instanceof ApiFailure && e.code !== "network" ? e.message : "Not saved. Check your connection and try again.");
}

/* ------------------------------------------------------------------ */
/* A finished run                                                      */
/* ------------------------------------------------------------------ */

const PENDING = (id: string) => `${LAB_PRACTICAL_PREFIX}run.${id}`;

/** Kept on the phone until the server has it, so a lost connection never loses a run. */
export async function holdRun(exp: string, run: DoneRun): Promise<void> {
  await prefs.set(PENDING(exp), JSON.stringify(run)).catch(() => undefined);
}
export async function heldRun(exp: string): Promise<DoneRun | null> {
  try {
    const raw = await prefs.get(PENDING(exp));
    const r = raw ? (JSON.parse(raw) as DoneRun) : null;
    return r && typeof r.id === "string" && Array.isArray(r.trials) ? r : null;
  } catch {
    return null;
  }
}

/** A run the server refused for good, removed from the phone at the student's choice. */
export async function dropRun(exp: string): Promise<void> {
  await prefs.remove(PENDING(exp)).catch(() => undefined);
}

export async function sendRun(exp: string, run: DoneRun): Promise<RunOut> {
  const r = await api.post<{ v: 1; run: RunOut; record: LabRecordLite }>(`/lab/${seg(exp)}/practical/run`, { run });
  await prefs.remove(PENDING(exp)).catch(() => undefined);
  keep(exp, r.run, r.record);
  // Fresh trials for the next run, and the class data again.
  void queryClient.invalidateQueries({ queryKey: practicalKey(exp) });
  return r.run;
}

/* ------------------------------------------------------------------ */
/* The later stages                                                    */
/* ------------------------------------------------------------------ */

export type DesignAnswer = { part: "design" | "iv" | "dv"; pick: number } | { part: "controls"; picks: number[] } | { part: "hypothesis"; text: string };

export async function sendDesign(exp: string, answer: DesignAnswer): Promise<DesignReveal> {
  const r = await api.post<{ v: 1; reveal: DesignReveal; run: RunOut }>(`/lab/${seg(exp)}/practical/design`, answer);
  keep(exp, r.run);
  return r.reveal;
}

export async function sendStage(exp: string, stage: 3 | 4): Promise<RunOut> {
  const r = await api.post<{ v: 1; run: RunOut; record: LabRecordLite }>(`/lab/${seg(exp)}/practical/stage`, { stage });
  keep(exp, r.run, r.record);
  return r.run;
}

export async function sendStep(exp: string, step: string, act: { hint: true } | { answer: string | number }): Promise<StepCheck | null> {
  const body = "hint" in act ? { step, hint: true as const } : { step, answer: act.answer };
  const r = await api.post<{ v: 1; result: StepCheck | null; run: RunOut }>(`/lab/${seg(exp)}/practical/step`, body);
  keep(exp, r.run);
  return r.result;
}

export async function sendReport(exp: string, text: ReportText): Promise<ReportGrade> {
  const r = await api.post<{ v: 1; grade: ReportGrade; run: RunOut; record: LabRecordLite }>(`/lab/${seg(exp)}/practical/report`, { text });
  keep(exp, r.run, r.record);
  return r.grade;
}

/* ------------------------------------------------------------------ */
/* The report draft lives on this phone                                */
/* ------------------------------------------------------------------ */

const DRAFT = (id: string) => `${LAB_PRACTICAL_PREFIX}report.${id}`;
export const EMPTY_REPORT: ReportText = { aim: "", method: "", results: "", discussion: "" };

export async function loadDraft(exp: string): Promise<ReportText> {
  try {
    const raw = await prefs.get(DRAFT(exp));
    const p = raw ? (JSON.parse(raw) as Partial<ReportText>) : {};
    return { aim: String(p.aim ?? ""), method: String(p.method ?? ""), results: String(p.results ?? ""), discussion: String(p.discussion ?? "") };
  } catch {
    return EMPTY_REPORT;
  }
}
export function saveDraft(exp: string, text: ReportText): void {
  void prefs.set(DRAFT(exp), JSON.stringify(text)).catch(() => undefined);
}
