import { describe, expect, it } from "vitest";
import { CAMPAIGNS_G } from "./campaigns-g";

/** The best choice must not stand out by length: at most 1.4 times the average of the others. */
describe("Ward Week full weeks: option lengths", () => {
  for (const c of CAMPAIGNS_G)
    it(`${c.id} does not give the best choice away by length`, () => {
      for (const ch of c.chapters)
        for (const d of ch.decisions) {
          const best = d.options.find((o) => o.q === "best");
          expect(best, d.id).toBeTruthy();
          const others = d.options.filter((o) => o !== best).map((o) => o.text.length);
          const mean = others.reduce((a, b) => a + b, 0) / others.length;
          expect(best!.text.length / mean, `${d.id}: ${best!.text}`).toBeLessThanOrEqual(1.4);
        }
    });
});
