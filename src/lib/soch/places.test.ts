import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sochAlt, sochMayClose, aboutOf, isHeavy, isPatientStory, SOCH_GAP_MS, SOCH_PLACES, sochLine, sochLines, sochPlaceFor, sochQuiet, sochStreakPlace, whoShows, type SochAsk, type SochPlace } from "./places";
import { SOCH_STATES } from "./rig";

const ask = (x: Partial<SochAsk> = {}) =>
  whoShows({ why: "first-right", round: "quiz", about: "Which chemical does this medicine raise?", sochOn: true, funnyOn: false, lastSochAt: 0, now: 1_000_000, rand: () => 0.9, ...x });

describe("where Soch may be", () => {
  it("the app has the very same list", () => {
    expect(readFileSync("apps/mobile/src/soch/places.ts", "utf8")).toBe(readFileSync("src/lib/soch/places.ts", "utf8"));
  });

  it("every place has a drawn mood, and kind, short lines with no dashes", () => {
    for (const [place, p] of Object.entries(SOCH_PLACES)) {
      expect(SOCH_STATES).toContain(p.mood);
      for (const l of [...sochLines(place as SochPlace), sochAlt(place as SochPlace)]) {
        expect(l).not.toMatch(/[\u2013\u2014]| - /);
        expect(l.length).toBeLessThan(75);
        expect(l).not.toMatch(/stupid|lazy|dumb|fail|lol|seriously|embarrass|shame/i);
      }
    }
  });

  it("stays out of heavy content, whatever is switched on", () => {
    for (const about of ["Suicide and self-harm", "Asking about self harm", "Complex PTSD", "Child abuse", "A death in the family", "Grief", "NSSI", "Child neglect", "He spoke of ending his life", "She was hurting herself", '{"id":"suicide-risk-004"}']) {
      expect(isHeavy(about)).toBe(true);
      expect(ask({ about })).toBeNull();
      expect(ask({ about, why: "end", funnyOn: true })).toBeNull();
    }
    expect(isHeavy("Which test compares three means?")).toBe(false);
  });

  it("stays away from a patient's story, and closes a round only when no patient is on that screen", () => {
    for (const about of ["A 24 year old hears voices", "The patient says", "Meera feels low and her sleep is poor", aboutOf({ vignette: "Low for weeks", stem: "What next?" }), aboutOf({ case: "x", prompt: "y" })]) {
      expect(isPatientStory(about)).toBe(true);
      expect(ask({ about })).toBeNull();
      expect(ask({ about, why: "end" })).toBe("soch");
      expect(ask({ about, beside: about, why: "end" })).toBeNull();
      expect(sochMayClose(about, about)).toBe(false);
    }
    expect(ask({ why: "end", beside: "Asking about suicide", funnyOn: true })).toBeNull();
    expect(sochMayClose("Statistics", "Which test compares three means?")).toBe(true);
  });

  it("never comes where a screen did not name the round and the words", () => {
    expect(ask({ round: undefined })).toBeNull();
    expect(ask({ about: undefined })).toBeNull();
    expect(ask({ round: undefined, funnyOn: true })).toBe("sticker");
  });

  it("is quiet on an ordinary answer, and does not come back within 45 seconds", () => {
    expect(ask({ why: "random" })).toBeNull();
    expect(ask()).toBe("soch");
    expect(ask({ lastSochAt: 1_000_000 - SOCH_GAP_MS + 1 })).toBeNull();
    expect(ask({ lastSochAt: 1_000_000 - SOCH_GAP_MS })).toBe("soch");
    expect(ask({ lastSochAt: 999_999, why: "end" })).toBe("soch");
  });

  it("with funny reactions on, a cat or dog is only a rare surprise; with Soch off they are as before", () => {
    expect(ask({ funnyOn: true })).toBe("soch");
    expect(ask({ funnyOn: true, rand: () => 0.1 })).toBe("sticker");
    expect(ask({ funnyOn: true, why: "random" })).toBeNull();
    expect(ask({ funnyOn: true, sochOn: false, why: "random" })).toBe("sticker");
    expect(ask({ sochOn: false })).toBeNull();
  });

  it("never enters admin, attendance, timed tests, cases, calm, the journal or certificates", () => {
    for (const p of ["/admin/clinic", "/attendance/scan", "/clinic/scan", "/opd", "/prep/mock/3", "/games/blitz", "/game/duel", "/casebook/2", "/case/x", "/practice/daily", "/calm", "/reflect", "/certificates", "/study/placement", "/study/suicide-risk", "/study/trauma/checkpoint/1"]) expect(sochQuiet(p)).toBe(true);
    for (const p of ["/dashboard", "/prep/stats/anova", "/courses", "/doubts", "/leaderboard", "/", null]) expect(sochQuiet(p)).toBe(false);
  });

  it("wins get the sunglasses, a weak round a book, a wrong answer an open face", () => {
    expect(SOCH_PLACES[sochPlaceFor("streak", true)].mood).toBe("win");
    expect(SOCH_PLACES[sochPlaceFor("wrong", true)].mood).toBe("reading");
    expect(SOCH_PLACES[sochPlaceFor("wrong", false)].mood).toBe("wrong");
  });

  it("does not say the same line twice running", () => {
    let last = "";
    for (let i = 0; i < 20; i++) {
      const l = sochLine("right", () => 0);
      expect(l).not.toBe(last);
      last = l;
    }
  });

  it("rests after a rest day and holds the flame from three days", () => {
    const week = (...s: string[]) => s.map((state) => ({ state }));
    expect(sochStreakPlace({ days: 5, todayDone: false, week: week("done", "rest", "today", "later") })).toBe("rest");
    expect(sochStreakPlace({ days: 5, todayDone: true, week: week("done", "done", "done", "later") })).toBe("streak");
    expect(sochStreakPlace({ days: 1, todayDone: true, week: week("done") })).toBeNull();
    expect(sochStreakPlace({ days: 0, todayDone: false, week: week("missed", "today") })).toBeNull();
  });
});
