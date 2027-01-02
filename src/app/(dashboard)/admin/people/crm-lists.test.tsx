// @vitest-environment jsdom
/** The two lists: who is called first, one button for each, and the pasted list that is looked at before it is saved. */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import type { College } from "@/lib/app-api/contract-crm";
import type { Person } from "@/lib/crm/stages";

const h = vi.hoisted(() => ({ address: "", paste: vi.fn(), change: vi.fn(async () => ({ error: null as string | null })) }));
vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }), usePathname: () => "/admin/people", useSearchParams: () => new URLSearchParams(h.address) }));
vi.mock("./actions", () => ({ changePerson: vi.fn(), deletePerson: vi.fn(), addPerson: vi.fn(), emailPeople: vi.fn(), logActivity: vi.fn(), logWhatsApp: vi.fn(), markPaid: vi.fn(), sendInvite: vi.fn() }));
vi.mock("./colleges/actions", () => ({ addCollege: vi.fn(), changeCollege: h.change, deleteCollege: vi.fn(), pasteColleges: h.paste }));

import { PipelineV2 } from "./pipeline-v2";
import { CollegesList } from "./colleges/colleges-list";
import { AddPerson } from "./add-person";
import { CollegeForm } from "./colleges/college-form";
import { PasteColleges } from "./colleges/paste-colleges";

const TODAY = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const plus = (n: number) => new Date(Date.parse(TODAY) + n * 86400000).toISOString().slice(0, 10);
const person = (name: string, over: Partial<Person> = {}): Person => ({ key: name, email: `${name}@x.co`, name, phone: "9000000001", isStudent: false, isEnquiry: true, stage: "call_done", followUpAt: null, enquiredAt: "2026-12-20T06:00:00Z", source: "landing", studentId: null, signedIn: false, locked: false, setupDone: false, inviteSentAt: null, emailsSent: 0, opened: false, replied: false, lastContactAt: null, contacted: false, lastSeen: null, paidAt: null, paidAmount: null, cohorts: [], college: null, message: null, ...over });
const college = (name: string, over: Partial<College> = {}): College => ({ id: name, name, city: "North Town", kind: null, stage: "called", score: { need: null, door: null, students: null, distance: null, money: null }, contact: "", role: "", phone: "", email: "", next: null, touched: "2027-01-01T00:00:00Z", ...over });
const names = (label: string) => within(screen.getByRole("list", { name: label })).getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/admin")).map((a) => a.querySelector(".font-semibold:not([aria-hidden])")?.textContent);
const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
beforeEach(() => {
  vi.clearAllMocks();
  h.address = "";
});

const people = [person("Soon", { followUpAt: `${plus(3)}T03:30:00Z` }), person("Late", { followUpAt: `${plus(-2)}T03:30:00Z`, stage: "fee_shared" }), person("Gone", { stage: "not_interested", lostReason: "price" }), person("Payer", { paidAt: "2027-01-01T06:00:00Z" })];
const show = () => render(<PipelineV2 people={people} cohorts={[]} canWrite paymentReady allowance={{ configured: true, limit: 100, left: 80 } as never} waiting={0} />);

it("opens with who is late, and leaves out who paid and who was lost", () => {
  show();
  expect(names("People")).toEqual(["Late", "Soon"]);
  expect(screen.getByText("2 days late")).toBeTruthy();
  expect(screen.getAllByRole("link", { name: /^Call / })).toHaveLength(2);
});
it("a step shows its people, the search looks through everybody, and old links still open their view", async () => {
  const r = show();
  await tap(/^Lost/);
  expect(names("People")).toEqual(["Gone"]);
  await act(async () => void fireEvent.change(screen.getByRole("searchbox"), { target: { value: "pay" } }));
  expect(names("People")).toEqual(["Payer"]);
  r.unmount();
  h.address = "view=follow-up";
  show();
  expect(names("People")).toEqual(["Late"]);
});
it("colleges: today first, then the better score; a college without a number asks for it in the same place", () => {
  const full = { need: 2, door: 2, students: 2, distance: 2, money: 2 };
  render(<CollegesList today={TODAY} canWrite items={[college("Low", { stage: "to_call" }), college("High", { stage: "to_call", score: full }), college("Due", { next: TODAY, phone: "9000000001" }), college("Away", { stage: "signed" })]} />);
  expect(names("Colleges")).toEqual(["Due", "High", "Low"]);
  expect(screen.getByRole("link", { name: "Call Due" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add a number for High" })).toBeTruthy();
});
it("a view admin gets no Add and no change", () => {
  render(<CollegesList today={TODAY} canWrite={false} items={[college("Due", { next: TODAY, phone: "9000000001" })]} />);
  expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
});
it("many at once: first what was read, with what is left out and why, and only then Save", async () => {
  const row = { line: 1, name: "Example College", city: "North Town", kind: null, contact: "", role: "", phone: "", email: "", note: "", skip: null };
  h.paste.mockResolvedValueOnce({ error: null, rows: [row, { ...row, line: 2, skip: "have" }], fresh: 1, saved: 0, cut: 0 }).mockResolvedValueOnce({ error: null, rows: [], fresh: 1, saved: 1, cut: 0 });
  render(<PasteColleges onClose={vi.fn()} />);
  await act(async () => void fireEvent.change(screen.getByRole("textbox"), { target: { value: "Example College" } }));
  await tap("Look at the list");
  expect(h.paste).toHaveBeenLastCalledWith("Example College", false);
  expect(screen.getByText("Already in the list")).toBeTruthy();
  await tap("Save 1");
  expect(h.paste).toHaveBeenLastCalledWith("Example College", true);
});
it("back from a person: the step and the search stand as the address says; colleges keep their search too", () => {
  h.address = "step=lost";
  const r = show();
  expect(names("People")).toEqual(["Gone"]);
  r.unmount();
  h.address = "q=pay";
  const s = show();
  expect(names("People")).toEqual(["Payer"]);
  s.unmount();
  h.address = "q=high";
  render(<CollegesList today={TODAY} canWrite items={[college("Low", { stage: "to_call" }), college("High", { stage: "to_call" })]} />);
  expect(names("Colleges")).toEqual(["High"]);
});
it.each([
  ["a person", (close: () => void) => <AddPerson today={TODAY} onClose={close} />, "Name"],
  ["a college", (close: () => void) => <CollegeForm onClose={close} />, "Name of the college"],
  ["many colleges", (close: () => void) => <PasteColleges onClose={close} />, "Paste the rows here"],
])("%s: once something is typed only the cross closes the form", async (_what, form, label) => {
  const close = vi.fn();
  render(form(close));
  const escape = () => act(async () => void fireEvent.keyDown(document, { key: "Escape" }));
  await escape();
  expect(close).toHaveBeenCalledTimes(1);
  await act(async () => void fireEvent.change(screen.getByLabelText(label), { target: { value: "Example" } }));
  await escape();
  expect(close).toHaveBeenCalledTimes(1);
  await tap("Close");
  expect(close).toHaveBeenCalledTimes(2);
});
