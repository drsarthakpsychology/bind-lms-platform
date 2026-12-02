// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/(dashboard)/details-actions", () => ({
  checkMyDetails: vi.fn(async () => ({ errors: { city: "Enter your city or town." } })),
  submitMyDetails: vi.fn(async () => ({})),
}));

import { DetailsGate } from "./details-gate";
import { UiV2 } from "@/components/ds/v2";

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.scrollTo = vi.fn() as never;
});

describe("DetailsGate", () => {
  it("puts the cursor on the first field to fix and says what is wrong", async () => {
    render(<UiV2 on><DetailsGate initial={{ full_name: "Ananya K" }} /></UiV2>);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Check my details/ }));
    });
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Some details need fixing."));
    const city = screen.getByLabelText("City");
    await waitFor(() => expect(document.activeElement).toBe(city));
    expect(city).toHaveAccessibleDescription("Enter your city or town.");
  });

  it("keeps Tab inside the form, which cannot be closed", () => {
    render(<UiV2 on><DetailsGate initial={{}} /></UiV2>);
    const dialog = screen.getByRole("dialog");
    const submit = screen.getByRole("button", { name: /Check my details/ });
    submit.focus();
    fireEvent.keyDown(submit, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(submit);
  });
});
