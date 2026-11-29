// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** What would you do: an ended round offers new patients, a refused resume is forgotten, and XP carries through a resume. */

vi.mock("@/components/reactions/store", () => ({
  showEndReaction: vi.fn(),
  showReaction: vi.fn(),
  lastShownAt: () => 0,
  dismissReaction: vi.fn(),
  subscribeShown: () => () => {},
  getShown: () => null,
  getShownServer: () => null,
}));
vi.mock("@/lib/tips/actions", () => ({ loadTips: vi.fn(async () => ({ owner: "u1", ids: [] })), saveTips: vi.fn(async () => true) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), back: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/history/client", () => ({ noteAnswer: vi.fn(), useHistoryPrefetch: () => {}, historyFor: () => new Map(), useToolHistory: () => new Map() }));

import { ScenarioGame } from "./clinic-games";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { fakeScenarioActions } from "@/lib/learn/scenario-play-fake";
import { saveCaseProgress, setProgressTransport } from "@/lib/cases/progress-client";
import { resetHowTo } from "@/components/help/how-to";

const ROUND = SCENARIOS.slice(0, 3);
const save = vi.fn(async () => null);
const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

/** This browser's saved round, as the game wrote it. */
function savedRound(): Record<string, unknown> | null {
  const raw = JSON.parse(localStorage.getItem("vibha-progress-v1:wwyd") ?? "null") as { r?: Record<string, [unknown, number]> } | null;
  return (raw?.r?.round?.[0] as Record<string, unknown> | undefined) ?? null;
}

async function playCase(sc: (typeof ROUND)[number]) {
  for (const beat of sc.beats) {
    await tap(beat.choices.find((c) => c.outcome === "best")!.text);
    await tap(/What happens next|Next patient|Finish/);
  }
}

beforeEach(() => {
  localStorage.clear();
  resetHowTo();
  setProgressTransport({ save: async () => null });
});
afterEach(() => {
  cleanup();
  resetHowTo();
  setProgressTransport();
});

describe("What would you do: rounds that end, resume and carry XP", () => {
  it("an ended round shows New patients right there and forgets the saved round", async () => {
    const fake = fakeScenarioActions(() => ROUND);
    const deal = vi.fn(fake.deal);
    let ended = true;
    const answer: typeof fake.answer = async (i) => (ended ? { ok: false, error: "This round has ended. Start a new one.", ended: true } : fake.answer(i));
    render(<ScenarioGame serverState={null} save={save} deal={deal} resume={fake.resume} answer={answer} />);
    await tap("Start");
    expect(savedRound()).not.toBeNull();
    await tap(ROUND[0]!.beats[0]!.choices[0]!.text);
    expect(screen.getByRole("alert").textContent).toBe("This round has ended. Start a new one.");
    expect(savedRound()).toBeNull();
    ended = false;
    await tap("New patients");
    expect(deal).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(savedRound()).not.toBeNull();
  });

  it("a refused resume forgets the saved round and goes back to Start with a short line", async () => {
    saveCaseProgress("wwyd", "round", { deck: ["gone-1"], si: 0, bi: 0, answers: [], token: "t" });
    const fake = fakeScenarioActions(() => ROUND);
    render(<ScenarioGame serverState={null} save={save} deal={fake.deal} resume={async () => ({ ok: false, error: "This round has ended. Start a new one." })} answer={fake.answer} />);
    await tap("Carry on");
    expect(screen.getByRole("alert").textContent).toBe("That round can't be carried on. Start new patients.");
    expect(screen.queryByRole("button", { name: "Carry on" })).toBeNull();
    expect(screen.getByRole("button", { name: "Start" })).toBeTruthy();
    expect(savedRound()).toBeNull();
  });

  it("XP earned before a resume counts in the round's summary", async () => {
    const first = fakeScenarioActions(() => ROUND);
    const view = render(<ScenarioGame serverState={null} save={save} {...first} />);
    await tap("Start");
    await playCase(ROUND[0]!);
    const before = 10 * ROUND[0]!.beats.length;
    expect(savedRound()).toMatchObject({ si: 1, bi: 0, xp: before });
    view.unmount();

    const again = fakeScenarioActions(() => ROUND);
    render(<ScenarioGame serverState={null} save={save} {...again} />);
    await tap("Carry on");
    await playCase(ROUND[1]!);
    await playCase(ROUND[2]!);
    const total = ROUND.reduce((a, sc) => a + 10 * sc.beats.length, 0);
    expect(screen.getByText(`+${total} XP`)).toBeTruthy();
  });
});
