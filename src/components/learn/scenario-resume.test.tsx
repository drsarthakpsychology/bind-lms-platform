// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Patient decisions: an ended round offers new patients, a refused resume is forgotten, and earlier answers count after a resume. */

vi.mock("@/components/reactions/store", () => ({
  showFor: vi.fn(), showEndReaction: vi.fn(),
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
    await tap(/What happens next|Next patient|See how you did/);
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

describe("Patient decisions: rounds that end, resume and carry answers", () => {
  it("an ended round shows New patients right there and forgets the saved round", async () => {
    const fake = fakeScenarioActions(() => ROUND);
    const deal = vi.fn(fake.deal);
    let ended = true;
    const answer: typeof fake.answer = async (i) => (ended ? { ok: false, error: "This round has ended. Start a new one.", ended: true } : fake.answer(i));
    render(<ScenarioGame serverState={null} save={save} deal={deal} resume={fake.resume} answer={answer} />);
    // It opens on a patient: nothing to press first.
    await act(async () => {});
    await tap(ROUND[0]!.beats[0]!.choices[0]!.text);
    expect(screen.getByRole("alert").textContent).toBe("This round has ended. Start a new one.");
    expect(savedRound()).toBeNull();
    ended = false;
    await tap("New patients");
    expect(deal).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
    await tap(ROUND[0]!.beats[0]!.choices[0]!.text);
    expect(screen.getByRole("button", { name: /What happens next|Next patient/ })).toBeTruthy();
  });

  it("a refused resume forgets the saved round and opens on new patients", async () => {
    saveCaseProgress("wwyd", "round", { deck: ["gone-1", "gone-2"], si: 1, bi: 0, answers: [{ id: "gone-1-0", correct: true }], token: "t" });
    const fake = fakeScenarioActions(() => ROUND);
    render(<ScenarioGame serverState={null} save={save} deal={fake.deal} resume={async () => ({ ok: false, error: "This round has ended. Start a new one." })} answer={fake.answer} />);
    await act(async () => {});
    expect(screen.getByRole("button", { name: ROUND[0]!.beats[0]!.choices[0]!.text })).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(savedRound()).toBeNull();
  });

  it("answers given before a resume count in the round's summary", async () => {
    const first = fakeScenarioActions(() => ROUND);
    const view = render(<ScenarioGame serverState={null} save={save} {...first} />);
    await act(async () => {});
    await playCase(ROUND[0]!);
    const before = 10 * ROUND[0]!.beats.length;
    expect(savedRound()).toMatchObject({ si: 1, bi: 0, xp: before });
    view.unmount();

    const again = fakeScenarioActions(() => ROUND);
    render(<ScenarioGame serverState={null} save={save} {...again} />);
    // Back to the patient left half way, by itself.
    await act(async () => {});
    await playCase(ROUND[1]!);
    await playCase(ROUND[2]!);
    const total = ROUND.reduce((a, sc) => a + sc.beats.length, 0);
    expect(document.body.textContent).toContain(`${total} of ${total} right`);
  });
});
