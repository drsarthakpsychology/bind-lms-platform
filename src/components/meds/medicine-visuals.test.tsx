// @vitest-environment jsdom
/**
 * Every hand-drawn picture on every medicine page renders, and in every state
 * (each button under a picture) no two labels overlap and none runs off the
 * drawing. Label boxes are measured with the Kalam font's own widths
 * (src/components/sketch/check.ts); the screenshot check measures the same in a browser.
 */
import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MEDS } from "@/lib/meds";
import { medicineDiagrams, medicinePicture } from "@/lib/meds/diagrams";
import { mechanismOf } from "@/lib/meds/mechanisms";
import { medVisuals } from "@/lib/meds/visuals";
import { MedicineDiagram } from "./medicine-visuals";
import { labelProblems } from "@/components/sketch/check";

vi.mock("@/lib/tips/store", () => ({ useTip: () => ({ seen: true, dismiss: () => {} }), dismissTip: () => {} }));

/** The picture on each medicine's page. */
const PICTURES = MEDS.flatMap((med) => {
  const p = medicinePicture(med, mechanismOf(med.id), medVisuals(med.id));
  return p ? [{ id: med.id, d: p.diagram }] : [];
});

describe("medicine pictures", () => {
  it("each page's picture renders, hand-drawn, in 3D or as a labelled study figure", async () => {
    for (const { id, d } of PICTURES) {
      const { container, unmount } = render(<MedicineDiagram d={d} />);
      // A study figure's drawings arrive in their own file.
      if (d.kind === "figure") await waitFor(() => expect(container.querySelector("svg[data-fig]"), `${id} ${d.kind}`).toBeTruthy(), { timeout: 8000 });
      else expect(container.querySelector("svg[data-sketch], [data-model]"), `${id} ${d.kind}`).toBeTruthy();
      unmount();
    }
  });

  it("opens the ordinary journey on demand", () => {
    const med = MEDS.find((m) => m.id === "sertraline")!;
    const d = medicineDiagrams(med, mechanismOf(med.id), medVisuals(med.id)).find((x) => x.kind === "journey")!;
    const { container } = render(<MedicineDiagram d={d} />);
    expect(container.querySelector("svg[data-sketch=journey]")).toBeNull();
    const box = container.querySelector("details")!;
    box.open = true;
    fireEvent(box, new Event("toggle"));
    expect(container.querySelector("svg[data-sketch=journey]")).not.toBeNull();
  });

  it("no label overlaps another or runs off the drawing, in any state", () => {
    const problems = new Set<string>();
    for (const { id, d } of PICTURES) {
      const { container, unmount } = render(<MedicineDiagram d={d} />);
      for (const f of container.querySelectorAll("figure")) {
        const check = () => {
          for (const svg of f.querySelectorAll<SVGSVGElement>("svg[data-sketch]")) for (const p of labelProblems(svg)) problems.add(`${id} ${p}`);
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

  it("has no instruction lines in the pictures", () => {
    for (const { id, d } of PICTURES) {
      if (d.kind === "figure") continue;
      const { container, unmount } = render(<MedicineDiagram d={d} />);
      expect(container.textContent, id).not.toMatch(/\b(Press|Tap|Click|Switch on)\b/);
      unmount();
    }
  });
});
