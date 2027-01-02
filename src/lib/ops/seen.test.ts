import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { assertSeen, CHANGED, revOf } from "./seen";

describe("two admins on the same thing", () => {
  const was = { title: "Mood", week: 2, parts: ["text"] };
  it("the same words give the same mark, in any order of the fields", () => {
    expect(revOf({ parts: ["text"], week: 2, title: "Mood" })).toBe(revOf(was));
    expect(revOf({ ...was, week: 3 })).not.toBe(revOf(was));
  });
  it("saves when nothing changed, and an older app without a mark saves as always", () => {
    expect(() => assertSeen(revOf(was), was)).not.toThrow();
    expect(() => assertSeen(undefined, { title: "Other" })).not.toThrow();
  });
  it("the second one is told, never a silent overwrite", () => {
    expect(() => assertSeen(revOf(was), { ...was, title: "Mood and affect" })).toThrowError(CHANGED);
  });
});
