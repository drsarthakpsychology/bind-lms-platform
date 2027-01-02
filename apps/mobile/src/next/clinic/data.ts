import { useQueries, useQuery } from "@tanstack/react-query";
import * as React from "react";

import { queryClient, useMe } from "@/api/queries";
import { clinicDay, clinicKeys, clinicQo, useLeave, useMyAttendance, useOpd } from "@/clinic/api";
import { addDays, isOpd, istParts, mondayOf } from "@/clinic/logic";
import { useMyOnline } from "@/clinic/online";
import { readPrefsCheck } from "@/clinic/opd-list";
import { useMyCases } from "@/clinic/plan-api";
import { useMyRound } from "@/clinic/rounds";
import type { OpdVisitRound } from "@/clinic/safe";
import { useMyVisits } from "@/clinic/visit-upload";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { useReflections } from "@/next/api/day";
import { asksOf, byClock, casesOf, standingOf, thingsOf, type Case, type Standing, type Thing } from "./logic";

/** What the Clinic pages read: today's hooks, put together once. */
export const useToday = (): string => clinicDay();
export const useEnded = (): boolean => useMe().data?.batchEnded === true;
const NO: never[] = [];
/** The same key as today’s app (src/clinic/must-fill.tsx). */
const prefsCheckKey = [...clinicKeys.all, "prefs-check"] as const;

export type MyCases = { list: Case[]; done: number; total: number };
export function useCases() {
  const q = useOpd();
  const sent = useMyVisits();
  const written = useReflections();
  const own = useMyCases();
  const today = useToday();
  const cases = React.useMemo<MyCases | undefined>(() => {
    const d = q.data;
    if (!d) return undefined;
    const list = casesOf({ total: d.total, done: d.done, offline: d.plan?.cases.offline ?? 0, perVisit: d.casesPerVisit, visits: d.visits, sent: sent.data?.visits ?? NO, reflections: written.data?.ready ? written.data.cases : NO, today, outside: own.data?.cases });
    return { list, done: d.done, total: d.total };
  }, [q.data, sent.data, written.data, own.data, today]);
  return { q, cases, today, /** The server knows reflections. */ writes: written.data?.ready === true, questions: written.data?.questions ?? NO, refetch: () => Promise.all([q.refetch(), sent.refetch(), written.refetch(), own.refetch()]), /** The most one PDF may be. */ maxBytes: own.data?.maxBytes };
}

export function useStanding() {
  const q = useMyAttendance();
  const leave = useLeave();
  const standing = React.useMemo<Standing | undefined>(() => (q.data && leave.data ? standingOf(q.data.rows, leave.data.upcoming, q.data.needed) : undefined), [q.data, leave.data]);
  return { q, leave, standing, refetch: () => Promise.all([q.refetch(), leave.refetch()]) };
}

/** Everything of mine from `from` to `to` (whole weeks are asked for, each kept by itself). */
export function useDays(from: string, to: string) {
  const weeks = React.useMemo(() => {
    const out: string[] = [];
    for (let d = mondayOf(from); d <= to; d = addDays(d, 7)) out.push(d);
    return out;
  }, [from, to]);
  const qs = useQueries({ queries: weeks.map((w) => ({ ...clinicQo.week(w), staleTime: 60_000 })) });
  const opd = useOpd();
  const visits = opd.data?.visits as OpdVisitRound[] | undefined;
  const data = qs.map((q) => q.data);
  // One word that changes whenever any week was fetched again.
  const stamp = qs.map((q) => q.dataUpdatedAt).join();
  const now = istParts(api.serverNow()).time;
  const today = useToday();
  const all = React.useMemo<Thing[]>(() => thingsOf(data.flatMap((w) => w?.days.flatMap((d) => d.sessions) ?? []), visits ?? [], from, to), [visits, from, to, stamp]); // eslint-disable-line react-hooks/exhaustive-deps
  const things = React.useMemo(() => byClock(all, today, now), [all, today, now]);
  const notes = Object.fromEntries(data.flatMap((w) => w?.days.filter((d) => d.note).map((d) => [d.date, d.note!] as const) ?? []));
  const failed = qs.find((q) => q.isError && q.data === undefined);
  return { things, notes, ready: qs.every((q) => q.data !== undefined) && !!opd.data, failed, one: failed ?? qs.find((q) => q.data === undefined) ?? qs[0]!, refetch: () => Promise.all([...qs.map((q) => q.refetch()), opd.refetch()]) };
}

export function useAsks() {
  const leave = useLeave();
  const online = useMyOnline();
  const round = useMyRound();
  const asks = React.useMemo(() => {
    if (!leave.data) return undefined;
    return asksOf({ leaves: leave.data.requests, ranges: leave.data.daysOff?.ranges ?? NO, online: online.data?.ready ? online.data.requests : NO, change: round.data?.change ?? null, opdIds: new Set(leave.data.upcoming.filter((s) => isOpd(s.kind)).map((s) => s.id)), editableFrom: leave.data.daysOff?.editableFrom });
  }, [leave.data, online.data, round.data]);
  return { q: leave, asks, refetch: () => Promise.all([leave.refetch(), online.refetch(), round.refetch()]) };
}

/** Must this student choose the OPD days now? The same question today's app asks. */
export function useMustChoose() {
  return useQuery({
    queryKey: prefsCheckKey,
    queryFn: async () => {
      try {
        return readPrefsCheck(await api.get<unknown>("/clinic/opd/prefs-check"));
      } catch (e) {
        if (e instanceof ApiFailure && (e.code === "not_found" || e.code === "unavailable" || e.code === "forbidden")) return readPrefsCheck(null);
        throw e;
      }
    },
    staleTime: 60_000,
  });
}

/** Asks that still wait on this phone for the internet. */
export type NotSent = { id: number; kind: "leave" | "early" | "online"; ids: string[] };
const waitingAsks = (): NotSent[] =>
  queryClient
    .getMutationCache()
    .getAll()
    .filter((m) => m.options.mutationKey?.[0] === "write" && m.state.status === "pending")
    .flatMap((m) => {
      const w = m.state.variables as { path?: string; body?: { sessionIds?: string[]; sessionId?: string } } | undefined;
      const kind = w?.path === "/clinic/leave" ? "leave" : w?.path === "/clinic/leave/early" ? "early" : w?.path === "/clinic/online" ? "online" : null;
      return kind ? [{ id: m.mutationId, kind, ids: w?.body?.sessionIds ?? (w?.body?.sessionId ? [w.body.sessionId] : []) } as NotSent] : [];
    });
export function useNotSent(): NotSent[] {
  const [list, setList] = React.useState<NotSent[]>(waitingAsks);
  React.useEffect(
    () =>
      queryClient.getMutationCache().subscribe(() => {
        const next = waitingAsks();
        // Told while something is being drawn: the new list comes right after.
        setTimeout(() => setList((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next)), 0);
      }),
    [],
  );
  return list;
}
