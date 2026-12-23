// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicAllowanceRow, ClinicTeam, ClinicTeamsView, ClinicTrackerRow, ClinicTrackers } from "@/lib/app-api/contract";
import { CohortMembersList, memberChips } from "../../_v2/cohort-members";
import type { CohortMemberV2 } from "../../_v2/cohorts";
import { Allowances } from "./allowances";
import { TeamsAdmin } from "./teams";
import { trackerChips, trackerCsv, trackerDraft } from "./tracker-logic";
import { Trackers } from "./trackers";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

beforeEach(() => window.history.replaceState(null, "", "/admin/x"));

const box = (name = "Find a student") => screen.getByRole("textbox", { name }) as HTMLInputElement;
const type = (v: string, name?: string) => fireEvent.change(box(name), { target: { value: v } });
const count = () => screen.getByRole("status").textContent;

/* ------------------------------------------------------------ trackers */

const tr = (userId: string, name: string, o: { pct?: number | null; due?: number; left?: number } = {}): ClinicTrackerRow =>
  ({
    userId,
    name,
    roll: `VB-${userId}`,
    batch: "morning",
    attendance: { required: 10, attended: 8, late: 0, onLeave: 0, absent: 2, noScanOut: 0, present: 8, leftEarly: 0, percent: o.pct === undefined ? 90 : o.pct, minutes: 0, counted: 10, countedPresent: 9 },
    leave: { allowance: 5, used: 5 - (o.left ?? 3), pending: 0, left: o.left ?? 3 },
    cases: { base: 20, extras: [], total: 20, done: 4, pending: 0 },
    visits: { planned: 6, done: 3, absent: 0, missed: 0, due: o.due ?? 0 },
  }) as ClinicTrackerRow;
const trackers: ClinicTrackers = {
  v: 1,
  cohortId: "c1",
  rows: [tr("1", "Zoya Khan", { pct: 60 }), tr("2", "Asha Rao", { due: 2 }), tr("3", "Dev Shah", { left: 0, due: 1 }), tr("4", "=Meera, Iyer", { pct: null })],
};
const names = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((r) => r.querySelector("a")?.textContent);

describe("Trackers", () => {
  it("lists by name and narrows by search", () => {
    render(<Trackers data={trackers} />);
    expect(names()).toEqual(["=Meera, Iyer", "Asha Rao", "Dev Shah", "Zoya Khan"]);
    type("zo");
    expect(names()).toEqual(["Zoya Khan"]);
    expect(count()).toBe("1 of 4");
  });

  it("?show=logs opens on the students with case counts due, with the reminder for them", () => {
    render(<Trackers data={trackers} find={{ chip: "logs" }} remind={<button type="button">Remind about case counts</button>} />);
    expect(names()).toEqual(["Asha Rao", "Dev Shah"]);
    expect(screen.getByRole("button", { name: "Case counts due 2" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Remind about case counts" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Everyone 4" }));
    expect(screen.queryByRole("button", { name: "Remind about case counts" })).toBeNull();
  });

  it("chips count the students who need a look", () => {
    render(<Trackers data={trackers} />);
    expect(within(screen.getByRole("group", { name: "Show" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Everyone 4", "Under 80% 1", "Case counts due 2", "No leaves left 1"]);
    expect(trackerChips(75).find((c) => c.id === "low")!.test!(tr("9", "No sessions yet", { pct: null }))).toBe(false);
  });

  it("the attendance needed comes from the batch's setting, not a fixed 80", () => {
    render(<Trackers data={{ ...trackers, attendanceMin: 95 }} />);
    expect(screen.getByRole("button", { name: /^Under 95% / }).textContent).not.toBe("Under 95% 1");
    expect(trackerDraft("low", 60)!.text).toContain("under 60 percent");
  });

  it("the admin changes the attendance needed: a whole number from 0 to 100", async () => {
    const saveMin = vi.fn(async (b: { cohortId: string; min: number }) => ({ ok: true as const, data: { min: b.min } }));
    render(<Trackers data={trackers} saveMin={saveMin} />);
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    const box = screen.getByRole("textbox", { name: "Percent" });
    fireEvent.change(box, { target: { value: "101" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(screen.getByRole("alert").textContent).toBe("Write a whole number from 0 to 100.");
    expect(saveMin).not.toHaveBeenCalled();
    fireEvent.change(box, { target: { value: "85" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(saveMin).toHaveBeenCalledWith({ cohortId: trackers.cohortId, min: 85 });
  });

  it("messages the students under a chip through the sender given, after showing who", async () => {
    const notify = vi.fn(async () => ({ error: null, created: 1, emailed: 0, emailFailed: 0 }));
    render(<Trackers data={trackers} notify={notify} />);
    expect(screen.queryByRole("button", { name: /Message these/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Under 80% 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Message these 1" }));
    const sheet = within(screen.getByRole("dialog", { name: "Send a message" }));
    expect(sheet.getByText("To students who have attendance under 80%.")).toBeTruthy();
    expect(sheet.getAllByText("Zoya Khan").length).toBeGreaterThan(0);
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Send to 1 student" })));
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ userIds: ["1"], title: "Your clinic attendance" }));
  });

  it("the download is the list on screen, and a name cannot start a spreadsheet formula", () => {
    const csv = trackerCsv(trackers.rows.slice(1, 4));
    const lines = csv.trim().split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toMatch(/^Name,Roll,Batch,Attendance %/);
    expect(lines[1]).toBe("Asha Rao,VB-2,Morning,90,2,3,5,4,20,3,6,2,0");
    expect(lines[3]!.startsWith(`"'=Meera, Iyer",`)).toBe(true);
    expect(lines[3]).toContain(",Morning,,");
  });

  it("drafts have no dashes; case counts use the existing reminder, so no draft", () => {
    expect(trackerDraft("logs", 75)).toBeNull();
    expect(trackerDraft("all", 75)).toBeNull();
    for (const c of ["low", "noleave"]) expect(JSON.stringify(trackerDraft(c, 75))).not.toMatch(/[\u2013\u2014]/);
  });
});

/* ---------------------------------------------------------- allowances */

const al = (userId: string, name: string, left: number, pending = 0, log: ClinicAllowanceRow["log"] = []): ClinicAllowanceRow => ({ userId, name, roll: null, balance: { allowance: 5, used: 5 - left - pending, pending, left }, log });
const allowances = { v: 1 as const, cohortId: "c1", rows: [al("1", "Zoya Khan", 0), al("2", "Asha Rao", 3, 1), al("3", "Dev Shah", 2, 0, [{ old: 4, new: 5, note: "illness", at: "2026-12-01T00:00:00Z" }])] };

describe("Leaves allowed", () => {
  it("finds a student, and the chips narrow by what needs a look", () => {
    render(<Allowances data={allowances} save={vi.fn()} canWrite />);
    expect(within(screen.getByRole("group", { name: "Show" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Everyone 3", "No leaves left 1", "Request waiting 1", "Changed by hand 1"]);
    type("as");
    expect(screen.getByText("Asha Rao")).toBeTruthy();
    expect(screen.queryByText("Zoya Khan")).toBeNull();
    expect(count()).toBe("1 of 3");
  });

  it("Tick everyone shown ticks only the students on screen, and the change goes to them", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: { changed: 1 } }));
    render(<Allowances data={allowances} save={save} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "No leaves left 1" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Tick everyone shown" }));
    expect(screen.getByText("For the 1 ticked")).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Leaves" }), { target: { value: "6" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledWith({ cohortId: "c1", userIds: ["1"], set: 6 });
  });

  it("?student= opens on that one student, ready to change", () => {
    render(<Allowances data={allowances} save={vi.fn()} canWrite student="3" />);
    expect(box().value).toBe("Dev Shah");
    expect(screen.queryByText("Asha Rao")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Leaves allowed" })).toBeTruthy();
  });
});

/* --------------------------------------------------------------- teams */

const team = (id: string, name: string, batch: "morning" | "evening", members: [string, string][]): ClinicTeam => ({ id, name, batch, position: 0, leadId: members[0]?.[0] ?? null, members: members.map(([userId, n], i) => ({ userId, name: n, roll: null, lead: i === 0, fixedWeekday: null })) as ClinicTeam["members"], days: 3, small: false, big: false });
const teams: ClinicTeamsView = {
  v: 1,
  ready: true,
  cohortId: "c1",
  times: { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } },
  rule: { min: 5, target: 6, max: 7 },
  teams: [team("t1", "Team Pons", "morning", [["1", "Asha Rao"], ["2", "Dev Shah"]]), team("t2", "Team Vagus", "morning", [["3", "Meera Iyer"]]), team("t3", "Team Ulnar", "evening", [["4", "Zoya Khan"]])],
  students: [
    { userId: "1", name: "Asha Rao", roll: null, batch: "morning", teamId: "t1" },
    { userId: "2", name: "Dev Shah", roll: null, batch: "morning", teamId: "t1" },
    { userId: "3", name: "Meera Iyer", roll: null, batch: "morning", teamId: "t2" },
    { userId: "4", name: "Zoya Khan", roll: null, batch: "evening", teamId: "t3" },
    { userId: "5", name: "Kabir Devgan", roll: null, batch: "evening", teamId: null },
    { userId: "6", name: "Omar Bose", roll: null, batch: null, teamId: null },
  ],
  waiting: [
    { batch: "morning", count: 0, suggestedLeads: 0, leadsNeeded: 0, hasTeams: true },
    { batch: "evening", count: 1, suggestedLeads: 1, leadsNeeded: 1, hasTeams: true },
  ],
};
const noop = async () => ({ ok: true as const, data: undefined as never });

describe("OPD teams", () => {
  it("finding a student shows only their team, with them marked, and names a found student who has no team", () => {
    render(<TeamsAdmin data={teams} actions={{ make: noop, change: noop, saveTimes: noop, message: noop }} canWrite />);
    expect(screen.getByText("Team Vagus")).toBeTruthy();
    type("dev");
    expect(screen.getByText("Team Pons")).toBeTruthy();
    expect(screen.queryByText("Team Vagus")).toBeNull();
    expect(screen.queryByText("Team Ulnar")).toBeNull();
    expect(screen.getByText("Dev Shah").closest("li")!.hasAttribute("data-found")).toBe(true);
    expect(screen.getByText("Asha Rao").closest("li")!.hasAttribute("data-found")).toBe(false);
    expect(screen.getByText("Not in a team yet: Kabir Devgan.")).toBeTruthy();
    expect(count()).toBe("2 of 6");
    // The team's own actions are still there while filtered.
    expect(screen.getByRole("combobox", { name: "Move Dev Shah to" })).toBeTruthy();
  });

  it("chips: time of day, not in a team, no time of day", () => {
    render(<TeamsAdmin data={teams} actions={{ make: noop, change: noop, saveTimes: noop, message: noop }} canWrite />);
    expect(within(screen.getByRole("group", { name: "Show" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Everyone 6", "Morning 3", "Evening 2", "Not in a team 1", "No time of day 1"]);
    fireEvent.click(screen.getByRole("button", { name: "No time of day 1" }));
    expect(screen.getByText("Omar Bose")).toBeTruthy();
    expect(screen.queryByText("Team Pons")).toBeNull();
    type("zzz");
    expect(screen.getByText(/No student matches/)).toBeTruthy();
  });
});

/* ------------------------------------------------------ cohort members */

const mem = (id: string, name: string, o: Partial<CohortMemberV2> = {}): CohortMemberV2 => ({ id, name, email: `${name.split(" ")[0]!.toLowerCase()}@example.com`, roll: null, account: { label: "Active", tone: "ok" }, scope: "Full platform", detailsPending: false, ...o });
const members = [mem("1", "Zoya Khan", { detailsPending: true }), mem("2", "Asha Rao", { account: { label: "Not signed in yet", tone: "warn" } }), mem("3", "Dev Shah", { scope: "Lectures only", email: "d.shah@clinic.example" })];

describe("Cohort members", () => {
  it("a short list has no finder", () => {
    render(<CohortMembersList members={members} />);
    expect(screen.queryByRole("search")).toBeNull();
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(4);
  });

  it("chips are built from what is in the list", () => {
    expect(memberChips(members).map((c) => c.label)).toEqual(["Everyone", "Details pending", "Lectures only", "Not signed in yet"]);
    expect(memberChips([mem("1", "A")]).map((c) => c.label)).toEqual(["Everyone"]);
  });

  it("finds by name or email and counts members", () => {
    render(<CohortMembersList members={members} finderFrom={0} />);
    expect(count()).toBe("3 members");
    type("clinic", "Find by name, roll or email");
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2);
    expect(within(screen.getByRole("table")).getByText("Dev Shah")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Not signed in yet 1" }));
    expect(within(screen.getByRole("table")).getByText("Asha Rao")).toBeTruthy();
    expect(count()).toBe("1 of 3");
  });
});
