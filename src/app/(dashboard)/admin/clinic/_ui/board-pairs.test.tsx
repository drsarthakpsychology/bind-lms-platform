// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicOpdBoardRow } from "@/lib/app-api/contract";
import { BoardEmails } from "./board-emails";
import { TravelPair, findPartner, pairTitle } from "./board-pairs";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: () => undefined, replace: () => undefined }), usePathname: () => "/admin/clinic/opd-board", useSearchParams: () => new URLSearchParams() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

afterEach(() => vi.clearAllMocks());

const row = (over: Partial<ClinicOpdBoardRow>): ClinicOpdBoardRow => ({
  userId: "u1",
  name: "Asha Rao",
  roll: "V-01",
  status: "active",
  priority: "normal",
  duration: null,
  shift: "morning",
  startDate: null,
  endDate: null,
  cases: { done: 0, offline: 0, required: 4, remaining: 4 },
  next: null,
  papers: { due: 0, overdue: 0, toReview: 0 },
  lists: [],
  note: null,
  ...over,
});
const ASHA = row({});
const RAVI = row({ userId: "u2", name: "Ravi K", roll: "V-02" });
const MIRA = row({ userId: "u3", name: "Mira", roll: "V-03" });
const ok = <T,>(data: T) => Promise.resolve({ ok: true as const, data });

describe("students who travel together (student panel)", () => {
  it("finds the partner by the list option, the roll number, or a name only one student has", () => {
    const rows = [RAVI, MIRA, row({ userId: "u4", name: "Mira", roll: "V-04" })];
    expect(findPartner("Ravi K (V-02)", rows)?.userId).toBe("u2");
    expect(findPartner(" v-03 ", rows)?.userId).toBe("u3");
    expect(findPartner("ravi k", rows)?.userId).toBe("u2");
    expect(findPartner("Mira", rows)).toBeNull();
    expect(findPartner("", rows)).toBeNull();
    expect(pairTitle([])).toBe("Travels with");
    expect(pairTitle([{ userId: "u2", name: "Ravi K", roll: "V-02" }, { userId: "u3", name: "Mira", roll: "V-03" }])).toBe("Travels with Ravi K and Mira");
  });

  it("links by roll number with Undo, which unlinks the one who joined", async () => {
    const linkPair = vi.fn(() => ok({ pairId: "p", members: [] }));
    const unlinkPair = vi.fn(() => ok({ pairId: "p", members: [] }));
    const after = vi.fn();
    render(<TravelPair row={ASHA} rows={[ASHA, RAVI, MIRA]} splits={[]} cohortId="c1" write actions={{ linkPair, unlinkPair }} after={after} />);
    fireEvent.change(screen.getByPlaceholderText("Roll number or name"), { target: { value: "V-02" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Link" })));
    expect(linkPair).toHaveBeenCalledWith({ cohortId: "c1", userIds: ["u1", "u2"] });
    expect(after).toHaveBeenCalled();
    const [, opts] = toast.success.mock.calls[0] as unknown as [string, { action: { onClick: () => void } }];
    await act(async () => opts.action.onClick());
    expect(unlinkPair).toHaveBeenCalledWith("u1", "c1");
  });

  it("a name that matches nobody says what to do; nothing is sent", async () => {
    const linkPair = vi.fn();
    render(<TravelPair row={ASHA} rows={[ASHA, RAVI]} splits={[]} cohortId="c1" write actions={{ linkPair, unlinkPair: vi.fn() }} after={vi.fn()} />);
    fireEvent.change(screen.getByPlaceholderText("Roll number or name"), { target: { value: "V-99" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Link" })));
    expect(linkPair).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toMatch(/roll number/);
  });

  it("shows the partner, the days apart with why, and Unlink with Undo that links them again", async () => {
    const linked = { ...ASHA, travelsWith: [{ userId: "u2", name: "Ravi K", roll: "V-02" }] };
    const unlinkPair = vi.fn(() => ok({ pairId: "p", members: [{ userId: "u1", name: "Asha Rao", roll: "V-01" }, { userId: "u2", name: "Ravi K", roll: "V-02" }] }));
    const linkPair = vi.fn(() => ok({ pairId: "p", members: [] }));
    const split = { pairId: "p", date: "2027-01-05", batch: "morning" as const, userIds: ["u1", "u2"], text: "Asha Rao and Ravi K split on Tue 5 Jan, morning: Ravi K is away that day." };
    render(<TravelPair row={linked} rows={[linked, RAVI]} splits={[split]} cohortId="c1" write actions={{ linkPair, unlinkPair }} after={vi.fn()} />);
    expect(screen.getByText("Travels with Ravi K")).toBeTruthy();
    expect(screen.getByText(split.text)).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Unlink" })));
    expect(unlinkPair).toHaveBeenCalledWith("u1", "c1");
    const [, opts] = toast.success.mock.calls[0] as unknown as [string, { action: { onClick: () => void } }];
    await act(async () => opts.action.onClick());
    expect(linkPair).toHaveBeenCalledWith({ cohortId: "c1", userIds: ["u1", "u2"] });
  });

  it("view only: shows who they travel with, no controls; nothing at all when not linked", () => {
    const linked = { ...ASHA, travelsWith: [{ userId: "u2", name: "Ravi K", roll: "V-02" }] };
    const { container, rerender } = render(<TravelPair row={linked} rows={[linked, RAVI]} splits={[]} cohortId="c1" write={false} actions={{}} after={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<TravelPair row={ASHA} rows={[ASHA, RAVI]} splits={[]} cohortId="c1" write={false} actions={{}} after={vi.fn()} />);
    expect(container.textContent).toBe("");
  });
});

describe("the changed days email and test choices (same emails panel)", () => {
  const data = { cohortId: "c1", enabled: false, everyDays: 7, sendTime: "18:00", audience: "active" as const, subject: "Check your OPD schedule", body: "Hello {first_name}. {link}", lastRunOn: null, changeEmails: false, changeEmailsReady: true };

  it("switches the changed days email on with Undo", async () => {
    const save = vi.fn(() => ok({ ...data, changeEmails: true }));
    render(<BoardEmails data={data} write actions={{ save }} link="https://x/opd" />);
    await act(async () => fireEvent.click(screen.getByRole("switch", { name: "Email when OPD days change at short notice" })));
    expect(save).toHaveBeenLastCalledWith({ cohortId: "c1", changeEmails: true });
    const [, opts] = toast.success.mock.calls[0] as unknown as [string, { action: { onClick: () => void } }];
    await act(async () => opts.action.onClick());
    expect(save).toHaveBeenLastCalledWith({ cohortId: "c1", changeEmails: false });
  });

  it("before the database update the switch cannot be turned on and says why", () => {
    render(<BoardEmails data={{ ...data, changeEmailsReady: false }} write actions={{ save: vi.fn() }} link="https://x/opd" />);
    expect((screen.getByRole("switch", { name: "Email when OPD days change at short notice" }) as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByText(/database update is run/)).toBeTruthy();
  });

  it("sends either email as a test, filled with a chosen student's days, to me or to that student", async () => {
    const save = vi.fn(() => ok({ ...data, test: { sent: true, reason: null } }));
    render(<BoardEmails data={data} write actions={{ save }} link="https://x/opd" students={[{ userId: "u9", name: "Test student", roll: null }]} />);
    fireEvent.change(screen.getByLabelText("Which email"), { target: { value: "change" } });
    fireEvent.change(screen.getByLabelText(/With the days of/), { target: { value: "u9" } });
    fireEvent.change(screen.getByLabelText(/Send the test to/), { target: { value: "me" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send test" })));
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ cohortId: "c1", test: true, testKind: "change", testAs: "u9", testTo: "me" }));
  });
});
