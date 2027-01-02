// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), warning: vi.fn() }), refresh: vi.fn() }));
vi.mock("sonner", () => ({ toast: h.toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: h.refresh }), usePathname: () => "/admin", useSearchParams: () => new URLSearchParams() }));

import { sampleToday } from "@/app/blocks-fixture/today-sample";
import { AdminTodayBlocks } from "./today-blocks";

const decide = vi.fn();
const undo = vi.fn();
const show = (over = {}) => render(<AdminTodayBlocks today={{ data: sampleToday(over), also: [] }} also={[]} dbPct={10} queue={{ decide, undo }} calendar={<p>Week</p>} />);
const LEAVE = /^Accept: Asha Rao cannot come today/;

beforeEach(() => vi.clearAllMocks());

describe("admin Today on the website", () => {
  it("the number is the app's own, and the order is: what waits, the week, the sessions", () => {
    const { container } = show();
    const d = sampleToday();
    expect(screen.getByRole("heading", { name: new RegExp(`Waiting for you ${d.counts.waiting}`) })).toBeInTheDocument();
    const order = [...container.querySelectorAll("#waiting, [data-slot=week-calendar], #sessions")].map((e) => e.id || "week");
    expect(order).toEqual(["waiting", "week", "sessions"]);
  });

  it("a yes takes the row away, says who hears what, and Undo brings it back", async () => {
    decide.mockResolvedValue({ ok: true, data: { message: "Accepted.", undo: { id: "h1", seconds: 10 }, stillOwed: [] } });
    undo.mockResolvedValue({ ok: true, data: { message: "Taken back. It is waiting again." } });
    show();
    fireEvent.click(screen.getByRole("button", { name: LEAVE }));
    await waitFor(() => expect(screen.queryByRole("button", { name: LEAVE })).toBeNull());
    expect(decide).toHaveBeenCalledWith(expect.objectContaining({ door: "request", id: "r1", decision: "approve" }));
    const [, o] = h.toast.success.mock.calls[0] as [string, { duration: number; action: { label: string; onClick: () => void } }];
    expect([o.duration, o.action.label]).toEqual([10_000, "Undo"]);
    await act(async () => o.action.onClick());
    expect(undo).toHaveBeenCalledWith("h1");
    expect(screen.getByRole("button", { name: LEAVE })).toBeInTheDocument();
  });

  it("a yes that did not save keeps the row and says why", async () => {
    decide.mockResolvedValue({ ok: false, error: "This was answered already." });
    show();
    fireEvent.click(screen.getByRole("button", { name: LEAVE }));
    expect(await screen.findByRole("alert")).toHaveTextContent("This was answered already.");
    expect(screen.getByRole("button", { name: LEAVE })).toBeEnabled();
  });

  it("what could not be read is said, never a quiet zero", () => {
    show({ cards: [], live: [], missing: [{ part: "letter", batch: null, slow: false }, { part: "live", batch: null, slow: true }] });
    expect(screen.getAllByRole("alert").map((x) => x.textContent).join(" ")).toMatch(/Letters and certificates.*sessions did not load/);
    expect(screen.queryByText("No sessions today")).toBeNull();
    expect(screen.queryByText(/All done/)).toBeNull();
  });

  it("needs help and this week are quiet links under the queue", () => {
    show();
    expect(within(screen.getByRole("navigation", { name: "Go to" })).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/admin/pulse", "/admin/activity?view=week", "/admin/nudge", "/admin/courses", "/admin/credentials/studio"]);
  });
});
