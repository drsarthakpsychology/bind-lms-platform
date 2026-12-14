import { act, screen } from "@testing-library/react-native";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { LabHomeScreen } from "@/lab/screens";
import { Marking } from "@/practise/testing/screens";
import { render } from "./utils";

jest.setTimeout(20000);

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("Lab and Testing Lab loading", () => {
  it("the Lab opens through the shared gate: nothing for a moment, then a skeleton in the page's shape", async () => {
    jest.useFakeTimers();
    jest.spyOn(api, "get").mockReturnValue(new Promise(() => undefined));
    await render(<LabHomeScreen />);
    expect(screen.queryByTestId("lab-skeleton")).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.getByTestId("lab-skeleton")).toBeTruthy();
  });

  it("a failed Lab load says what failed and offers Try again", async () => {
    jest.spyOn(api, "get").mockRejectedValue(new ApiFailure("server_error", "The server had a problem.", 500));
    await render(<LabHomeScreen />);
    expect(await screen.findByTestId("load-error")).toBeTruthy();
    expect(screen.getByText("Could not load the Lab")).toBeTruthy();
    expect(screen.getByText("Try again")).toBeTruthy();
  });

  it("marking that takes over a second shows the calm wait with a plain line", async () => {
    jest.useFakeTimers();
    await render(<Marking on label="Reading your paragraph" />);
    expect(screen.queryByTestId("testing-marking")).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(1100);
    });
    expect(screen.getByText("Reading your paragraph")).toBeTruthy();
  });

  it("a quick check shows no wait at all", async () => {
    await render(<Marking on={false} />);
    expect(screen.queryByTestId("testing-marking")).toBeNull();
  });
});
