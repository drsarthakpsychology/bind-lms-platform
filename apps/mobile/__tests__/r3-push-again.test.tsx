import { act, renderHook } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";
import { AppState } from "react-native";

jest.mock("expo-device", () => ({ isDevice: true, modelName: "Test phone", osVersion: "1" }));

import { ApiFailure } from "@/api/errors";
import { api, session } from "@/auth";
import { usePushRouting } from "@/push";

const flush = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

describe("push address after sign-out and sign-in in the same run (app-3)", () => {
  it("is handed to the server again for the next sign-in", async () => {
    const ask = Notifications.getPermissionsAsync as jest.Mock;
    ask.mockClear();
    // Let the session's own start (reading the keystore) finish first.
    await flush();
    await flush();
    session.store.set({ phase: "ready" });
    await renderHook(() => usePushRouting());
    await act(flush);
    expect(ask).toHaveBeenCalledTimes(1);
    await act(async () => session.store.set({ phase: "visitor" }));
    await act(async () => session.store.set({ phase: "ready" }));
    await act(flush);
    expect(ask).toHaveBeenCalledTimes(2);
  });
});

describe("a push address the server did not get", () => {
  it("is given again when the app comes back to the front, and then not any more", async () => {
    await flush();
    await flush();
    const heard: ((s: string) => void)[] = [];
    const add = jest.spyOn(AppState, "addEventListener").mockImplementation(((_: string, fn: (s: string) => void) => (heard.push(fn), { remove: () => void heard.splice(heard.indexOf(fn), 1) })) as never);
    const front = () => act(async () => ([...heard].forEach((fn) => fn("active")), await flush()));
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true, canAskAgain: true });
    (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({ data: "ExponentPushToken[test]" });
    const put = jest.spyOn(api, "put").mockRejectedValueOnce(new ApiFailure("network", "No internet"));
    put.mockResolvedValue({} as never);
    const sent = () => put.mock.calls.filter((c) => c[0] === "/devices/current" && !!(c[1] as { pushToken?: string }).pushToken).length;

    session.store.set({ phase: "visitor" });
    const page = await renderHook(() => usePushRouting());
    await act(async () => (session.store.set({ phase: "ready" }), await flush()));
    expect(sent()).toBe(1);
    // Locked: nothing is sent for whoever holds the phone.
    await act(async () => session.store.set({ phase: "locked" }));
    await front();
    expect(sent()).toBe(1);
    await act(async () => (session.store.set({ phase: "ready" }), await flush()));
    expect(sent()).toBe(2);
    await front();
    await front();
    expect(sent()).toBe(2);
    await page.unmount();
    add.mockRestore();
    put.mockRestore();
  });
});
