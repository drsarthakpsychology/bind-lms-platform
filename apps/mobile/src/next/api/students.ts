import { useQueries, useQuery, type UseQueryResult } from "@tanstack/react-query";
import * as React from "react";

import { useAdminRole } from "@/admin/role";
import { queryClient } from "@/api/queries";
import { config } from "@/lib/config";
import { joinSides, type Side } from "./students-join";
import { liveStudents } from "./students-live";
import type * as S from "./students-types";

export * from "./students-types";

/** The invented people are only in a preview build, never in the real app. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mock: typeof import("../mock/students") | null = process.env.EXPO_PUBLIC_API_MODE === "mock" ? require("../mock/students") : null;
export const studentsApi: S.StudentsSource = config.apiMode === "mock" && mock ? mock.mockStudents : liveStudents;

/** Parts that wait for the server. In the live app they are not shown. */
const WAITS: ReadonlySet<S.Needs> = new Set<S.Needs>(["copyLink", "hours", "firstDay", "askDetails", "note", "namesInAdd", "refuseWords", "dayFixed", "quietMail", "newKind", "move"]);
export const has = (part: S.Needs): boolean => config.apiMode === "mock" || !WAITS.has(part);
/** A view admin reads everything and changes nothing. */
export const useCanWrite = (): boolean => useAdminRole().role === "super";

/** The start of each key is in `src/next/connections.ts`, so an action somewhere else refreshes these too. */
const K = {
  list: ["admin", "students3", "next"],
  /** What stands beside the names. Under `list`, so whatever refreshes the list refreshes these too. */
  side: (...part: string[]) => ["admin", "students3", "next", "side", ...part],
  one: (id: string) => ["next", "student", id, "page"],
  part: (id: string, part: string) => ["next", "student", id, part],
  week: (back: number) => ["admin", "this-week", "next", back],
  batches: ["admin", "cohorts4", "next"],
  batch: (id: string) => ["admin", "cohort4", "next", id],
  certificates: ["admin", "certificates3", "next"],
  giveSetup: ["admin", "studio3", "next"],
  setup: ["admin", "cert-types", "next"],
  letter: (id: string) => ["admin", "course-letter", "next", id],
  remove: (kind: string, id: string) => ["admin", "removal", "next", kind, id],
  enquiries: ["admin", "enquiries3", "next"],
  enquiry: (key: string) => ["admin", "person4", "next", key],
};
/** The names, as the Students tab asks for them: also loaded at the start and read for the Call button of a class. */
export const studentListQuery = { queryKey: K.list, queryFn: () => studentsApi.list(), staleTime: 20_000 };
const use = <T>(queryKey: readonly unknown[], queryFn: () => Promise<T>, enabled = true): UseQueryResult<T> => useQuery({ queryKey, queryFn, enabled, staleTime: 20_000 });

const side = <T>(q: UseQueryResult<T>): Side<T> => ({ data: q.data, failed: q.isError });
const allSides = (list: UseQueryResult<S.OpdFact[]>[]): Side<S.OpdFact[]>[] => list.map(side);
/** The names as soon as they answer. Batches, who needs help, who ended and each OPD board come in by themselves. */
export function useStudentList(): UseQueryResult<S.StudentList> {
  const q = use(K.list, () => studentsApi.list());
  const more = studentsApi.sides;
  const on = !!more;
  const batches = side(use(K.side("batches"), () => more!.batches(), on));
  const help = side(use(K.side("help"), () => more!.help(), on));
  const gone = side(use(K.side("gone"), () => more!.gone(), on));
  const names = q.data;
  // Only batches with somebody in the list: a hidden, test or empty batch is never asked, so it can never fail.
  const ids = React.useMemo(() => (on ? [...new Set((names?.students ?? []).flatMap((s) => s.batches.map((b) => b.id)))].sort() : []), [on, names]);
  const boards = useQueries({ queries: ids.map((id) => ({ queryKey: K.side("board", id), queryFn: () => more!.board(id), staleTime: 20_000 })), combine: allSides });
  const data = React.useMemo(
    () => (names && on ? joinSides(names, { batches: { data: batches.data, failed: batches.failed }, help: { data: help.data, failed: help.failed }, gone: { data: gone.data, failed: gone.failed }, boards: Object.fromEntries(ids.flatMap((id, i) => (boards[i] ? [[id, boards[i]]] : []))) }) : names),
    [names, on, ids, boards, batches.data, batches.failed, help.data, help.failed, gone.data, gone.failed],
  );
  const again = q.refetch;
  const refetch = React.useCallback<typeof again>(
    (o) => {
      void queryClient.refetchQueries({ queryKey: K.side(), type: "active" });
      return again(o);
    },
    [again],
  );
  return { ...q, data, refetch } as UseQueryResult<S.StudentList>;
}
export const useStudent = (id: string) => use(K.one(id), () => studentsApi.one(id), !!id);
export const useStudentMessages = (id: string, on: boolean) => use(K.part(id, "messages"), () => studentsApi.messages(id), on && !!id);
export const useStudentDays = (id: string) => use(K.part(id, "days"), () => studentsApi.days(id), !!id);
export const useStudentCases = (id: string) => use(K.part(id, "cases"), () => studentsApi.cases(id), !!id);
export const useStudentLearning = (id: string) => use(K.part(id, "learning"), () => studentsApi.learning(id), !!id);
export const useAccess = (id: string) => use(K.part(id, "access"), () => studentsApi.access(id), !!id);
export const useSections = (on = true) => use(["admin", "sections", "next"], () => studentsApi.sections(), on);
export const useFreeDays = (id: string, on: boolean) => use(K.part(id, "free"), () => studentsApi.freeDays(id), on && !!id);
export const useWeek = (back: number) => use(K.week(back), () => studentsApi.week(back));
export const useBatchList = () => use(K.batches, () => studentsApi.batches());
export const useBatch = (id: string) => use(K.batch(id), () => studentsApi.batch(id), !!id);
export const useGiven = () => use(K.certificates, () => studentsApi.certificates());
export const useGiveSetup = () => use(K.giveSetup, () => studentsApi.giveSetup());
export const useSetup = () => use(K.setup, () => studentsApi.setup());
export const useLetter = (id: string) => use(K.letter(id), () => studentsApi.letter(id), !!id);
export const useDeleteCount = (kind: "student" | "batch", id: string) => use(K.remove(kind, id), () => studentsApi.deleteCount(kind, id), !!id);
export const useEnquiries = () => use(K.enquiries, () => studentsApi.enquiries());
export const useEnquiry = (key: string) => use(K.enquiry(key), () => studentsApi.enquiry(key), !!key);

/** Shows a change at once, in the list and on the page. Gives back how to put the old one back. */
export function patchStudents(ids: string[], patch: Partial<S.Student> | ((s: S.Student) => Partial<S.Student>)): () => void {
  const list = queryClient.getQueryData<S.StudentList>(K.list);
  const pages = ids.map((id) => [id, queryClient.getQueryData<S.StudentPage>(K.one(id))] as const);
  const to = <T extends S.Student>(s: T): T => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) });
  if (list) queryClient.setQueryData<S.StudentList>(K.list, { ...list, students: list.students.map((s) => (ids.includes(s.id) ? to(s) : s)) });
  pages.forEach(([id, p]) => p && queryClient.setQueryData(K.one(id), to(p)));
  return () => {
    if (list) queryClient.setQueryData(K.list, list);
    pages.forEach(([id, p]) => p && queryClient.setQueryData(K.one(id), p));
  };
}
/** The same for any other answer of this area. */
export function patchOne<T>(key: "setup" | "certificates" | "batches" | "enquiries" | { access: string } | { days: string } | { cases: string } | { enquiry: string } | { letter: string }, to: (old: T) => T): () => void {
  const k = typeof key === "string" ? K[key] : "access" in key ? K.part(key.access, "access") : "days" in key ? K.part(key.days, "days") : "cases" in key ? K.part(key.cases, "cases") : "enquiry" in key ? K.enquiry(key.enquiry) : K.letter(key.letter);
  const old = queryClient.getQueryData<T>(k);
  if (old === undefined) return () => undefined;
  queryClient.setQueryData<T>(k, to(old));
  return () => void queryClient.setQueryData<T>(k, old);
}
