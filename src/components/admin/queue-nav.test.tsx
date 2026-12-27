// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push, replace: push, refresh: vi.fn() }) }));

import { QueueNav, queueKey } from "./queue-nav";

beforeEach(() => push.mockClear());

describe("QueueNav", () => {
  it("shows the place and links to the neighbours", () => {
    render(<QueueNav prevHref="/a" nextHref="/c" position={2} total={3} left="5 to check" />);
    expect(screen.getByRole("status").textContent).toBe("2 of 3 · 5 to check");
    expect(screen.getByRole("link", { name: /Previous/ }).getAttribute("href")).toBe("/a");
    expect(screen.getByRole("link", { name: /Next/ }).getAttribute("href")).toBe("/c");
  });

  it("J and the right arrow open the next one, K and the left arrow the one before", () => {
    render(<QueueNav prevHref="/a" nextHref="/c" position={2} total={3} />);
    fireEvent.keyDown(window, { key: "j" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(push.mock.calls.map((c) => c[0])).toEqual(["/c", "/a"]);
  });

  it("keys do nothing while typing, with a modifier, or at the end of the queue", () => {
    render(
      <QueueNav prevHref={null} nextHref="/c" position={1} total={3}>
        <textarea aria-label="note" />
      </QueueNav>,
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "note" }), { key: "j" });
    fireEvent.keyDown(window, { key: "k" });
    fireEvent.keyDown(window, { key: "j", ctrlKey: true });
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /Previous/ }).getAttribute("aria-disabled")).toBe("true");
    expect(queueKey({ key: "x", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false })).toBeNull();
  });
});
