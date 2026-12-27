// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { VideoViewer } from "./video-viewer";

beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: false })));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const draw = () => render(<VideoViewer signedUrl="/api/media/materials/m1" title="Interview" watermarkLabel="asha@example.com" />);

it("the moving name is inside the frame that fills the screen, and the browser's own buttons are off", () => {
  draw();
  const frame = screen.getByTestId("video-file") as HTMLElement & { requestFullscreen: () => Promise<void> };
  const video = screen.getByLabelText("Interview") as HTMLVideoElement;
  expect(frame.contains(screen.getByTestId("plms-watermark"))).toBe(true);
  expect(screen.getByTestId("plms-watermark").textContent).toBe("asha@example.com");
  expect(video.controls).toBe(false);
  frame.requestFullscreen = vi.fn(async () => undefined);
  fireEvent.click(screen.getByRole("button", { name: "Full screen" }));
  expect(frame.requestFullscreen).toHaveBeenCalled();
});

it("an iPhone gets the frame over the page, with the name on it", () => {
  draw();
  fireEvent.click(screen.getByRole("button", { name: "Full screen" }));
  expect(screen.getByTestId("video-file").className).toContain("is-pseudo-fullscreen");
  fireEvent.click(screen.getByRole("button", { name: "Leave full screen" }));
  expect(screen.getByTestId("video-file").className).not.toContain("is-pseudo-fullscreen");
});
