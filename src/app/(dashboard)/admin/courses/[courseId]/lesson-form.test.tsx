// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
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
  VIDEO_ACCEPT: "video/mp4",
  UnfinishedUploads: () => null,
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

describe("When can students watch it?", () => {
  const sent = (c: HTMLElement, name: string) => new FormData(c.querySelector("form")!).get(name);
  it("starts as Coming soon; a day and time is sent as India time", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-27T12:00:00Z") });
    const { container } = render(<LessonForm courseId="c1" nextOrderIndex={1} />);
    expect(sent(container, "opens")).toBe("soon");
    expect(sent(container, "opensAt")).toBe("");
    fireEvent.click(screen.getByRole("radio", { name: "At a day and time" }));
    // Our own calendar: next month, the 2nd, then 6 pm and half past.
    const picker = within(screen.getByRole("group", { name: "Day and time it opens, India time" }));
    fireEvent.click(picker.getByRole("button", { name: "Next month" }));
    fireEvent.click(picker.getByRole("button", { name: /\b2 January/ }));
    expect(sent(container, "opensAt")).toBe("2027-01-02T13:30:00.000Z");
    fireEvent.click(within(picker.getByRole("group", { name: "Hour" })).getByRole("button", { name: "6 pm" }));
    expect(sent(container, "opens")).toBe("at");
    expect(sent(container, "opensAt")).toBe("2027-01-02T12:30:00.000Z");
    vi.useRealTimers();
  });
});
