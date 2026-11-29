// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The finish sticker in the Learn games (What would you do, Say it
 * clinically, Clinic detective): a good round pops a happy one, a poor round
 * a sad one. The store is mocked so the test reads the mood asked for.
 */

const showEndReaction = vi.fn();
vi.mock("@/components/reactions/store", () => ({
  showEndReaction: (m: string) => showEndReaction(m),
  showReaction: vi.fn(),
  lastShownAt: () => 0,
  dismissReaction: vi.fn(),
  subscribeShown: () => () => {},
  getShown: () => null,
  getShownServer: () => null,
}));
vi.mock("@/lib/tips/actions", () => ({ loadTips: vi.fn(async () => ({ owner: "u1", ids: [] })), saveTips: vi.fn(async () => true) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), back: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
// Clinic detective is dealt on the server: this fake runs the same pure rules in memory.
vi.mock("@/app/(dashboard)/practice/detective/actions", async () => {
  const m = await import("@/lib/learn/detective-deal");
  const mask = () => 0;
  let tok: import("@/lib/learn/detective-deal").DealToken | null = null;
  const at = (r: number) => m.caseAt(tok, "u", r, mask)!;
  return {
    dealDetective: async (f: "mixed" | "drug" | "disorder") => {
      const d = m.deal("u", "run1", m.poolFor(f).map((c) => c.answer), mask, () => 0.5);
      tok = d.payload;
      return { ok: true, token: "t", run: "run1", rounds: d.rounds };
    },
    detectiveClue: async (_t: string, r: number, n: number) => ({ ok: true, clue: m.clueOf(at(r), n) }),
    detectiveAllClues: async (_t: string, r: number) => ({ ok: true, clues: [...at(r).clues] }),
    detectiveGuess: async (_t: string, r: number, g: string, f: boolean) => ({ ok: true, ...m.judge(at(r), g, f) }),
  };
});
vi.mock("@/app/(dashboard)/practice/detective/casefile-actions", () => ({ dealCaseFile: vi.fn(), openCaseDoc: vi.fn(), closeCaseFile: vi.fn(), submitCaseFile: vi.fn() }));
vi.mock("@/lib/hints/actions", () => ({ askHint: vi.fn(async () => ({ ok: false })), getHintStatus: vi.fn(async () => null), buyHintsAction: vi.fn() }));
vi.mock("@/lib/history/client", () => ({
  noteAnswer: vi.fn(),
  useHistoryPrefetch: () => {},
  historyFor: () => new Map(),
  useToolHistory: () => EMPTY_HISTORY,
}));
const EMPTY_HISTORY = new Map();

import { ScenarioGame } from "./clinic-games";
import { Detective } from "./detective";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { CASES } from "@/lib/learn/detective";
import { conceptById } from "@/lib/learn/concepts";
import { resetHowTo } from "@/components/help/how-to";
import { fakeScenarioActions } from "@/lib/learn/scenario-play-fake";

const save = vi.fn(async () => null);

beforeEach(() => {
  localStorage.clear();
  resetHowTo();
  showEndReaction.mockClear();
});
afterEach(() => {
  cleanup();
  resetHowTo();
});

// The server deals the first cases of the bank, so the test knows the answers.
const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
async function playScenarios(outcome: "best" | "harm") {
  render(<ScenarioGame serverState={null} save={save} {...fakeScenarioActions(() => SCENARIOS.slice(0, 5))} />);
  await tap("Start");
  for (const sc of SCENARIOS.slice(0, 5)) {
    for (const beat of sc.beats) {
      const c = beat.choices.find((x) => x.outcome === outcome) ?? beat.choices.find((x) => x.outcome !== "best")!;
      await tap(c.text);
      await tap(/What happens next|Next patient|Finish/);
    }
  }
}

describe("finish sticker in the Learn games", () => {
  it("What would you do: every best response pops a happy sticker", async () => {
    await playScenarios("best");
    expect(screen.getByText(/What would you do\? complete/)).toBeTruthy();
    expect(showEndReaction).toHaveBeenCalledTimes(1);
    expect(showEndReaction).toHaveBeenCalledWith("streak");
  });

  it("What would you do: risky choices pop a sad sticker", async () => {
    await playScenarios("harm");
    expect(showEndReaction).toHaveBeenCalledWith("wrong");
  });

  it("Clinic detective: solving every case on the first clue pops a happy sticker", async () => {
    render(<Detective serverState={null} save={save} />);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Mixed" })));
    for (const c of CASES.slice(0, 8)) {
      await act(async () => void fireEvent.click(await screen.findByRole("button", { name: conceptById(c.answer)!.term })));
      await act(async () => void fireEvent.click(await screen.findByRole("button", { name: /Next case|See results/ })));
    }
    await act(async () => {});
    expect(screen.getByText(/Detective · 320 points complete/)).toBeTruthy();
    expect(showEndReaction).toHaveBeenCalledWith("streak");
  });
});
