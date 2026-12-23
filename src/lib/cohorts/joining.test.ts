import { describe, expect, it } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import { addedAtFor, countsFrom, currentFirst, joinDay, pickedDay, quietUserIds, saveMembers, startsLater, waitingOf, waitingUntil } from "./joining";

// 23 December 2026, 12:20 in India.
const NOW = Date.parse("2026-12-23T06:50:00Z");
const TOMORROW = addedAtFor("2026-12-24", NOW)!;

describe("a student's own first day", () => {
  it("a picked day starts at midnight in India; no pick is now; nonsense is refused", () => {
    expect(TOMORROW).toBe("2026-12-23T18:30:00.000Z");
    expect(joinDay(TOMORROW)).toBe("2026-12-24");
    expect(addedAtFor(null, NOW)).toBe(new Date(NOW).toISOString());
    expect(addedAtFor("2026-12-23", NOW)).toBe("2026-12-22T18:30:00.000Z");
    for (const bad of ["2026-02-30", "tomorrow", "24-12-2026"]) expect(addedAtFor(bad, NOW)).toBeNull();
  });
  it("only a day an admin picked is a first day: from the column, or before the SQL from the saved midnight", () => {
    expect(pickedDay({ added_at: "2026-11-01T10:12:13.4+00:00" })).toBeNull();
    expect(pickedDay({ added_at: "2026-12-23T18:30:00+00:00" })).toBe("2026-12-24");
    expect(pickedDay({ added_at: TOMORROW })).toBe("2026-12-24");
    expect(pickedDay({ added_at: "2026-12-23T18:30:00+00:00", first_day: null })).toBeNull();
    expect(pickedDay({ added_at: "2026-11-01T10:12:13Z", first_day: "2026-12-24" })).toBe("2026-12-24");
  });
  it("saves without the mark while the database has no column for it, and never hides another failure", async () => {
    const tries: boolean[] = [];
    const save = (error: { code: string; message: string }) => saveMembers(async (mark) => (tries.push(mark), { error: mark ? error : null }));
    expect((await save({ code: "PGRST204", message: "Could not find the 'first_day' column" })).error).toBeNull();
    expect(tries).toEqual([true, false]);
    expect((await save({ code: "23503", message: "no such cohort" })).error?.code).toBe("23503");
  });
  it("starts later until midnight in India, then counts from that day", () => {
    expect(startsLater(TOMORROW, NOW)).toBe(true);
    expect(startsLater(TOMORROW, Date.parse("2026-12-23T18:29:00Z"))).toBe(true);
    expect(startsLater(TOMORROW, Date.parse("2026-12-23T18:30:00Z"))).toBe(false);
    expect([countsFrom("2026-12-24", "2026-12-23"), countsFrom("2026-12-24", "2026-12-24"), countsFrom(null, "2020-01-01")]).toEqual([false, true, true]);
  });
  it("waits only when no batch of theirs has started, with the soonest day", () => {
    const m = (user_id: string, cohort_id: string, added_at: string) => ({ user_id, cohort_id, added_at });
    const w = waitingOf([m("new", "c2", TOMORROW), m("new", "c3", addedAtFor("2027-01-05", NOW)!), m("both", "c1", "2026-11-01T00:00:00Z"), m("both", "c2", TOMORROW)], NOW);
    expect([...w]).toEqual([["new", "2026-12-24"]]);
  });
  it("the batch they are in now comes before one they join later", () => {
    expect(currentFirst([{ id: "later", added_at: TOMORROW }, { id: "old", added_at: "2026-10-01T00:00:00Z" }, { id: "now", added_at: "2026-11-01T00:00:00Z" }], NOW).map((r) => r.id)).toEqual(["now", "old", "later"]);
  });
});

describe("no automatic message", () => {
  const db = () =>
    makeTestDb({
      cohorts: [{ id: "c1", status: "ended", completed_at: "2026-12-01T00:00:00Z" }, { id: "c2", status: "active", completed_at: null }],
      cohort_members: [
        { user_id: "ahead", cohort_id: "c2", added_at: TOMORROW },
        { user_id: "ended", cohort_id: "c1", added_at: "2026-10-01T00:00:00Z" },
        { user_id: "moving", cohort_id: "c1", added_at: "2026-10-01T00:00:00Z" },
        { user_id: "moving", cohort_id: "c2", added_at: TOMORROW },
        { user_id: "here", cohort_id: "c2", added_at: "2026-11-01T00:00:00Z" },
      ],
    });
  it("goes to someone who has not started, or whose batches have all ended; the rest and staff still get theirs", async () => {
    expect([...(await quietUserIds(db(), ["ahead", "ended", "moving", "here", "staff"], NOW))].sort()).toEqual(["ahead", "ended", "moving"]);
    expect(await waitingUntil(db(), "ahead", NOW)).toBe("2026-12-24");
    // They were in a batch before: not a newcomer, so no "you start on" page.
    expect(await waitingUntil(db(), "moving", NOW)).toBeNull();
  });
  it("nobody is quiet when the database cannot answer", async () => {
    const d = db();
    d.missing.add("cohort_members");
    expect((await quietUserIds(d, ["ahead"], NOW)).size).toBe(0);
    expect(await waitingUntil(d, "ahead", NOW)).toBeNull();
  });
});
