import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb } from "@/lib/test-mode/fake-db";

/**
 * Strict reads (the jobs that save results): a database that could not be
 * reached must throw. The soft, empty answer is only for pages.
 */
const h = vi.hoisted(() => ({ cohortFail: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));
vi.mock("@/lib/standing/cohort-map", () => ({
  loadCohortMapSafe: async () => {
    if (h.cohortFail) throw Object.assign(new Error("cohort members read failed: TypeError: fetch failed"), { dbUnreachable: true });
    return new Map([["a", ["c1"]]]);
  },
}));

import { loadStudents } from "./data";

type Admin = NonNullable<Parameters<typeof loadStudents>[0]>;
const DROPPED = { message: "TypeError: fetch failed" };

/** A database where reads of the tables in `failing` answer that error. */
function dbWith(tables: Record<string, Record<string, unknown>[]>, failing: Record<string, { code?: string; message: string }> = {}): Admin {
  const db = fakeDb(tables);
  const broken = (error: { code?: string; message: string }) => {
    const q: Record<string, unknown> = new Proxy({}, { get: (_t, k) => (k === "then" ? (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error }).then(ok) : () => q) });
    return q;
  };
  return { ...db, from: (t: string) => (failing[t] ? broken(failing[t]) : db.from(t)) } as unknown as Admin;
}

const profiles = () => ["a", "b"].map((id) => ({ id, name: `Student ${id}`, email: `${id}@gmail.com`, role: "student", is_test: false, status: "active", block_reason: null }));

beforeEach(() => {
  h.cohortFail = false;
});

describe("student reads when the database cannot be reached", () => {
  it("loadStudents: a failed cohort read never widens a board; strict throws, soft leaves the cohort out", async () => {
    const up = dbWith({ profiles: profiles() });
    expect((await loadStudents(up)).find((s) => s.id === "a")?.cohortIds).toEqual(["c1"]);
    h.cohortFail = true;
    expect((await loadStudents(up)).map((s) => s.cohortIds)).toEqual([[], []]);
    await expect(loadStudents(up, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
    // The students themselves could not be read: strict throws instead of "no students".
    h.cohortFail = false;
    const down = dbWith({}, { profiles: DROPPED });
    expect(await loadStudents(down)).toEqual([]);
    await expect(loadStudents(down, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
  });
});
