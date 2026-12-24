import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { askWords, cleanPlace, encodePlace, plainTopic, publicPlace, questionKey, readTopic, samePlace, safePath, WRONG_TEXT, type DoubtPlace } from "./place";

const quiz: DoubtPlace = { at: "quiz", page: "Mood disorders", path: "/prep/psych", q: { key: "q1", text: "Which one?", right: "B", pick: "C" }, wrong: true };

describe("a dealt question's key", () => {
  it("is steady, ignores spacing, and is the app's own (apps/mobile/src/screens/doubts/place.ts)", () => {
    expect(questionKey("quiz", " Which  one? ")).toBe(questionKey("quiz", "Which one?"));
    expect(questionKey("quiz", "Which one?")).not.toBe(questionKey("quiz", "Which two?"));
    const body = (f: string) => readFileSync(f, "utf8").split("export function questionKey")[1].split("\n}\n")[0];
    expect(body("apps/mobile/src/screens/doubts/place.ts")).toBe(body("src/lib/doubts/place.ts"));
  });
  it("Revise today and the Practise page are places too", () => {
    expect(safePath("/revise")).toBe("/revise");
    expect(safePath("/practise")).toBe("/practise");
  });
});

describe("where a doubt was asked", () => {
  it("survives the topic column and shows a plain topic line", () => {
    const back = readTopic(encodePlace(quiz));
    expect(back.place).toEqual(quiz);
    expect(back.topic).toBe("Question: Mood disorders");
    expect(readTopic("Depression")).toEqual({ topic: "Depression", place: null });
    expect(readTopic("at:{broken")).toEqual({ topic: null, place: null });
    expect(plainTopic("at:{}")).toBe("{}");
  });
  it("takes only pages of this site", () => {
    for (const bad of ["https://x.test/a", "//x.test", "/admin/doubts", "/study/../admin", "javascript:alert(1)"]) expect(safePath(bad)).toBeNull();
    for (const ok of ["/study/m02/s1", "/courses/c1/lessons/l1", "/practice/medicines/lithium", "/games/lab/cases/a"]) expect(safePath(ok)).toBe(ok);
    expect(cleanPlace({ ...quiz, path: "https://x.test" })).toBeNull();
  });
  it("hides the question and the pick from other students", () => {
    expect(publicPlace(quiz)).toEqual({ at: "quiz", page: "Mood disorders", path: "/prep/psych" });
  });
  it("matches the same question anywhere, else the same page and part", () => {
    expect(samePlace(quiz, { ...quiz, path: "/prep", q: { key: "q1", text: "x" } })).toBe(true);
    expect(samePlace(quiz, { ...quiz, q: { key: "q2", text: "x" } })).toBe(false);
    const page: DoubtPlace = { at: "notes", page: "M", part: "1 A", path: "/study/m01/s1" };
    expect(samePlace(page, { ...page })).toBe(true);
    expect(samePlace(page, { ...page, part: "2 B" })).toBe(false);
  });
  it("makes a title from the one box", () => {
    expect(askWords("", false)).toBeNull();
    expect(askWords("", true)?.title).toBe(WRONG_TEXT);
    const long = "a ".repeat(200);
    expect(askWords(long, false)?.title.length).toBeLessThanOrEqual(200);
    expect(askWords(long, false)?.body).toBe(long.trim());
  });
});
