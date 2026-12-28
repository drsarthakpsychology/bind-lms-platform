// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { SiteFactKey, SiteFactsAdmin, StudentWordsAdmin } from "@/lib/app-api/contract-site";
import { FACT_KEYS, FIRST } from "@/lib/site-facts/facts";
import { FactsDesk } from "./facts-desk";
import { WordsDesk } from "./words/words-desk";

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
afterEach(cleanup);
const type = (el: Element, value: string) => fireEvent.change(el, { target: { value } });
const data = (over: Partial<Record<SiteFactKey, object>> = {}): SiteFactsAdmin => ({ v: 1, ready: true, canWrite: true, today: "2026-12-27", counted: 80, facts: FACT_KEYS.map((key) => ({ key, ...FIRST[key], by: null, at: null, rev: 0, before: null, ...over[key] })) });

it("shows the line while he types, never sends an empty box as 0, and saves the version he saw", async () => {
  const save = vi.fn(async () => ({ ok: true as const, data: data({ seats: { value: { n: 41 }, by: "Owner", at: "2026-12-27T06:00:00Z", rev: 1, before: { value: { n: 55 }, shown: true, by: null, at: null } } }) }));
  const undo = vi.fn(async () => ({ ok: true as const, data: data() }));
  render(<FactsDesk data={data()} actions={{ save, undo }} />);
  expect(within(screen.getByTestId("visitors-read")).getAllByText(/Batch 3/).map((e) => e.textContent)).toEqual(["55 seats left in Batch 3", "Batch 3 enrolment starts in January 2027"]);
  fireEvent.click(screen.getByRole("button", { name: "Change: Seats left" }));
  const box = screen.getByLabelText(/How many seats are left/);
  type(box, "");
  expect(screen.getByRole("button", { name: "Save" }).hasAttribute("disabled")).toBe(true);
  type(box, "41");
  expect(screen.getByTestId("preview").textContent).toContain("41 seats left in Batch 3");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(save).toHaveBeenCalledWith({ key: "seats", rev: 0, shown: true, value: { n: 41 } });
  fireEvent.click(await screen.findByRole("button", { name: "Undo, back to: 55" }));
  expect(undo).toHaveBeenCalledWith({ key: "seats", rev: 1 });
});

it("a helper who only looks has nothing to press, and an old date is said", () => {
  render(<FactsDesk data={{ ...data({ date: { value: { day: "2026-12-01" } } }), canWrite: false }} actions={{ save: vi.fn(), undo: vi.fn() }} />);
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.getByRole("status").textContent).toContain("The start date has passed");
});

const words = (over: object = {}): StudentWordsAdmin => ({ v: 1, ready: true, canWrite: true, asking: false, askingRev: 0, items: [{ id: "w1", rev: 2, who: "Asha Rao", showAs: "Asha", adult: true, answers: { afraid: "I was not afraid of the patient.", can: "I can ask about sleep.", tell: "" }, use: null, state: "new", sentAt: "2026-12-27T06:00:00Z", by: null, at: null, ...over }] });

it("changed words cannot be sent, shortened ones can", async () => {
  const decide = vi.fn(async () => ({ ok: true as const, data: words({ state: "shown" }) }));
  render(<WordsDesk data={words()} actions={{ ask: vi.fn(), decide }} />);
  fireEvent.click(screen.getByRole("button", { name: "Choose what to show" }));
  const [first] = screen.getAllByLabelText(/Their words/);
  type(first!, "I was afraid of the patient.");
  expect(screen.getByRole("button", { name: "Ask the student" }).hasAttribute("disabled")).toBe(true);
  type(first!, "I was not afraid...");
  fireEvent.click(screen.getByRole("switch", { name: /What can you do now/ }));
  expect(screen.queryByRole("button", { name: "Show on the website" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Ask the student" }));
  expect(decide).toHaveBeenCalledWith("w1", { rev: 2, use: { afraid: "I was not afraid...", can: null, tell: null } });
});

it("no yes for the website: no button to show it", () => {
  render(<WordsDesk data={words({ state: "private" })} actions={{ ask: vi.fn(), decide: vi.fn() }} />);
  expect(screen.queryByRole("button")).toBeNull();
});

it("a day is picked in our own calendar, never one that has passed; an empty price can be saved", async () => {
  const save = vi.fn(async () => ({ ok: true as const, data: data() }));
  render(<FactsDesk data={data()} actions={{ save, undo: vi.fn() }} />);
  fireEvent.click(screen.getByRole("button", { name: "Change: Start date" }));
  expect(screen.getByRole("button", { name: "26 December 2026" }).hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Next month" }));
  fireEvent.click(screen.getByRole("button", { name: "10 January 2027" }));
  expect(screen.getByTestId("preview").textContent).toContain("Batch 3 starts on 10 January 2027");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(save).toHaveBeenCalledWith({ key: "date", rev: 0, shown: true, value: { day: "2027-01-10" } });
  fireEvent.click(await screen.findByRole("button", { name: "Change: Starting price" }));
  expect(screen.getByTestId("preview").textContent).toContain("Your fee depends on your college, your hours and how you join.");
  expect(screen.getByRole("button", { name: "Save" }).hasAttribute("disabled")).toBe(false);
});
