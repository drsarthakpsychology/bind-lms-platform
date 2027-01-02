// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BUILT_IN_TASK_DEFAULT, KIND_LOCKED, setupFromDefault } from "@/lib/course/task-default";

const h = vi.hoisted(() => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./assignment-actions", () => ({ loadLessonTask: h.load, saveLessonTask: h.save, deleteAssignment: vi.fn(async () => ({ error: null })) }));
vi.mock("@/components/mobile/mobile-bottom-sheet", () => ({ MobileBottomSheet: () => null }));

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

import { AssignmentEditor } from "./assignment-editor";

const fresh = () => setupFromDefault(BUILT_IN_TASK_DEFAULT);
const row = { id: "a1", title: "Reflect", instructions: "x", due_at: null, allow_late: true, is_published: true, max_files: 3, max_file_mb: 25, accepted_formats: ["pdf"], submissionCount: 2 };

beforeEach(() => {
  h.load.mockReset();
  h.save.mockReset();
  h.save.mockResolvedValue({ error: null });
});

describe("lecture page task card", () => {
  it("no task yet: set one up from the default (LinkedIn post), never a file task", async () => {
    h.load.mockResolvedValue({ error: null, exists: false, live: false, hasHandIns: false, needsDbStep: false, setup: { ...fresh(), on: false } });
    render(<AssignmentEditor courseId="c1" lessonId="l1" assignment={null} />);
    fireEvent.click(await screen.findByRole("button", { name: "Set up a task" }));
    fireEvent.click(screen.getByRole("radio", { name: /LinkedIn post/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save task" }));
    await vi.waitFor(() => expect(h.save).toHaveBeenCalled());
    const [, , title, setup] = h.save.mock.calls[0];
    expect(title).toBe("");
    expect(setup).toMatchObject({ on: true, kind: "linkedin", dueHours: 72 });
  });

  it("an existing task shows its kind and live state; the kind is locked once work was sent", async () => {
    h.load.mockResolvedValue({ error: null, exists: true, live: true, hasHandIns: true, needsDbStep: false, setup: { ...fresh(), kind: "text", dueMoved: true, dueAt: "2026-12-17T04:30:00.000Z" } });
    render(<AssignmentEditor courseId="c1" lessonId="l1" assignment={row} />);
    expect(await screen.findByText("Task live: Written reflection")).toBeInTheDocument();
    expect(screen.getByText("Due Thu 17 Dec, 10 am India time")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit task" }));
    expect(screen.getByText(KIND_LOCKED)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /^Quiz/ })).toBeDisabled();
  });

  it("a refused read (not a Super Admin) shows the reason and no controls", async () => {
    h.load.mockResolvedValue({ error: "Not authorized." });
    render(<AssignmentEditor courseId="c1" lessonId="l1" assignment={row} />);
    expect(await screen.findByText("Not authorized.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Edit task|Set up a task/ })).toBeNull();
  });

  it("changed by someone else: the editor opens again with what was typed, and their other changes", async () => {
    const at = { error: null, exists: true, live: true, hasHandIns: false, needsDbStep: false };
    h.load.mockResolvedValue({ ...at, rev: "r1", setup: { ...fresh(), kind: "text", instructions: "Old" } });
    h.save.mockResolvedValueOnce({ error: "x", changed: true, now: { ...at, rev: "r2", setup: { ...fresh(), kind: "text", instructions: "Old", guidelines: "Theirs" } } });
    render(<AssignmentEditor courseId="c1" lessonId="l1" assignment={row} />);
    fireEvent.click(await screen.findByRole("button", { name: "Edit task" }));
    fireEvent.change(screen.getByLabelText("Instructions"), { target: { value: "Mine" } });
    fireEvent.click(screen.getByRole("button", { name: "Save task" }));
    expect(await screen.findByText(/^Changed by someone else just now/)).toBeInTheDocument();
    expect(h.save.mock.calls[0][4]).toBe("r1");
    fireEvent.click(screen.getByRole("button", { name: "Save task" }));
    await vi.waitFor(() => expect(h.save).toHaveBeenCalledTimes(2));
    expect(h.save.mock.calls[1][3]).toMatchObject({ instructions: "Mine", guidelines: "Theirs" });
    expect(h.save.mock.calls[1][4]).toBe("r2");
  });
});
