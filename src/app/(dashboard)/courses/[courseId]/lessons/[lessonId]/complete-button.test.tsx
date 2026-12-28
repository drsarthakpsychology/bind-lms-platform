// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRedirectError } from "next/dist/client/components/redirect";

const h = vi.hoisted(() => ({
  advance: vi.fn(),
  push: vi.fn(),
  queue: vi.fn(() => true),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("next/navigation", async (orig) => ({ ...(await orig<typeof import("next/navigation")>()), useRouter: () => ({ push: h.push }) }));
vi.mock("./actions", () => ({ completeAndAdvance: h.advance }));
vi.mock("@/lib/save/client", () => ({ queueSave: h.queue, flushSaves: async () => undefined }));
vi.mock("sonner", () => ({ toast: { success: h.success, error: h.error } }));

import { CompleteButton, redirectTarget } from "./complete-button";

let online = true;
let caught: unknown = null;
/** Stands in for Next's redirect handling: whatever the button lets through lands here. */
class Boundary extends React.Component<{ children: React.ReactNode }, { hit: boolean }> {
  state = { hit: false };
  static getDerivedStateFromError() {
    return { hit: true };
  }
  componentDidCatch(e: unknown) {
    caught = e;
  }
  render() {
    return this.state.hit ? null : this.props.children;
  }
}
const press = async (final: boolean) => {
  const to = final ? "/dashboard" : "/courses/c1/lessons/l2";
  render(
    <Boundary>
      <CompleteButton lessonId="l1" courseId="c1" continueTarget={to} label="Go" isFinalLesson={final} />
    </Boundary>,
  );
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Go" })));
};

beforeEach(() => {
  online = true;
  caught = null;
  vi.clearAllMocks();
  h.queue.mockReturnValue(true);
  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(() => online);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CompleteButton", () => {
  it("a dropped connection queues the save and moves on, never the error screen", async () => {
    h.advance.mockRejectedValue(new TypeError("Failed to fetch"));
    await press(false);
    expect(h.queue).toHaveBeenCalledWith("complete", "l1", { lessonId: "l1" });
    expect(h.push).toHaveBeenCalledWith("/courses/c1/lessons/l2");
    expect(caught).toBeNull();
  });
  it("offline: queued at once, and the student stays on this page and is told", async () => {
    online = false;
    await press(false);
    expect(h.advance).not.toHaveBeenCalled();
    expect(h.queue).toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
    expect(h.success).toHaveBeenCalledWith("Saved on this device. It sends when you are back online.");
  });
  it("Next's redirect passes through, and the course is only then called complete", async () => {
    const e = getRedirectError("/dashboard", "push");
    h.advance.mockRejectedValue(e);
    await press(true);
    expect(caught).toBe(e);
    expect(h.queue).not.toHaveBeenCalled();
    expect(h.success).toHaveBeenCalledTimes(1);
    expect(h.success.mock.calls[0][0]).toMatch(/Course complete/);
  });
  it("sent back because the task comes first: no success message", async () => {
    h.advance.mockRejectedValue(getRedirectError("/courses/c1/lessons/l1", "push"));
    await press(true);
    expect(caught).not.toBeNull();
    expect(h.success).not.toHaveBeenCalled();
    expect(h.queue).not.toHaveBeenCalled();
  });
  it("nothing saved and nothing queued: an error, no success message", async () => {
    h.queue.mockReturnValue(false);
    h.advance.mockResolvedValue({ error: "Couldn't save. Try again." });
    await press(true);
    expect(h.error).toHaveBeenCalled();
    expect(h.success).not.toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
  });
  it("reads the address out of Next's own redirect error", () => {
    expect(redirectTarget(getRedirectError("/a;b?c=1", "push"))).toBe("/a;b?c=1");
    expect(redirectTarget(new TypeError("Failed to fetch"))).toBeNull();
  });
});
