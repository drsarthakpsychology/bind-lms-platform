// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const submitFiles = vi.fn();
const prepare = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./actions", () => ({ prepareSubmissionUpload: (...a: unknown[]) => prepare(...a), submitWithFiles: (...a: unknown[]) => submitFiles(...a) }));

import { SubmissionForm } from "./submission-form";

const submitted = {
  status: "submitted" as const,
  submittedAt: "2026-11-10T10:00:00Z",
  isLate: false,
  note: "My MSE write-up",
  files: [{ id: "f1", originalName: "mse.pdf", storagePath: "x/mse.pdf" }],
};

const show = () => render(<SubmissionForm viewerId="u1" assignmentId="a1" dueAt={null} allowLate maxFiles={3} maxFileMb={25} existing={submitted} />);
const note = () => screen.getByLabelText(/Add a note/);
const pick = (c: HTMLElement, name: string) => fireEvent.change(c.querySelector('input[type="file"]')!, { target: { files: [new File(["x"], name, { type: "application/pdf" })] } });

beforeEach(() => {
  localStorage.clear();
  submitFiles.mockReset();
  prepare.mockReset();
});

describe("SubmissionForm, changing sent work", () => {
  it("opens with the sent note and files, and takes nothing back", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Change what you sent" }));
    expect(note()).toHaveValue("My MSE write-up");
    expect(screen.getByRole("button", { name: "mse.pdf" })).toBeInTheDocument();
    expect(screen.getByText("What you sent stays handed in until you send your changes.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send changes" })).toBeDisabled();
    expect(submitFiles).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Remove mse.pdf" }));
    // No file left: nothing to send.
    expect(screen.getByRole("button", { name: "Send changes" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Keep what I sent" }));
    expect(screen.getByText("My MSE write-up")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "mse.pdf" })).toBeInTheDocument();
  });

  it("sends a changed note with the files that stay", async () => {
    submitFiles.mockResolvedValueOnce({ error: null });
    show();
    fireEvent.click(screen.getByRole("button", { name: "Change what you sent" }));
    fireEvent.change(note(), { target: { value: "Better" } });
    fireEvent.click(screen.getByRole("button", { name: "Send changes" }));
    expect(await screen.findByRole("button", { name: "Change what you sent" })).toBeInTheDocument();
    expect(submitFiles).toHaveBeenCalledWith("a1", "Better", [], { keep: ["f1"] });
  });

  it("a refused change keeps the picked file and the note on the screen", async () => {
    prepare.mockResolvedValueOnce({ ok: false, error: "The due time has passed." });
    const { container } = show();
    fireEvent.click(screen.getByRole("button", { name: "Change what you sent" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove mse.pdf" }));
    pick(container, "new.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Send changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The due time has passed.");
    expect(screen.getByText("new.pdf")).toBeInTheDocument();
    expect(note()).toHaveValue("My MSE write-up");
  });
});

describe("SubmissionForm, signed out while writing", () => {
  it("says so plainly and keeps the typed note and the picked file", async () => {
    prepare.mockResolvedValueOnce({ ok: false, error: "You were signed out. Copy your answer, then sign in again." });
    const { container } = render(<SubmissionForm viewerId="u1" assignmentId="a1" dueAt={null} allowLate maxFiles={3} maxFileMb={25} existing={null} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "answer.pdf", { type: "application/pdf" })] } });
    fireEvent.change(screen.getByLabelText(/Add a note/), { target: { value: "My long answer" } });
    fireEvent.click(screen.getByRole("button", { name: /Submit assignment/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("You were signed out. Copy your answer");
    expect(screen.getByLabelText(/Add a note/)).toHaveValue("My long answer");
    expect(screen.getByText("answer.pdf")).toBeInTheDocument();
    expect(submitFiles).not.toHaveBeenCalled();
  });
});
