import { describe, expect, it } from "vitest";
import { moduleById } from "@/lib/study";
import { ASSESSMENT_2 } from "./assessment-2";
import { INTERVIEWS as ASSESSMENT } from "./assessment";
import { CURRENT_AFFAIRS_2 } from "./current-affairs-2";
import { INTERVIEWS as CURRENT_AFFAIRS } from "./current-affairs";
import { MOTIVATION_2 } from "./motivation-2";
import { INTERVIEWS as MOTIVATION } from "./motivation";

const parts = [
  { name: "assessment", items: ASSESSMENT_2, all: ASSESSMENT },
  { name: "motivation", items: MOTIVATION_2, all: MOTIVATION },
  { name: "current-affairs", items: CURRENT_AFFAIRS_2, all: CURRENT_AFFAIRS },
];

describe("interview top-up parts", () => {
  for (const { name, items, all } of parts) {
    it(`${name}: every new item is registered and in its category`, () => {
      const ids = new Set(all.map((q) => q.id));
      expect(all.length).toBeGreaterThanOrEqual(45);
      for (const q of items) {
        expect(ids.has(q.id), q.id).toBe(true);
        expect(q.category, q.id).toBe(name);
      }
    });
    it(`${name}: every new item has the full shape`, () => {
      for (const q of items) {
        const words = q.modelAnswer.split(/\s+/).length;
        expect(words, q.id).toBeGreaterThan(170);
        expect(words, q.id).toBeLessThan(260);
        expect(q.followUps, q.id).toHaveLength(3);
        expect(q.mustCover, q.id).toHaveLength(5);
        expect(q.redFlags, q.id).toHaveLength(3);
      }
    });
    it(`${name}: study links are real modules and text has no long dashes`, () => {
      for (const q of items) {
        if (q.module) expect(moduleById(q.module), `${q.id} ${q.module}`).toBeDefined();
        const text = [q.question, q.modelAnswer, ...q.followUps, ...q.mustCover, ...q.redFlags].join(" ");
        expect(/[–—]/.test(text), q.id).toBe(false);
      }
    });
  }
});
