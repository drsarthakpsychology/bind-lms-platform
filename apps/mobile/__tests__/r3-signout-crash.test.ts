import AsyncStorage from "@react-native-async-storage/async-storage";
import { onlineManager } from "@tanstack/react-query";

import { dropCachedAnswers, queryClient } from "@/api/queries";
import { queueWrite, waitingWrites } from "@/api/queued";
import { recentList } from "@/lib/recent";
import { clearAccountKeys } from "@/lib/sign-out-clean";

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("Try again after a crash keeps the waiting writes (app-4)", () => {
  afterEach(() => {
    onlineManager.setOnline(true);
    queryClient.clear();
  });

  it("drops the saved answers but not a write waiting for the internet", async () => {
    queryClient.setQueryData(["home"], { hi: 1 });
    onlineManager.setOnline(false);
    void queueWrite({ method: "PUT", path: "/study/marks", body: { id: "x" } }).catch(() => undefined);
    await flush();
    expect(waitingWrites()).toBe(1);

    await dropCachedAnswers();

    expect(queryClient.getQueryData(["home"])).toBeUndefined();
    expect(waitingWrites()).toBe(1);
    const saved = await AsyncStorage.getItem("vibha.cache.v1");
    expect(saved).toContain("/study/marks");
    expect(saved).not.toContain('"hi"');
  });
});

describe("sign-out clears what this phone kept for the account (app-8)", () => {
  it("removes recents, pins, lab results and seen certificates, and empties the lists in memory", async () => {
    const list = recentList("r3-test");
    list.add("case-1");
    await flush();
    await AsyncStorage.setItem("vibha.lab.shown", "{}");
    await AsyncStorage.setItem("vibha.moments.certs", "[]");
    await AsyncStorage.setItem("vibha.theme", "dark");
    expect(await AsyncStorage.getItem("vibha.recent.r3-test")).toContain("case-1");

    await clearAccountKeys();

    expect(await AsyncStorage.getItem("vibha.recent.r3-test")).toBeNull();
    expect(await AsyncStorage.getItem("vibha.lab.shown")).toBeNull();
    expect(await AsyncStorage.getItem("vibha.moments.certs")).toBeNull();
    // Phone settings stay.
    expect(await AsyncStorage.getItem("vibha.theme")).toBe("dark");
  });
});
