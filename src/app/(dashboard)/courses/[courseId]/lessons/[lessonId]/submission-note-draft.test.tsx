// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** The note beside a file hand-in is kept on the device (per student, per task) and comes back after a reload. */
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./actions", () => ({ prepareSubmissionUpload: vi.fn(), submitWithFiles: vi.fn(), unsubmitAssignment: vi.fn() }));

import { SubmissionForm } from "./submission-form";

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));
const mount = async (viewerId = "u1", assignmentId = "a1") => {
  render(<SubmissionForm viewerId={viewerId} assignmentId={assignmentId} dueAt={null} allowLate maxFiles={3} maxFileMb={25} existing={null} />);
  await settle();
  return screen.getByLabelText(/Add a note for your instructor/);
};

beforeEach(() => localStorage.clear());

describe("hand-in note draft", () => {
  it("keeps the note per student and per task, and brings it back", async () => {
    fireEvent.change(await mount(), { target: { value: "Page 2 is the formulation" } });
    expect(localStorage.getItem("draft:task-note:u1:a1")).toBe("Page 2 is the formulation");
    cleanup();
    expect(await mount()).toHaveValue("Page 2 is the formulation");
    cleanup();
    expect(await mount("u2")).toHaveValue("");
    cleanup();
    expect(await mount("u1", "a2")).toHaveValue("");
  });
});
