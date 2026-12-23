// @vitest-environment jsdom
import { localDate } from "@/lib/clinic/time";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const params = { value: new URLSearchParams() };
const add = vi.fn(async () => ({ error: null, rows: [{ email: "a@b.co", outcome: "created", mailed: true }], invalid: [], unmatched: [{ name: "Nobody Here", email: null, reason: "not-found" }] }));
const preview = vi.fn(async () => ({ error: null, rows: [{ email: "a@b.co", outcome: "new" }], unmatched: [{ name: "Nobody Here", email: null, reason: "not-found" }], emailCount: 1 }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/admin/students",
  useSearchParams: () => params.value,
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("@/app/(dashboard)/admin/cohorts/actions", () => ({
  addPeopleFromPaste: (...a: unknown[]) => add(...(a as [])),
  createCohort: vi.fn(),
  previewPeopleFromPaste: (...a: unknown[]) => preview(...(a as [])),
  reopenDetails: vi.fn(),
  removeFromCohort: vi.fn(),
  sendLoginLink: vi.fn(),
  setCohortLessons: vi.fn(),
  setPersonCohorts: vi.fn(),
  setPersonLesson: vi.fn(),
  setPersonLessons: vi.fn(),
  setPersonScope: vi.fn(),
  updateCohort: vi.fn(),
}));

import { AddPeoplePanel, openAddPeople } from "./add-people-panel";

const cohorts = [
  { id: "c1", name: "Cohort 1" },
  { id: "c2", name: "Cohort 2" },
];

describe("AddPeoplePanel", () => {
  beforeEach(() => {
    add.mockClear();
    preview.mockClear();
  });

  it("opens from anywhere with the page's cohort preselected, reviews several people, then adds on confirm", async () => {
    render(<AddPeoplePanel cohorts={cohorts} canWrite />);
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => openAddPeople("c1"));
    expect(await screen.findByRole("dialog", { name: /Add people/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Cohort")).toHaveValue("c1");
    expect(screen.getByLabelText("Send login email now")).toBeChecked();
    fireEvent.change(screen.getByLabelText("Names or emails"), { target: { value: "a@b.co\nNobody Here" } });
    fireEvent.click(screen.getByRole("button", { name: "Review 2 people" }));
    await waitFor(() => expect(preview).toHaveBeenCalledWith("c1", "a@b.co\nNobody Here", { sendEmail: true }));
    // The review lists the resolved email before anything is written.
    expect(await screen.findByText("New account")).toBeInTheDocument();
    expect(add).not.toHaveBeenCalled();
    // Off while the check is still finishing.
    await waitFor(() => expect(screen.getByRole("button", { name: "Add 1 person" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
    await waitFor(() => expect(add).toHaveBeenCalledWith("c1", "a@b.co\nNobody Here", { sendEmail: true, scope: "full", joinsOn: localDate(Date.now()), opd: true }));
    expect(await screen.findByText(/no one on VIBHA has this name/)).toBeInTheDocument();
  });

  it("adds a single person straight away, no review step", async () => {
    render(<AddPeoplePanel cohorts={cohorts} canWrite />);
    act(() => openAddPeople("c1"));
    await screen.findByRole("dialog", { name: /Add people/ });
    fireEvent.change(screen.getByLabelText("Names or emails"), { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
    await waitFor(() => expect(add).toHaveBeenCalledWith("c1", "a@b.co", { sendEmail: true, scope: "full", joinsOn: localDate(Date.now()), opd: true }));
    expect(preview).not.toHaveBeenCalled();
  });

  it("never picks a batch by itself when there is more than one", async () => {
    params.value = new URLSearchParams("add=people");
    render(<AddPeoplePanel cohorts={cohorts} canWrite />);
    await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText("Names or emails"), { target: { value: "a@b.co" } });
    expect(screen.getByLabelText("Cohort")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Add 1 person" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Cohort"), { target: { value: "c2" } });
    expect(screen.getByRole("button", { name: "Add 1 person" })).toBeEnabled();
    params.value = new URLSearchParams();
  });

  it("opens from the palette link (?add=people)", async () => {
    params.value = new URLSearchParams("add=people&addCohort=c2");
    render(<AddPeoplePanel cohorts={cohorts} canWrite />);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Cohort")).toHaveValue("c2");
    params.value = new URLSearchParams();
  });

  it("tells a view-only admin they can't add", async () => {
    params.value = new URLSearchParams("add=people");
    render(<AddPeoplePanel cohorts={cohorts} canWrite={false} />);
    expect(await screen.findByText("Only the Super Admin can add people.")).toBeInTheDocument();
    params.value = new URLSearchParams();
  });
});
