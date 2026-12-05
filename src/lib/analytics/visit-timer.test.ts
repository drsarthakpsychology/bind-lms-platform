import { describe, expect, it, vi } from "vitest";
import { createVisitTimer, FLUSH_EVERY_MS } from "./visit-timer";

function make(visible = true) {
  let t = Date.parse("2026-12-05T10:00:00Z");
  const send = vi.fn();
  const timer = createVisitTimer({ now: () => t, send, visible, path: "/a" });
  return { timer, send, advance: (ms: number) => void (t += ms) };
}

describe("visit timer", () => {
  it("sends nothing on a page change", () => {
    const { timer, send, advance } = make();
    advance(60_000);
    timer.setPath("/b");
    advance(60_000);
    timer.setPath("/c");
    expect(send).not.toHaveBeenCalled();
    expect(timer.pending()).toBe(2);
  });

  it("sends every finished page together on the 5 minute tick, with total time intact", () => {
    const { timer, send, advance } = make();
    advance(60_000);
    timer.setPath("/b");
    advance(120_000);
    timer.tick();
    expect(send.mock.calls.map((c) => [c[0].path, c[0].seconds])).toEqual([["/a", 60], ["/b", 120]]);
    // The page the student is still on keeps counting after the tick.
    advance(30_000);
    timer.hidden();
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ path: "/b", seconds: 30 }));
    expect(FLUSH_EVERY_MS).toBe(300_000);
  });

  it("sends when the tab is hidden and counts nothing while hidden", () => {
    const { timer, send, advance } = make();
    advance(45_000);
    timer.hidden();
    expect(send).toHaveBeenCalledTimes(1);
    advance(600_000);
    timer.visible();
    advance(10_000);
    timer.stop();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ seconds: 10 }));
  });

  it("drops visits under 2 seconds and caps one slice at 30 minutes", () => {
    const { timer, send, advance } = make();
    advance(1000);
    timer.setPath("/b");
    advance(3 * 3600_000);
    timer.stop();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ path: "/b", seconds: 1800 }));
  });

  it("flushes early on a long browse so the server limit is not hit", () => {
    const { timer, send, advance } = make();
    for (let i = 0; i < 9; i++) {
      advance(5000);
      timer.setPath(`/p${i}`);
    }
    expect(send).toHaveBeenCalled();
  });
});
