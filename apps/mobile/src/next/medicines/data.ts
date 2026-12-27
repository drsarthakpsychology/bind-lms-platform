import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import * as React from "react";

import { useMarks, learnKeys } from "@/api/learn";
import type { Marks, MarksResult, SaveMarksResult } from "@/api/contract";
import { netStore, useOffline } from "@/api/online";
import { queryClient } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { api } from "@/auth";
import { recentList } from "@/lib/recent";
import { createStore } from "@/lib/store";
import type { MedicineClassPage, MedicineList, MedicinePage, ReferenceHome } from "@/practise/contract";

/** The library's answers, under the same keys as today's app, so what a phone has saved stays saved. */
const HOUR = 60 * 60_000;
export const medKeys = { list: ["library", "medicines"] as const, one: (id: string) => ["library", "medicine", id] as const, family: (id: string) => ["library", "medicine-family", id] as const, how: ["library", "reference"] as const };
const enc = encodeURIComponent;

const pageQuery = (id: string) => ({ queryKey: medKeys.one(id), queryFn: () => api.get<MedicinePage>(`/library/medicines/${enc(id)}`), staleTime: 24 * HOUR });
export const useMedicines = (): UseQueryResult<MedicineList> => useQuery({ queryKey: medKeys.list, queryFn: () => api.get<MedicineList>("/library/medicines"), staleTime: HOUR });
export const useMedicine = (id: string): UseQueryResult<MedicinePage> => useQuery({ ...pageQuery(id), enabled: !!id });
export const useFamily = (id: string): UseQueryResult<MedicineClassPage> => useQuery({ queryKey: medKeys.family(id), queryFn: () => api.get<MedicineClassPage>(`/library/medicines/classes/${enc(id)}`), staleTime: 24 * HOUR, enabled: !!id });
export const useHow = (enabled = true): UseQueryResult<ReferenceHome> => useQuery({ queryKey: medKeys.how, queryFn: () => api.get<ReferenceHome>("/library/reference"), staleTime: HOUR, enabled });

export type MedRow = MedicineList["rows"][number];
export type Target = { tag: string; items: { m: MedRow; note: string | null }[] };
/** What each medicine acts on, with only the medicines the library has. */
export function targetsOf(home: ReferenceHome, rows: readonly MedRow[]): Target[] {
  const by = new Map(rows.flatMap((r) => [[r.id.toLowerCase(), r] as const, [r.name.trim().toLowerCase(), r] as const]));
  return home.byMechanism
    .map((g) => {
      const seen = new Set<string>();
      const items = g.drugs.flatMap((d) => {
        const m = by.get(d.slug.toLowerCase()) ?? by.get(d.name.trim().toLowerCase());
        if (!m || seen.has(m.id)) return [];
        seen.add(m.id);
        return [{ m, note: d.qualifier }];
      });
      return { tag: g.tag, items };
    })
    .filter((g) => g.items.length);
}

/* ---------------------------------------------------------------- read last */
export const readLast = recentList("medicines", 6);

/* ------------------------------------------------ all of them on this phone */
/**
 * Medicines work without internet. When the door is opened on a good connection, the pages that are not on this
 * phone yet are fetched fifteen at a time (67 medicines: 5 questions, not 67). The phone's reading copy
 * (src/api/queries.ts) keeps them. A server that does not know the way of many is asked one by one.
 */
const keepStore = createStore<{ run: number; busy: boolean }>({ run: 0, busy: false });
const GAP_MS = 350;
const MANY = 15;
const saved = (id: string) => queryClient.getQueryData(medKeys.one(id)) !== undefined;

export async function keepAll(ids: string[]): Promise<void> {
  if (keepStore.get().busy) return;
  keepStore.set({ busy: true });
  let failed = 0;
  const want = ids.filter((id) => !saved(id));
  for (let i = 0; i < want.length && !netStore.get().offline; i += MANY) {
    const part = want.slice(i, i + MANY).filter((id) => !saved(id));
    if (!part.length) continue;
    const r = await api.get<{ pages: MedicinePage[] }>("/library/medicines/pages", { query: { ids: part.join(",") } }).catch(() => null);
    if (!r || !Array.isArray(r.pages)) break;
    for (const p of r.pages) if (p?.id && !saved(p.id)) queryClient.setQueryData(medKeys.one(p.id), p);
    keepStore.set((s) => ({ run: s.run + 1 }));
    await new Promise((done) => setTimeout(done, GAP_MS));
  }
  for (const id of ids) {
    if (saved(id)) continue;
    if (netStore.get().offline || failed > 2) break;
    await queryClient.fetchQuery({ ...pageQuery(id), retry: false }).catch(() => (failed += 1));
    keepStore.set((s) => ({ run: s.run + 1 }));
    await new Promise((r) => setTimeout(r, GAP_MS));
  }
  keepStore.set({ busy: false });
}
/** How many of them are on this phone, and starts keeping the rest. */
export function useKept(ids: string[]): { have: number; of: number; busy: boolean } {
  const offline = useOffline();
  const { busy } = keepStore.use((s) => s);
  const key = ids.length;
  React.useEffect(() => {
    if (!key || offline) return;
    // After the page has settled: what is on screen comes first.
    const t = setTimeout(() => void keepAll(ids), 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, offline]);
  return { have: ids.filter(saved).length, of: ids.length, busy };
}

/* ------------------------------------------------------ saved, and my own note */
/** The server keeps marks by "place/thing"; a medicine is `medicines/sertraline`. */
export const markKey = (id: string) => `medicines/${id}`;
export const NOTE_MAX = 4000;
export function useMark(id: string): { ready: boolean; saved: boolean; note: string } {
  const m = useMarks().data?.marks;
  const k = markKey(id);
  return { ready: !!m, saved: m?.bookmarks[k]?.on === true, note: m?.notes[k]?.text ?? "" };
}
function putMark(changes: Marks): Promise<unknown> {
  queryClient.setQueryData<MarksResult>(learnKeys.marks, (old) => (old ? { ...old, marks: { v: 1, bookmarks: { ...old.marks.bookmarks, ...changes.bookmarks }, notes: { ...old.marks.notes, ...changes.notes } } } : old));
  // It waits on the phone without internet and goes by itself.
  return queueWrite({ method: "PUT", path: "/study/marks", body: { changes }, scope: "marks" }).then((r) => {
    const x = r as SaveMarksResult | undefined;
    if (x?.marks) queryClient.setQueryData<MarksResult>(learnKeys.marks, { marks: x.marks, synced: x.synced });
  });
}
export const setSaved = (id: string, on: boolean) => void putMark({ v: 1, bookmarks: { [markKey(id)]: { on, at: Date.now() } }, notes: {} }).catch(() => undefined);
export const setNote = (id: string, text: string) => void putMark({ v: 1, bookmarks: {}, notes: { [markKey(id)]: { text: text.slice(0, NOTE_MAX), at: Date.now() } } }).catch(() => undefined);
