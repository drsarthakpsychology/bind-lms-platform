// @vitest-environment jsdom
/** Actions with no way back ask first; archiving an email has Undo. */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Person } from "@/lib/crm/stages";

const h = vi.hoisted(() => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
  goUp: vi.fn(),
  convert: vi.fn(),
  markPaid: vi.fn(async () => ({ error: null })),
  log: vi.fn(async () => ({ error: null })),
  change: vi.fn(async () => ({ error: null as string | null })),
  remove: vi.fn(async () => ({ error: null as string | null })),
  archive: vi.fn(async () => ({ error: null as string | null })),
  link: vi.fn(async () => ({ error: null as string | null })),
}));
vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({ toast: h.toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }), usePathname: () => "/admin/people", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/navigation/way-back", () => ({ useGoUp: () => h.goUp }));
vi.mock("@/app/(dashboard)/admin/people/actions", () => ({ convertToStudent: h.convert, markPaid: h.markPaid, logActivity: h.log, logWhatsApp: vi.fn(), emailPeople: vi.fn(), sendInvite: vi.fn(), setStage: vi.fn(), setFollowUp: vi.fn(), changePerson: h.change, deletePerson: h.remove, addPerson: vi.fn() }));
vi.mock("@/app/(dashboard)/admin/cohorts/actions", () => ({ sendLoginLink: h.link }));
vi.mock("./students/actions", () => ({ setAccountStatus: vi.fn(async () => ({ error: null })) }));
vi.mock("./emails/mail-actions", () => ({ setArchived: h.archive, clearFailed: vi.fn(), markRead: vi.fn(async () => {}), replyToInbound: vi.fn() }));

import { InboundControls } from "./emails/mail-client";
import { PersonActions } from "./people/[id]/person-actions";
import { QuickActions } from "./people/pipeline-v2";
import { StudentTable, type StudentRowLite } from "./students/student-table";
import { MemberActions } from "@/components/admin/cohorts-ui";

const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const open = async (name: string) => {
  await act(async () => void fireEvent.keyDown(screen.getByRole("button", { name }), { key: "Enter" }));
};
const pick = (name: string) => act(async () => void fireEvent.click(screen.getByRole("menuitem", { name })));
const person = (over: Partial<Person> = {}): Person => ({ key: "k", email: "riya@x.co", name: "Riya", phone: null, isStudent: false, isEnquiry: true, stage: "joined", followUpAt: null, enquiredAt: "2026-12-20T06:00:00Z", source: null, studentId: null, signedIn: false, locked: false, setupDone: false, inviteSentAt: null, emailsSent: 0, opened: false, replied: false, lastContactAt: null, contacted: false, lastSeen: null, paidAt: "2026-12-01T06:00:00Z", paidAmount: 5000, cohorts: [], college: null, message: null, ...over });

beforeEach(() => vi.clearAllMocks());

describe("Make them a student", () => {
  const show = () => render(<PersonActions email="riya@x.co" name="Riya" stage="new" followUp="" isStudent={false} v2 />);
  it("asks first and names the email; Cancel makes nothing", async () => {
    show();
    await tap("Make them a student");
    expect(h.convert).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("riya@x.co");
    await tap("Cancel");
    expect(h.convert).not.toHaveBeenCalled();
  });
  it("a lost connection says so and the buttons work again", async () => {
    h.convert.mockRejectedValueOnce(new Error("offline"));
    show();
    await tap("Make them a student");
    await tap("Make a student");
    expect(h.convert).toHaveBeenCalledWith("riya@x.co", "Riya");
    expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Make them a student" })).toBeEnabled());
  });
});

describe("The menu of a person", () => {
  it("Mark not paid asks first and says what goes", async () => {
    render(<QuickActions today="2027-01-05" p={person()} canWrite paymentReady onEmail={() => {}} />);
    await open("More for Riya");
    await pick("Mark not paid");
    expect(h.markPaid).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("₹5,000");
    await tap("Mark not paid");
    expect(h.markPaid).toHaveBeenCalledWith("riya@x.co", false);
  });
  it("a new enquiry can be marked dealt with, leaving the stage alone", async () => {
    render(<QuickActions today="2027-01-05" p={person({ newEnquiry: true })} canWrite paymentReady onEmail={() => {}} />);
    await open("More for Riya");
    await pick("Enquiry dealt with");
    expect(h.log).toHaveBeenCalledWith("riya@x.co", "note", "Enquiry dealt with");
  });
});

describe("Call in the row of a person", () => {
  const names = () => [...document.querySelectorAll("a[aria-label],button[aria-label]")].map((e) => e.getAttribute("aria-label"));
  const caller = (over: Partial<Person> = {}) => person({ phone: "+919000000001", stage: "new", paidAt: null, paidAmount: null, ...over });
  const row = (p: Person, canWrite = true) => render(<QuickActions p={p} today="2027-01-05" canWrite={canWrite} paymentReady onEmail={() => {}} />);
  it("is the one button; WhatsApp, Email and the rest stand behind the dots in this order", async () => {
    row(caller());
    expect(names()).toEqual(["Call Riya", "More for Riya"]);
    await open("More for Riya");
    expect(screen.getAllByRole("menuitem").map((m) => m.textContent)).toEqual(["WhatsApp", "Email", "Step, day or note", "Mark paid", "Lost", "Send the login link", "Delete"]);
  });
  it("without a number Email takes its place", () => {
    row(person());
    expect(names()).toEqual(["Email Riya", "More for Riya"]);
  });
  it("somebody who only looks can call and write, and change nothing", async () => {
    row(caller(), false);
    await open("More for Riya");
    expect(screen.getAllByRole("menuitem").map((m) => m.textContent)).toEqual(["WhatsApp"]);
  });
  it("after the call it asks how it went; no answer means again in two days", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    row(caller());
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Call Riya" }));
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();
    expect(screen.getByRole("dialog")).toHaveTextContent("How did it go with Riya?");
    await tap("No answer");
    await tap("Save");
    expect(h.change).toHaveBeenCalledExactlyOnceWith("riya@x.co", { call: "no_answer", next: "2027-01-07" });
  });
  it("after a talk the step and the day go together, and the old day is over", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    row(caller({ followUpAt: "2027-01-04T03:30:00Z" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Call Riya" }));
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();
    await tap("We talked");
    await tap("Price sent");
    await tap("Save");
    expect(h.change).toHaveBeenCalledExactlyOnceWith("riya@x.co", { call: "talked", step: "price", next: null });
  });
  it("Lost: one tap on the reason saves it, and Undo puts the step and the day back", async () => {
    row(caller({ stage: "fee_shared", followUpAt: "2027-01-08T03:30:00Z" }));
    await open("More for Riya");
    await pick("Lost");
    await tap("Distance");
    expect(h.change).toHaveBeenLastCalledWith("riya@x.co", { step: "lost", reason: "distance" });
    const [, o] = h.toast.success.mock.calls[0] as [string, { action: { onClick: () => void } }];
    await act(async () => o.action.onClick());
    expect(h.change).toHaveBeenLastCalledWith("riya@x.co", { step: "price", next: "2027-01-08" });
  });
  it("Delete asks first, and a refusal is said in the question", async () => {
    h.remove.mockResolvedValueOnce({ error: "They have an account. Delete them under Students, Ended." });
    row(caller());
    await open("More for Riya");
    await pick("Delete");
    expect(h.remove).not.toHaveBeenCalled();
    await tap("Delete for good");
    expect(h.remove).toHaveBeenCalledExactlyOnceWith("riya@x.co");
    expect(screen.getByRole("dialog")).toHaveTextContent("They have an account.");
  });
});

describe("A login link", () => {
  const row = (id: string, name: string): StudentRowLite => ({ id, name, email: `${id}@x.co`, roll: null, mobile: null, account: "active" as StudentRowLite["account"], presence: "today", lastSeen: null, cohorts: [], min7: 0, lecturesDone: 0, lecturesAvailable: 0, scope: "full", expiresAt: null, flags: [] });
  it("from a batch: asks first, Cancel sends nothing", async () => {
    render(<MemberActions cohortId="c" userId="u" email="asha@x.co" setUp={false} />);
    await tap(/Send link/);
    expect(h.link).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("asha@x.co");
    await tap("Cancel");
    expect(h.link).not.toHaveBeenCalled();
    await tap(/Send link/);
    await tap("Send the link");
    expect(h.link).toHaveBeenCalledExactlyOnceWith("asha@x.co");
  });
  it("from the list, for several: one question with the number", async () => {
    render(<StudentTable rows={[row("a", "Asha"), row("b", "Bela")]} cohorts={[]} canWrite />);
    await act(async () => void fireEvent.click(screen.getByRole("checkbox", { name: "Tick everyone shown" })));
    await tap("Send login link");
    expect(h.link).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("Email a login link to 2 students?");
    await tap("Send the links");
    await waitFor(() => expect(h.link.mock.calls).toEqual([["a@x.co"], ["b@x.co"]]));
  });
});

describe("Archive an email", () => {
  it("goes back to its list and Undo puts it back", async () => {
    render(<InboundControls id="m1" archived={false} unread={false} backHref="/admin/emails?folder=inbox&q=fee" />);
    await tap(/Archive/);
    expect(h.goUp).toHaveBeenCalledWith("/admin/emails?folder=inbox&q=fee");
    const [, o] = h.toast.success.mock.calls[0] as [string, { action: { label: string; onClick: () => void } }];
    expect(o.action.label).toBe("Undo");
    await act(async () => o.action.onClick());
    expect(h.archive.mock.calls).toEqual([["m1", true], ["m1", false]]);
  });
  it("a save that failed says so and stays", async () => {
    h.archive.mockResolvedValueOnce({ error: "Could not save. Try again." });
    render(<InboundControls id="m1" archived={false} unread={false} backHref="/x" />);
    await tap(/Archive/);
    expect(screen.getByText(/Not moved/)).toBeInTheDocument();
    expect(h.goUp).not.toHaveBeenCalled();
    expect(h.toast.success).not.toHaveBeenCalled();
  });
});
