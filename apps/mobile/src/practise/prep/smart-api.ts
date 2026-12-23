import { useQuery } from "@tanstack/react-query";

import type { SmartAnswer, SmartCheck, SmartFinish, SmartPlay, SmartQuizzes } from "@/api/contract";
import { api } from "@/auth";

/**
 * A Study lesson's quiz, and the daily goal. Every answer is graded on the
 * server; the phone never holds a key.
 */

const enc = encodeURIComponent;

export const smartKeys = {
  quizzes: ["practise", "smart", "quizzes"] as const,
  play: (id: string, run: number) => ["practise", "smart", "play", id, run] as const,
};

/** The daily goal and its choices. */
export const useSmartQuizzes = () => useQuery({ queryKey: smartKeys.quizzes, queryFn: () => api.get<SmartQuizzes>("/prep/smart/quizzes"), staleTime: 30_000, retry: false });
/** A run is dealt fresh each time the screen opens (gcTime 0): never a stale order or old tickets. */
export const useSmartPlay = (id: string, run = 0) => useQuery({ queryKey: smartKeys.play(id, run), queryFn: () => api.get<SmartPlay>(`/prep/smart/play/${enc(id)}`), gcTime: 0, staleTime: Infinity, enabled: id.length > 0 });

export const smartCalls = {
  setGoal: (dailyGoal: number) => api.put<SmartQuizzes>("/prep/smart/quizzes", { dailyGoal }),
  check: (lesson: string, run: string, item: string, answer: SmartAnswer) => api.post<SmartCheck>(`/prep/smart/play/${enc(lesson)}/check`, { run, item, answer }),
  finish: (lesson: string, run: string, receipts: string[]) => api.post<SmartFinish>(`/prep/smart/play/${enc(lesson)}/finish`, { run, receipts }),
};

/** The website's "learn it now": a question missed for the first time comes back once at the end. */
export function withRetry<T extends { id: string }>(queue: readonly T[], item: T, retried: readonly string[]): { queue: T[]; retried: string[] } {
  if (retried.includes(item.id)) return { queue: [...queue], retried: [...retried] };
  return { queue: [...queue, item], retried: [...retried, item.id] };
}

/** "Casual", "Regular", "Serious" for the goal chips. */
export function goalName(g: number): string {
  return g <= 20 ? `Casual, ${g} points` : g <= 40 ? `Regular, ${g} points` : `Serious, ${g} points`;
}
