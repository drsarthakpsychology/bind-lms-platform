// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
const actions = vi.hoisted(() => ({
  prepareVideoUpload: vi.fn(),
  attachVideoToLesson: vi.fn(),
  createLessonWithVideo: vi.fn(),
  setLessonStatus: vi.fn(),
  startVideoUpload: vi.fn(),
  signVideoUploadParts: vi.fn(),
  listVideoUploadParts: vi.fn(),
  finishVideoUpload: vi.fn(),
  cancelVideoUpload: vi.fn(),
}));
vi.mock("./actions", () => actions);

import { UploadProgress, VideoUpload } from "./video-upload";
import { visibilityLine } from "./lesson-form";

describe("UploadProgress", () => {
  it("shows percent, bytes and a Cancel button while uploading", () => {
    const onCancel = vi.fn();
    render(<UploadProgress state={{ phase: "uploading", fileName: "a.mp4", loaded: 300 * 1024 * 1024, total: 600 * 1024 * 1024 }} onCancel={onCancel} onRetry={vi.fn()} />);
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText(/300 MB of 600 MB uploaded/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel upload" }));
    expect(onCancel).toHaveBeenCalled();
  });
  it("shows the error with Try again", () => {
    const onRetry = vi.fn();
    render(<UploadProgress state={{ phase: "error", fileName: "a.mp4", error: "The internet connection dropped.", loaded: 0, total: 10 }} onCancel={vi.fn()} onRetry={onRetry} errorSuffix="The old video is still in place." />);
    expect(screen.getByRole("alert")).toHaveTextContent("The internet connection dropped. The old video is still in place.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("Replace video asks first", () => {
  it("does not upload until Replace video is confirmed", async () => {
    actions.prepareVideoUpload.mockReset();
    actions.startVideoUpload.mockReset();
    const { container } = render(<VideoUpload lessonId="l1" courseId="c1" hasVideo />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "new.mp4", { type: "video/mp4" })] } });
    expect(await screen.findByText("Replace this lesson's video?")).toBeInTheDocument();
    expect(actions.prepareVideoUpload).not.toHaveBeenCalled();
    expect(actions.startVideoUpload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Keep the old video" }));
    expect(actions.prepareVideoUpload).not.toHaveBeenCalled();
    expect(actions.startVideoUpload).not.toHaveBeenCalled();
  });
});

describe("visibilityLine", () => {
  it("is plain and honest for every status", () => {
    expect(visibilityLine("unlocked")).toBe("Students can watch it now.");
    expect(visibilityLine("live")).toMatch(/cannot watch it yet/);
    expect(visibilityLine("hidden")).toMatch(/cannot see it/);
    expect(visibilityLine(null)).toMatch(/Check/);
    for (const s of ["unlocked", "live", "hidden", null] as const) expect(visibilityLine(s)).not.toMatch(/[–—]/);
  });
});
