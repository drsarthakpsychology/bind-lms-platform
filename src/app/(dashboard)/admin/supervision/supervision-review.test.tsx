// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SupervisionReview } from "./supervision-review";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

afterEach(() => {
  vi.unstubAllGlobals();
  refresh.mockReset();
});

describe("SupervisionReview", () => {
  it("after Sign, refreshes the data in place instead of reloading the whole page", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 200 })));
    render(
      <SupervisionReview
        v2
        entries={[{ id: "e1", studentName: "Asha Rao", activity: "Case review", hours: 1, date: "2026-11-20", signoffStatus: "requested" }]}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Sign/ }));
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
