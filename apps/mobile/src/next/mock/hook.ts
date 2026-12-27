import type { RawResponse } from "@/api/client";

/**
 * Where the new app's areas answer the mock server (src/api/mock/server.ts asks them first). Today's app registers
 * nothing, so its own samples stay as they are. Mock builds only: an area adds itself with
 * `if (process.env.EXPO_PUBLIC_API_MODE === "mock") require("@/next/mock/<area>")` in its src/next/api file.
 */
export type MockAsk = { method: string; path: string; body: Record<string, unknown>; query: Record<string, string>; side: string };
export type MockAnswer = (ask: MockAsk) => RawResponse | null;
const areas = new Map<string, MockAnswer>();
export const addMock = (area: string, answer: MockAnswer): void => void areas.set(area, answer);
/** Asked before all areas: a whole invented day that stands in front of the shared worlds (./day.ts). */
let front: MockAnswer | null = null;
export const addFrontMock = (answer: MockAnswer): void => void (front = answer);
/**
 * The test student is a student, and an admin who looks at the student side gets that side's clinic pages, as the real
 * server gives them. Only in the new app: today's app registers no area and keeps its own answers.
 */
export const sideOf = (kind: string, path: string): string => (areas.size && (kind === "teststudent" || ((kind === "admin" || kind === "viewadmin") && /^\/clinic\/(?!admin(\/|$))/.test(path))) ? "student" : kind);
export function askNext(ask: MockAsk): RawResponse | null {
  const first = front?.(ask);
  if (first) return first;
  for (const answer of areas.values()) {
    const r = answer(ask);
    if (r) return r;
  }
  return null;
}
/** `at("POST", "/admin/forms/:id")` gives the parts of the address, or null. */
export function matcher(ask: MockAsk) {
  return (method: string, pattern: string): string[] | null => {
    if (ask.method !== method) return null;
    const m = new RegExp(`^${pattern.replace(/:[a-zA-Z]+/g, "([^/]+)")}$`).exec(ask.path);
    return m ? m.slice(1).map(decodeURIComponent) : null;
  };
}
export const mockOk = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } }) as RawResponse;
export const mockFail = (status: number, code: string, message: string, details?: Record<string, unknown>): RawResponse => ({ status, json: { ok: false, error: { code, message, ...(details ? { details } : {}) } } }) as RawResponse;
