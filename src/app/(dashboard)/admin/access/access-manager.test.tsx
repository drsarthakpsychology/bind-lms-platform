// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ scope: vi.fn(), feature: vi.fn(), reset: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./actions", () => ({ setScopeFor: h.scope, setFeatureFor: h.feature, resetFor: h.reset }));

import { AccessManager } from "./access-manager";

const row = { id: "u1", email: "asha@example.com", name: "Asha", scope: "lectures_only" as const, locked: false, cohortIds: [], off: [] };
const show = () => render(<AccessManager v2 rows={[row]} cohorts={[]} features={[{ key: "lab", label: "Lab", group: "Sections" }]} resets={[{ key: "study", label: "Study" }]} initialQuery="" initialCohort="" />);

describe("access bar", () => {
  beforeEach(() => {
    for (const f of [h.scope, h.feature, h.reset]) f.mockReset().mockResolvedValue({ error: null, done: 1 });
  });

  it("shows no buttons until someone is ticked, then one job at a time", async () => {
    show();
    expect(screen.queryByLabelText("What to change")).toBeNull();
    fireEvent.click(screen.getByLabelText("Tick asha@example.com"));
    expect(screen.queryByLabelText("Section")).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Everything" })));
    expect(h.scope).toHaveBeenCalledWith(["u1"], "full");
    expect(screen.getByRole("status")).toHaveTextContent("1 can now open everything.");
    fireEvent.change(screen.getByLabelText("What to change"), { target: { value: "section" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Turn off" })));
    expect(h.feature).toHaveBeenCalledWith(["u1"], "lab", true);
  });

  it("starting again asks first, and Cancel stops it", async () => {
    show();
    fireEvent.click(screen.getByLabelText("Tick asha@example.com"));
    fireEvent.change(screen.getByLabelText("What to change"), { target: { value: "reset" } });
    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    expect(h.reset).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Yes, start again for 1" })));
    expect(h.reset).toHaveBeenCalledWith(["u1"], "study");
  });
});
