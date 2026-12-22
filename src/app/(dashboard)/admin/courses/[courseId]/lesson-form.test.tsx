// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), back: vi.fn() }) }));
vi.mock("./actions", () => ({
  createLessonWithVideo: vi.fn(async () => ({ error: null, notice: null })),
  setLessonStatus: vi.fn(async () => ({})),
}));
vi.mock("./upload-client", () => ({
  useVideoUploader: () => ({
    state: { phase: "idle" },
    reset: vi.fn(),
    cancel: vi.fn(),
    retry: vi.fn(),
    start: vi.fn(),
  }),
}));
vi.mock("./video-upload", () => ({
  lectureUploadDeps: () => ({}),
  UploadProgress: () => null,
}));

// jsdom has no ResizeObserver; the task block's switch measures itself with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

import { LessonForm } from "./lesson-form";
import { BUILT_IN_TASK_DEFAULT } from "@/lib/course/task-default";
import { defaultSummary } from "./task-default-summary";

/** The hidden `task` field, parsed back to an object. */
function hiddenTask(container: HTMLElement) {
  const el = container.querySelector<HTMLInputElement>('input[name="task"]');
  return el ? (JSON.parse(el.value) as { on: boolean; kind: string; dueHours: number | null }) : null;
}

describe("LessonForm task summary", () => {
  it("hides the task builder by default and sends the course default", () => {
    const { container } = render(<LessonForm courseId="c1" nextOrderIndex={1} />);
    expect(screen.queryByRole("radiogroup", { name: "Task kind" })).toBeNull();
    expect(screen.getByRole("radio", { name: "Use course default task" })).toBeChecked();
    expect(screen.getByText(defaultSummary(BUILT_IN_TASK_DEFAULT))).toBeInTheDocument();
    expect(hiddenTask(container)).toMatchObject({ on: true, kind: "linkedin", dueHours: 72 });
  });

  it("No task turns the task off without opening the builder", () => {
    const { container } = render(<LessonForm courseId="c1" nextOrderIndex={1} />);
    fireEvent.click(screen.getByRole("radio", { name: "No task" }));
    expect(hiddenTask(container)).toMatchObject({ on: false });
    expect(screen.queryByRole("radiogroup", { name: "Task kind" })).toBeNull();
    expect(screen.getByText("Students only watch.")).toBeInTheDocument();
  });

  it("Customise task reveals the builder and keeps the same JSON contract", () => {
    const { container } = render(<LessonForm courseId="c1" nextOrderIndex={1} />);
    fireEvent.click(screen.getByRole("radio", { name: "Customise task" }));
    expect(screen.getByRole("radiogroup", { name: "Task kind" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Written reflection/ }));
    expect(hiddenTask(container)).toMatchObject({ on: true, kind: "text" });
  });

  it("switching back to the default resets the task and collapses the builder", () => {
    const { container } = render(<LessonForm courseId="c1" nextOrderIndex={1} />);
    fireEvent.click(screen.getByRole("radio", { name: "Customise task" }));
    fireEvent.click(screen.getByRole("radio", { name: /Written reflection/ }));
    fireEvent.click(screen.getByRole("radio", { name: "Use course default task" }));
    expect(hiddenTask(container)).toMatchObject({ on: true, kind: "linkedin", dueHours: 72 });
    expect(screen.queryByRole("radiogroup", { name: "Task kind" })).toBeNull();
  });
});
