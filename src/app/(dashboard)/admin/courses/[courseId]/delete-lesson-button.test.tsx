// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The warning before a lecture is deleted says how many students watched it, and that this record goes too. */
const h = vi.hoisted(() => ({ watchers: vi.fn(), del: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./actions", () => ({ lessonWatchers: h.watchers, deleteLesson: h.del }));
import { DeleteLessonDialog } from "./delete-lesson-button";

const onClose = vi.fn();
const open = async () => act(async () => void render(<DeleteLessonDialog lessonId="l1" courseId="c1" title="Memory" onClose={onClose} />));
const press = async (name: string) => act(async () => fireEvent.click(screen.getByRole("button", { name })));
beforeEach(() => {
  onClose.mockReset();
  h.watchers.mockReset().mockResolvedValue(12);
  h.del.mockReset().mockResolvedValue({ error: null });
});
afterEach(cleanup);

describe("Delete this lecture?", () => {
  it("names the number before Delete, and sends it with the yes", async () => {
    await open();
    expect(screen.getByText("12 students have watched it. The record that they watched it is deleted too.")).toBeTruthy();
    await press("Delete lecture");
    expect(h.del).toHaveBeenCalledWith("l1", "c1", 12);
    expect(onClose).toHaveBeenCalled();
  });
  it("Delete waits for the count", async () => {
    h.watchers.mockReturnValue(new Promise(() => undefined));
    await open();
    expect((screen.getByRole("button", { name: "Delete lecture" }) as HTMLButtonElement).disabled).toBe(true);
  });
  it("one more watched it meanwhile: shows the new number and asks again", async () => {
    h.del.mockResolvedValueOnce({ error: "x", watched: 13 });
    await open();
    await press("Delete lecture");
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText(/^13 students have watched it/)).toBeTruthy();
    await press("Delete lecture");
    expect(h.del).toHaveBeenLastCalledWith("l1", "c1", 13);
  });
  it("no count, no delete: Try again counts once more", async () => {
    h.watchers.mockResolvedValueOnce(null);
    await open();
    expect(screen.queryByRole("button", { name: "Delete lecture" })).toBeNull();
    await press("Try again");
    expect(screen.getByRole("button", { name: "Delete lecture" })).toBeTruthy();
  });
});
