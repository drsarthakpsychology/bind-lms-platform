import { screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { LeaveScreen } from "@/clinic/screens/leave";
import { render } from "./utils";

/** A batch marked ended: the student keeps their history, but new asks are closed with one plain line. */

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

describe("Leave screen in an ended batch", () => {
  beforeAll(async () => {
    await session.boot();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => {
    mock.reset();
    cohortStore.set({ id: null });
  });
  afterEach(() => jest.restoreAllMocks());

  it("a running batch still shows Ask for leave", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("ask-what-leave")).toBeTruthy());
    expect(screen.queryByTestId("leave-batch-ended")).toBeNull();
  });

  it("an ended batch shows the line instead of the ask buttons, and keeps My requests", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
      const r = await (real as (p: string, ...a: unknown[]) => Promise<unknown>)(path, ...rest);
      return path === "/me" ? { ...(r as object), batchEnded: true } : r;
    }) as typeof api.get);
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-batch-ended")).toBeTruthy());
    expect(screen.queryByTestId("ask-what-leave")).toBeNull();
    expect(screen.queryByTestId("ask-what-early")).toBeNull();
    expect(screen.getByText("What I asked for")).toBeTruthy();
  });
});
