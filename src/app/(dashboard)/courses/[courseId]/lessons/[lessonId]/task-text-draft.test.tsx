// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A written answer is never lost: what the student types is kept on the device
 * (per student, per task), comes back after a reload, survives a failed send,
 * and is removed only after a send that saved.
 */
const h = vi.hoisted(() => ({ text: vi.fn() }));
vi.mock("./actions", () => ({ submitTextAssignment: (...a: unknown[]) => h.text(...a) }));

import { TaskTextForm, taskDraftKey } from "./task-text-form";
import type { SendHooks } from "@/lib/course/task-send";

const hooks: SendHooks = { begin: vi.fn(), fail: vi.fn(), done: vi.fn() };
const stored = (viewer = "u1", task = "a1") => localStorage.getItem(`draft:${taskDraftKey(viewer, task)}`);

function Form(over: Partial<React.ComponentProps<typeof TaskTextForm>> = {}) {
  return <TaskTextForm assignmentId="a1" viewerId="u1" sentText={null} canChange minWords={null} maxWords={null} dueAt={null} hooks={hooks} {...over} />;
}

/** Mount and let the deferred restore (one timer tick) run. */
async function mount(over: Partial<React.ComponentProps<typeof TaskTextForm>> = {}) {
  const view = render(<Form {...over} />);
  await act(async () => {
    await new Promise((r) => setTimeout(r, 5));
  });
  return view;
}

beforeEach(() => {
  localStorage.clear();
  h.text.mockReset();
  vi.mocked(hooks.begin).mockReset();
  vi.mocked(hooks.fail).mockReset();
  vi.mocked(hooks.done).mockReset();
});

describe("written answer draft", () => {
  it("keeps what is typed on the device and brings it back after a reload", async () => {
    await mount();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Mood is how I feel today" } });
    expect(stored()).toBe("Mood is how I feel today");
    expect(screen.getByText("Kept on this device until you send.")).toBeInTheDocument();
    cleanup();

    await mount();
    expect(screen.getByLabelText("Your answer")).toHaveValue("Mood is how I feel today");
  });

  it("is kept apart per student and per task", async () => {
    await mount();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Mine only" } });
    cleanup();

    await mount({ viewerId: "u2" });
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    cleanup();
    await mount({ assignmentId: "a2" });
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    expect(stored()).toBe("Mine only");
  });

  it("a send that fails keeps the draft; a send that saves removes it", async () => {
    h.text.mockRejectedValueOnce(new Error("offline"));
    await mount();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Affect is what I see" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(hooks.fail).toHaveBeenCalled();
    expect(stored()).toBe("Affect is what I see");
    expect(screen.getByLabelText("Your answer")).toHaveValue("Affect is what I see");

    h.text.mockResolvedValueOnce({ error: null });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(hooks.done).toHaveBeenCalled();
    expect(stored()).toBeNull();
  });

  it("a refusal from the server keeps the draft too", async () => {
    h.text.mockResolvedValueOnce({ error: "The due time has passed." });
    await mount();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "Still here" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(stored()).toBe("Still here");
  });

  it("an unsent change to a sent answer waits behind the sent one, and Keep what I sent drops it", async () => {
    localStorage.setItem(`draft:${taskDraftKey("u1", "a1")}`, "A better second try");
    await mount({ sentText: "My first try" });
    expect(screen.getByText("My first try")).toBeInTheDocument();
    expect(screen.getByText(/You have changes you have not sent yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Carry on with your changes" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("A better second try");
    fireEvent.click(screen.getByRole("button", { name: "Keep what I sent" }));
    expect(stored()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Change answer" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("My first try");
  });

  it("sent back to do again with a saved draft: the sent answer shows first and the draft is offered", async () => {
    localStorage.setItem(`draft:${taskDraftKey("u1", "a1")}`, "A better second try");
    await mount({ sentText: "My first try", startOpen: true });
    expect(screen.queryByLabelText("Your answer")).toBeNull();
    expect(screen.getByText("My first try")).toBeInTheDocument();
    expect(screen.getByText(/You have changes you have not sent yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Carry on with your changes" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("A better second try");
    expect(stored()).toBe("A better second try");
  });

  it("sent back to do again: Start from what I sent drops the draft and opens the sent answer", async () => {
    localStorage.setItem(`draft:${taskDraftKey("u1", "a1")}`, "A better second try");
    await mount({ sentText: "My first try", startOpen: true });
    fireEvent.click(screen.getByRole("button", { name: "Start from what I sent" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("My first try");
    expect(stored()).toBeNull();
  });

  it("sent back to do again with no draft opens the box, and typing never hides it", async () => {
    await mount({ sentText: "My first try", startOpen: true });
    const area = screen.getByLabelText("Your answer");
    expect(area).toHaveValue("My first try");
    fireEvent.change(area, { target: { value: "My first try, improved" } });
    expect(screen.getByLabelText("Your answer")).toHaveValue("My first try, improved");
  });

  it("a task finished for good (accepted or rejected) removes the draft left on the device", async () => {
    localStorage.setItem(`draft:${taskDraftKey("u1", "a1")}`, "Too late now");
    await mount({ sentText: "My first try", canChange: false, final: true });
    expect(stored()).toBeNull();
    expect(screen.getByText("My first try")).toBeInTheDocument();
    expect(screen.queryByText(/You have changes/)).toBeNull();
  });

  it("a task that is only closed for now keeps the draft, unseen, and offers it again once it can be sent", async () => {
    localStorage.setItem(`draft:${taskDraftKey("u1", "a1")}`, "Half a better answer");
    // Due time passed, or sent once: cannot change now.
    await mount({ sentText: "My first try", canChange: false });
    expect(stored()).toBe("Half a better answer");
    expect(screen.getByText("My first try")).toBeInTheDocument();
    expect(screen.queryByText(/You have changes/)).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();

    // The admin extends the due time.
    await mount({ sentText: "My first try", canChange: true });
    expect(screen.getByText(/You have changes you have not sent yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Carry on with your changes" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("Half a better answer");
  });

  it("opening a sent answer without typing stores nothing", async () => {
    await mount({ sentText: "My first try" });
    fireEvent.click(screen.getByRole("button", { name: "Change answer" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue("My first try");
    expect(stored()).toBeNull();
  });
});
