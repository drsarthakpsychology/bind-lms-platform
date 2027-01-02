// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

import { OpdPlan } from "./opd";

const plan = { cohortId: "c", state: "draft", hasDraft: true, days: [], short: [], noBatch: [] } as never;

describe("the OPD draft asks in the shared sheet, never in the browser's own box", () => {
  it.each([
    ["Publish", "Publish these OPD days?", "Publish and tell them", "publish"],
    ["Throw draft away", "Throw this draft away?", "Throw it away", "discard"],
  ] as const)("%s", async (button, title, yes, call) => {
    const box = vi.spyOn(window, "confirm").mockReturnValue(true);
    const actions = { generate: vi.fn(), move: vi.fn(), publish: vi.fn(async () => ({ ok: true, data: { published: 1, notified: 0, notifyFailed: 0 } })), discard: vi.fn(async () => ({ ok: true, data: null })) };
    render(<OpdPlan plan={plan} actions={actions as never} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: button }));
    const sheet = within(screen.getByRole("dialog", { name: title }));
    expect(actions[call]).not.toHaveBeenCalled();
    fireEvent.click(sheet.getByRole("button", { name: "Cancel" }));
    expect(actions[call]).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: button }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: yes })));
    expect(actions[call]).toHaveBeenCalledTimes(1);
    expect(box).not.toHaveBeenCalled();
  });
});
