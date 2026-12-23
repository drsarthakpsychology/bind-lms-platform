// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const submit = vi.fn();
vi.mock("./actions", () => ({ submitLinkForm: (...a: unknown[]) => submit(...a) }));

import type { FormField } from "@/lib/forms/fields";
import { PublicForm } from "./public-form";

const FIELDS: FormField[] = [
  { key: "name", type: "text", label: "Your name", required: true },
  { key: "days", type: "multiple_choice", label: "Days", required: true, options: ["Mon", "Tue"], section: "When" },
];
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  cleanup();
  window.localStorage.clear();
  submit.mockReset();
  submit.mockResolvedValue({ ok: true });
  Element.prototype.scrollIntoView = () => {};
});

describe("public form, one screen at a time", () => {
  it("keeps answers when the page closes, checks them, and sends once", async () => {
    const { unmount } = render(<PublicForm slug="abc" fields={FIELDS} />);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
    press("Next");
    expect(screen.getByText("Please fill this in.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    unmount();

    render(<PublicForm slug="abc" fields={FIELDS} />);
    expect(screen.getByLabelText(/Your name/)).toHaveValue("Asha");
    expect(screen.getByText("Your answers from before are back.")).toBeInTheDocument();
    press("Next");
    expect(screen.getByRole("heading", { name: "When" })).toBeVisible();
    press("Check answers");
    expect(screen.getByText("Pick at least one.")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Tue"));
    press("Check answers");
    expect(screen.getByText("Asha")).toBeInTheDocument();
    // Change one, and come straight back to the check.
    press("Change: Your name");
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha K" } });
    press("Check answers");
    expect(submit).not.toHaveBeenCalled();
    await act(async () => {
      press("Send");
      fireEvent.submit(document.querySelector("form")!);
    });
    expect(submit).toHaveBeenCalledTimes(1);
    const data = submit.mock.calls[0][1] as FormData;
    expect([data.get("name"), data.getAll("days")]).toEqual(["Asha K", ["Tue"]]);
    expect(screen.getByText(/Your answer is saved/)).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });

  const OPEN: FormField[] = [
    { key: "name", type: "text", label: "Your name", required: false },
    { key: "tel", type: "phone", label: "Phone", required: false },
    { key: "aadhaar_no", type: "text", label: "Your number", required: false },
  ];

  it("Clear empties the form and forgets the answers", () => {
    const { unmount } = render(<PublicForm slug="abc" fields={OPEN} />);
    expect(screen.queryByText(/from before are back/)).toBeNull();
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    unmount();
    render(<PublicForm slug="abc" fields={OPEN} />);
    press("Clear");
    expect(screen.getByLabelText(/Your name/)).toHaveValue("");
    expect(screen.queryByText(/from before are back/)).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("never keeps a phone or ID number, and forgets the rest after a day", async () => {
    const { unmount } = render(<PublicForm slug="abc" fields={OPEN} />);
    fireEvent.change(screen.getByLabelText(/^Phone/), { target: { value: "09876543210" } });
    fireEvent.change(screen.getByLabelText(/Your number/), { target: { value: "1234 5678" } });
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    const raw = JSON.stringify({ ...window.localStorage });
    expect(raw).toContain("Asha");
    for (const secret of ["9876543210", "1234 5678"]) expect(raw).not.toContain(secret);
    unmount();
    const now = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 25 * 60 * 60 * 1000);
    render(<PublicForm slug="another-form" fields={OPEN} />);
    now.mockRestore();
    expect(window.localStorage.length).toBe(0);
  });

  it("a short form is one page, sent with the country code; a wrong answer is said when the box is left", async () => {
    render(<PublicForm slug="abc" fields={OPEN} />);
    expect(screen.queryByText(/Step 1/)).toBeNull();
    const tel = screen.getByLabelText(/^Phone/);
    fireEvent.change(tel, { target: { value: "98765" } });
    fireEvent.blur(tel);
    expect(screen.getByText("Enter a valid phone number: 10 digits.")).toBeInTheDocument();
    fireEvent.change(tel, { target: { value: "09876543210" } });
    await act(async () => press("Send"));
    expect((submit.mock.calls[0][1] as FormData).get("tel")).toBe("+91 9876543210");
  });

  it("a tap on one answer goes on, and asks only what applies", async () => {
    render(
      <PublicForm
        slug="abc"
        fields={[
          { key: "come", type: "yes_no", label: "Are you coming?", required: true },
          { key: "guests", type: "stepper", label: "Guests", required: true, showIf: { key: "come", is: ["Yes"] } },
          { key: "why", type: "long_text", label: "Why not?", required: false, showIf: { key: "come", is: ["No"] } },
          { key: "note", type: "long_text", label: "Anything else?", required: false },
        ]}
      />,
    );
    const yes = screen.getByLabelText("Yes");
    fireEvent.pointerUp(yes);
    fireEvent.click(yes);
    await waitFor(() => expect(screen.getByLabelText(/^Guests/)).toBeInTheDocument());
    press("One more: Guests");
    press("Next");
    expect(screen.queryByLabelText(/Why not/)).toBeNull();
    press("Check answers");
    await act(async () => press("Send"));
    const data = submit.mock.calls[0][1] as FormData;
    expect([data.get("come"), data.get("guests"), data.get("why")]).toEqual(["Yes", "1", null]);
  });

  it("keeps the answers on the screen when sending fails", async () => {
    submit.mockRejectedValue(new Error("offline"));
    render(<PublicForm slug="abc" fields={OPEN} />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Asha" } });
    await act(async () => press("Send"));
    expect(screen.getByRole("alert")).toHaveTextContent("Your answers are still here.");
    expect(screen.getByLabelText(/Your name/)).toHaveValue("Asha");
  });
});
