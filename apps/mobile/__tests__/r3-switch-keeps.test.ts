import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import "@/lib/sign-out-clean";
import "@/push";

const flush = () => new Promise((r) => setTimeout(r, 0));

async function signedInAdmin() {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
}

describe("test mode switch is not a sign-out (verifier block)", () => {
  beforeEach(() => mock.reset());

  it("entering and leaving test mode keeps the admin's pins and study reminder; a real sign-out clears them", async () => {
    const cancel = Notifications.cancelAllScheduledNotificationsAsync as jest.Mock;
    await signedInAdmin();
    await AsyncStorage.setItem("vibha.recent.pin.notes", JSON.stringify(["n1"]));
    await AsyncStorage.setItem("vibha.lab.shown", "{}");
    cancel.mockClear();

    await api.put("/test-mode", { on: true });
    await session.openTestStudent();
    expect(session.isTestStudent()).toBe(true);
    await session.backToAdmin();
    await flush();

    expect(await AsyncStorage.getItem("vibha.recent.pin.notes")).toContain("n1");
    expect(await AsyncStorage.getItem("vibha.lab.shown")).toBe("{}");
    expect(cancel).not.toHaveBeenCalled();

    await session.signOut();
    await flush();
    await flush();

    expect(await AsyncStorage.getItem("vibha.recent.pin.notes")).toBeNull();
    expect(await AsyncStorage.getItem("vibha.lab.shown")).toBeNull();
    expect(cancel).toHaveBeenCalled();
  });
});
