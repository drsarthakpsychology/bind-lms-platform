import { describe, expect, it } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import { activeCohortIdsFor, endedCohortIds, endedOnlyUserIds, isEnded } from "./ended";

const db = () =>
  makeTestDb({
    cohorts: [
      { id: "c-run", name: "Running", status: "active", completed_at: null },
      { id: "c-done", name: "Done", status: "ended", completed_at: "2026-12-01T00:00:00Z" },
      { id: "c-old", name: "Old", status: "ended", completed_at: null },
    ],
    cohort_members: [
      { user_id: "u-both", cohort_id: "c-run" },
      { user_id: "u-both", cohort_id: "c-done" },
      { user_id: "u-done", cohort_id: "c-done" },
      { user_id: "u-old", cohort_id: "c-old" },
      { user_id: "u-run", cohort_id: "c-run" },
    ],
  });

describe("ended batches", () => {
  it("reads one cohort row", () => {
    expect(isEnded({ status: "active" })).toBe(false);
    expect(isEnded({ status: "ended" })).toBe(true);
    expect(isEnded({ status: "active", completed_at: "2026-12-01" })).toBe(true);
    expect(isEnded({ status: "active", completed_at: "2026-12-01", reopened_at: "2026-12-05" })).toBe(false);
    expect(isEnded(null)).toBe(false);
  });

  it("lists ended cohorts", async () => {
    expect([...(await endedCohortIds(db()))].sort()).toEqual(["c-done", "c-old"]);
    expect([...(await endedCohortIds(db(), ["c-run", "c-done"]))]).toEqual(["c-done"]);
  });

  it("skips only people whose every cohort ended; no cohort is never ended", async () => {
    const out = await endedOnlyUserIds(db(), ["u-both", "u-done", "u-old", "u-run", "u-staff"]);
    expect([...out].sort()).toEqual(["u-done", "u-old"]);
  });

  it("gives each person their running cohorts", async () => {
    const m = await activeCohortIdsFor(db(), ["u-both", "u-done", "u-staff"]);
    expect(m?.get("u-both")).toEqual(["c-run"]);
    expect(m?.get("u-done")).toEqual([]);
    expect(m?.get("u-staff")).toEqual([]);
  });

  it("treats nobody as ended when the database cannot answer", async () => {
    const d = db();
    d.missing.add("cohort_members");
    expect((await endedOnlyUserIds(d, ["u-done"])).size).toBe(0);
  });
});
