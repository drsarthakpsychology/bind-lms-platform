// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Soch, SOCH_STATES } from ".";

describe("Soch on the website", () => {
  it("draws every state, hidden from screen readers and out of the tab order", () => {
    for (const s of SOCH_STATES) {
      const { container, unmount } = render(<Soch state={s} />);
      const el = container.querySelector("[data-soch]")!;
      expect(el.getAttribute("data-soch")).toBe(s);
      expect(el.getAttribute("aria-hidden")).toBe("true");
      expect(el.querySelectorAll("path").length).toBeGreaterThan(20);
      expect(el.innerHTML).not.toMatch(/NaN|undefined/);
      unmount();
    }
  });
  it("blends: the same parts stay in the page when the state changes", () => {
    const { container, rerender } = render(<Soch state="idle" />);
    const before = [...container.querySelectorAll("path")];
    rerender(<Soch state="win" />);
    expect([...container.querySelectorAll("path")]).toEqual(before);
  });
  it("is only a head at 32px", () => {
    const big = render(<Soch size={120} />).container.querySelectorAll("path").length;
    const small = render(<Soch size={32} />).container.querySelectorAll("path").length;
    expect(small).toBeLessThan(big / 2);
  });
});
