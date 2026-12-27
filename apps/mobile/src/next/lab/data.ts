import { queryClient } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { DRAFT_PREFIX } from "@/lib/drafts";
import { onRealSignOut } from "@/lib/real-sign-out";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { labKeys, runNumbers, type CasebookHome, type CaseRecord } from "@/lab/data";
import type { LabHome, LabRecord, LabResult, LabWrite } from "@/lab/types";

/**
 * What the student does in the Lab and the Casebook. It shows at once, waits on the phone without internet and goes
 * by itself later. The server's answer then takes its place.
 */
const enc = encodeURIComponent;
const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
const blank = (): LabRecord => ({ runs: 0, last: today(), result: {}, check: null, recheckDue: null, reflected: false });

function put(list: "lab" | "casebook", id: string, change: (r: LabRecord) => LabRecord): void {
  if (list === "lab") queryClient.setQueryData<LabHome>(labKeys.lab, (old) => (old ? { ...old, records: { ...old.records, [id]: change(old.records[id] ?? blank()) } } : old));
  else queryClient.setQueryData<CasebookHome>(labKeys.casebook, (old) => (old ? { ...old, records: { ...old.records, [id]: { tier: 1, ...old.records[id], ...change(old.records[id] ?? blank()) } as CaseRecord } } : old));
}
function send(list: "lab" | "casebook", id: string, path: string, body: unknown): void {
  void queueWrite({ method: "POST", path, body, scope: `${list}:${id}` })
    .then((r) => {
      const rec = (r as LabWrite | undefined)?.record;
      if (rec) put(list, id, () => rec);
    })
    // The server said no: show what it has.
    .catch(() => void queryClient.invalidateQueries({ queryKey: list === "lab" ? labKeys.lab : labKeys.casebook }));
}
export function runDone(id: string, result: LabResult): void {
  shown.set((s) => ({ results: { ...s.results, [id]: result } }));
  void prefs.set(SHOWN, JSON.stringify(shown.get().results)).catch(() => undefined);
  const numbers = runNumbers(result.lines);
  put("lab", id, (r) => ({ ...r, runs: r.runs + 1, last: today(), result: numbers }));
  send("lab", id, `/lab/${enc(id)}/run`, { numbers });
}
export function checkDone(id: string, answers: number[], right: number): void {
  put("lab", id, (r) => ({ ...r, check: { right, total: answers.length } }));
  send("lab", id, `/lab/${enc(id)}/check`, { answers });
}
export function reflected(id: string): void {
  put("lab", id, (r) => ({ ...r, reflected: true }));
  send("lab", id, `/lab/${enc(id)}/reflect`, {});
}
export function caseDone(id: string, right: number, total: number): void {
  if (!total) return;
  put("casebook", id, (r) => ({ ...r, runs: r.runs + 1, last: today(), check: { right, total } }));
  send("casebook", id, `/casebook/${enc(id)}/done`, { right, total });
}

/* ----------------------------------- how the last result looked, on this phone */
const SHOWN = "vibha.lab.shown";
const shown = createStore<{ results: Record<string, LabResult>; loaded: boolean }>({ results: {}, loaded: false });
export function loadShown(): void {
  if (shown.get().loaded) return;
  shown.set({ loaded: true });
  void prefs
    .get(SHOWN)
    .then((v) => {
      const kept = v ? (JSON.parse(v) as Record<string, LabResult>) : {};
      if (kept && typeof kept === "object") shown.set((s) => ({ results: { ...kept, ...s.results } }));
    })
    .catch(() => undefined);
}
export const useShown = (id: string): LabResult | null => shown.use((s) => s.results[id] ?? null);
/** A result from the server's numbers alone: a run made on another phone or on the website. */
export function resultOf(r: LabRecord): LabResult {
  return { headline: r.runs === 1 ? "Run once" : `Run ${r.runs} times`, lines: Object.entries(r.result).map(([k, v]) => ({ label: k.replace(/-/g, " ").replace(/^./, (x) => x.toUpperCase()), value: String(v) })) };
}

/* --------------------------------------------------- the place in an open case */
export type Place = { seed: number; at: number; of: number; done: { id: string; picked: number; right: boolean }[]; order?: string[]; node?: string; path?: { choice: string; good: boolean; feedback: string }[]; when: number };
const PLACES = `${DRAFT_PREFIX}next.cases`;
const places = createStore<{ all: Record<string, Place>; loaded: boolean }>({ all: {}, loaded: false });
let reading: Promise<void> | null = null;
export function loadPlaces(): Promise<void> {
  reading ??= prefs
    .get(PLACES)
    .then((v) => {
      const kept = v ? (JSON.parse(v) as Record<string, Place>) : {};
      places.set((s) => ({ all: { ...kept, ...s.all }, loaded: true }));
    })
    .catch(() => places.set({ loaded: true }));
  return reading;
}
export const usePlaces = () => places.use((s) => s);
/** Null: the case is over or was left on purpose. */
export function setPlace(id: string, p: Place | null): void {
  const all = { ...places.get().all };
  if (p) all[id] = p;
  else delete all[id];
  places.set({ all });
  void prefs.set(PLACES, JSON.stringify(all)).catch(() => undefined);
}

onRealSignOut(() => {
  reading = null;
  places.set({ all: {}, loaded: false });
  shown.set({ results: {}, loaded: false });
});
