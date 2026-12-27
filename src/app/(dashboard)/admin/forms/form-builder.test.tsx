// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const updateForm = vi.fn();
vi.mock("./actions", () => ({ updateForm: (...a: unknown[]) => updateForm(...a), createForm: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), back: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { FormBuilder } from "./form-builder";

beforeEach(() => {
  updateForm.mockReset();
  updateForm.mockResolvedValue({ error: null, id: "f1" });
});

describe("FormBuilder", () => {
  it("keeps saved keys when renamed or moved, and gives new questions unused keys", async () => {
    render(
      <FormBuilder
        formId="f1"
        initial={{ title: "T", description: "", isActive: true, fields: [{ key: "full_name", type: "text", label: "Full Name", required: true }, { key: "year_of_study", type: "text", label: "Year", required: true }] }}
        reservedKeys={["full_name", "year_of_study", "course_department"]}
        responses={259}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Full Name/ }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Your name" } });
    fireEvent.click(screen.getByRole("button", { name: "Move question 2 up" }));
    fireEvent.click(screen.getByRole("button", { name: /Add question/ }));
    fireEvent.change(screen.getByLabelText("Question"), { target: { value: "Course Department" } });
    fireEvent.change(screen.getByLabelText("Answer type"), { target: { value: "dropdown" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(updateForm).toHaveBeenCalled());
    const fields = updateForm.mock.calls[0][1].fields;
    expect(fields.map((f: { key: string }) => f.key)).toEqual(["year_of_study", "full_name", "course_department_2"]);
    expect(fields[1].label).toBe("Your name");
    expect(fields[2]).toMatchObject({ type: "dropdown", options: ["Option 1", "Option 2"] });
  });

  it("previews the questions", () => {
    render(<FormBuilder initial={{ title: "Hello", description: "", isActive: true, fields: [{ key: "a", type: "email", label: "Email", required: true }] }} reservedKeys={[]} responses={0} />);
    fireEvent.click(screen.getByRole("tab", { name: /Preview/ }));
    expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toHaveAttribute("type", "email");
  });

  it("starts collapsed with a summary, and expands one question to edit", () => {
    render(<FormBuilder initial={{ title: "T", description: "", isActive: true, fields: [{ key: "a", type: "email", label: "Email", required: false }] }} reservedKeys={[]} responses={0} />);
    const toggle = () => screen.getByRole("button", { name: /Email/ });
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("Question")).toBeNull();
    expect(screen.getByText("Optional")).toBeInTheDocument();
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Question")).toHaveValue("Email");
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("Question")).toBeNull();
  });

  it("adding a question opens it for editing", () => {
    render(<FormBuilder initial={{ title: "T", description: "", isActive: true, fields: [{ key: "a", type: "text", label: "Name", required: true }] }} reservedKeys={[]} responses={0} />);
    fireEvent.click(screen.getByRole("button", { name: /Add question/ }));
    expect(screen.getByLabelText("Question")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Untitled question/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("copies a question with a new key, sets a condition, and follows a renamed answer", async () => {
    render(
      <FormBuilder
        formId="f1"
        initial={{ title: "T", description: "", isActive: true, fields: [{ key: "come", type: "single_choice", label: "Coming", required: true, options: ["Yes", "No"] }, { key: "n", type: "text", label: "Who with", required: false }] }}
        reservedKeys={["come", "n"]}
        responses={0}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Who with/ }));
    fireEvent.change(screen.getByLabelText("When to ask it"), { target: { value: "come" } });
    fireEvent.click(screen.getByLabelText("Yes"));
    fireEvent.click(screen.getByRole("button", { name: "Copy question 2" }));
    fireEvent.click(screen.getByRole("button", { name: /Coming/ }));
    fireEvent.change(screen.getByLabelText("Choice 1"), { target: { value: "Yes, sure" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(updateForm).toHaveBeenCalled());
    const fields = updateForm.mock.calls[0][1].fields;
    expect(fields.map((f: { key: string }) => f.key)).toEqual(["come", "n", "who_with"]);
    expect(fields.slice(1).map((f: { showIf: unknown }) => f.showIf)).toEqual([{ key: "come", is: ["Yes, sure"] }, { key: "come", is: ["Yes, sure"] }]);
  });
});
