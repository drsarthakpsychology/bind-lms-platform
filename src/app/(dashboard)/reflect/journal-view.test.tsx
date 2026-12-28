// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
import { JournalView } from "./journal-view";

const sent: { id: string; content: string }[] = [];
let answer: () => Promise<Response>;
beforeEach(() => {
  sent.length = 0;
  window.localStorage.clear();
  vi.stubGlobal("fetch", vi.fn((_u: string, o: { body: string }) => (sent.push(JSON.parse(o.body)), answer())));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const box = () => screen.getAllByLabelText("Journal entry").at(-1)!;
const save = () => act(async () => void fireEvent.submit(box().closest("form")!));
const settle = (ms = 5) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

describe("journal page", () => {
  it("entries that could not be read: says so with Try again, never that there are none", () => {
    render(<JournalView v2 loadFailed userId="u1" initialEntries={[]} />);
    expect(screen.getByText("Could not load your entries")).toBeInTheDocument();
    expect(screen.queryByText(/No entries yet/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalled();
  });
  it("a lost answer, then the page closed and saved again: the same entry, not a second one", async () => {
    answer = () => Promise.reject(new Error("offline"));
    render(<JournalView v2 userId="u1" initialEntries={[]} />);
    fireEvent.change(box(), { target: { value: "A hard day" } });
    await save();
    expect(box()).toHaveValue("A hard day");
    cleanup();
    answer = async () => new Response(JSON.stringify({ id: sent[0]!.id }));
    render(<JournalView v2 userId="u1" initialEntries={[]} />);
    await settle();
    expect(box()).toHaveValue("A hard day");
    await save();
    expect(sent.map((s) => s.id)).toEqual([sent[0]!.id, sent[0]!.id]);
    expect(screen.getAllByText("A hard day")).toHaveLength(1);
    fireEvent.change(box(), { target: { value: "Another" } });
    await save();
    expect(sent[2]!.id).not.toBe(sent[0]!.id);
  });

  it("offers no way to show an entry to anyone", async () => {
    render(<JournalView v2 userId="u1" initialEntries={[{ id: "e", content: "Mine", createdAt: "2026-12-20T10:00:00Z" }]} />);
    fireEvent.click(screen.getByRole("button", { name: /More options/ }));
    expect(screen.queryByText(/share|faculty/i)).toBeNull();
  });
});
