import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { makeTestDb } from "@/lib/app-api/test-db";
import { LOCK_BUSY, withDaysLock } from "./schedule-lock";

const C = "c0c0c0c0-0000-4000-8000-000000000001";
const make = (missing: string[] = []) => makeTestDb({ clinic_opd_events: [] }, missing, { clinic_opd_events: [["id"]] });

describe("one change at a time to a batch's OPD days", () => {
  it("two at the same moment run one after the other, and nothing stays behind", async () => {
    const db = make();
    const seen: string[] = [];
    const job = (n: string) => withDaysLock(db as never, C, async () => {
      seen.push(`${n} starts`);
      await new Promise((r) => setTimeout(r, 20));
      // Taking it again inside is free.
      await withDaysLock(db as never, C, async () => seen.push(`${n} ends`));
    });
    await Promise.all([job("a"), job("b")]);
    expect(seen).toEqual(["a starts", "a ends", "b starts", "b ends"]);
    expect(db.tables.clinic_opd_events).toEqual([]);
  });
  it("let go when the work fails; refused in plain words when the other one takes too long; an abandoned one is taken over", async () => {
    const db = make();
    await expect(withDaysLock(db as never, C, async () => { throw new Error("no"); })).rejects.toThrow("no");
    expect(db.tables.clinic_opd_events).toEqual([]);
    await withDaysLock(db as never, C, async () => {
      db.tables.other = db.tables.clinic_opd_events!.map((r) => ({ ...r }));
    });
    db.tables.clinic_opd_events = db.tables.other!;
    await expect(withDaysLock(db as never, C, async () => 1, 2)).rejects.toThrow(LOCK_BUSY);
    db.tables.clinic_opd_events![0]!.created_at = new Date(Date.now() - 10 * 60_000).toISOString();
    expect(await withDaysLock(db as never, C, async () => 2, 3)).toBe(2);
  });
  it("before the history table exists the work still runs", async () => {
    expect(await withDaysLock(make(["clinic_opd_events"]) as never, C, async () => 3)).toBe(3);
  });
});
