import { act, renderHook } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";

jest.mock("expo-device", () => ({ isDevice: true, modelName: "Test phone", osVersion: "1" }));

import { session } from "@/auth";
import { usePushRouting } from "@/push";

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("push address after sign-out and sign-in in the same run (app-3)", () => {
  it("is handed to the server again for the next sign-in", async () => {
    const ask = Notifications.getPermissionsAsync as jest.Mock;
    ask.mockClear();
    // Let the session's own start (reading the keystore) finish first.
    await flush();
    await flush();
    session.store.set({ phase: "ready" });
    renderHook(() => usePushRouting());
    await act(flush);
    expect(ask).toHaveBeenCalledTimes(1);
    await act(async () => session.store.set({ phase: "visitor" }));
    await act(async () => session.store.set({ phase: "ready" }));
    await act(flush);
    expect(ask).toHaveBeenCalledTimes(2);
  });
});
