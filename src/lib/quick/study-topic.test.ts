import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { allCards } from "./cards";
import { orderRefs, studyChoices } from "./study-topic";
import { isStudyTopic } from "./types";

describe("one topic, the night before a test", () => {
  it("missed first, then new, then the longest unseen; one from a group", () => {
    const refs = ["right-new", "new", "missed", "right-old", "missed-twin"].map((item) => ({ item, group: item.startsWith("missed") ? "m" : item }));
    const seen: Record<string, { ok: boolean; at: number }> = { missed: { ok: false, at: 1 }, "missed-twin": { ok: false, at: 2 }, "right-old": { ok: true, at: 5 }, "right-new": { ok: true, at: 9 } };
    expect(orderRefs(refs, (r) => seen[r.item], () => 0.5, 10).map((r) => r.item)).toEqual(["missed", "new", "right-old", "right-new"]);
    expect(orderRefs(refs, () => undefined, () => 0.5, 2)).toHaveLength(2);
  });
  it("offers Study topics that can fill a round, depression among them, and only real addresses", async () => {
    const list = await studyChoices();
    expect(allCards().length).toBeGreaterThan(100);
    expect(list.length).toBeGreaterThan(20);
    expect(list.some((c) => /depress/i.test(c.label))).toBe(true);
    expect(list.every((c) => isStudyTopic(c.id))).toBe(true);
    expect(isStudyTopic("study:../x")).toBe(false);
  });
});
