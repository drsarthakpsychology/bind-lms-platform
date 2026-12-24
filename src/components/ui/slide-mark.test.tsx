// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ reduce: false as boolean | null }));
vi.mock("@/lib/use-reduced-motion", () => ({ useReducedMotion: () => h.reduce }));
import { SlideMark } from "./slide-mark";

const animate = vi.fn();
beforeEach(() => {
  animate.mockClear();
  h.reduce = false;
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  // Each tab says where it is through its own data-left, as jsdom has no layout.
  Object.defineProperty(HTMLElement.prototype, "offsetLeft", { configurable: true, get(this: HTMLElement) { return Number(this.dataset.left ?? 0); } });
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 80 });
});
afterEach(cleanup);

const Row = ({ open }: { open: number }) => (
  <div>
    {[0, 1].map((i) => (
      <button key={i} data-left={i * 80}>{open === i ? <SlideMark group="g" className="mark" /> : null}</button>
    ))}
  </div>
);

describe("SlideMark", () => {
  it("slides from the tab that was open, and is still on the first draw", () => {
    const { rerender, container } = render(<Row open={0} />);
    expect(animate).not.toHaveBeenCalled();
    rerender(<Row open={1} />);
    expect(container.querySelectorAll(".mark")).toHaveLength(1);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.calls[0][0]).toEqual([{ left: "-80px", width: "80px" }, { left: "0px", width: "80px" }]);
  });

  it("does not move for someone who asks for less motion", () => {
    h.reduce = true;
    const { rerender } = render(<Row open={0} />);
    rerender(<Row open={1} />);
    expect(animate).not.toHaveBeenCalled();
  });
});
