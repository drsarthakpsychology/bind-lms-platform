// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QrScanner, shouldSend, SAME_CODE_GAP_MS } from "./scanner";

afterEach(() => vi.restoreAllMocks());

function fakeCamera() {
  const stopTrack = vi.fn();
  let resolve!: (s: MediaStream) => void;
  const pending = new Promise<MediaStream>((r) => (resolve = r));
  const getUserMedia = vi.fn(() => pending);
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
  const stream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
  return { stopTrack, getUserMedia, grant: () => resolve(stream) };
}

describe("QrScanner camera", () => {
  it("switches the camera off if the page closed while the browser asked for it", async () => {
    const cam = fakeCamera();
    const { unmount } = render(<QrScanner onRead={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Open camera" }));
    unmount(); // the student left during the permission prompt
    await act(async () => {
      cam.grant();
      await Promise.resolve();
    });
    expect(cam.stopTrack).toHaveBeenCalled();
  });

  it("switches it off if Close camera was pressed while the browser asked", async () => {
    const cam = fakeCamera();
    render(<QrScanner onRead={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Open camera" }));
    fireEvent.click(screen.getByRole("button", { name: "Close camera" }));
    await act(async () => {
      cam.grant();
      await Promise.resolve();
    });
    expect(cam.stopTrack).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Open camera" })).toBeInTheDocument();
  });
});

describe("shouldSend", () => {
  it("sends a new code, holds a repeat, and lets the same code through again after a pause", () => {
    expect(shouldSend(null, "A", 0)).toBe(true);
    expect(shouldSend({ raw: "A", at: 0 }, "B", 10)).toBe(true);
    expect(shouldSend({ raw: "A", at: 0 }, "A", 500)).toBe(false);
    expect(shouldSend({ raw: "A", at: 0 }, "A", SAME_CODE_GAP_MS)).toBe(true);
    expect(shouldSend({ raw: "A", at: 0 }, null, 10)).toBe(false);
  });
});
