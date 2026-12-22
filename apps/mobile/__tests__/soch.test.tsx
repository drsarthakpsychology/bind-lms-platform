import { render, screen } from "@testing-library/react-native";
import * as React from "react";

import { isSafePath } from "@/lib/svg-safe";
import { Soch, SOCH_STATES } from "@/soch";
import { SOCH_PARTS, type SochPart } from "@/soch/rig";

const all = (list: SochPart[]): SochPart[] => list.flatMap((p) => [p, ...all(p.kids ?? [])]);

describe("Soch in the app", () => {
  it("only has paths Android can draw", () => {
    for (const p of all(SOCH_PARTS)) for (const s of [...(p.shapes ?? []), ...(p.edge ?? [])]) expect(isSafePath(s.d)).toBe(true);
  });
  it("draws every state and changes between them", async () => {
    const view = await render(<Soch testID="soch" />);
    for (const s of SOCH_STATES) {
      await view.rerender(<Soch testID="soch" state={s} />);
      expect(screen.getByTestId("soch", { includeHiddenElements: true })).toBeTruthy();
    }
    expect(JSON.stringify(view.toJSON())).not.toMatch(/NaN/);
  });
  it("is hidden from screen readers and never catches a touch", async () => {
    await render(<Soch testID="soch" size={32} state="right" />);
    expect(screen.queryByTestId("soch")).toBeNull();
    const el = screen.getByTestId("soch", { includeHiddenElements: true });
    expect(el.props.importantForAccessibility).toBe("no-hide-descendants");
    expect(el.props.pointerEvents ?? el.props.style?.pointerEvents).toBe("none");
  });
});
