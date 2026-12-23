import { describe, expect, it } from "vitest";
import { batchKey, choicesFrom, isGone, sightOf } from "./visible";

const cohorts = [
  { id: "c1", name: "Cohort 1", status: "ended", completed_at: "2026-12-01T00:00:00Z" },
  { id: "c2", name: "Cohort 2", status: "active" },
  { id: "t", name: "Test mode ABC", status: "active" },
];
const people = [
  { id: "old", email: "Old@x.co" },
  { id: "both", email: "both@x.co" },
  { id: "new", email: "new@x.co" },
  { id: "none", email: "none@x.co" },
  { id: "removed", email: "r@x.co", status: "blocked", block_reason: "[removed]" },
  { id: "deleted", email: null, status: "blocked", block_reason: "[deleted]" },
  { id: "locked", email: "l@x.co", status: "blocked", block_reason: "Fee" },
  { id: "test", email: "t@x.co", is_test: true },
];
const members = [
  { cohort_id: "c1", user_id: "old" },
  { cohort_id: "c1", user_id: "both" },
  { cohort_id: "c2", user_id: "both" },
  { cohort_id: "c2", user_id: "new" },
  { cohort_id: "c2", user_id: "deleted" },
  { cohort_id: "c2", user_id: "removed" },
  { cohort_id: "c2", user_id: "locked" },
];
const look = (rows: { key: string; status: string }[] = []) => sightOf({ cohorts, people, members, choices: choicesFrom(rows) });

describe("who the admin sees", () => {
  it("an ended batch and people only in it are hidden; someone also in a running batch stays", () => {
    const s = look();
    expect([...s.hiddenCohorts]).toEqual(["c1"]);
    expect([...s.hiddenPeople].sort()).toEqual(["deleted", "old", "removed", "test"]);
    expect(s.hiddenEmails.has("old@x.co")).toBe(true);
    expect(s.batches).toEqual([{ id: "c1", name: "Cohort 1", ended: true, seen: false }, { id: "c2", name: "Cohort 2", ended: false, seen: true }]);
  });
  it("an ended batch stays gone until it is reopened: an old tick does not bring it back", () => {
    const s = look([{ key: batchKey("c1"), status: "unlocked" }]);
    expect([...s.hiddenCohorts]).toEqual(["c1"]);
    expect(s.hiddenPeople.has("old")).toBe(true);
    const back = sightOf({ cohorts: cohorts.map((c) => ({ ...c, status: "active", completed_at: null })), people, members, choices: new Map() });
    expect(back.hiddenCohorts.size).toBe(0);
    expect([...back.hiddenPeople].sort()).toEqual(["deleted", "removed", "test"]);
  });
  it("someone added ahead shows, with the day they start", () => {
    const s = sightOf({ cohorts, people, choices: new Map(), members: [{ cohort_id: "c2", user_id: "new", added_at: "2026-12-23T18:30:00.000Z" }], now: Date.parse("2026-12-23T06:00:00Z") });
    expect([...s.startsOn]).toEqual([["new", "2026-12-24"]]);
    expect(s.hiddenPeople.has("new")).toBe(false);
  });
  it("a running batch can be unticked", () => {
    const s = look([{ key: batchKey("c2"), status: "off" }]);
    expect(s.hiddenPeople.has("new")).toBe(true);
    expect(s.hiddenPeople.has("none")).toBe(false);
  });
  it("unticking a running batch never stops a message reaching its students; ended-only students stay out", () => {
    const s = look([{ key: batchKey("c2"), status: "off" }]);
    expect([...s.noSendPeople].sort()).toEqual(["deleted", "old", "removed", "test"]);
  });
  it("other switches are not batches", () => {
    expect(choicesFrom([{ key: "learn", status: "off" }]).size).toBe(0);
  });
  it("a plain lock is not gone", () => {
    expect(isGone({ status: "blocked", block_reason: "Fee" })).toBe(false);
    expect(isGone({ status: "blocked", block_reason: "[deleted]" })).toBe(true);
  });
});
