// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push, replace: push, refresh }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const actions = vi.hoisted(() => ({
  acceptSubmission: vi.fn(async () => ({ error: null as string | null })),
  askRedo: vi.fn(async () => ({ error: null as string | null })),
  rejectSubmission: vi.fn(async () => ({ error: null as string | null })),
  getSubmissionFileUrl: vi.fn(async () => ({ url: "https://files.test/a.pdf", error: null })),
  getSubmissionAudioUrl: vi.fn(async () => ({ url: null, error: null })),
}));
vi.mock("./actions", () => actions);

import { ReviewOne } from "./review-one";
import { inStatus } from "./review-words";

const base = { id: "s1", viewerId: "a1", status: "pending_review" as const, text: "My reflection.", linkUrl: null, note: null, audioPath: null, files: [], score: null, feedback: null, redoCount: 0, canWrite: true, prevHref: null, nextHref: "/admin/submissions/review/s2?status=pending", nextWaitingHref: "/admin/submissions/review/s3?status=pending", position: 1, total: 9, left: "9 to check" };
const note = () => screen.getByRole("textbox", { name: /Note for the student/ }) as HTMLTextAreaElement;

/** The stored draft is read just after the page is ready. */
const ready = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

beforeEach(() => {
  window.localStorage.clear();
  for (const f of [push, refresh, ...Object.values(actions)]) f.mockClear();
});

describe("checking one hand-in on a full page", () => {
  it("the note and marks are still there after leaving, not in another hand-in or a second try, and gone once saved", async () => {
    const marks = () => screen.getByRole("spinbutton", { name: "Marks" });
    const first = render(<ReviewOne {...base} />);
    await ready();
    fireEvent.change(note(), { target: { value: "Clear and honest." } });
    fireEvent.change(marks(), { target: { value: "8" } });
    first.unmount();
    for (const other of [{ id: "s2" }, { redoCount: 1 }]) {
      const o = render(<ReviewOne {...base} {...other} />);
      await ready();
      expect(note()).toHaveValue("");
      o.unmount();
    }
    render(<ReviewOne {...base} />);
    await ready();
    expect(note()).toHaveValue("Clear and honest.");
    expect(marks()).toHaveValue(8);
    actions.acceptSubmission.mockResolvedValueOnce({ error: "No internet." });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Accept and next" })));
    expect(window.localStorage.length).toBe(2);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Accept and next" })));
    expect(window.localStorage.length).toBe(0);
  });

  it("Accept and next saves marks and the note, then opens the next one still waiting", async () => {
    render(<ReviewOne {...base} />);
    fireEvent.change(note(), { target: { value: "Clear and honest." } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Marks" }), { target: { value: "8" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Accept and next" })));
    expect(actions.acceptSubmission).toHaveBeenCalledWith("s1", { marks: "8", feedback: "Clear and honest." });
    expect(push).toHaveBeenCalledWith("/admin/submissions/review/s3?status=pending");
  });

  it("a note saved elsewhere shows, and the unsent note and marks are offered", async () => {
    const first = render(<ReviewOne {...base} />);
    await ready();
    fireEvent.change(note(), { target: { value: "My unsent note." } });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Marks" }), { target: { value: "8" } });
    first.unmount();
    render(<ReviewOne {...base} feedback="Saved on the phone." score={5} />);
    await ready();
    expect(note()).toHaveValue("Saved on the phone.");
    expect(screen.getByRole("spinbutton", { name: "Marks" })).toHaveValue(5);
    expect(screen.getByRole("region", { name: "Your unsent words" })).toHaveTextContent("My unsent note.Marks: 8");
    fireEvent.click(screen.getByRole("button", { name: "Use these words" }));
    expect(note()).toHaveValue("My unsent note.");
    expect(screen.getByRole("spinbutton", { name: "Marks" })).toHaveValue(8);
  });

  it("Send back without a note sends nothing and says what to write", async () => {
    render(<ReviewOne {...base} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send back" })));
    expect(actions.askRedo).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Write what to change first. The student sees this note.");
    fireEvent.click(screen.getByRole("button", { name: "This post is not about this lecture." }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send back" })));
    expect(actions.askRedo).toHaveBeenCalledWith("s1", "This post is not about this lecture.");
  });

  it("Not accepted closes the task, so it alone asks once inside the bar", async () => {
    render(<ReviewOne {...base} />);
    fireEvent.change(note(), { target: { value: "Copied from another student." } });
    fireEvent.pointerDown(screen.getByRole("button", { name: "More answers" }), { button: 0, ctrlKey: false, pointerType: "mouse" });
    await act(async () => fireEvent.click(screen.getByRole("menuitem", { name: /Not accepted/ })));
    expect(actions.rejectSubmission).not.toHaveBeenCalled();
    expect(screen.getByText("The student is told and cannot send it again, unless you open it again.")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Yes, not accepted" })));
    expect(actions.rejectSubmission).toHaveBeenCalledWith("s1", "Copied from another student.");
  });

  it("a save that fails puts the hand-in back to To check and says why", async () => {
    actions.acceptSubmission.mockResolvedValueOnce({ error: "This changed since you opened it. Reload the page." });
    render(<ReviewOne {...base} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Accept and next" })));
    expect(screen.getByText("To check")).toBeInTheDocument();
    expect(screen.getByRole("alert").textContent).toBe("Not saved. This changed since you opened it. Reload the page.");
    expect(push).not.toHaveBeenCalled();
  });

  it("files open by themselves; a View Admin reads and moves but cannot decide", async () => {
    await act(async () => {
      render(<ReviewOne {...base} canWrite={false} files={[{ id: "f1", name: "case.pdf", path: "u/case.pdf", format: "pdf" }]} />);
    });
    expect(screen.getByTitle("case.pdf")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Accept|Send back|More answers/ })).toBeNull();
    expect(screen.getByText("View only. A Super Admin checks work.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Next/ }).getAttribute("href")).toBe("/admin/submissions/review/s2?status=pending");
  });

  it("status filters match the Submissions list", () => {
    expect(inStatus("pending_review", "pending")).toBe(true);
    expect(inStatus("approved", "graded")).toBe(true);
    expect(inStatus("approved", "pending")).toBe(false);
    expect(inStatus("rejected", undefined)).toBe(true);
  });
});
