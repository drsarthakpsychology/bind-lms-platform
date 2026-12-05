/** The saved-questions list is "ready" unless the database really cannot be read; a passing failure is retried. */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

let errors: ({ code?: string; message: string } | null)[] = [];
let reads = 0;
const builder = () => {
  const b = {
    select: () => b,
    eq: () => b,
    order: () => b,
    range: () => b,
    then: (ok: (r: unknown) => unknown) => {
      reads++;
      const error = errors.shift() ?? null;
      return Promise.resolve({ data: error ? null : [{ item: "q1", last_choice: 1, last_ok: true, right_n: 1, wrong_n: 0, saved: true, last_at: "2026-12-01T00:00:00Z" }], error }).then(ok);
    },
  };
  return b;
};
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: () => builder() }) }));

import { loadAnswers } from "./answers";

beforeEach(() => {
  errors = [];
  reads = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("loadAnswers", () => {
  it("is ready with the saved flag read from the table", async () => {
    const b = await loadAnswers("u1");
    expect(b.ready).toBe(true);
    expect(b.map.get("q1")?.saved).toBe(true);
  });
  it("tries again after a dropped connection and still comes back ready", async () => {
    errors = [{ message: "fetch failed" }];
    const b = await loadAnswers("u1");
    expect(b.ready).toBe(true);
    expect(reads).toBe(2);
  });
  it("is not ready (and says so in the log) on a lasting error", async () => {
    errors = [{ code: "42703", message: "column does not exist" }];
    const b = await loadAnswers("u1");
    expect(b.ready).toBe(false);
    expect(reads).toBe(1);
    expect(console.error).toHaveBeenCalled();
  });
});
