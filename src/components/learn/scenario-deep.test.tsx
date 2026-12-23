// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The website player shows a deep case's file, its four grades with reasons, and the debrief. */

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
vi.mock("@/lib/history/client", () => ({
  noteAnswer: vi.fn(),
  useHistoryPrefetch: () => {},
  historyFor: () => new Map(),
  useToolHistory: () => new Map(),
}));

import { ScenarioGame } from "./clinic-games";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { resetHowTo } from "@/components/help/how-to";
import { fakeScenarioActions } from "@/lib/learn/scenario-play-fake";

const deep = SCENARIOS.find((s) => s.id === "wy-x001")!;
// The server deals the deep case x001 first, so the test knows what is on screen.
const fake = fakeScenarioActions(() => [deep]);
const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

beforeEach(() => {
  localStorage.clear();
  resetHowTo();
});
afterEach(() => {
  cleanup();
  resetHowTo();
});

describe("Patient decisions: a deep case on the website", () => {
  it("shows the case file, names a weak choice with its reason, and ends with the debrief", async () => {
    render(<ScenarioGame serverState={null} save={vi.fn(async () => null)} noteId={deep.noteId} {...fake} />);
    await act(async () => {});
    for (const label of ["Where you are", "Who is here", "The story so far", "What the family says", "What you notice", "Culture and beliefs"]) expect(screen.getByText(label)).toBeTruthy();

    const poor = deep.beats[0]!.choices.find((c) => c.grade === "poor")!;
    expect(document.body.textContent).not.toContain(poor.why);
    await tap(poor.text);
    expect(screen.getAllByText("Weak choice").length).toBeGreaterThan(0);
    expect(document.body.textContent).toContain(poor.why);
    await tap(/What happens next/);

    const best = deep.beats[1]!.choices.find((c) => c.grade === "best")!;
    expect(screen.queryByText(deep.learn!.debrief!)).toBeNull();
    await tap(best.text);
    expect(screen.getByText("Debrief")).toBeTruthy();
    expect(screen.getByText(deep.learn!.debrief!)).toBeTruthy();
  });
});
