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
