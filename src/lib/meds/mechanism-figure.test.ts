/** Every medicine's "how it works" study figure exists, and appears in its picture plan unless the synapse picture already shows the same thing. */
import { describe, expect, it } from "vitest";
import { FIGURES } from "@/components/study/figures/registry";
import { MEDS } from "@/lib/meds";
import { MECHANISMS, MECHANISM_FIGURE, mechanismOf } from "@/lib/meds/mechanisms";
import { medVisuals } from "@/lib/meds/visuals";
import { medicineDiagrams } from "@/lib/meds/diagrams";

describe("medicine mechanism figures", () => {
  it("names real medicines and real figures", () => {
    for (const [med, fig] of Object.entries(MECHANISM_FIGURE)) {
      expect(MECHANISMS[med], med).toBeDefined();
      expect(FIGURES[fig], `${med}: ${fig}`).toBeDefined();
    }
  });
  it("fits the medicine's class", () => {
    expect(MECHANISM_FIGURE.venlafaxine).toBe("snri-synapse");
    expect(MECHANISM_FIGURE.sertraline).toBe("ssri-synapse");
    expect(MECHANISM_FIGURE.aripiprazole).toBe("partial-agonist");
    expect(MECHANISM_FIGURE.lorazepam).toBe("benzo-gabaa");
    expect(MECHANISM_FIGURE.valproate).toBe("mood-stabiliser-targets");
  });
  it("puts the figure in the plan, once, before the journey", () => {
    for (const med of MEDS) {
      const fig = MECHANISM_FIGURE[med.id];
      if (!fig) continue;
      const plan = medicineDiagrams(med, mechanismOf(med.id), medVisuals(med.id));
      const at = plan.findIndex((d) => d.kind === "figure");
      const pump = plan.some((d) => d.kind === "synapse" && d.action === "reuptake");
      expect(plan.filter((d) => d.kind === "figure").length, med.id).toBe(pump ? 0 : 1);
      if (pump) continue;
      expect(at, med.id).toBeLessThan(plan.findIndex((d) => d.kind === "journey"));
    }
  });
});
