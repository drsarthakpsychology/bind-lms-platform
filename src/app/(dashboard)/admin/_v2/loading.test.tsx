// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AdminLoading, AdminV2Provider } from "./v2-context";
import { ListSkeleton } from "./kit";
import { AdminShape, BlockShape, TableShape, TabsShape } from "./loading-shapes";
import ClinicLeaveLoading from "../clinic/leave/loading";
import StudentLoading from "../students/[id]/loading";
import TodayLoading from "../loading";
import SubmissionsLoading from "../submissions/loading";

describe("admin loading (new design)", () => {
  it("is calm: still shapes, no endless pulse, busy for screen readers, list rows in place", () => {
    const { container } = render(
      <AdminV2Provider value>
        <AdminLoading old={<p>old</p>} rows={5} />
      </AdminV2Provider>,
    );
    expect(container.innerHTML).not.toMatch(/animate-pulse/);
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(container.querySelectorAll(".border-b")).toHaveLength(5);
  });

  it("the old design keeps its own screen", () => {
    render(
      <AdminV2Provider value={false}>
        <AdminLoading old={<p>old</p>} />
      </AdminV2Provider>,
    );
    expect(screen.getByText("old")).toBeInTheDocument();
  });

  it("ListSkeleton rows do not pulse", () => {
    const { container } = render(<ListSkeleton rows={3} />);
    expect(container.innerHTML).not.toMatch(/animate-pulse/);
  });

  it("an area passes its own shape: the real title, tabs and table, still busy, no pulse", () => {
    const { container } = render(
      <AdminV2Provider value>
        <AdminLoading
          shape={
            <AdminShape title="Leave" lead>
              <TabsShape labels={["Waiting", "All"]} />
              <BlockShape title="Today">
                <TableShape columns={3} rows={4} />
              </BlockShape>
            </AdminShape>
          }
        />
      </AdminV2Provider>,
    );
    expect(container.innerHTML).not.toMatch(/animate-pulse/);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(container.querySelector("[data-admin-shape]")).not.toBeNull();
    expect(container.textContent).toContain("Leave");
    expect(container.textContent).toContain("Waiting");
    expect(container.textContent).toContain("Today");
  });

  it("area loading files render their own shape in the new design and a plain one in the old", () => {
    const { container, unmount } = render(
      <AdminV2Provider value>
        <ClinicLeaveLoading />
        <StudentLoading />
      </AdminV2Provider>,
    );
    expect(container.querySelectorAll("[data-admin-shape]")).toHaveLength(2);
    expect(container.textContent).toContain("Not approved");
    expect(container.textContent).toContain("Access & login");
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
    unmount();
    const old = render(
      <AdminV2Provider value={false}>
        <ClinicLeaveLoading />
      </AdminV2Provider>,
    );
    expect(old.container.querySelector("[data-admin-shape]")).toBeNull();
    expect(old.container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it("Today and Submissions load in their own shape, with their real headings and no pulse", () => {
    const { container } = render(
      <AdminV2Provider value>
        <TodayLoading />
        <SubmissionsLoading />
      </AdminV2Provider>,
    );
    expect(container.querySelectorAll("[data-admin-shape]")).toHaveLength(2);
    expect(container.innerHTML).not.toMatch(/animate-pulse/);
    for (const words of ["Today", "Needs a look", "On VIBHA now", "Cohorts", "Submissions", "To check", "Graded"]) expect(container.textContent).toContain(words);
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
  });
});
