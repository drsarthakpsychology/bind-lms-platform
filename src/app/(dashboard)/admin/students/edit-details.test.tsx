// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { EMPTY_DETAILS } from "@/lib/profile-details/fields";

const h = vi.hoisted(() => ({ save: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./details-edit-actions", () => ({ editStudentDetails: h.save, editSignIn: vi.fn() }));
vi.mock("@/components/mobile/mobile-bottom-sheet", () => ({ MobileBottomSheet: ({ open, children }: { open: boolean; children: React.ReactNode }) => (open ? <div>{children}</div> : null) }));

import { EditDetails } from "./edit-details";

it("changed by someone else: what was typed stays, the rest is brought up to date, and the next Save starts from there", async () => {
  const values = { ...EMPTY_DETAILS, full_name: "Asha Rao", city: "Surat" };
  const now = { ...values, city: "Rajkot" };
  h.save.mockResolvedValueOnce({ error: "x", changed: true, now }).mockResolvedValueOnce({ error: null, note: "Saved." });
  render(<EditDetails userId="u" email="a@x.co" rollNumber="V-1" values={values} hasDetails lastChange={null} canWrite />);
  fireEvent.click(screen.getByTestId("edit-details"));
  fireEvent.change(screen.getByDisplayValue("Asha Rao"), { target: { value: "Asha K Rao" } });
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(h.save).toHaveBeenCalledWith("u", { ...values, full_name: "Asha K Rao" }, values);
  expect(screen.getByRole("alert").textContent).toMatch(/Changed by someone else just now/);
  expect(screen.getByDisplayValue("Asha K Rao")).toBeTruthy();
  expect(screen.getByDisplayValue("Rajkot")).toBeTruthy();
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(h.save).toHaveBeenLastCalledWith("u", { ...now, full_name: "Asha K Rao" }, now);
});
