import { describe, expect, it } from "vitest";
import { MORE, openMore, openPlaces, openPractical, PLACES } from "./places";

const full = { scope: "full" as const, showStudy: true, blocked: [] as string[], flags: {} as Record<string, string> };

describe("Practise", () => {
  it("is five games, Revise today and Exam practice, daily case first", () => {
    expect(PLACES.filter((p) => p.kind === "game").map((p) => p.id)).toEqual(["daily", "clues", "decisions", "quiz", "mse"]);
    expect(openPlaces(full).map((p) => p.id)).toEqual(["daily", "clues", "decisions", "quiz", "mse", "revise", "exam"]);
  });

  it("each names what it trains, in a few words", () => {
    for (const p of PLACES) {
      expect(p.skill.split(" ").length, p.id).toBeLessThanOrEqual(5);
      expect(p.skill, p.id).not.toMatch(/\d|[\u2013\u2014]/);
    }
  });

  it("needs Study, and leaves out what is switched off for one student", () => {
    expect(openPlaces({ ...full, showStudy: false })).toEqual([]);
    expect(openPlaces({ ...full, scope: "lectures_only" })).toEqual([]);
    expect(openPlaces({ ...full, blocked: ["games"] }).map((p) => p.id)).toEqual(["daily", "clues", "decisions", "revise", "exam"]);
    expect(openMore("quiz", { ...full, blocked: ["games"] })).toBeNull();
  });

  it("nothing half open is shown: unchecked tools wait for their switch to be fully on", () => {
    expect(openPractical({ ...full, flags: { osce: "live", judgment: "off" } })).toEqual([]);
    expect(openPractical({ ...full, flags: { osce: "unlocked" } }).map((p) => p.id)).toEqual(["osce"]);
    expect(openMore("mse", full)).toBeNull();
    expect(openMore("mse", { ...full, flags: { mse: "unlocked" } })?.choices).toHaveLength(1);
    expect(openMore("decisions", full)?.choices.map((c) => c.href)).toEqual(MORE.decisions!.choices.map((c) => c.href));
  });
});
