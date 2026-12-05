import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { Linking } from "react-native";

import { ApiFailure } from "@/api/errors";
import { configureOnline, markOffline, markOnline, netStore } from "@/api/online";
import { Button, ComingSoon, Loaded, OfflineLine } from "@/ds";
import { render } from "./utils";

afterEach(() => {
  markOnline();
});

describe("offline line", () => {
  it("shows while offline and greys out actions that need the server", async () => {
    const press = jest.fn();
    await render(
      <>
        <OfflineLine />
        <Button label="Post" needsServer onPress={press} />
      </>,
    );
    expect(screen.queryByTestId("offline-line")).toBeNull();
    await act(async () => markOffline());
    expect(netStore.get().offline).toBe(true);
    expect(screen.getByText("Offline, showing saved")).toBeTruthy();
    // Pressed while greyed: it checks the connection at once. Still no internet: nothing is sent.
    configureOnline({ probe: async () => Promise.reject(new ApiFailure("network", "No internet.")), onBack: () => undefined });
    await fireEvent.press(screen.getByRole("button", { name: "Post" }));
    await act(async () => undefined);
    expect(press).not.toHaveBeenCalled();
    expect(netStore.get().offline).toBe(true);
    await act(async () => markOnline());
    expect(screen.queryByTestId("offline-line")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Post" }));
    expect(press).toHaveBeenCalledTimes(1);
  });

  it("a press on a greyed button goes through at once when the connection is back", async () => {
    const press = jest.fn();
    const probe = jest.fn(async () => ({}));
    await render(<Button label="Send" needsServer onPress={press} />);
    await act(async () => markOffline());
    configureOnline({ probe, onBack: () => undefined });
    await fireEvent.press(screen.getByRole("button", { name: "Send" }));
    await act(async () => undefined);
    expect(probe).toHaveBeenCalledTimes(1);
    expect(netStore.get().offline).toBe(false);
    expect(press).toHaveBeenCalledTimes(1);
  });
});

describe("coming soon", () => {
  it("opens the same page on the website", async () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    await render(<ComingSoon web="/study/notes" />);
    await fireEvent.press(screen.getByText("Open on the website"));
    expect(open).toHaveBeenCalledWith(expect.stringMatching(/\/study\/notes$/));
    expect(screen.getByText("Back")).toBeTruthy();
  });

  it("Loaded turns a missing route into the coming soon state", async () => {
    const q = { data: undefined, isError: true, error: new ApiFailure("not_found", "x", 404), refetch: jest.fn(), failureCount: 1 } as never;
    await render(<Loaded q={q} soon="/journey">{() => null}</Loaded>);
    expect(screen.getByTestId("soon-web")).toBeTruthy();
  });

  it("says Still trying once a try has failed", async () => {
    const q = { data: undefined, isError: false, error: null, refetch: jest.fn(), failureCount: 1 } as never;
    await render(<Loaded q={q}>{() => null}</Loaded>);
    // The skeleton (and the line under it) shows after Loaded's 120ms wait.
    expect(await screen.findByText("Still trying...")).toBeTruthy();
  });
});
