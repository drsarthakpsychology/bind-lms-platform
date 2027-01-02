// @vitest-environment jsdom
import { filterChoices } from "@/components/filters/testing";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));
const toasts = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), dismiss: vi.fn() }));
vi.mock("sonner", () => ({ toast: toasts }));
const actions = vi.hoisted(() => ({
  saveLessonOrder: vi.fn(async () => ({ error: null as string | null })),
  setLessonStatus: vi.fn(async () => ({ error: null })),
  setAssignmentPublished: vi.fn(async () => ({ error: null })),
  updateLesson: vi.fn(async () => ({ error: null })),
  deleteLesson: vi.fn(async () => ({ error: null as string | null })),
  createLessonWithVideo: vi.fn(),
  attachVideoToLesson: vi.fn(),
  prepareVideoUpload: vi.fn(),
  startVideoUpload: vi.fn(),
  signVideoUploadParts: vi.fn(),
  listVideoUploadParts: vi.fn(),
  finishVideoUpload: vi.fn(),
  cancelVideoUpload: vi.fn(),
}));
vi.mock("./actions", () => actions);
vi.mock("./assignment-actions", () => ({ loadLessonTask: vi.fn(async () => ({ error: "Not authorized." })) }));
vi.mock("../../cohorts/actions", () => ({ setCohortLessons: vi.fn(async () => ({ error: null })) }));

import { LECTURE_CHIPS, LectureList, type EditorLecture } from "./lecture-list";

const lec = (id: string, title: string, week: number, order: number, o: Partial<EditorLecture> = {}): EditorLecture => ({ id, title, description: "", week, order, status: "unlocked", video: "ready", task: null, needsTask: false, sharedWith: ["c1"], ...o });
const course = [lec("a", "Interviewing", 1, 1), lec("b", "Mental status", 1, 2), lec("c", "Risk", 2, 3, { status: "hidden", video: "none" }), lec("d", "Formulation", 2, 4, { sharedWith: [], needsTask: true })];
const cohorts = [{ id: "c1", name: "Cohort 1", status: "running" }, { id: "c2", name: "Cohort 2", status: "running" }];

const titles = () => [...document.querySelectorAll("li[data-lecture]")].map((li) => li.getAttribute("data-lecture"));
const weekOf = (id: string) => document.querySelector(`li[data-lecture="${id}"]`)!.closest("section")!.getAttribute("aria-label");
const handle = (title: string) => screen.getByRole("button", { name: new RegExp(`^Move ${title}\\.`) });

class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= RO;

beforeEach(() => {
  window.history.replaceState(null, "", "/admin/courses/k");
  for (const f of [...Object.values(actions), refresh, toasts.success]) (f as ReturnType<typeof vi.fn>).mockClear();
});
afterEach(() => vi.useRealTimers());

describe("LectureList (course editor)", () => {
  it("groups lectures by week and says what students can see", () => {
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    expect(titles()).toEqual(["a", "b", "c", "d"]);
    expect(weekOf("c")).toBe("Week 2");
    expect(screen.getAllByText("No video").length).toBe(1);
    expect(screen.getAllByText("Task to set up").length).toBe(1);
    expect(screen.getByText("Not shared, no batch can see it")).toBeInTheDocument();
  });

  it("the arrow keys move a lecture at once, across weeks, and ONE save follows however many steps", async () => {
    vi.useFakeTimers();
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Risk"), { key: "ArrowUp" });
    expect(titles()).toEqual(["a", "b", "c", "d"]);
    expect(weekOf("c")).toBe("Week 1");
    fireEvent.keyDown(handle("Risk"), { key: "ArrowUp" });
    fireEvent.keyDown(handle("Risk"), { key: "ArrowUp" });
    expect(titles()).toEqual(["c", "a", "b", "d"]);
    expect(actions.saveLessonOrder).not.toHaveBeenCalled();
    await act(async () => vi.advanceTimersByTime(700));
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    expect(actions.saveLessonOrder).toHaveBeenCalledWith("k", [
      { id: "c", week: 1, order: 1 },
      { id: "a", week: 1, order: 2 },
      { id: "b", week: 1, order: 3 },
    ]);
    expect(refresh).toHaveBeenCalled();
    expect(screen.getByText("Risk moved to week 1, place 1 of 3.")).toBeInTheDocument();
  });

  it("says Moved only when the order is saved, and offers Undo with it", async () => {
    vi.useFakeTimers();
    let finish!: (v: { error: string | null }) => void;
    actions.saveLessonOrder.mockImplementationOnce(() => new Promise((r) => (finish = r)));
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowUp" });
    expect(titles()).toEqual(["b", "a", "c", "d"]);
    await act(async () => vi.advanceTimersByTime(700));
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    expect(toasts.success).not.toHaveBeenCalled();
    await act(async () => {
      finish({ error: null });
      await flushAll();
    });
    expect(toasts.success).toHaveBeenCalledWith("Moved to week 1, place 1 of 2.", expect.objectContaining({ action: expect.objectContaining({ label: "Undo" }) }));
  });

  const undoLast = () => (toasts.success.mock.calls.at(-1)![1] as { action: { onClick: () => void } }).action.onClick();
  const flushAll = async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  };

  it("a move back while the save is running is saved right after it, never two saves at once", async () => {
    vi.useFakeTimers();
    let finish!: (v: { error: string | null }) => void;
    actions.saveLessonOrder.mockImplementationOnce(() => new Promise((r) => (finish = r)));
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowUp" });
    await act(async () => vi.advanceTimersByTime(700));
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowDown" });
    await act(async () => vi.advanceTimersByTime(700));
    // The first save is still running: nothing more is sent yet.
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    expect(refresh).not.toHaveBeenCalled();
    await act(async () => {
      finish({ error: null });
      await flushAll();
    });
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(2);
    expect(actions.saveLessonOrder).toHaveBeenLastCalledWith("k", [
      { id: "a", week: 1, order: 1 },
      { id: "b", week: 1, order: 2 },
    ]);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(titles()).toEqual(["a", "b", "c", "d"]);
  });

  it("Undo after the save but before the refresh lands is still saved", async () => {
    vi.useFakeTimers();
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowUp" });
    await act(async () => {
      vi.advanceTimersByTime(700);
      await flushAll();
    });
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    // The refresh has not brought new rows: the lectures prop still holds the old order.
    act(() => undoLast());
    expect(titles()).toEqual(["a", "b", "c", "d"]);
    await act(async () => {
      vi.advanceTimersByTime(700);
      await flushAll();
    });
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(2);
    expect(actions.saveLessonOrder).toHaveBeenLastCalledWith("k", [
      { id: "a", week: 1, order: 1 },
      { id: "b", week: 1, order: 2 },
    ]);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it("two quick moves, the second one back: one save, of the order on screen", async () => {
    vi.useFakeTimers();
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowUp" });
    fireEvent.keyDown(handle("Risk"), { key: "ArrowUp" });
    expect(titles()).toEqual(["b", "a", "c", "d"]);
    expect(weekOf("c")).toBe("Week 1");
    fireEvent.keyDown(handle("Risk"), { key: "ArrowDown" });
    expect(weekOf("c")).toBe("Week 2");
    expect(titles()).toEqual(["b", "a", "c", "d"]);
    await act(async () => {
      vi.advanceTimersByTime(700);
      await flushAll();
    });
    expect(actions.saveLessonOrder).toHaveBeenCalledTimes(1);
    expect(actions.saveLessonOrder).toHaveBeenCalledWith("k", [
      { id: "b", week: 1, order: 1 },
      { id: "a", week: 1, order: 2 },
    ]);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("a save that fails goes back to the saved order and says what to do", async () => {
    vi.useFakeTimers();
    actions.saveLessonOrder.mockResolvedValueOnce({ error: "Check your internet and try again." });
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.keyDown(handle("Mental status"), { key: "ArrowUp" });
    await act(async () => {
      vi.advanceTimersByTime(700);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(titles()).toEqual(["a", "b", "c", "d"]);
    expect(screen.getByRole("alert").textContent).toBe("The new order was not saved. Check your internet and try again.");
    expect(toasts.success).not.toHaveBeenCalled();
  });

  it("narrows by search, by what needs a look, and by cohort", () => {
    vi.useFakeTimers();
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a lecture" }), { target: { value: "ris" } });
    act(() => vi.advanceTimersByTime(50));
    expect(titles()).toEqual(["c"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(filterChoices("Show")).toEqual(["All 4", "Hidden 1", "Coming soon 0", "No video 1", "Task to set up 1"]);
    fireEvent.change(screen.getByRole("combobox", { name: "Show lectures for" }), { target: { value: "none" } });
    expect(titles()).toEqual(["d"]);
    expect(window.location.search).toBe("?cohort=none");
    expect(LECTURE_CHIPS.find((c) => c.id === "task")!.test!(lec("x", "x", 1, 1, { needsTask: true, task: { published: false, kindLabel: "Quiz" } }))).toBe(false);
  });

  it("Edit opens the lecture's editor under its row; the title, week and notes can be saved even when the task did not open", async () => {
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    await act(async () => fireEvent.click(within(document.querySelector('li[data-lecture="a"]') as HTMLElement).getAllByRole("button", { name: "Edit" })[0]));
    const form = within(screen.getByRole("form", { name: "Edit Interviewing" }));
    expect(form.getByText(/Only a Super Admin can open the task\. The title, week and notes can still be saved\./)).toBeInTheDocument();
    fireEvent.change(form.getByRole("textbox", { name: "Title" }), { target: { value: "Interviewing basics" } });
    await act(async () => fireEvent.click(form.getByRole("button", { name: "Save" })));
    expect(actions.updateLesson).toHaveBeenCalledWith("a", "k", { title: "Interviewing basics", description: "", week: 1, task: null, seen: { title: "Interviewing", description: "", week: 1, taskRev: undefined } });
  });

  it("changed by someone else while the editor was open: the typed title stays, their notes come in, and the next Save starts from there", async () => {
    actions.updateLesson.mockResolvedValueOnce({ error: "x", changed: true, now: { title: "Interviewing", description: "Their notes", week: 1 } } as never);
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite />);
    await act(async () => fireEvent.click(within(document.querySelector('li[data-lecture="a"]') as HTMLElement).getAllByRole("button", { name: "Edit" })[0]));
    const form = within(screen.getByRole("form", { name: "Edit Interviewing" }));
    fireEvent.change(form.getByRole("textbox", { name: "Title" }), { target: { value: "Mine" } });
    await act(async () => fireEvent.click(form.getByRole("button", { name: "Save" })));
    expect(form.getByText(/^Changed by someone else just now/)).toBeInTheDocument();
    expect(form.getByDisplayValue("Mine")).toBeInTheDocument();
    expect(form.getByDisplayValue("Their notes")).toBeInTheDocument();
    await act(async () => fireEvent.click(form.getByRole("button", { name: "Save" })));
    expect(actions.updateLesson).toHaveBeenLastCalledWith("a", "k", expect.objectContaining({ title: "Mine", description: "Their notes", seen: expect.objectContaining({ description: "Their notes" }) }));
  });

  it("with no lectures a Super Admin lands on the new lecture form; a View Admin gets one plain line", () => {
    const { unmount } = render(<LectureList courseId="k" lectures={[]} cohorts={[]} canWrite />);
    expect(screen.getByRole("heading", { name: "New lecture" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add lecture" })).toBeDisabled();
    expect(screen.getByText(/Choose the video first/)).toBeInTheDocument();
    unmount();
    render(<LectureList courseId="k" lectures={[]} cohorts={[]} canWrite={false} />);
    expect(screen.getByText("No lectures yet.")).toBeInTheDocument();
  });

  it("a View Admin sees the lectures but no way to add, edit, move or delete", () => {
    render(<LectureList courseId="k" lectures={course} cohorts={cohorts} canWrite={false} />);
    expect(screen.getAllByText("Open").length).toBe(3);
    expect(screen.getAllByRole("link", { name: "Watch" }).length).toBe(3);
    expect(screen.queryByRole("button", { name: /^(Add|Edit|Move|More)/ })).toBeNull();
    expect(screen.queryByRole("group", { name: "Who can see this lecture" })).toBeNull();
  });
});
