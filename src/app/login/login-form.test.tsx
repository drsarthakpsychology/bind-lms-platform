// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import type { SetupState } from "@/app/setup/actions";

const h = vi.hoisted(() => ({ login: vi.fn(), setup: vi.fn() }));
vi.mock("@/lib/auth/actions", () => ({ login: h.login }));
vi.mock("@/app/setup/actions", () => ({ completeSetup: h.setup }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { LoginForm } from "./login-form";
import { SetupForm } from "@/app/setup/setup-form";
import { notSentMessage } from "@/lib/auth/not-sent";

const offline = () => Promise.reject(new TypeError("Failed to fetch"));
const email = () => screen.getByLabelText("Email") as HTMLInputElement;
const password = () => screen.getByLabelText("Password") as HTMLInputElement;

beforeEach(() => {
  h.login.mockReset();
  h.setup.mockReset();
});

describe("sign-in form without a connection", () => {
  it("stays on the page with a plain message and what was typed, every time", async () => {
    h.login.mockImplementation(offline);
    const { container } = render(<LoginForm />);
    fireEvent.change(email(), { target: { value: "asha@example.com" } });
    fireEvent.change(password(), { target: { value: "mango river lamp" } });
    for (const n of [1, 2]) {
      fireEvent.submit(container.querySelector("form")!);
      await waitFor(() => expect(h.login).toHaveBeenCalledTimes(n));
      expect(await screen.findByText("Could not sign in. Check your connection and try again.")).toBeInTheDocument();
      await waitFor(() => expect(screen.getByRole("button", { name: "Sign in" })).not.toBeDisabled());
      expect(email().value).toBe("asha@example.com");
      expect(password().value).toBe("mango river lamp");
    }
  });

  it("a wrong password still empties the box, and nothing of it is handed on", async () => {
    h.login.mockResolvedValue({ error: "Incorrect email or password.", email: "asha@example.com" });
    const { container } = render(<LoginForm />);
    fireEvent.change(password(), { target: { value: "wrong" } });
    fireEvent.submit(container.querySelector("form")!);
    expect(await screen.findByText("That email or password is not right. Try again.")).toBeInTheDocument();
    expect(password().value).toBe("");
  });
});

describe("setup form without a connection", () => {
  it("keeps the password and says what to do", async () => {
    h.setup.mockImplementation(offline as () => Promise<SetupState>);
    const { container } = render(<SetupForm token="t" email="asha@example.com" />);
    const box = screen.getByLabelText("New password") as HTMLInputElement;
    fireEvent.change(box, { target: { value: "mango river lamp" } });
    fireEvent.submit(container.querySelector("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your password. Check your connection and try again.");
    expect(box.value).toBe("mango river lamp");
  });
});

it("the redirect after a good sign-in is passed on, not shown as an error", () => {
  let signal: unknown;
  try {
    redirect("/dashboard");
  } catch (e) {
    signal = e;
  }
  expect(() => notSentMessage(signal, "Could not sign in.")).toThrow();
});
