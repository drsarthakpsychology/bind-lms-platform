import { useQuery } from "@tanstack/react-query";

import type { SmartAnswer, SmartCheck, SmartCoach, SmartCoachCheck, SmartCoachFinish, SmartCoachStep, SmartFinish, SmartMore, SmartPlay, SmartQuizzes, SmartRevise, SmartReviseItem } from "@/api/contract";
import { api } from "@/auth";
import { hrefFor } from "@/nav/targets";

/**
 * Smart practice beyond the mixed set: the coach, the quiz path, a lesson (or
 * the review of missed ones) and the revise list. Every answer is graded on
 * the server; the phone never holds a key. An older server answers 404: the
 * Smart practice rows are then not shown, and a screen opened from a link
 * says the part is on the website.
 */

const enc = encodeURIComponent;

export const smartKeys = {
  more: ["practise", "smart", "more"] as const,
  quizzes: ["practise", "smart", "quizzes"] as const,
  revise: ["practise", "smart", "revise"] as const,
  play: (id: string, run: number) => ["practise", "smart", "play", id, run] as const,
  coach: (d: string, run: number) => ["practise", "smart", "coach", d, run] as const,
};

/** The rows on Exam prep. Quiet on failure: an older server (404) or a slow one simply shows no rows. */
export const useSmartMore = () => useQuery({ queryKey: smartKeys.more, queryFn: () => api.get<SmartMore>("/prep/smart/more"), staleTime: 60_000, retry: false });
export const useSmartQuizzes = () => useQuery({ queryKey: smartKeys.quizzes, queryFn: () => api.get<SmartQuizzes>("/prep/smart/quizzes"), staleTime: 30_000 });
export const useSmartRevise = () => useQuery({ queryKey: smartKeys.revise, queryFn: () => api.get<SmartRevise>("/prep/smart/revise"), staleTime: 30_000 });
/** A run is dealt fresh each time the screen opens (gcTime 0): never a stale order or old tickets. */
export const useSmartPlay = (id: string, run = 0) => useQuery({ queryKey: smartKeys.play(id, run), queryFn: () => api.get<SmartPlay>(`/prep/smart/play/${enc(id)}`), gcTime: 0, staleTime: Infinity, enabled: id.length > 0 });
export const useSmartCoach = (domain: string, run = 0) => useQuery({ queryKey: smartKeys.coach(domain, run), queryFn: () => api.get<SmartCoach>("/prep/smart/coach", { query: { domain: domain && domain !== "all" ? domain : undefined } }), gcTime: 0, staleTime: Infinity });

export const smartCalls = {
  setGoal: (dailyGoal: number) => api.put<SmartQuizzes>("/prep/smart/quizzes", { dailyGoal }),
  check: (lesson: string, run: string, item: string, answer: SmartAnswer) => api.post<SmartCheck>(`/prep/smart/play/${enc(lesson)}/check`, { run, item, answer }),
  finish: (lesson: string, run: string, receipts: string[]) => api.post<SmartFinish>(`/prep/smart/play/${enc(lesson)}/finish`, { run, receipts }),
  coachCheck: (ticket: string, pick: string | null, typed: string | null) => api.post<SmartCoachCheck>("/prep/smart/coach/check", { ticket, pick, typed }),
  coachFinish: (domain: string, run: string, receipts: string[]) => api.post<SmartCoachFinish>("/prep/smart/coach/finish", { domain, run, receipts }),
};

/** The app screen for a lesson, the review, or the coach. */
export const playHref = (lesson: string) => (lesson === "review" ? "/prep/smart/play?mode=review" : `/prep/smart/play?lesson=${enc(lesson)}`);
export const coachHref = (domain?: string | null) => `/prep/smart/coach${domain && domain !== "all" ? `?domain=${enc(domain)}` : ""}`;

/** Where a revise item opens in the app; null when the app has no screen for it (the website opens). */
export function reviseHref(it: Pick<SmartReviseItem, "open">): string | null {
  if (it.open.screen === "review") return playHref("review");
  if (it.open.screen === "coach") return coachHref(it.open.domain);
  return hrefFor(it.open.target);
}

/** The website's "learn it now": a question missed for the first time comes back once at the end. */
export function withRetry<T extends { id: string }>(queue: readonly T[], item: T, retried: readonly string[]): { queue: T[]; retried: string[] } {
  if (retried.includes(item.id)) return { queue: [...queue], retried: [...retried] };
  return { queue: [...queue, item], retried: [...retried, item.id] };
}

/** The coach's "teach it again, ask again a little later": two steps go in three places on. */
export function withAgain(steps: readonly SmartCoachStep[], at: number, again: readonly SmartCoachStep[]): SmartCoachStep[] {
  if (!again.length) return [...steps];
  const copy = [...steps];
  copy.splice(Math.min(copy.length, at + 3), 0, ...again);
  return copy;
}

/** "Casual, 20 XP" for the goal chips. */
export function goalName(g: number): string {
  return g <= 20 ? `Casual, ${g} XP` : g <= 40 ? `Regular, ${g} XP` : `Serious, ${g} XP`;
}
