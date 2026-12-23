// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The how-to in real games: Start closes the open instructions, the How to
 * play button reopens them, Escape closes them, and the game is where it was.
 * Each test uses a different game, so the shared "seen" list never overlaps.
 */

vi.mock("@/lib/tips/actions", () => ({ loadTips: vi.fn(async () => ({ owner: "u1", ids: [] })), saveTips: vi.fn(async () => true) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), back: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
const startBlitz = vi.fn();
vi.mock("@/app/(dashboard)/games/blitz/actions", () => ({ startBlitz: (...a: unknown[]) => startBlitz(...a), answerBlitz: vi.fn(), finishBlitz: vi.fn() }));

import { ActivityTip } from "./activity-tip";
import { resetHowTo } from "./how-to";
import { BlitzGame } from "@/app/(dashboard)/games/blitz/blitz-game";
import { TestRunner } from "@/components/study/interactive";

const flush = () =>
  act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

const save = vi.fn(async () => null);

beforeEach(() => resetHowTo());
afterEach(() => {
  vi.useRealTimers();
  resetHowTo();
});

/** Opens the how-to sheet with the small button and returns it. */
function openSheet(label = "How it works") {
  fireEvent.click(screen.getByRole("button", { name: label }));
  return screen.getByRole("dialog");
}

describe("how-to in real games", () => {

  it("Blitz: Start the clock closes the how-to, and the button stays away while the clock runs", async () => {
    startBlitz.mockResolvedValue({ ok: true, token: "t", msLeft: 60_000, question: { n: 0, kind: "mcq", prompt: "Which is an SSRI?", options: ["Sertraline", "Haloperidol", "Lithium", "Diazepam"] } });
    render(
      <>
        <ActivityTip id="blitz" intro="Fast facts against the clock." steps={["Answer as many as you can."]} />
        <BlitzGame bests={{ mine: 0, cohort: null, stored: true }} serverState={null} save={save} />
      </>,
    );
    await flush();
    expect(screen.getByText("Answer as many as you can.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start the clock/ }));
    expect(screen.queryByText("Answer as many as you can.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "How to play" })).not.toBeInTheDocument();
  });




  it("Study module test: the how-to button during the test keeps the answer and the place", async () => {
    const items = [
      { q: "First question?", options: ["A", "B", "C"], answer: 0 },
      { q: "Second question?", options: ["A", "B", "C"], answer: 1 },
    ];
    render(<TestRunner items={items} moduleId="m1" />);
    fireEvent.click(screen.getByRole("button", { name: /Start/ }));
    fireEvent.click(screen.getAllByRole("radio")[1]);
    expect(screen.getByText("1 of 2")).toBeInTheDocument();

    const sheet = openSheet();
    expect(sheet).toHaveTextContent("Pass mark: 80%.");
    fireEvent.keyDown(sheet, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    expect(screen.getAllByRole("radio")[1]).toHaveAttribute("aria-checked", "true");
  });
});
