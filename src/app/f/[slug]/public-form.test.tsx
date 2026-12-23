// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

const submit = vi.fn();
vi.mock("./actions", () => ({ submitLinkForm: (...a: unknown[]) => submit(...a) }));

import type { FormField } from "@/lib/forms/fields";
import { PublicForm } from "./public-form";

const FIELDS: FormField[] = [
  { key: "name", type: "text", label: "Your name", required: true },
  { key: "days", type: "multiple_choice", label: "Days", required: true, options: ["Mon", "Tue"], section: "When" },
];

beforeEach(() => {
  cleanup();
  window.localStorage.clear();
  submit.mockReset();
  submit.mockResolvedValue({ ok: true });
  Element.prototype.scrollIntoView = () => {};
});

describe("public form in sections", () => {
  it("asks one section at a time, keeps answers when the page closes, and sends everything once", async () => {
    const { unmount } = render(<PublicForm slug="abc" fields={FIELDS} />);
    expect(screen.getByText("Part 1 of 2")).toBeInTheDocument();
    // An empty must-answer question stops Next.
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Part 1 of 2")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    unmount();

    render(<PublicForm slug="abc" fields={FIELDS} />);
    expect(screen.getByLabelText(/Your name/)).toHaveValue("Asha");
    expect(screen.getByText("Your answers from before are back.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "When" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByText("Pick at least one.")).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Tue"));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Send" })));
    const data = submit.mock.calls[0][1] as FormData;
    expect([data.get("name"), data.getAll("days")]).toEqual(["Asha", ["Tue"]]);
    expect(screen.getByText(/Your answer is saved/)).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });

  const OPEN: FormField[] = [
    { key: "name", type: "text", label: "Your name", required: false },
    { key: "tel", type: "phone", label: "Phone", required: false },
    { key: "aadhaar_no", type: "text", label: "Your number", required: false },
    { key: "p", type: "text", label: "Mobile number", required: false },
  ];

  it("Clear empties the form and forgets the answers", () => {
    const { unmount } = render(<PublicForm slug="abc" fields={OPEN} />);
    expect(screen.queryByText(/from before are back/)).toBeNull();
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    unmount();
    render(<PublicForm slug="abc" fields={OPEN} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByLabelText(/Your name/)).toHaveValue("");
    expect(screen.queryByText(/from before are back/)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("never keeps a phone or ID number, and forgets the rest after a day", () => {
    const { unmount } = render(<PublicForm slug="abc" fields={OPEN} />);
    fireEvent.change(screen.getByLabelText(/Phone/), { target: { value: "9876543210" } });
    fireEvent.change(screen.getByLabelText(/Your number/), { target: { value: "1234 5678" } });
    fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: "9000000001" } });
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    const raw = JSON.stringify({ ...window.localStorage });
    expect(raw).toContain("Asha");
    for (const secret of ["9876543210", "1234 5678", "9000000001"]) expect(raw).not.toContain(secret);
    unmount();
    const now = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 25 * 60 * 60 * 1000);
    render(<PublicForm slug="another-form" fields={OPEN} />);
    now.mockRestore();
    // Opening any form clears what is past its day.
    expect(window.localStorage.length).toBe(0);
  });

  it("a form with no sections is one page, as before", () => {
    render(<PublicForm slug="abc" fields={FIELDS.map((f) => ({ ...f, section: undefined }))} />);
    expect(screen.queryByText(/Part 1/)).toBeNull();
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("opens the section with the answer the server refused", async () => {
    submit.mockResolvedValue({ ok: false, error: "Please check the answers marked below.", errors: { name: "Too short." } });
    render(<PublicForm slug="abc" fields={FIELDS} />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "A" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByLabelText("Mon"));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Send" })));
    expect(screen.getByText("Part 1 of 2")).toBeInTheDocument();
    expect(screen.getByText("Too short.")).toBeInTheDocument();
  });
});
