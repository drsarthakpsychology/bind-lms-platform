import { useQuery } from "@tanstack/react-query";

import type { MyWordsAnswerBody, MyWordsBody, MyWordsPage, SiteFactBody, SiteFactsAdmin, SiteFactUndoBody, StudentWordsAdmin, StudentWordsAskBody, StudentWordsBody } from "@/api/contract-site";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";

/** The facts of the public website, and students' own words. `src/next/mock/website.ts` answers in the build with invented people. */
export const factsKey = ["next", "settings", "website"];
export const wordsKey = ["next", "settings", "student-words"];
export const myWordsKey = ["next", "my-words"];

/** Every answer is the whole new state, so the page is right before anything is asked again. */
const keep = <T>(key: string[], work: Promise<T>): Promise<T> => work.then((d) => (queryClient.setQueryData(key, d), d));

export const useFacts = () => useQuery({ queryKey: factsKey, queryFn: () => api.get<SiteFactsAdmin>("/admin/site-facts") });
export const saveFact = (b: SiteFactBody) => keep(factsKey, api.put<SiteFactsAdmin>("/admin/site-facts", b));
export const undoFact = (b: SiteFactUndoBody) => keep(factsKey, api.post<SiteFactsAdmin>("/admin/site-facts/undo", b));

export const useStudentWords = (on = true) => useQuery({ queryKey: wordsKey, enabled: on, queryFn: () => api.get<StudentWordsAdmin>("/admin/student-words") });
export const setAsking = (b: StudentWordsAskBody) => keep(wordsKey, api.put<StudentWordsAdmin>("/admin/student-words", b));
export const decideWords = (id: string, b: StudentWordsBody) => keep(wordsKey, api.post<StudentWordsAdmin>(`/admin/student-words/${encodeURIComponent(id)}`, b));

/** Quiet: when it cannot be read, nobody is asked and nothing is said about it. */
export const useMyWords = () => useQuery({ queryKey: myWordsKey, queryFn: () => api.get<MyWordsPage>("/me/words"), staleTime: 5 * 60_000 });
export const saveMyWords = (b: MyWordsBody) => keep(myWordsKey, api.put<MyWordsPage>("/me/words", b));
export const wordsAsked = () => keep(myWordsKey, api.post<MyWordsPage>("/me/words/asked", {}));
export const answerMyWords = (b: MyWordsAnswerBody) => keep(myWordsKey, api.post<MyWordsPage>("/me/words/answer", b));
export const takeBackMyWords = () => keep(myWordsKey, api.del<MyWordsPage>("/me/words"));
