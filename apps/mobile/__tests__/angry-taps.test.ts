/** Pressing many times: "I have left" stands where "I have reached" stood, and must not be hit by the same fast finger. */
const mockSent: { action?: string }[] = [];
jest.mock("@/api/queued", () => ({ queueWrite: (w: { body: { action?: string } }) => (mockSent.push(w.body), new Promise(() => undefined)), newWriteKey: () => "w-12345678" }));
jest.mock("@/auth", () => ({ api: { serverNow: () => Date.now() }, onSignedOut: () => () => undefined, beforeSignOut: () => undefined, session: { hasTokens: () => true, store: { get: () => ({ me: null }), subscribe: () => () => undefined } }, useSession: () => null }));

import { left, reached } from "@/next/day/taps";
import { askWords } from "@/screens/doubts/place";

it("a burst of presses after I have reached is not I have left; a press after a rest is", () => {
  jest.useFakeTimers({ now: Date.parse("2026-12-28T04:00:00Z") });
  try {
    reached("2026-12-28");
    for (let i = 0; i < 6; i++) {
      jest.advanceTimersByTime(400);
      left("2026-12-28");
    }
    expect(mockSent.map((x) => x.action)).toEqual(["reached"]);
    jest.advanceTimersByTime(2_000);
    left("2026-12-28");
    expect(mockSent.map((x) => x.action)).toEqual(["reached", "left"]);
  } finally {
    jest.useRealTimers();
  }
});

it("a long question is never cut through the middle of an emoji (the database refused it)", () => {
  const w = askWords(`${"a".repeat(196)}\u{1F600}${"b".repeat(40)}`, false)!;
  expect(w.title).toBe(`${"a".repeat(196)}...`);
  expect(w.body).toContain("\u{1F600}");
});
