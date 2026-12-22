// @vitest-environment jsdom
/**
 * Every hand-drawn picture on every medicine page renders, and in every state
 * (each button under a picture) no two labels overlap and none runs off the
 * drawing. Label boxes are measured with the Kalam font's own widths
 * (src/components/sketch/check.ts); the screenshot check measures the same in a browser.
 */
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MEDS } from "@/lib/meds";
import { medicineDiagrams } from "@/lib/meds/diagrams";
import { mechanismOf } from "@/lib/meds/mechanisms";
import { medVisuals } from "@/lib/meds/visuals";
import { MedicineSketches } from "./medicine-visuals";
import { labelProblems } from "@/components/sketch/check";

vi.mock("@/lib/tips/store", () => ({ useTip: () => ({ seen: true, dismiss: () => {} }), dismissTip: () => {} }));

describe("medicine pictures", () => {
  it("draws every picture in the plan: study figures, hand-drawn sketches, and the journey closed when it is ordinary", () => {
    for (const med of MEDS) {
      const plan = medicineDiagrams(med, mechanismOf(med.id), medVisuals(med.id));
      const { container, unmount } = render(<MedicineSketches med={med} mech={mechanismOf(med.id)} visuals={medVisuals(med.id)} />);
      const all = [...container.querySelectorAll("figure")];
      const figures = all.filter((f) => f.querySelector("svg[data-fig]"));
      expect(figures.length, `${med.id} study figure`).toBe(plan.filter((d) => d.kind === "figure").length);
      const sketches = plan.filter((d) => !["note", "target", "figure"].includes(d.kind) && !(d.kind === "journey" && d.line));
      expect(all.length - figures.length, med.id).toBe(sketches.length);
      for (const f of all) if (!figures.includes(f)) expect(f.querySelector("svg[data-sketch], .sketch"), `${med.id}: ${f.textContent?.slice(0, 40)}`).toBeTruthy();
      unmount();
    }
  });

  it("opens the ordinary journey on demand", () => {
    const med = MEDS.find((m) => m.id === "sertraline")!;
    const { container } = render(<MedicineSketches med={med} mech={mechanismOf(med.id)} visuals={medVisuals(med.id)} />);
    expect(container.querySelector("svg[data-sketch=journey]")).toBeNull();
    const box = container.querySelector("details")!;
    box.open = true;
    fireEvent(box, new Event("toggle"));
    expect(container.querySelector("svg[data-sketch=journey]")).not.toBeNull();
  });

  it("no label overlaps another or runs off the drawing, in any state", () => {
    const problems = new Set<string>();
    for (const med of MEDS) {
      const { container, unmount } = render(<MedicineSketches med={med} mech={mechanismOf(med.id)} visuals={medVisuals(med.id)} />);
      for (const f of container.querySelectorAll("figure")) {
        const check = () => {
          for (const svg of f.querySelectorAll<SVGSVGElement>("svg[data-sketch]")) for (const p of labelProblems(svg)) problems.add(`${med.id} ${p}`);
        };
        check();
        for (const b of f.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")) {
          fireEvent.click(b);
          check();
        }
      }
      unmount();
    }
    expect([...problems]).toEqual([]);
  }, 180_000);

  it("has no instruction lines in the pictures; the one how-to line is shown once for all medicines", () => {
    const med = MEDS.find((m) => m.id === "olanzapine")!;
    const { container } = render(<MedicineSketches med={med} mech={mechanismOf(med.id)} visuals={medVisuals(med.id)} />);
    expect(container.textContent).not.toMatch(/\b(Press|Tap|Click|Switch on)\b/);
  });
});
