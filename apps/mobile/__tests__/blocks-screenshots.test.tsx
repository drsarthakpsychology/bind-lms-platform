import { act, render } from "@testing-library/react-native";
import * as ScreenCapture from "expo-screen-capture";
import * as React from "react";
import { Platform } from "react-native";

import { mayCapture, useScreenshotRule, useVideoCaptureBlock, VIDEO_RELEASE_MS, type CaptureState } from "@/lib/screenshots";

jest.mock("expo-screen-capture", () => ({ preventScreenCaptureAsync: jest.fn(async () => undefined), allowScreenCaptureAsync: jest.fn(async () => undefined) }));

const block = ScreenCapture.preventScreenCaptureAsync as jest.Mock;
const allow = ScreenCapture.allowScreenCaptureAsync as jest.Mock;
const admin: CaptureState = { phase: "open" as CaptureState["phase"], me: { role: "admin" }, viewingAsStudent: false, testStudent: false };

function Rule(s: CaptureState) {
  useScreenshotRule(s);
  return null;
}
function Video() {
  useVideoCaptureBlock();
  return null;
}

beforeEach(() => {
  block.mockClear();
  allow.mockClear();
});

describe("who may take screenshots", () => {
  it("only a full admin on the admin side", () => {
    expect(mayCapture(admin)).toBe(true);
    for (const role of ["student", "view_admin"] as const) expect(mayCapture({ ...admin, me: { role } as CaptureState["me"] })).toBe(false);
  });

  it("never before it is known who is signed in, nor signed out", () => {
    expect(mayCapture({ ...admin, phase: "loading" as CaptureState["phase"] })).toBe(false);
    expect(mayCapture({ ...admin, phase: "visitor" as CaptureState["phase"] })).toBe(false);
    expect(mayCapture({ ...admin, me: null })).toBe(false);
  });

  it("never while an admin looks at the student side, or the phone is the test student", () => {
    expect(mayCapture({ ...admin, viewingAsStudent: true })).toBe(false);
    expect(mayCapture({ ...admin, testStudent: true })).toBe(false);
    expect(mayCapture({ ...admin, me: { role: "admin", testMode: { as: "student" } } as unknown as CaptureState["me"] })).toBe(false);
  });

  it("switches the phone's block on and off with the account", async () => {
    expect(Platform.OS).not.toBe("web");
    const view = await render(<Rule {...admin} phase={"loading" as CaptureState["phase"]} />);
    expect(block).toHaveBeenLastCalledWith("app");
    expect(allow).not.toHaveBeenCalled();
    await view.rerender(<Rule {...admin} />);
    expect(allow).toHaveBeenLastCalledWith("app");
    block.mockClear();
    await view.rerender(<Rule {...admin} viewingAsStudent />);
    expect(block).toHaveBeenLastCalledWith("app");
  });

  it("the lecture video is blocked for an admin too, and let go a moment after it closes", async () => {
    jest.useFakeTimers();
    try {
      const view = await render(<><Rule {...admin} /><Video /></>);
      expect(block).toHaveBeenCalledWith("lecture");
      expect(allow).not.toHaveBeenCalledWith("lecture");
      await view.rerender(<Rule {...admin} />);
      expect(allow).not.toHaveBeenCalledWith("lecture");
      await act(async () => void jest.advanceTimersByTime(VIDEO_RELEASE_MS + 1));
      expect(allow).toHaveBeenCalledWith("lecture");
    } finally {
      jest.useRealTimers();
    }
  });
});
