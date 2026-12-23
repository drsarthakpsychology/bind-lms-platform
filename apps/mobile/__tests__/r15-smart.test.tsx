/**
 * Round 15: Smart practice parts in the app, as on the website: the rows on
 * Exam prep, the quiz path with the daily goal, a lesson of every question
 * kind checked on the server (a miss comes back once at the end), the coach
 * with its second chance, and the revise list. An older server (404) hides
 * the rows.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { SmartItem } from "@/api/contract";
import { mock } from "@/api/mock/server";
import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { SmartPlayScreen } from "@/practise/prep/smart";
import { goalName, withRetry } from "@/practise/prep/smart-api";
import { SettingsScreen } from "@/screens/me/settings";
import { answerOf, sortState } from "@/practise/prep/smart-items";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  params.mockReturnValue({});
});

const press = async (id: string) => {
  await waitFor(() => expect(screen.getByTestId(id)).toBeTruthy(), { timeout: 4000 });
  fireEvent.press(screen.getByTestId(id));
};
const sent = (path: string) => mock.log().filter((l) => l.path.startsWith(path));

describe("smart practice rules", () => {
  it("an answer is sent only when the question is finished", () => {
    const match: SmartItem = { id: "x", kind: "match", prompt: "", left: [{ id: 0, text: "a" }, { id: 1, text: "b" }], right: [{ id: 0, text: "1" }, { id: 1, text: "2" }] };
    expect(answerOf(match, { pairs: { "0": 1 } })).toBeNull();
    expect(answerOf(match, { pairs: { "0": 1, "1": 0 } })).toEqual({ kind: "match", pairs: { "0": 1, "1": 0 } });
    const order: SmartItem = { id: "o", kind: "order", prompt: "", steps: [{ id: 0, text: "a" }, { id: 1, text: "b" }] };
    expect(answerOf(order, { order: [1] })).toBeNull();
    expect(answerOf({ id: "t", kind: "tf", statement: "" }, { value: false })).toEqual({ kind: "tf", value: false });
  });
  it("a missed question comes back once", () => {
    const a = { id: "a" };
    const b = { id: "b" };
    const once = withRetry([a, b], a, []);
    expect(once.queue.map((x) => x.id)).toEqual(["a", "b", "a"]);
    expect(withRetry(once.queue, a, once.retried).queue).toHaveLength(3);
  });
  it("after the check a sorting line shows the right group and the wrong pick", () => {
    expect([0, 1].map((k) => sortState(1, undefined, k))).toEqual(["idle", "on"]);
    expect([0, 1].map((k) => sortState(1, 0, k))).toEqual(["right", "wrong"]);
    expect([0, 1].map((k) => sortState(1, 1, k))).toEqual(["dim", "right"]);
  });
});

describe("a lesson's quiz", () => {

  it("plays every kind of question, brings a miss back, and pays at the end", async () => {
    params.mockReturnValue({ lesson: "signs-1" });
    await render(<SmartPlayScreen />);
    // Pick one: wrong on purpose (comes back at the end).
    await press("smart-option-0");
    await press("smart-check");
    await waitFor(() => expect(screen.getByText("Not quite")).toBeTruthy(), { timeout: 4000 });
    // "See it again" closes the sheet: the answer and the clinic line stay under the question.
    await press("smart-why");
    await waitFor(() => expect(screen.getByTestId("smart-feedback")).toBeTruthy(), { timeout: 4000 });
    expect(screen.getAllByText(/Anhedonia/).length).toBeGreaterThan(0);
    await press("smart-next");
    // True or false.
    await press("smart-tf-true");
    await press("smart-check");
    await press("smart-next");
    // Match.
    await press("smart-left-0");
    await press("smart-right-1");
    await press("smart-left-1");
    await press("smart-right-0");
    await press("smart-check");
    await press("smart-next");
    // Order.
    await press("smart-step-1");
    await press("smart-step-2");
    await press("smart-step-0");
    await press("smart-check");
    await press("smart-next");
    // Sort.
    await press("smart-sort-0-0");
    await press("smart-sort-1-1");
    await press("smart-check");
    await press("smart-next");
    // The missed one again.
    await waitFor(() => expect(screen.getByText("One more go at this")).toBeTruthy(), { timeout: 4000 });
    await press("smart-option-1");
    await press("smart-check");
    await press("smart-next");
    await waitFor(() => expect(screen.getByTestId("smart-payout")).toBeTruthy(), { timeout: 4000 });
    const checks = sent("/prep/smart/play/signs-1/check");
    expect(checks).toHaveLength(6);
    // Every check carries the run; the server, not the phone, knows which check was the first.
    expect(checks.every((c) => (c.body as { run: string }).run === "mock-run-signs-1")).toBe(true);
    expect(JSON.stringify(checks.map((c) => c.body))).not.toMatch(/"retry"/);
    const fin = sent("/prep/smart/play/signs-1/finish")[0]!.body as { run: string; receipts: string[] };
    expect(fin.run).toBe("mock-run-signs-1");
    expect(fin.receipts).toHaveLength(6);
    // Nothing the phone sent carries a score.
    expect(JSON.stringify(fin)).not.toMatch(/"(score|xp|stars)"/);
  });
});

describe("a round the server will not count", () => {
  it("says so in a plain line and stays on the screen (no crash, no payout)", async () => {
    const real = api.post.bind(api);
    const spy = jest.spyOn(api, "post").mockImplementation(((path: string, body?: unknown, opts?: never) => (path.endsWith("/finish") ? Promise.reject(new ApiFailure("bad_request", "That round can't be counted. Start it again.", 400)) : real(path, body, opts))) as typeof api.post);
    try {
      params.mockReturnValue({ lesson: "signs-1" });
      await render(<SmartPlayScreen />);
      const steps: string[][] = [["smart-option-1"], ["smart-tf-true"], ["smart-left-0", "smart-right-1", "smart-left-1", "smart-right-0"], ["smart-step-1", "smart-step-2", "smart-step-0"], ["smart-sort-0-0", "smart-sort-1-1"]];
      for (const taps of steps) {
        for (const t of taps) await press(t);
        await press("smart-check");
        await press("smart-next");
      }
      await waitFor(() => expect(screen.getByText("That round can't be counted. Start it again.")).toBeTruthy(), { timeout: 4000 });
      expect(screen.queryByTestId("smart-payout")).toBeNull();
      expect(screen.getByTestId("smart-play")).toBeTruthy();
    } finally {
      spy.mockRestore();
    }
  });
});

describe("the daily goal", () => {
  it("lives in Settings and is saved on the server", async () => {
    expect(goalName(40)).toBe("Regular, 40 points");
    await render(<SettingsScreen />);
    await waitFor(() => expect(screen.getByTestId("pref-goal")).toBeTruthy(), { timeout: 4000 });
    fireEvent.press(screen.getByText("Serious, 60 points"));
    await waitFor(() => expect(sent("/prep/smart/quizzes").some((l) => l.method === "PUT")).toBe(true));
  });
});
