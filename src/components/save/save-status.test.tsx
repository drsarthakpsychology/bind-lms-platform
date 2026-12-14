// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";

let nextOffline = false;
vi.mock("next/offline", () => ({ useOffline: () => nextOffline }));

import { SAVE_NOTE_BOTTOM, SAVE_NOTE_TEXT, SaveStatus } from "./save-status";
import { __saveForTests, markStale } from "@/lib/save/client";
import { createOutbox } from "@/lib/save/outbox";

function setOnline(on: boolean) {
  Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => on });
  window.dispatchEvent(new Event(on ? "online" : "offline"));
}

beforeEach(() => {
  nextOffline = false;
  const m = new Map<string, string>();
  __saveForTests.reset({
    outbox: createOutbox({ storage: () => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }) }),
    transport: async () => new Response(JSON.stringify({ results: [] }), { status: 200 }),
  });
});
afterEach(() => {
  cleanup();
  setOnline(true);
});

describe("SaveStatus", () => {
  it("renders nothing while online and saved", () => {
    render(<SaveStatus owner="me" />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("says plainly the student is offline when the device goes offline", () => {
    render(<SaveStatus owner="me" />);
    act(() => setOnline(false));
    const note = screen.getByRole("status");
    expect(note.textContent).toContain(SAVE_NOTE_TEXT.offline);
    act(() => setOnline(true));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("also shows the offline line when Next reports a failed page fetch", () => {
    nextOffline = true;
    render(<SaveStatus owner="me" />);
    expect(screen.getByRole("status").textContent).toContain(SAVE_NOTE_TEXT.offline);
  });

  it("sits above the phone tab bar, thumb bar and pinned action", () => {
    nextOffline = true;
    render(<SaveStatus owner="me" />);
    const note = screen.getByRole("status");
    expect(SAVE_NOTE_BOTTOM).toContain("var(--nav-h");
    expect(SAVE_NOTE_BOTTOM).toContain("var(--thumb-h");
    expect(SAVE_NOTE_BOTTOM).toContain("var(--sticky-h");
    expect(note.getAttribute("style")).toContain("--nav-h");
    // The old fixed 16px offset sat on top of the tabs.
    expect(note.className).not.toMatch(/\bbottom-4\b/);
  });

  it("keeps the reload prompt over the offline line, since it needs a tap", () => {
    nextOffline = true;
    render(<SaveStatus owner="me" />);
    act(() => markStale());
    const note = screen.getByRole("status");
    expect(note.textContent).toContain(SAVE_NOTE_TEXT.stale);
    expect(screen.getByRole("button", { name: "Reload" })).toBeTruthy();
  });

  it("has no en or em dashes in what students read", () => {
    for (const t of Object.values(SAVE_NOTE_TEXT)) expect(t).not.toMatch(/[–—]/);
  });
});
