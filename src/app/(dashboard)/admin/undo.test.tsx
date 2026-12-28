// @vitest-environment jsdom
/**
 * (What cannot be taken back asks first: asks-first.test.tsx.)
 * Single admin actions that are reversed in one step do not ask first: they
 * happen on the tap and offer Undo (owner principle 8, 19 Dec).
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/haptics", () => ({ haptic: () => undefined }));

const forms = vi.hoisted(() => ({
  setFormOpen: vi.fn(async () => ({ error: null })),
  removeForm: vi.fn(async () => ({ error: null, outcome: "archived", responses: 3 })),
  duplicateForm: vi.fn(async () => ({ error: null, id: "f2" })),
}));
vi.mock("./forms/actions", () => forms);

const cohorts = vi.hoisted(() => ({
  removeFromCohort: vi.fn(async () => ({ error: null, was: { addedAt: "2026-11-01T10:00:00Z", addedBy: "a1" } })),
  restoreToCohort: vi.fn(async () => ({ error: null })),
  addPeopleFromPaste: vi.fn(),
  createCohort: vi.fn(),
  reopenDetails: vi.fn(),
  sendLoginLink: vi.fn(),
  setCohortLessons: vi.fn(),
  setPersonCohorts: vi.fn(),
  setPersonLesson: vi.fn(),
  setPersonLessons: vi.fn(),
  setPersonScope: vi.fn(),
  updateCohort: vi.fn(),
}));
vi.mock("@/app/(dashboard)/admin/cohorts/actions", () => cohorts);

const admins = vi.hoisted(() => ({
  setAdminRole: vi.fn(async () => ({ error: null })),
  removeAdmin: vi.fn(async () => ({ error: null })),
  addAdmin: vi.fn(),
  resendAdminInvite: vi.fn(),
}));
vi.mock("./management/actions", () => admins);

import { FormRowActions } from "./forms/form-row-actions";
import { AdminsV2 } from "./management/admins-v2";
import { WallReportsList } from "./wall-reports/wall-reports-list";
import { MemberActions } from "@/components/admin/cohorts-ui";

type Undo = { action: { label: string; onClick: () => void } };
const lastUndo = (fn: { mock: { calls: unknown[][] } }) => {
  const call = fn.mock.calls.at(-1) as [string, Undo];
  expect(call[1].action.label).toBe("Undo");
  return call;
};

let ask: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.clearAllMocks();
  ask = vi.spyOn(window, "confirm");
});
afterEach(() => {
  expect(ask).not.toHaveBeenCalled();
  ask.mockRestore();
  vi.unstubAllGlobals();
});

describe("Wall reports: Resolve, then Undo", () => {
  it("resolves on the tap and Undo opens the report again", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<WallReportsList v2 reports={[{ id: "r1", content: "Rude reply", reason: "Unkind", createdAt: "2026-12-01T10:00:00Z" }]} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Resolve/ }));
    });
    expect(screen.queryByText("Rude reply")).toBeNull();
    const [line, opts] = lastUndo(toastMock.success);
    expect(line).toBe("Report resolved.");
    await act(async () => opts.action.onClick());
    expect(JSON.parse((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body as string)).toEqual({ reportId: "r1", status: "open" });
    expect(screen.getByText("Rude reply")).toBeTruthy();
  });
});

describe("Forms: no dialog before closing a form with answers", () => {
  it("Delete on a form with answers closes it at once, says so, and Undo opens it again", async () => {
    render(<FormRowActions id="f1" title="Feedback" active responses={3} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    });
    expect(forms.removeForm).toHaveBeenCalledWith("f1", true);
    expect(screen.queryByRole("dialog")).toBeNull();
    const [line, opts] = lastUndo(toastMock.success);
    expect(line).toMatch(/has answers, so it was closed, not deleted/);
    await act(async () => opts.action.onClick());
    await waitFor(() => expect(forms.setFormOpen).toHaveBeenCalledWith("f1", true));
  });

  it("an answer that came in during Delete: says closed, not deleted, and stays on the page", async () => {
    forms.removeForm.mockResolvedValueOnce({ error: null, outcome: "needs_confirm", responses: 1 } as never);
    render(<FormRowActions id="f1" title="Feedback" active responses={0} afterDelete="/admin/forms" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    });
    // Without answers it would be gone for good, so it asks.
    expect(forms.removeForm).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog").textContent).toMatch(/Feedback/);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Delete form" }));
    });
    const [line] = lastUndo(toastMock.success);
    expect(line).toMatch(/closed, not deleted/);
    expect(toastMock.success).not.toHaveBeenCalledWith("Form deleted");
  });

  it("Close form offers Undo", async () => {
    render(<FormRowActions id="f1" title="Feedback" active responses={0} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Close form" }));
    });
    await waitFor(() => expect(forms.setFormOpen).toHaveBeenCalledWith("f1", false));
    const [, opts] = lastUndo(toastMock.success);
    await act(async () => opts.action.onClick());
    await waitFor(() => expect(forms.setFormOpen).toHaveBeenLastCalledWith("f1", true));
  });
});

describe("Cohort member: remove, then Undo", () => {
  it("removes without asking and Undo puts back the same membership", async () => {
    render(<MemberActions cohortId="c1" userId="u1" email="asha@x.in" setUp />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Remove asha@x.in from this batch" }));
    });
    expect(cohorts.removeFromCohort).toHaveBeenCalledWith("c1", "u1");
    expect(screen.getByText("Removed from this batch")).toBeTruthy();
    const [, opts] = lastUndo(toastMock.success);
    await act(async () => opts.action.onClick());
    expect(cohorts.restoreToCohort).toHaveBeenCalledWith("c1", "u1", { addedAt: "2026-11-01T10:00:00Z", addedBy: "a1" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Remove asha@x.in from this batch" })).toBeTruthy());
  });
});

describe("Admins: read only needs no question, full access still asks", () => {
  const rows = [
    { id: "me", email: "owner@x.in", role: "admin" as const, status: "active" },
    { id: "a2", email: "staff@x.in", role: "admin" as const, status: "active" },
    { id: "a3", email: "new@x.in", role: "view_admin" as const, status: "active" },
  ];
  it("making someone View Admin saves at once with Undo", async () => {
    render(<AdminsV2 admins={rows} me={{ id: "me", email: "owner@x.in" }} />);
    await act(async () => {
      fireEvent.change(screen.getAllByRole("combobox", { name: "Role for staff@x.in" })[0], { target: { value: "view_admin" } });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(admins.setAdminRole).toHaveBeenCalledWith("a2", "view_admin");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    });
    expect(admins.setAdminRole).toHaveBeenLastCalledWith("a2", "admin");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });
  it("making someone Super Admin asks first", async () => {
    render(<AdminsV2 admins={rows} me={{ id: "me", email: "owner@x.in" }} />);
    fireEvent.change(screen.getAllByRole("combobox", { name: "Role for new@x.in" })[0], { target: { value: "admin" } });
    expect(admins.setAdminRole).not.toHaveBeenCalled();
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });
});
