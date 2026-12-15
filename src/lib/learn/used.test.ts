import { describe, expect, it } from "vitest";
import { addUsed, emptyState, isUsed, liveUsed, normalise, USED_TICKETS_MAX } from "./engine";
import { mergeCopies } from "./merge";

/** The app's paid rounds and used checks (Smart practice): each held until its token expires. */
describe("used runs and tickets", () => {
  const now = 1_000_000;
  it("normalise keeps valid entries and drops junk", () => {
    const s = normalise({ usedRuns: { abc: now + 5, "bad id!": now + 5, x: "soon" }, usedTickets: { "C:x": now + 9 } });
    expect(s.usedRuns).toEqual({ abc: now + 5 });
    expect(s.usedTickets).toEqual({ "C:x": now + 9 });
    expect(normalise({}).usedRuns).toBeUndefined();
    expect(normalise({ usedRuns: ["old", "list"] }).usedRuns).toBeUndefined();
  });
  it("adds until full, then refuses rather than forgetting a live entry; expired ones go", () => {
    const fullOf = (until: number) => Object.fromEntries(Array.from({ length: USED_TICKETS_MAX }, (_, i) => [`t${i}`, until]));
    expect(addUsed(fullOf(now + 10), "new", now + 10, now, USED_TICKETS_MAX)).toBeNull();
    expect(addUsed(fullOf(now - 1), "new", now + 10, now, USED_TICKETS_MAX)).toEqual({ new: now + 10 });
    expect(isUsed({ a: now + 1 }, "a", now)).toBe(true);
    expect(isUsed({ a: now - 1 }, "a", now)).toBe(false);
    expect(liveUsed({ a: now - 1, b: now + 1 }, now)).toEqual({ b: now + 1 });
  });
  it("joining two copies keeps every id at its later expiry", () => {
    const stored = { ...emptyState(), usedRuns: { run1: now + 5 } };
    const joined = mergeCopies(normalise({ ...emptyState(), xp: 10 }), normalise(stored));
    expect(joined.usedRuns).toEqual({ run1: now + 5 });
    expect(mergeCopies({ ...emptyState(), usedRuns: { run1: now + 9, run2: now } }, stored).usedRuns).toEqual({ run1: now + 9, run2: now });
  });
});
