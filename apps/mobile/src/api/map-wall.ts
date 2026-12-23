import { useQuery } from "@tanstack/react-query";

import { api } from "@/auth";
import * as L from "./adapt-learn";
import type * as C from "./contract";

/**
 * The learning map (the website's /study/map).
 * Answers are read through src/api/adapt-learn.ts.
 */
export const mapWallKeys = {
  map: ["study-map"] as const,
  round: (topic: string | null, n: number) => ["map-round", topic ?? "", n] as const,
};

export const useStudyMap = () => useQuery({ queryKey: mapWallKeys.map, queryFn: async () => L.studyMapView(await api.get<unknown>("/study/map")) });
/** `n` makes "Another round" a fresh round. Rounds are never refetched in the background (that would swap the questions mid-round). */
export const useMapRound = (topic: string | null, n: number) =>
  useQuery({ queryKey: mapWallKeys.round(topic, n), queryFn: async () => L.mapPracticeView(await api.get<unknown>("/study/map/practice", { query: { topic: topic ?? undefined } })), staleTime: Infinity, gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false });
export const answerMap = (body: C.MapAnswerBody) => api.post<C.MapAnswerResult>("/study/map/practice/answers", body);

