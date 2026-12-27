import { queryOptions, useQuery } from "@tanstack/react-query";

import { arr, num, obj, str } from "@/api/adapt-learn";
import { queueWrite } from "@/api/queued";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { config } from "@/lib/config";

/**
 * Learn: what the new screens need and the server does not have yet (docs/BUILD_PLAN.md, "Waits for the server").
 * Everything else of Learn reads the present routes (src/api/queries.ts, src/api/learn.ts, src/library/quick-notes.ts).
 * In the live app a part stays hidden until its line in `READY` is true.
 */

/** Turn a line to true when the server answers its route. */
const READY = { lines: false, subject: false };
const mock = config.apiMode === "mock";
export const has = (part: keyof typeof READY): boolean => mock || READY[part];

/* ---------------------------------------------------------- saved lines */

/** A line kept with the highlighter. `path` is the page it is on, `text` the words exactly as printed. */
export type SavedLine = { id: string; path: string; title: string; text: string; at: number };
/** GET /study/lines answers { lines }, newest first. PUT /study/lines { add?: SavedLine[]; remove?: string[] } answers the same. */
export type SavedLines = { lines: SavedLine[] };

export function linesView(raw: unknown): SavedLines {
  return {
    lines: arr(obj(raw).lines)
      .map(obj)
      .filter((l) => l.id && l.text && l.path)
      .map((l) => ({ id: str(l.id), path: str(l.path), title: str(l.title), text: str(l.text), at: num(l.at) })),
  };
}
const linesKey = ["marks", "lines"] as const;
export const useLines = () => useQuery(queryOptions({ queryKey: linesKey, queryFn: async () => linesView(await api.get<unknown>("/study/lines")), enabled: has("lines") }));

/** The same line always has the same name, so keeping it twice is one line. */
export function lineId(path: string, text: string): string {
  let h = 2166136261;
  const s = `${path}\u0001${text}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** Keep a line or let it go: on the screen at once, sent when there is internet. */
export function markLine(line: SavedLine, on: boolean): void {
  const now = queryClient.getQueryData<SavedLines>(linesKey)?.lines ?? [];
  const rest = now.filter((l) => l.id !== line.id);
  queryClient.setQueryData<SavedLines>(linesKey, { lines: on ? [line, ...rest] : rest });
  void queueWrite({ method: "PUT", path: "/study/lines", body: on ? { add: [line] } : { remove: [line.id] }, scope: "lines" })
    .then(() => queryClient.invalidateQueries({ queryKey: linesKey }))
    .catch(() => queryClient.invalidateQueries({ queryKey: linesKey }));
}

/* ------------------------------------------- the subject of a lecture */

/** GET /lectures/:id/subject answers { subject }: the one subject Kavya chose for this lecture, or null. */
export type LectureSubject = { subject: { moduleId: string; title: string } | null };
export const useLectureSubject = (lessonId: string) =>
  useQuery(
    queryOptions({
      queryKey: ["lecture", lessonId, "subject"],
      queryFn: async (): Promise<LectureSubject> => {
        const s = obj(obj(await api.get<unknown>(`/lectures/${encodeURIComponent(lessonId)}/subject`)).subject);
        return { subject: s.moduleId ? { moduleId: str(s.moduleId), title: str(s.title) } : null };
      },
      enabled: has("subject") && !!lessonId,
      staleTime: 10 * 60_000,
    }),
  );
