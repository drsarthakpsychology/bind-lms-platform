import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Camera } from "expo-camera";
import * as Notifications from "expo-notifications";
import { router, useSegments } from "expo-router";
import * as React from "react";
import { AppState, Linking } from "react-native";

import type { Me } from "@/api/contract";
import { api } from "@/auth";
import { CodeScanner, scannerCopy } from "@/clinic/scanner";
import { stateLabel, stateOf } from "@/lib/permissions";
import { FirstRun } from "@/screens/auth/first-run";
import { askForNotices, mayAskAgain, NoticeAsk } from "@/screens/notice-ask";
import { markTourSeen, resetTourForTests, TOUR_TABS } from "@/screens/auth/tour";
import { outsideLectures } from "@/screens/auth/scope";
import { PermissionsSection, rowAction } from "@/screens/me/permissions";
import { render } from "./utils";

jest.mock("expo-device", () => ({ isDevice: true }));

const cam = Camera as unknown as { getCameraPermissionsAsync: jest.Mock; requestCameraPermissionsAsync: jest.Mock };
const notif = Notifications as unknown as { getPermissionsAsync: jest.Mock; requestPermissionsAsync: jest.Mock };
const NEVER = { granted: false, canAskAgain: true, status: "undetermined" };
const NO_ONCE = { granted: false, canAskAgain: true, status: "denied" };
const NO_FOR_GOOD = { granted: false, canAskAgain: false, status: "denied" };
const YES = { granted: true, canAskAgain: true, status: "granted" };

const student = { role: "student", access: { lecturesOnly: false } } as unknown as Me;
const admin = { role: "admin", access: { lecturesOnly: false } } as unknown as Me;

let openSettings: jest.SpyInstance;
let put: jest.SpyInstance;
beforeEach(async () => {
  openSettings = jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
  // The push address and the notification choice go to the server: answered here, no network.
  put = jest.spyOn(api, "put").mockResolvedValue({} as never);
  // mockReset: no queued one-time answers carry over from the test before.
  for (const m of [cam.getCameraPermissionsAsync, cam.requestCameraPermissionsAsync, notif.getPermissionsAsync, notif.requestPermissionsAsync]) m.mockReset();
  cam.getCameraPermissionsAsync.mockResolvedValue(YES);
  cam.requestCameraPermissionsAsync.mockResolvedValue(YES);
  notif.getPermissionsAsync.mockResolvedValue(NEVER);
  notif.requestPermissionsAsync.mockResolvedValue(YES);
  await AsyncStorage.clear();
  // The tab tour comes before the permission steps; most tests here start after it.
  resetTourForTests();
  markTourSeen();
});
afterEach(() => {
  openSettings.mockRestore();
  put.mockRestore();
  jest.clearAllMocks();
});

describe("permission states", () => {
  it("reads the phone's answer as never asked, said no, said no for good, allowed", () => {
    expect(stateOf(null)).toBe("unknown");
    expect(stateOf(NEVER)).toBe("ask");
    expect(stateOf(NO_ONCE)).toBe("retry");
    expect(stateOf(NO_FOR_GOOD)).toBe("blocked");
    expect(stateOf(YES)).toBe("granted");
    expect(stateLabel("granted")).toBe("On");
    expect(stateLabel("blocked")).toBe("Off");
  });

  it("the scanner has words and a button for every state", () => {
    expect(scannerCopy("granted", false)).toBeNull();
    expect(scannerCopy("ask", false)?.action).toBe("allow");
    expect(scannerCopy("retry", false)?.action).toBe("allow");
    expect(scannerCopy("blocked", false)?.action).toBe("settings");
    expect(scannerCopy("granted", true)?.action).toBe("retry");
    for (const s of ["ask", "retry", "blocked", "unavailable"] as const) expect(scannerCopy(s, false)?.body).toMatch(/type the code/i);
  });

  it("Settings rows: ask when it can, the phone's settings when it cannot", () => {
    expect(rowAction("ask")).toBe("ask");
    expect(rowAction("retry")).toBe("ask");
    expect(rowAction("blocked")).toBe("settings");
    expect(rowAction("granted")).toBe("settings");
    expect(rowAction("unavailable")).toBeNull();
  });
});

describe("the scanner", () => {
  const scanner = () => render(<CodeScanner onRead={jest.fn()} paused={false} size={300} />);

  it("allowed: shows the camera", async () => {
    await scanner();
    expect(await screen.findByTestId("camera-view")).toBeTruthy();
  });

  it("never asked: Allow camera shows the phone's question, then the camera", async () => {
    cam.getCameraPermissionsAsync.mockResolvedValueOnce(NEVER).mockResolvedValueOnce(NEVER);
    await scanner();
    await fireEvent.press(await screen.findByTestId("scanner-allow"));
    await waitFor(() => expect(cam.requestCameraPermissionsAsync).toHaveBeenCalled());
    expect(await screen.findByTestId("camera-view")).toBeTruthy();
  });

  it("said no once: asks again", async () => {
    cam.getCameraPermissionsAsync.mockResolvedValue(NO_ONCE);
    cam.requestCameraPermissionsAsync.mockResolvedValue(NO_ONCE);
    await scanner();
    expect(await screen.findByTestId("scanner-retry")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("scanner-allow"));
    await waitFor(() => expect(cam.requestCameraPermissionsAsync).toHaveBeenCalled());
    expect(await screen.findByTestId("scanner-retry")).toBeTruthy();
  });

  it("said no for good: Open settings, and the camera appears when the student comes back with it on", async () => {
    cam.getCameraPermissionsAsync.mockResolvedValue(NO_FOR_GOOD);
    const listeners: ((s: string) => void)[] = [];
    const add = jest.spyOn(AppState, "addEventListener").mockImplementation((_e, fn) => {
      listeners.push(fn as (s: string) => void);
      return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
    });
    await scanner();
    await fireEvent.press(await screen.findByTestId("scanner-settings"));
    expect(openSettings).toHaveBeenCalled();
    expect(cam.requestCameraPermissionsAsync).not.toHaveBeenCalled();
    cam.getCameraPermissionsAsync.mockResolvedValue(YES);
    await act(async () => listeners.forEach((l) => l("active")));
    expect(await screen.findByTestId("camera-view")).toBeTruthy();
    add.mockRestore();
  });
});

describe("the first-run tab tour", () => {
  const fresh = async () => {
    await AsyncStorage.clear();
    resetTourForTests();
  };

  it("students see it once, and no permission is asked for at the door: hello, five tabs, Start", async () => {
    await fresh();
    const view = await render(<FirstRun active me={{ ...student, name: "Ananya Mehta" } as Me} />);
    expect(await screen.findByTestId("tab-tour")).toBeTruthy();
    expect(screen.getByText("Hello, Ananya")).toBeTruthy();
    expect(screen.getByTestId("jyo")).toBeTruthy();
    for (const t of TOUR_TABS) {
      await fireEvent.press(screen.getByTestId("tour-next"));
      expect(screen.getByTestId(`tour-page-${t.id}`)).toBeTruthy();
      expect(screen.getByText(t.name)).toBeTruthy();
    }
    // The last page has no Skip, and Start closes the tour.
    expect(screen.queryByTestId("tour-skip")).toBeNull();
    await fireEvent.press(screen.getByTestId("tour-next"));
    await waitFor(() => expect(screen.queryByTestId("tab-tour")).toBeNull());
    expect(notif.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(cam.requestCameraPermissionsAsync).not.toHaveBeenCalled();
    await view.unmount();

    // Next time (even after a restart): never again.
    resetTourForTests();
      await render(<FirstRun active me={student} />);
    await act(async () => undefined);
    expect(screen.queryByTestId("tab-tour")).toBeNull();
  });

  it("can be skipped from the first page, and a tab in the small bar jumps to its page", async () => {
    await fresh();
    await render(<FirstRun active me={student} />);
    await fireEvent.press(await screen.findByTestId("tour-tab-clinic"));
    expect(screen.getByTestId("tour-page-clinic")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("tour-skip"));
    await waitFor(() => expect(screen.queryByTestId("tab-tour")).toBeNull());
  });

  it("is not shown to admins or before the app is open", async () => {
    await fresh();
    const v = await render(<FirstRun active={false} me={student} />);
    await act(async () => undefined);
    expect(screen.queryByTestId("tab-tour")).toBeNull();
    await v.unmount();
    await render(<FirstRun active me={admin} />);
    await act(async () => undefined);
    expect(screen.queryByTestId("tab-tour")).toBeNull();
  });
});

describe("lectures-only accounts", () => {
  it("are stopped only on the parts outside their lectures", () => {
    expect(outsideLectures("(lecture)", "study")).toBe(true);
    expect(outsideLectures("(lecture)", "clinic")).toBe(true);
    expect(outsideLectures("(lecture)", "(lecture)")).toBe(false);
    expect(outsideLectures("(lecture)", "lecture")).toBe(false);
    expect(outsideLectures("(lecture)", "settings")).toBe(false);
    expect(outsideLectures("(student)", "study")).toBe(false);
    expect(outsideLectures("(lecture)", undefined)).toBe(false);
  });

  it("see a plain page with a way back to their lectures", async () => {
    (useSegments as jest.Mock).mockReturnValue(["study", "m02"]);
    try {
      await render(<FirstRun active me={{ role: "student", scope: "lectures_only", access: { lecturesOnly: true } } as unknown as Me} />);
      expect(await screen.findByTestId("lectures-only")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("lectures-only-back"));
      expect(router.replace).toHaveBeenCalledWith("/lo/lectures");
    } finally {
      (useSegments as jest.Mock).mockReturnValue([]);
    }
  });
});

describe("notices, after something useful", () => {
  let appState: jest.SpyInstance;
  beforeEach(() => {
    appState = jest.spyOn(AppState, "addEventListener").mockImplementation(() => ({ remove: jest.fn() }) as unknown as ReturnType<typeof AppState.addEventListener>);
  });
  afterEach(() => appState.mockRestore());
  it("asked at that moment with the reason first; Continue shows the phone's question", async () => {
    await render(<NoticeAsk active />);
    expect(screen.queryByTestId("ask-notifications")).toBeNull();
    const next = jest.fn();
    await act(async () => void (await askForNotices(next)));
    await fireEvent.press(await screen.findByTestId("ask-notifications-go"));
    await waitFor(() => expect(notif.requestPermissionsAsync).toHaveBeenCalled());
    await waitFor(() => expect(next).toHaveBeenCalledTimes(1));
  });

  it("Not now asks the phone nothing, carries on, and is not repeated the next time", async () => {
    await render(<NoticeAsk active />);
    const next = jest.fn();
    await act(async () => void (await askForNotices(next)));
    await fireEvent.press(await screen.findByTestId("ask-notifications-no"));
    expect(next).toHaveBeenCalledTimes(1);
    expect(notif.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(await askForNotices(next)).toBe(false);
  });

  it("once more after two weeks, then never", () => {
    const day = 24 * 3600_000;
    expect(mayAskAgain(null, 0)).toBe(true);
    expect(mayAskAgain("1:0", 13 * day)).toBe(false);
    expect(mayAskAgain("1:0", 15 * day)).toBe(true);
    expect(mayAskAgain("2:0", 90 * day)).toBe(false);
  });

  it("nothing to ask when it is on, or off for good", async () => {
    for (const s of [YES, NO_FOR_GOOD]) {
      notif.getPermissionsAsync.mockResolvedValue(s);
      expect(await askForNotices()).toBe(false);
    }
  });
});

describe("Settings > Permissions", () => {
  // The test setup's AppState answers addEventListener with nothing; the rows unsubscribe on unmount (why these were once skipped).
  let appState: jest.SpyInstance;
  beforeEach(() => {
    appState = jest.spyOn(AppState, "addEventListener").mockImplementation(() => ({ remove: jest.fn() }) as unknown as ReturnType<typeof AppState.addEventListener>);
  });
  afterEach(() => appState.mockRestore());
  it("shows each permission's state and opens the phone's settings when it is off for good", async () => {
    notif.getPermissionsAsync.mockResolvedValue(NO_FOR_GOOD);
    await render(<PermissionsSection />);
    await waitFor(() => expect(screen.getByLabelText(/Notifications: Off/)).toBeTruthy());
    expect(screen.getByLabelText(/Camera: On/)).toBeTruthy();
    expect(await screen.findByLabelText(/Microphone: On/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("perm-row-notifications"));
    expect(openSettings).toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("perm-open-settings"));
    expect(openSettings).toHaveBeenCalledTimes(2);
  });

  it("a permission never asked is asked for from its row", async () => {
    await render(<PermissionsSection />);
    await waitFor(() => expect(screen.getByLabelText(/Notifications: Not asked yet/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId("perm-row-notifications"));
    await waitFor(() => expect(notif.requestPermissionsAsync).toHaveBeenCalled());
  });
});
