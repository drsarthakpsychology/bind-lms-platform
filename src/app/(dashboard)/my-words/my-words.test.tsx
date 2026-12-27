// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { MyWordsPage } from "@/lib/app-api/contract-site";
import { MyWords, type MyWordsActions } from "./my-words";

afterEach(cleanup);
const page = (over: Partial<MyWordsPage> = {}): MyWordsPage => ({ v: 1, ask: false, open: true, fullName: "Asha Rao", firstName: "Asha", mine: null, ...over });
const mine = { answers: { afraid: "I was afraid. It passed.", can: "", tell: "" }, name: "first" as const, website: true, adult: true, sentAt: "2026-12-27T06:00:00Z", rev: 3, pending: null, shown: null };
const acts = (): MyWordsActions => ({ asked: vi.fn(async () => ({ ok: true as const, data: page() })), save: vi.fn(async () => ({ ok: true as const, data: page({ mine }) })), answer: vi.fn(async () => ({ ok: true as const, data: page({ mine }) })), takeBack: vi.fn(async () => ({ ok: true as const, data: page() })) });

it("nothing is chosen beforehand, and the website needs 18", async () => {
  const a = acts();
  render(<MyWords data={page({ ask: true })} actions={a} />);
  expect(a.asked).toHaveBeenCalledTimes(1);
  const send = () => screen.getByRole("button", { name: "Send" }).hasAttribute("disabled");
  fireEvent.change(screen.getByLabelText(/afraid of before/), { target: { value: "I was afraid." } });
  expect(send()).toBe(true);
  fireEvent.click(screen.getByText("Also visitors of the website"));
  fireEvent.click(screen.getByText("Only Asha"));
  expect(send()).toBe(true);
  fireEvent.click(screen.getByLabelText("I am 18 or older"));
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(a.save).toHaveBeenCalledWith({ answers: { afraid: "I was afraid.", can: "", tell: "" }, name: "first", website: true, adult: true });
  expect(await screen.findByText("What you wrote")).toBeTruthy();
});

it("a shorter text is shown beside the first one, and answered for exactly that version", async () => {
  const a = acts();
  render(<MyWords data={page({ mine: { ...mine, pending: { name: "Asha", use: { afraid: "I was afraid...", can: null, tell: null } } } })} actions={a} />);
  expect(screen.getByText("I was afraid...")).toBeTruthy();
  expect(screen.getByText("I was afraid. It passed.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Yes, show this" }));
  expect(a.answer).toHaveBeenCalledWith({ rev: 3, yes: true });
});

it("taking back works when nobody is asked any more", async () => {
  const a = acts();
  render(<MyWords data={page({ open: true, mine })} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Take it back" }));
  fireEvent.click(screen.getByRole("button", { name: "Take them back" }));
  expect(await screen.findByText("Your words are deleted.")).toBeTruthy();
});
