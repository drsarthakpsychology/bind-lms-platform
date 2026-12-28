// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const a = vi.hoisted(() => ({ age: vi.fn<(...x: unknown[]) => Promise<{ error: string | null }>>(async () => ({ error: null })), yes: vi.fn<(...x: unknown[]) => Promise<{ error: string | null }>>(async () => ({ error: null })) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, back() {} }), usePathname: () => "/x", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/parent-yes/actions", () => ({ saveParentAge: a.age, saveParentYes: a.yes, withdrawParentYes: vi.fn(), prepareParentFile: vi.fn() }));
vi.mock("@/lib/supabase/client", () => ({ createClient: vi.fn() }));

import { ParentLetterPage } from "@/components/parent-yes/letter-page";
import type { ParentCard } from "@/lib/parent-yes/store";
import { ParentYesCard } from "./parent-yes-card";

const yes = { id: "y1", name: "Invented Parent", relation: "mother" as const, phone: "9876543210", signedOn: "2026-12-20", cameAs: "paper" as const, hasFile: false, photosOk: false, recordedBy: "Owner", recordedAt: "2026-12-21T06:00:00Z", withdrawn: null };
const under = { under18: true, turns18: "2027-03-01" };
const show = (card: ParentCard) => render(<ParentYesCard userId="s1" card={card} today="2026-12-28" />);

beforeEach(() => {
  localStorage.clear();
  a.age.mockClear();
  a.yes.mockClear();
});

describe("the card for a parent's yes", () => {
  it("says that the database step is missing, with nothing to press", () => {
    show({ ready: false, why: "step" });
    expect(screen.getByText(/2026_12_28_parent_yes\.sql/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("not asked yet: No is saved at once, Yes asks for the month first", async () => {
    show({ ready: true, age: null, state: "not_asked", list: [] });
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));
    fireEvent.change(screen.getByLabelText("Month"), { target: { value: "14" } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/1 to 12/);
    expect(a.age).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    await waitFor(() => expect(a.age).toHaveBeenCalledWith("s1", expect.objectContaining({ answer: "no" })));
  });

  it("missing: the form keeps what was typed and is sent once for a double press", async () => {
    show({ ready: true, age: under, state: "missing", list: [] });
    fireEvent.click(screen.getByRole("button", { name: "Record the signed yes" }));
    fireEvent.change(screen.getByLabelText("Their name"), { target: { value: "Invented Parent" } });
    fireEvent.change(screen.getByLabelText("Their phone number"), { target: { value: "9876543210" } });
    fireEvent.click(screen.getByRole("button", { name: "Father" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose the day" }));
    fireEvent.click(screen.getByRole("button", { name: "20 December 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Paper" }));
    const send = screen.getAllByRole("button", { name: "Save" }).at(-1)!;
    fireEvent.click(send);
    expect(await screen.findByRole("alert")).toHaveTextContent(/photos and videos/);
    fireEvent.click(screen.getAllByRole("button", { name: "No" }).at(-1)!);
    await waitFor(() => expect(localStorage.getItem("draft:parent-yes:s1:new")).toContain("father"));
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/Invented|98765/);
    fireEvent.submit(send.closest("form")!);
    fireEvent.submit(send.closest("form")!);
    await waitFor(() => expect(a.yes).toHaveBeenCalledTimes(1));
    expect(a.yes.mock.calls[0]![1]).toMatchObject({ form: { name: "Invented Parent", relation: "father", signedOn: "2026-12-20", cameAs: "paper", photos: "no" }, file: null, keepFile: false });
    await waitFor(() => expect(localStorage.getItem("draft:parent-yes:s1:new")).toBeNull());
  });

  it("asks once before a signed yes stops counting, and keeps it under Before", async () => {
    const { unmount } = show({ ready: true, age: under, state: "signed", list: [{ ...yes, hasFile: true }] });
    fireEvent.click(screen.getByRole("button", { name: "Not asked yet" }));
    expect(a.age).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Yes, change it" }));
    await waitFor(() => expect(a.age).toHaveBeenCalledTimes(1));
    expect(a.age.mock.calls[0]![1]).toMatchObject({ answer: "not_asked" });
    unmount();
    for (const [age, state] of [[null, "not_asked"], [{ under18: false, turns18: null }, "adult"]] as const) {
      const v = show({ ready: true, age, state, list: [{ ...yes, hasFile: true }] });
      expect(screen.getByText("Before")).toBeInTheDocument();
      expect(screen.getByText("Invented Parent")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Open the signed page" })).toBeInTheDocument();
      v.unmount();
    }
  });

  it("signed, taken back and 18", () => {
    const { unmount } = show({ ready: true, age: under, state: "signed", list: [yes] });
    expect(screen.getByText("Invented Parent")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
    unmount();
    const w = show({ ready: true, age: under, state: "withdrawn", list: [{ ...yes, withdrawn: { at: "2026-12-22T06:00:00Z", by: "Owner", reason: "Moved away" } }] });
    expect(screen.getByText("Moved away")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Record the signed yes" })).toBeInTheDocument();
    w.unmount();
    show({ ready: true, age: { under18: true, turns18: "2026-10-01" }, state: "turned_18", list: [] });
    expect(screen.getByText(/18 now/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Record the signed yes" })).toBeNull();
  });
});

describe("the letter", () => {
  it("names the student, asks for photos apart and leaves the signature blank", () => {
    const { container } = render(<ParentLetterPage name="Invented Student" />);
    const letter = screen.getByRole("article");
    expect(letter).toHaveTextContent("Your yes for Invented Student");
    expect(letter).toHaveTextContent("Asked apart: photos and videos");
    expect(letter).toHaveTextContent(/with a psychiatrist who leads/);
    expect(letter).toHaveTextContent(/DateSignature$/);
    expect(container.textContent).not.toMatch(/[\u2012-\u2015]/);
  });
});
