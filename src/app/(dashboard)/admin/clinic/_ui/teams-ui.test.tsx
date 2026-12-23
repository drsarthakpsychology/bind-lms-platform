// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TeamPanel } from "@/components/clinic/team-panel";
import type { ClinicMyTeam, ClinicTeam, ClinicTeamSchedule, ClinicTeamsView } from "@/lib/app-api/contract";
import { TeamScheduleView } from "./team-schedule";
import { TeamsAdmin } from "./teams";
import { clock12, dayKeyLabel, messageLine, scheduleSyncLine } from "./teams-logic";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const view = (over: Partial<ClinicTeamsView> = {}): ClinicTeamsView => ({
  v: 1,
  ready: true,
  cohortId: "c1",
  times: TIMES,
  rule: { min: 5, target: 6, max: 7 },
  teams: [],
  students: Array.from({ length: 12 }, (_, i) => ({ userId: `u${i}`, name: `Student ${i}`, roll: null, batch: "morning" as const, teamId: null })),
  waiting: [
    { batch: "morning", count: 12, suggestedLeads: 2, leadsNeeded: 2, hasTeams: false },
    { batch: "evening", count: 0, suggestedLeads: 0, leadsNeeded: 0, hasTeams: false },
  ],
  ...over,
});
const noop = async () => ({ ok: true as const, data: undefined as never });

describe("teams words", () => {
  it("times and lines", () => {
    expect(clock12("11:00")).toBe("11 am");
    expect(clock12("14:00")).toBe("2 pm");
    expect(clock12("17:30")).toBe("5:30 pm");
    expect(dayKeyLabel("2026-12-08|morning")).toBe("Tue 8 Dec, morning");
    expect(scheduleSyncLine({ added: 4, removed: 2, moved: 0, notified: 3, newTeams: ["Team Pons"] })).toBe("New team: Team Pons. Schedule updated: 4 OPD days added, 2 removed. 3 students told.");
    expect(scheduleSyncLine({ added: 0, removed: 0, moved: 0, notified: 0, newTeams: [] })).toBe("Saved. The schedule did not need to change.");
  });

  it("message results in words", () => {
    expect(messageLine({ notified: 2, failed: 0 })).toBe("Message sent to 2 students.");
    expect(messageLine({ notified: 1, failed: 0 })).toBe("Message sent to 1 student.");
    expect(messageLine({ notified: 1, failed: 1 })).toBe("1 told, 1 not told.");
    expect(messageLine({ notified: 0, failed: 2 })).toBe("Nobody was reached. Try again.");
  });
});

describe("TeamsAdmin", () => {
  it("shows the times, suggests leads and makes teams of any size", async () => {
    const make = vi.fn(async () => ({ ok: false as const, error: "x" }));
    render(<TeamsAdmin data={view()} actions={{ make, change: noop, saveTimes: noop, message: noop }} canWrite />);
    expect(screen.getByText("Morning, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText(/Tick about 2 leads \(at least 2\)/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Student 0"));
    // One lead can carry any number of students: no "too many in each team" block.
    const button = screen.getByRole("button", { name: "Make 1 team" }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    fireEvent.click(screen.getByLabelText("Student 5"));
    expect(screen.getByText("About 6 in each team.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Make 2 teams" }));
      fireEvent.click(screen.getByRole("button", { name: /Mak/ }));
    });
    expect(make).toHaveBeenCalledTimes(1);
    expect(make).toHaveBeenCalledWith({ cohortId: "c1", batch: "morning", leadIds: ["u0", "u5"] });
  });

  it("says not ready before the database step", () => {
    render(<TeamsAdmin data={view({ ready: false })} actions={{ make: noop, change: noop, saveTimes: noop, message: noop }} canWrite />);
    expect(screen.getByText(/not switched on yet/)).toBeTruthy();
  });

  it("flags a team with no lead", () => {
    const team = { id: "t1", name: "Team Pons", batch: "morning" as const, position: 0, leadId: null, members: [{ userId: "u1", name: "Late", roll: null, lead: false, fixedWeekday: 2, batchMismatch: false }], days: 3, small: true, big: false };
    render(<TeamsAdmin data={view({ teams: [team], waiting: [] })} actions={{ make: noop, change: noop, saveTimes: noop, message: noop }} canWrite={false} />);
    expect(screen.getByText("Pick a lead")).toBeTruthy();
    expect(screen.getByText("Comes on Tue")).toBeTruthy();
  });

  it("asks before a move, saying the time of day changes; take out and delete an empty team ask first", async () => {
    const cortex = { id: "t1", name: "Team Cortex", batch: "morning" as const, position: 0, leadId: "u1", members: [{ userId: "u1", name: "Asha", roll: null, lead: true, fixedWeekday: null, batchMismatch: false }], days: 3, small: true, big: false };
    const pons = { id: "t2", name: "Team Pons", batch: "evening" as const, position: 0, leadId: null, members: [], days: 0, small: true, big: false };
    const change = vi.fn(async () => ({ ok: true as const, data: { view: view(), sync: null } }));
    render(<TeamsAdmin data={view({ teams: [cortex, pons], waiting: [] })} actions={{ make: noop, change, saveTimes: noop, message: noop }} canWrite />);
    fireEvent.change(screen.getByLabelText("Move Asha to"), { target: { value: "t2" } });
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByText("Move Asha to Team Pons?")).toBeTruthy();
    expect(screen.getByText(/Asha's time of day changes to evening \(5 pm to 8 pm\)/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Move" }));
    });
    expect(change).toHaveBeenCalledWith({ cohortId: "c1", action: "move", teamId: "t2", userId: "u1" });
    fireEvent.click(screen.getByRole("button", { name: "Take out" }));
    expect(screen.getByText("Take Asha out of Team Cortex?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Take out" }).at(-1)!);
    });
    expect(change).toHaveBeenLastCalledWith({ cohortId: "c1", action: "remove", teamId: "t1", userId: "u1" });
    // Only an empty team has Delete, under its three dots.
    fireEvent.pointerDown(screen.getByRole("button", { name: "More for Team Pons" }), { button: 0, ctrlKey: false, pointerType: "mouse" });
    fireEvent.click(screen.getByRole("menuitem", { name: /Delete team/ }));
    expect(screen.getByText("Delete Team Pons?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Delete team" }).at(-1)!);
    });
    expect(change).toHaveBeenLastCalledWith({ cohortId: "c1", action: "delete", teamId: "t2" });
  });
});

describe("TeamsAdmin: message and add a student", () => {
  const team = (over: Partial<ClinicTeam> = {}) => ({
    id: "t1",
    name: "Team Cortex",
    batch: "morning" as const,
    position: 0,
    leadId: "u1",
    members: [
      { userId: "u1", name: "Asha", roll: null, lead: true, fixedWeekday: null, batchMismatch: false },
      { userId: "u2", name: "Bina", roll: null, lead: false, fixedWeekday: null, batchMismatch: false },
    ],
    days: 3,
    small: false,
    big: false,
    ...over,
  });

  it("messages every member and says how many were told", async () => {
    const message = vi.fn(async () => ({ ok: true as const, data: { notified: 2, failed: 0, total: 2 } }));
    render(<TeamsAdmin data={view({ teams: [team()], waiting: [] })} actions={{ make: noop, change: noop, saveTimes: noop, message }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Message team" }));
    fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Rooms" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Now in room 3." } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(message).toHaveBeenCalledWith({ cohortId: "c1", teamId: "t1", subject: "Rooms", text: "Now in room 3." });
    expect(screen.getByText("Message sent to 2 students.")).toBeTruthy();
  });

  it("says who was not told on a partial send", async () => {
    const message = vi.fn(async () => ({ ok: true as const, data: { notified: 1, failed: 1, total: 2 } }));
    render(<TeamsAdmin data={view({ teams: [team()], waiting: [] })} actions={{ make: noop, change: noop, saveTimes: noop, message }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Message team" }));
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hi" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send" }));
    });
    expect(screen.getByText("1 told, 1 not told.")).toBeTruthy();
  });

  it("adds a waiting student to a team in one step", async () => {
    const change = vi.fn(async () => ({ ok: true as const, data: { view: view(), sync: null } }));
    render(<TeamsAdmin data={view({ teams: [team({ members: [] })], waiting: [] })} actions={{ make: noop, change, saveTimes: noop, message: noop }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Add student" }));
    fireEvent.change(screen.getByLabelText("Add a student"), { target: { value: "u0" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Add" }));
    });
    expect(change).toHaveBeenCalledWith({ cohortId: "c1", action: "move", teamId: "t1", userId: "u0" });
  });
});

describe("TeamScheduleView", () => {
  const sched: ClinicTeamSchedule = {
    v: 1, ready: true, cohortId: "c1", teamsOn: true, today: "2026-12-07", freezeUntil: "2026-12-14",
    days: [{ date: "2026-12-07", weekday: 1, batch: "morning", seats: 6, team: { id: "t1", name: "Team Cortex" }, frozen: true, people: [{ userId: "a", name: "Asha", teamName: "Team Cortex", extra: false }, { userId: "b", name: "Bina", teamName: "Team Pons", extra: true }] }],
    pending: [{ userId: "a", name: "Asha", added: ["2026-12-15|morning"], removed: [] }],
    overflow: [], short: [], unplaced: 0,
  };
  it("shows the team of each day, extra students, and what would change", () => {
    render(<TeamScheduleView data={sched} update={noop} canWrite />);
    expect(screen.getByText("Team Cortex")).toBeTruthy();
    expect(screen.getByText(/Bina \(extra, Team Pons\)/)).toBeTruthy();
    expect(screen.getByText("Gets: Tue 15 Dec, morning")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Update schedule" })).toBeTruthy();
  });
  it("Find a student keeps only that student's days and marks the name", () => {
    const two: ClinicTeamSchedule = { ...sched, days: [...sched.days, { date: "2026-12-08", weekday: 2, batch: "evening", seats: 6, team: { id: "t2", name: "Team Pons" }, frozen: false, people: [{ userId: "b", name: "Bina", teamName: "Team Pons", extra: false }] }] };
    render(<TeamScheduleView data={two} update={noop} canWrite={false} />);
    expect(screen.getAllByRole("listitem").filter((li) => li.closest('[aria-label="OPD days"]')).length).toBe(2);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a student" }), { target: { value: "ash" } });
    const days = screen.getAllByRole("listitem").filter((li) => li.closest('[aria-label="OPD days"]'));
    expect(days.length).toBe(1);
    expect(days[0].querySelector("mark")?.textContent).toBe("Asha");
    expect(screen.getByText("1 of 2")).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Find a student" }), { target: { value: "zzz" } });
    expect(screen.getByText(/No student with that name is on the schedule/)).toBeTruthy();
  });
});

describe("TeamPanel (student)", () => {
  const mine: ClinicMyTeam = {
    v: 1, ready: true, cohortId: "c1", batch: "morning", times: TIMES,
    team: { id: "t1", name: "Team Cortex", batch: "morning", lead: { userId: "a", name: "Asha" }, members: [{ userId: "a", name: "Asha", lead: true }, { userId: "b", name: "Bina", lead: false }] },
    request: null, canRequest: true,
  };
  it("shows my team and asks for the same day every week once", async () => {
    const ask = vi.fn(async () => ({ ok: true as const, data: null }));
    render(<TeamPanel data={mine} actions={{ ask, withdraw: noop }} />);
    expect(screen.getByText("Team Cortex")).toBeTruthy();
    expect(screen.getByText("Bina")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ask to come on the same day every week" }));
    fireEvent.click(screen.getByRole("radio", { name: "Tue" }));
    fireEvent.change(screen.getByLabelText("Why"), { target: { value: "College on other days" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    });
    expect(ask).toHaveBeenCalledWith({ weekday: 2, reason: "College on other days" });
  });
  it("shows nothing before OPD teams are switched on, and the status of a request", () => {
    const { container } = render(<TeamPanel data={{ ...mine, ready: false }} actions={{ ask: noop, withdraw: noop }} />);
    expect(container.textContent).toBe("");
    render(<TeamPanel data={{ ...mine, canRequest: false, request: { id: "r", weekday: 4, reason: "Work", status: "pending", decisionNote: null, createdAt: "", decidedAt: null } }} actions={{ ask: noop, withdraw: noop }} />);
    expect(screen.getByText("Every Thursday")).toBeTruthy();
    expect(screen.getByText("Waiting")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeTruthy();
  });
});
