import { useQuery } from "@tanstack/react-query";

import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { toast } from "@/ds/toast";
import { prefs } from "@/lib/storage";
import type { ConvertPublic, Given, InterpretPublic, InterpretResult, Locked, ReportResult, StepResult, TestingHome, TestingTool } from "./types";

/**
 * The Testing Lab from the server (GET /testing, GET /testing/tools/:id).
 * Every step is marked on the server with the website's own functions; the
 * right answers come back only with a marked step. A step's `pass` (signed
 * proof it was marked) is sent with the next step, so a failed history write
 * never locks the student out.
 */

export const testingKeys = { home: ["testing", "home"] as const, tool: (id: string) => ["testing", "tool", id] as const };

export const useTestingHome = () => useQuery({ queryKey: testingKeys.home, queryFn: () => api.get<TestingHome>("/testing"), staleTime: 5 * 60_000 });
export const useTestingTool = (id: string) => useQuery({ queryKey: testingKeys.tool(id), queryFn: () => api.get<TestingTool>(`/testing/tools/${encodeURIComponent(id)}`), staleTime: 5 * 60_000, enabled: !!id });

/** The phone's copy of the first results: the first marked try is the one kept, as on the server. */
export function noteMarked(toolId: string, itemId: string, ok: boolean, practice?: boolean): void {
  if (practice) return;
  queryClient.setQueryData<TestingTool>(testingKeys.tool(toolId), (old) => (old && !(itemId in old.marked) ? { ...old, marked: { ...old.marked, [itemId]: ok } } : old));
  void queryClient.invalidateQueries({ queryKey: testingKeys.home });
}

function failed(e: unknown): null {
  toast.show(e instanceof ApiFailure && e.code !== "network" ? e.message : "That didn't go through. Check your connection and try again.");
  return null;
}

async function call<T>(f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch (e) {
    return failed(e);
  }
}

const seg = encodeURIComponent;

export const checkAdministration = (toolId: string, answers: Record<string, string>) => call(() => api.post<StepResult>(`/testing/tools/${seg(toolId)}/check`, { answers }));
export const checkScoring = (caseId: string, given: Record<string, Given>) => call(() => api.post<{ result: StepResult; next: ConvertPublic }>(`/testing/cases/${seg(caseId)}/score`, { given }));
export const checkConversion = (caseId: string, given: Record<string, Given>, pass?: string) => call(() => api.post<{ result: StepResult; next: InterpretPublic } | Locked>(`/testing/cases/${seg(caseId)}/convert`, { given, pass }));
export const openStep = (caseId: string, step: "convert" | "interpret", pass?: string) => call(() => api.post<{ sheet: ConvertPublic | InterpretPublic } | Locked>(`/testing/cases/${seg(caseId)}/open`, { step, pass }));
export const checkInterpretation = (caseId: string, choice: string, pass?: string) => call(() => api.post<InterpretResult | Locked>(`/testing/cases/${seg(caseId)}/interpret`, { choice, pass }));
export const checkReport = (caseId: string, text: string, pass?: string) => call(() => api.post<ReportResult | Locked>(`/testing/cases/${seg(caseId)}/report`, { text, pass }));

/** The report paragraph's unsent draft, kept on this phone only (removed on sign out: src/lib/sign-out-clean.ts). */
export const DRAFT_PREFIX = "vibha.testing.draft:";
export const draft = {
  key: (caseId: string) => `${DRAFT_PREFIX}${caseId}`,
  async read(caseId: string): Promise<string> {
    try {
      return (await prefs.get(draft.key(caseId))) ?? "";
    } catch {
      return "";
    }
  },
  write(caseId: string, text: string): void {
    const k = draft.key(caseId);
    void (text ? prefs.set(k, text) : prefs.remove(k)).catch(() => undefined);
  },
};
