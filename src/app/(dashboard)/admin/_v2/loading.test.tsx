// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AdminLoading, AdminV2Provider } from "./v2-context";
import { ListSkeleton } from "./kit";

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
});
