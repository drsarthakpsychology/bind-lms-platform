// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ ask: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "10.0.0.1" }) }));
vi.mock("@/lib/auth/forgot", () => ({ askForLink: h.ask, cleanAddress: (x: string) => (/@.+\./.test(x) ? x : null) }));

import { ForgotForm } from "./forgot-form";
import { NO_MAIL, NOT_FULL, ON_ITS_WAY, TOO_MANY } from "./words";

const WA = "https://wa.me/910000000000?text=x";
const send = (email: string) => {
  const { container } = render(<ForgotForm whatsapp={WA} />);
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.submit(container.querySelector("form")!);
};
beforeEach(() => void h.ask.mockReset());

it.each([true, null])("says the same words whatever the address is (mailed: %s)", async (mailed) => {
  h.ask.mockResolvedValue({ ok: true, mailed });
  send("asha@example.com");
  expect(await screen.findByText(ON_ITS_WAY)).toBeInTheDocument();
  expect(ON_ITS_WAY).toBe("If this email is with us, the link is on its way. Look in spam too.");
});

it("offers WhatsApp to Kavya, once, when no email can go out", async () => {
  h.ask.mockResolvedValue({ ok: true, mailed: false });
  send("asha@example.com");
  expect(await screen.findByText(NO_MAIL)).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: /WhatsApp/ }).map((a) => a.getAttribute("href"))).toEqual([WA]);
});

it("keeps what was typed when something is wrong with it", async () => {
  send("asha");
  expect(await screen.findByText(NOT_FULL)).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveValue("asha");
  expect(h.ask).not.toHaveBeenCalled();
});

it("says so after too many tries", async () => {
  h.ask.mockResolvedValue("limited");
  send("asha@example.com");
  expect(await screen.findByText(TOO_MANY)).toBeInTheDocument();
});
