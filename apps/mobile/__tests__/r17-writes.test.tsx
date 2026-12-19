/**
 * Round 17: after a write the screen shows the result at once. The refresh
 * runs in the background and is never waited for; a refused write puts the
 * screen back and says why.
 */
import { QueryClient } from "@tanstack/react-query";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { liveCalls } from "@/admin/live";
import { WallReportsScreen } from "@/admin/screens/queues";
import { SwitchesScreen } from "@/admin/screens/switches";
import { ApiFailure, reasonOf, retrySoon, STALL_LINE } from "@/api/errors";
import { shouldRetry, shouldRetryWrite } from "@/api/queries";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { LoadError, STALL_RETRY_MS, STALL_TRIES } from "@/ds/parts";
import { toast } from "@/ds/toast";
import { AskScreen } from "@/screens/doubts/ask";
import { render } from "./utils";

const REPORT = "wall-33333333-3333-4333-8333-333333333333";

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

beforeAll(async () => {
  await session.boot();
});
beforeEach(() => {
  mock.reset();
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
  (router.replace as jest.Mock).mockClear();
});
afterEach(() => jest.restoreAllMocks());

/** A refresh that never comes back: the worst network. */
const stallRefresh = () => jest.spyOn(QueryClient.prototype, "invalidateQueries").mockImplementation(() => new Promise<void>(() => undefined));

describe("admin: a handled wall report", () => {
  beforeEach(() => signInAs("admin@example.com"));

  it("leaves the list at once, before the server has answered", async () => {
    await render(<WallReportsScreen />);
    await screen.findByTestId(REPORT);
    let answer: () => void = () => undefined;
    jest.spyOn(liveCalls, "closeWallReport").mockImplementation(() => new Promise((r) => (answer = () => r({ closed: true }))));
    stallRefresh();
    await fireEvent.press(screen.getByTestId(`${REPORT}-close`));
    await waitFor(() => expect(screen.queryByTestId(REPORT)).toBeNull());
    // The server answers and the refresh never returns: the screen is not held by it.
    const said = jest.spyOn(toast, "show");
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalledWith("Report closed. The writing stays where it is."));
    expect(screen.queryByTestId(REPORT)).toBeNull();
  });

  it("comes back, with a plain message, when the server refuses", async () => {
    await render(<WallReportsScreen />);
    await screen.findByTestId(REPORT);
    let refuse: () => void = () => undefined;
    jest.spyOn(liveCalls, "closeWallReport").mockImplementation(() => new Promise((_r, reject) => (refuse = () => reject(new ApiFailure("forbidden", "This report was already closed by someone else.", 403)))));
    const said = jest.spyOn(toast, "show");
    await fireEvent.press(screen.getByTestId(`${REPORT}-close`));
    await waitFor(() => expect(screen.queryByTestId(REPORT)).toBeNull());
    await act(async () => refuse());
    expect(await screen.findByTestId(REPORT)).toBeTruthy();
    expect(said).toHaveBeenCalledWith("This report was already closed by someone else.");
  });
});

describe("admin: a feature switch", () => {
  beforeEach(() => signInAs("admin@example.com"));

  it("shows its new state in the list while the save is still on its way, and goes back if refused", async () => {
    await render(<SwitchesScreen />);
    // A hidden feature, opened to students (opening never asks first).
    const rows = await screen.findAllByTestId(/^feature-(?!state-|save|sheet|confirm)/);
    const row = rows.find((r) => within(r).queryByText("Hidden"))!;
    const id = String(row.props.testID);
    const shows = (label: string) => !!within(screen.getByTestId(id)).queryByText(label);
    let refuse: () => void = () => undefined;
    const set = jest.spyOn(liveCalls, "setSwitch").mockImplementation(() => new Promise((_r, reject) => (refuse = () => reject(new ApiFailure("server_error", "x", 500)))));
    await fireEvent.press(row);
    await fireEvent.press(await screen.findByTestId("feature-state-unlocked"));
    await fireEvent.press(screen.getByTestId("feature-save"));
    await waitFor(() => expect(set).toHaveBeenCalledTimes(1));
    // The save has not answered yet: the list already shows the new state.
    await waitFor(() => expect(shows("Open")).toBe(true));
    await act(async () => refuse());
    await waitFor(() => expect(shows("Hidden")).toBe(true));
  });
});

describe("asking a doubt", () => {
  it("opens the new doubt at once: the lists are read again in the background", async () => {
    await signInAs("ananya@example.com");
    await render(<AskScreen />);
    await fireEvent.changeText(screen.getByTestId("ask-title"), "Why does lithium need blood tests so often?");
    jest.spyOn(api, "post").mockResolvedValue({ id: "d-new" });
    stallRefresh();
    await waitFor(() => expect(screen.getByTestId("ask-submit")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("ask-submit"));
    const agree = screen.queryByTestId("conduct-agree");
    if (agree) await fireEvent.press(agree);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/doubt/d-new"));
  });
});

describe("a short stall on our side (server_error with details.retry)", () => {
  const stall = new ApiFailure("server_error", "The server had a problem.", 500, { retry: true });
  const plain = new ApiFailure("server_error", "The server had a problem.", 500);

  it("is asked again more times than a plain server error, and queued saves keep trying", () => {
    expect([0, 1, 2, 3, 4].map((n) => shouldRetry(n, stall))).toEqual([true, true, true, true, false]);
    expect([0, 1, 2].map((n) => shouldRetry(n, plain))).toEqual([true, true, false]);
    expect(shouldRetryWrite(7, stall)).toBe(true);
    expect(shouldRetryWrite(4, plain)).toBe(false);
    expect(retrySoon(stall)).toBe(true);
    expect(retrySoon(plain)).toBe(false);
    // 503 is not used for this; only the flag counts.
    expect(retrySoon(new ApiFailure("unavailable", "x", 503))).toBe(false);
  });

  it("shows a calm Still trying state that asks again by itself, never an error", async () => {
    jest.useFakeTimers();
    try {
      const onRetry = jest.fn();
      await render(<LoadError what="your lessons" error={stall} onRetry={onRetry} />);
      expect(screen.getByTestId("load-stall")).toBeTruthy();
      expect(screen.getByText("Still trying")).toBeTruthy();
      expect(screen.queryByTestId("load-error")).toBeNull();
      expect(screen.queryByText(/went wrong/i)).toBeNull();
      await act(async () => void (await jest.advanceTimersByTimeAsync(STALL_RETRY_MS + 10)));
      expect(onRetry).toHaveBeenCalledTimes(1);
      await fireEvent.press(screen.getByText("Try now"));
      expect(onRetry).toHaveBeenCalledTimes(2);
      // It does not ask for ever, and it does not go on saying "Still trying" when it has stopped.
      await act(async () => void (await jest.advanceTimersByTimeAsync(STALL_RETRY_MS * (STALL_TRIES + 5))));
      expect(onRetry).toHaveBeenCalledTimes(STALL_TRIES + 1);
      expect(screen.queryByTestId("load-stall")).toBeNull();
      expect(screen.queryByText("Still trying")).toBeNull();
      expect(screen.getByTestId("load-error")).toBeTruthy();
      expect(screen.getByText("Could not load your lessons")).toBeTruthy();
      expect(screen.queryByText(STALL_LINE)).toBeNull();
      await fireEvent.press(screen.getByText("Try again"));
      expect(onRetry).toHaveBeenCalledTimes(STALL_TRIES + 2);
    } finally {
      jest.useRealTimers();
    }
  });

  it("a plain server error still shows Could not load with Try again", async () => {
    await render(<LoadError what="your lessons" error={plain} onRetry={() => undefined} />);
    expect(screen.getByTestId("load-error")).toBeTruthy();
    expect(reasonOf(stall)).toBe(STALL_LINE);
  });
});
