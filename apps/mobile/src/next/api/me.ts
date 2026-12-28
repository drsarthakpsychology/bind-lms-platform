/**
 * Me, the student's own place: what its pages read and send (docs/plans-next/me.md).
 *
 * What the server has today is reused as it is: the record, the certificates, the asks (src/course-end), the calls
 * (src/calls) and the journal (src/journal). What it does not have yet is typed here, answered by the mock
 * (src/next/mock/me.ts), and hidden in the live app through `can`.
 */
import { useQuery } from "@tanstack/react-query";

import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import type * as C from "@/api/contract";
import { api } from "@/auth";
import { todayIST } from "@/clinic/logic";
import { CHARACTERS, GROUNDS, type GroundId } from "@/next/me/character-art";

const MOCK = process.env.EXPO_PUBLIC_API_MODE === "mock";
// eslint-disable-next-line @typescript-eslint/no-require-imports
if (MOCK) require("@/next/mock/me");

/** What waits for the server. False: the part is not shown in the live app. */
export const can = {
  /** GET /me/stamps: the day of each stamp, hours by kind, reflections. Without it the road shows numbers only. */
  stamps: MOCK,
  /** GET, POST /me/finish: the line from Kavya and the three questions. */
  finish: MOCK,
  /** GET /me/sunday: the Sunday note. */
  sunday: MOCK,
  /** GET, PUT /me/character. */
  character: MOCK,
  /** DELETE /me/deletion-request: the student can take it back. That it is asked is always shown. */
  deletionBack: MOCK,
  /** POST /me/problems: a report with the picture of the page. Without it a report is a message to Kavya. */
  problemPicture: MOCK,
  /** DELETE /journal/:id. */
  journalDelete: MOCK,
} as const;

const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

/* ------------------------------------------------------------ the stamps */

export type CaseStamp = { n: number; state: "accepted" | "sent" | "back" | "open"; /** yyyy-mm-dd */ on: string | null; reflection: "written" | "due" | "late" | "none"; due: string | null };
export type Hours = { opd: number; discussion: number; class: number; roleplay: number };
export type Stamps = { cases: CaseStamp[]; hours: Hours; sessions: number; /** The last day of the course. */ lastDay: string | null };
export function readStamps(v: unknown): Stamps {
  const r = obj(v);
  const h = obj(r.hours);
  return {
    cases: arr(r.cases)
      .map(obj)
      .map((c, i) => ({ n: num(c.n, i + 1), state: oneOf(c.state, ["accepted", "sent", "back", "open"] as const, "open"), on: strOr(c.on), reflection: oneOf(c.reflection, ["written", "due", "late", "none"] as const, "none"), due: strOr(c.due) })),
    hours: { opd: num(h.opd), discussion: num(h.discussion), class: num(h.class), roleplay: num(h.roleplay) },
    sessions: num(r.sessions),
    lastDay: strOr(r.lastDay),
  };
}

/* ---------------------------------------------------------- the last day */

export type FinishQuestion = { id: string; text: string; options: string[] | null };
export type Finish = { ready: boolean; /** One line from Kavya, in his words. */ line: string | null; questions: FinishQuestion[]; answered: boolean };
export function readFinish(v: unknown): Finish {
  const r = obj(v);
  return {
    ready: bool(r.ready),
    line: strOr(r.line),
    questions: arr(r.questions)
      .map(obj)
      .map((q) => ({ id: str(q.id), text: str(q.text), options: Array.isArray(q.options) ? arr<string>(q.options).map(String) : null }))
      .filter((q) => q.id && q.text)
      .slice(0, 3),
    answered: bool(r.answered),
  };
}

/* -------------------------------------------------------- the Sunday note */

export type SundayNote = { from: string; to: string; did: string[]; next: { text: string; when: string }[]; good: string };
export function readSunday(v: unknown): SundayNote | null {
  const r = obj(v);
  if (!str(r.to)) return null;
  return {
    from: str(r.from),
    to: str(r.to),
    did: arr<string>(r.did).map(String),
    next: arr(r.next)
      .map(obj)
      .map((x) => ({ text: str(x.text), when: str(x.when) }))
      .filter((x) => x.text),
    good: str(r.good),
  };
}

/* ---------------------------------------------------------- the character */

export type Character = { animal: string; ground: GroundId };
export const FIRST_CHARACTER: Character = { animal: "owl", ground: "sky" };
export function readCharacter(v: unknown): Character | null {
  const r = obj(v);
  const animal = CHARACTERS.find((c) => c.id === r.animal)?.id;
  return animal ? { animal, ground: oneOf(r.ground, GROUNDS.map((g) => g.id), "sky") } : null;
}

/* ------------------------------------------------- asking for deletion */

/** The day in India of a time from the server. */
const dayOf = (at: string | null): string | null => (at && Number.isFinite(Date.parse(at)) ? todayIST(Date.parse(at)) : null);
export type DeletionState = { /** yyyy-mm-dd in India, or null. */ askedOn: string | null; /** Kavya kept the account, and why. */ kept: string | null };

export type ProblemBody = { topic: C.CallTopic; body: string; /** The page they were on. */ page: string; picture: boolean };

export const meKeys = {
  stamps: ["journey", "stamps"] as const,
  finish: ["journey", "finish"] as const,
  sunday: ["home", "sunday"] as const,
  character: ["me", "character"] as const,
  deletion: ["me", "deletion"] as const,
};
export const useStamps = () => useQuery({ queryKey: meKeys.stamps, queryFn: async () => readStamps(await api.get<unknown>("/me/stamps")), enabled: can.stamps });
export const useFinish = () => useQuery({ queryKey: meKeys.finish, queryFn: async () => readFinish(await api.get<unknown>("/me/finish")), enabled: can.finish });
export const useSunday = () => useQuery({ queryKey: meKeys.sunday, queryFn: async () => readSunday(await api.get<unknown>("/me/sunday")), enabled: can.sunday });
export const useCharacter = () => useQuery({ queryKey: meKeys.character, queryFn: async () => readCharacter(await api.get<unknown>("/me/character")), enabled: can.character });
export const useDeletion = () =>
  useQuery({
    queryKey: meKeys.deletion,
    queryFn: async (): Promise<DeletionState> => {
      const r = obj(await api.get<unknown>("/me/deletion-request"));
      return { askedOn: dayOf(strOr(r.askedAt)), kept: strOr(r.kept) };
    },
  });

export const meCalls = {
  finish: (answers: Record<string, string>) => api.post<unknown>("/me/finish", { answers }),
  character: (c: Character) => api.put<unknown>("/me/character", c),
  askDelete: (reason: string) => api.post<C.DeletionRequestResult>("/me/deletion-request", { reason: reason.trim() || undefined }),
  keepAccount: () => api.del<unknown>("/me/deletion-request"),
  problem: (b: ProblemBody) => api.post<unknown>("/me/problems", b),
  number: (mobileNumber: string) => api.patch<C.Me>("/me", { mobileNumber }),
  photo: (id: string, image: string) => api.put<{ version: string }>(`/people/${encodeURIComponent(id)}/photo`, { image }, { timeoutMs: 60_000 }),
  removeEntry: (id: string) => api.del<unknown>(`/journal/${encodeURIComponent(id)}`),
};
