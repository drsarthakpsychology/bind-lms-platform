import { act, fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdScreen } from "@/clinic/admin/opd";
import { AdminTeamsScreen } from "@/clinic/admin/teams";
import { TeamPart } from "@/clinic/screens/team-part";
import { clock12, dayKeyLabel, moveLine, readMyTeam, readQueue, readSchedule, readTeams, removeLine, syncLine, timesLine } from "@/clinic/teams";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };

describe("OPD teams: reading the server", () => {
  it("an older server or a missing database step reads as not ready, with the default times", () => {
    const t = readMyTeam({ ready: false });
    expect(t).toMatchObject({ ready: false, team: null, request: null, times: TIMES });
    expect(readMyTeam(null).ready).toBe(false);
    expect(readTeams({}).teams).toEqual([]);
    expect(readQueue(undefined).requests).toEqual([]);
    expect(readSchedule({ ready: true, days: [{ date: "2026-12-07", batch: "morning", team: null, people: null }] }).days[0]).toMatchObject({ team: null, people: [], seats: 0 });
  });
  it("keeps good times and drops bad ones", () => {
    expect(readMyTeam({ ready: true, times: { morning: { start: "10:30", end: "13:30" }, evening: { start: "x", end: 5 } } }).times).toEqual({ morning: { start: "10:30", end: "13:30" }, evening: TIMES.evening });
  });
  it("words", () => {
    expect(clock12("14:00")).toBe("2 pm");
    expect(timesLine(TIMES, "evening")).toBe("5 pm to 8 pm");
    expect(dayKeyLabel("2026-12-08|morning")).toBe("Tue 8 Dec, morning");
    expect(syncLine({ added: 3, removed: 1, moved: 0, notified: 2, newTeams: [] })).toBe("3 OPD days added, 1 removed. 2 told");
  });
  it("says what a move and a take out do", () => {
    expect(moveLine("Asha", { name: "Team Amygdala", batch: "evening" }, "morning", TIMES, "2026-12-14")).toBe("Asha's time of day changes to evening (5 pm to 8 pm). Their OPD days change to Team Amygdala's days from Mon 14 Dec on. Days before that stay. They get a notice.");
    expect(moveLine("Asha", { name: "Team Amygdala", batch: "morning" }, "morning", TIMES, null)).toBe("Their OPD days change to Team Amygdala's days. Days before that stay. They get a notice.");
    expect(removeLine("Asha", "Team Cortex")).toContain("Their OPD days stay as they are until they join a team.");
  });
});

const MINE: W.ClinicMyTeam = {
  v: 1, ready: true, cohortId: "c1", batch: "morning", times: TIMES,
  team: { id: "t1", name: "Team Cortex", batch: "morning", lead: { userId: "a", name: "Asha" }, members: [{ userId: "a", name: "Asha", lead: true }, { userId: "b", name: "Bina", lead: false }] },
  request: null, canRequest: true,
};

describe("OPD teams: student", () => {
  afterEach(() => jest.restoreAllMocks());

  it("shows nothing before OPD teams are on", async () => {
    await render(<TeamPart data={{ ...MINE, ready: false }} />);
    expect(screen.queryByTestId("opd-team-part")).toBeNull();
  });

  it("shows my team and sends one same day every week request", async () => {
    const post = jest.spyOn(api, "post").mockImplementation((async () => ({ ...MINE, canRequest: false, request: { id: "r1", weekday: 2, reason: "College", status: "pending", decisionNote: null, createdAt: "", decidedAt: null } })) as never);
    await render(<TeamPart data={MINE} />);
    expect(screen.getByTestId("opd-team-name")).toBeTruthy();
    expect(screen.getByText("Bina")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("opd-fixed-open"));
    await fireEvent.press(screen.getByTestId("opd-fixed-day-2"));
    await fireEvent.changeText(screen.getByTestId("opd-fixed-reason"), "College on other days");
    await act(async () => {
      fireEvent.press(screen.getByTestId("opd-fixed-send"));
      fireEvent.press(screen.getByTestId("opd-fixed-send"));
    });
    await wf(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post).toHaveBeenCalledWith("/clinic/opd/day-request", { weekday: 2, reason: "College on other days" });
  });

  it("an older answer with batch null (a schedule made from preferences) shows the team and no same day every week", async () => {
    await render(<TeamPart data={readMyTeam({ ...MINE, batch: null, canRequest: false })} />);
    expect(screen.getByTestId("opd-team-name")).toBeTruthy();
    expect(screen.getByText("Bina")).toBeTruthy();
    expect(screen.queryByText("Same day every week")).toBeNull();
    expect(screen.queryByTestId("opd-fixed-open")).toBeNull();
  });

  it("in round mode (asked with ?mode=round) the batch is kept but same day every week stays hidden", async () => {
    const t = readMyTeam({ ...MINE, mode: "round", canRequest: false, request: { id: "r1", weekday: 4, reason: "Work", status: "approved", decisionNote: null, createdAt: "", decidedAt: null } });
    expect(t.mode).toBe("round");
    await render(<TeamPart data={t} />);
    expect(screen.getByTestId("opd-team-name")).toBeTruthy();
    expect(screen.queryByText("Same day every week")).toBeNull();
    expect(readMyTeam(MINE).mode).toBeUndefined();
  });

  it("shows the request and its status", async () => {
    await render(<TeamPart data={{ ...MINE, canRequest: false, request: { id: "r1", weekday: 4, reason: "Work", status: "approved", decisionNote: null, createdAt: "", decidedAt: null } }} />);
    expect(screen.getByText("Every Thursday")).toBeTruthy();
    expect(screen.getByText("Approved")).toBeTruthy();
    expect(screen.getByTestId("opd-fixed-withdraw")).toBeTruthy();
    expect(screen.queryByTestId("opd-fixed-open")).toBeNull();
  });
});

const VIEW: W.ClinicTeamsView = {
  v: 1, ready: true, cohortId: "c2", times: TIMES, rule: { min: 5, target: 6, max: 7 },
  teams: [{ id: "t1", name: "Team Cortex", batch: "evening", position: 0, leadId: null, members: [{ userId: "e1", name: "Esha", roll: null, lead: false, fixedWeekday: 2, batchMismatch: false }], days: 4, small: true, big: false }],
  students: [...Array.from({ length: 12 }, (_, i) => ({ userId: `m${i}`, name: `Student ${i}`, roll: null, batch: "morning" as const, teamId: null })), { userId: "e1", name: "Esha", roll: null, batch: "evening" as const, teamId: "t1" }],
  waiting: [{ batch: "morning", count: 12, suggestedLeads: 2, leadsNeeded: 2, hasTeams: false }, { batch: "evening", count: 0, suggestedLeads: 0, leadsNeeded: 0, hasTeams: true }],
};
const SCHEDULE: W.ClinicTeamSchedule = {
  v: 1, ready: true, cohortId: "c2", teamsOn: true, today: "2026-12-07", freezeUntil: "2026-12-14",
  days: [{ date: "2026-12-07", weekday: 1, batch: "evening", seats: 6, team: { id: "t1", name: "Team Cortex" }, frozen: true, people: [{ userId: "e1", name: "Esha", teamName: "Team Cortex", extra: false }] }],
  pending: [{ userId: "e1", name: "Esha", added: ["2026-12-15|evening"], removed: [] }], overflow: [], short: [], unplaced: 0,
};

describe("OPD teams: admin", () => {
  let ready = true;
  beforeEach(async () => {
    ready = true;
    mock.reset();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
    const get = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) => {
      if (path === "/clinic/admin/opd/teams") return ready ? VIEW : { ready: false };
      if (path === "/clinic/admin/opd/schedule") return SCHEDULE;
      if (path === "/clinic/admin/opd/day-requests") return { v: 1, ready: true, requests: [{ id: "r1", userId: "e1", weekday: 2, reason: "College", status: "pending", decisionNote: null, createdAt: "", decidedAt: null, name: "Esha", roll: null, batch: "evening", teamName: "Team Cortex", warning: null }] };
      return get(path, opts);
    }) as never);
  });
  afterEach(() => jest.restoreAllMocks());

  it("a cohort on preferences says so and links to OPD schedule", async () => {
    const before = (api.get as unknown as jest.Mock).getMockImplementation()!;
    jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) => (path === "/clinic/admin/opd/teams" ? { ...VIEW, mode: "round" } : before(path, opts))) as never);
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("teams-round-mode")).toBeTruthy());
    expect(screen.getByTestId("teams-round-open")).toBeTruthy();
  });

  it("shows not ready before the database step", async () => {
    ready = false;
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("teams-not-ready")).toBeTruthy());
  });

  it("teams: the times, a team with no lead, and picking leads (too few blocked, one send)", async () => {
    const post = jest.spyOn(api, "post").mockImplementation((async () => ({ view: VIEW, sync: { added: 10, removed: 0, moved: 0, notified: 12, newTeams: [] } })) as never);
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByText("Evening, 5 pm to 8 pm")).toBeTruthy());
    expect(screen.getByText("Pick a lead")).toBeTruthy();
    expect(screen.getByText("Comes on Tue")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("make-morning"));
    await wf(() => expect(screen.getByTestId("lead-sheet")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("lead-m0"));
    expect(screen.getByTestId("lead-line").props.children).toBe("Too many in each team. Pick 1 more.");
    await fireEvent.press(screen.getByTestId("lead-m6"));
    expect(screen.getByTestId("lead-line").props.children).toBe("About 6 in each team.");
    await act(async () => {
      fireEvent.press(screen.getByTestId("lead-make"));
      fireEvent.press(screen.getByTestId("lead-make"));
    });
    await wf(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post).toHaveBeenCalledWith("/clinic/admin/opd/teams", { cohortId: "c2", batch: "morning", leadIds: ["m0", "m6"] });
  });

  it("finder: a name typed shows that student's team at once, and a tap opens the same sheet as their team card", async () => {
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("team-find-search")).toBeTruthy());
    expect(within(screen.getByTestId("screen-pinned")).getByTestId("team-find-search")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("team-find-search"), "esh");
    await wf(() => expect(screen.getByTestId("team-found-e1")).toBeTruthy());
    expect(screen.getByText("Evening · Team Cortex")).toBeTruthy();
    // Nothing else stands between the box and the answer.
    expect(screen.queryByTestId("make-morning")).toBeNull();
    expect(screen.queryByTestId("team-found-m0")).toBeNull();
    await fireEvent.press(screen.getByTestId("team-found-e1"));
    await wf(() => expect(screen.getByTestId("member-sheet")).toBeTruthy());
    expect(screen.getByTestId("member-remove")).toBeTruthy();
  });

  it("day requests and the schedule", async () => {
    const post = jest.spyOn(api, "post").mockImplementation((async () => ({})) as never);
    await render(<AdminTeamsScreen />);
    await fireEvent.press(screen.getByText("Same day every week requests"));
    await wf(() => expect(screen.getByTestId("dayreq-r1")).toBeTruthy());
    expect(screen.getByText(/Every Tuesday/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("dayreq-r1-approve"));
    // Asks first, in a sheet with a note; nothing is sent on the first tap.
    await wf(() => expect(screen.getByTestId("dayreq-sheet")).toBeTruthy());
    expect(post).not.toHaveBeenCalled();
    expect(screen.getByTestId("dayreq-sheet-line").props.children).toBe("Esha comes every Tuesday instead of with their team from Mon 14 Dec on. Days before that stay. They get a notice.");
    await act(async () => {
      fireEvent.press(screen.getByTestId("dayreq-go"));
      fireEvent.press(screen.getByTestId("dayreq-go"));
    });
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/day-requests/r1", { decision: "approve" }));
    expect(post).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText("Schedule"));
    await wf(() => expect(screen.getByTestId("sched-2026-12-07-evening")).toBeTruthy());
    expect(screen.getByTestId("sched-waiting")).toBeTruthy();
    expect(screen.getByText("Team Cortex")).toBeTruthy();
  });

  it("moving a student asks first and says their time of day changes; taking out and deleting an empty team", async () => {
    const two: W.ClinicTeamsView = {
      ...VIEW,
      teams: [VIEW.teams[0]!, { id: "t2", name: "Team Amygdala", batch: "morning", position: 1, leadId: null, members: [], days: 0, small: true, big: false }],
    };
    const before = (api.get as unknown as jest.Mock).getMockImplementation()!;
    jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) => (path === "/clinic/admin/opd/teams" ? two : before(path, opts))) as never);
    const patch = jest.spyOn(api, "patch").mockImplementation((async () => ({ view: two, sync: { added: 2, removed: 2, moved: 0, notified: 1, newTeams: [] } })) as never);
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("member-e1")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("member-e1"));
    await wf(() => expect(screen.getByTestId("move-t2")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("move-t2"));
    await wf(() => expect(screen.getByTestId("member-confirm-line")).toBeTruthy());
    expect(patch).not.toHaveBeenCalled();
    expect(screen.getByTestId("member-confirm-line").props.children).toContain("Esha's time of day changes to morning (11 am to 2 pm)");
    await act(async () => {
      fireEvent.press(screen.getByTestId("member-confirm-go"));
      fireEvent.press(screen.getByTestId("member-confirm-go"));
    });
    await wf(() => expect(patch).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/teams", { cohortId: "c2", action: "move", teamId: "t2", userId: "e1" });
    // Take out of the team: asks first.
    await fireEvent.press(screen.getByTestId("member-e1"));
    await wf(() => expect(screen.getByTestId("member-remove")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("member-remove"));
    await wf(() => expect(screen.getByTestId("member-confirm-go")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("member-confirm-go"));
    });
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/teams", { cohortId: "c2", action: "remove", teamId: "t1", userId: "e1" }));
    // The empty team can be deleted, after a confirm.
    await fireEvent.press(screen.getByTestId("delete-t2"));
    await wf(() => expect(screen.getByTestId("delete-confirm")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("confirm-go"));
    });
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/teams", { cohortId: "c2", action: "delete", teamId: "t2" }));
    expect(screen.queryByTestId("delete-t1")).toBeNull();
  });

  it("a delete that fails keeps the sheet open with the reason", async () => {
    const two: W.ClinicTeamsView = {
      ...VIEW,
      teams: [VIEW.teams[0]!, { id: "t2", name: "Team Amygdala", batch: "morning", position: 1, leadId: null, members: [], days: 0, small: true, big: false }],
    };
    const before = (api.get as unknown as jest.Mock).getMockImplementation()!;
    jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) => (path === "/clinic/admin/opd/teams" ? two : before(path, opts))) as never);
    jest.spyOn(api, "patch").mockRejectedValue(new ApiFailure("conflict", "Only an empty team can be deleted. Move or take out its students first.", 409));
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("delete-t2")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("delete-t2"));
    await wf(() => expect(screen.getByTestId("delete-confirm")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("confirm-go"));
    });
    await wf(() => expect(screen.getByTestId("delete-error").props.children).toBe("Only an empty team can be deleted. Move or take out its students first."));
    expect(screen.getByTestId("delete-confirm")).toBeTruthy();
  });

  it("morning and evening times can be changed in the app", async () => {
    const put = jest.spyOn(api, "put").mockImplementation((async () => ({ morning: { start: "10:30", end: "13:30" }, evening: TIMES.evening })) as never);
    await render(<AdminTeamsScreen />);
    await wf(() => expect(screen.getByTestId("times-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("times-open"));
    await wf(() => expect(screen.getByTestId("times-sheet")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("times-morning-start"), "2 pm");
    await fireEvent.press(screen.getByTestId("times-save"));
    await wf(() => expect(screen.getByTestId("times-error")).toBeTruthy());
    expect(put).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("times-morning-start"), "10:30 am");
    await fireEvent.changeText(screen.getByTestId("times-morning-end"), "1:30 pm");
    await act(async () => {
      fireEvent.press(screen.getByTestId("times-save"));
    });
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/admin/opd/times", { cohortId: "c2", times: { morning: { start: "10:30", end: "13:30" }, evening: TIMES.evening } }));
  });

  it("a decided request can be changed, with change sent", async () => {
    const before = (api.get as unknown as jest.Mock).getMockImplementation()!;
    jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) =>
      path === "/clinic/admin/opd/day-requests"
        ? { v: 1, ready: true, requests: [{ id: "r2", userId: "e1", weekday: 4, reason: "Work", status: "approved", decisionNote: null, createdAt: "", decidedAt: "", name: "Esha", roll: null, batch: "evening", teamName: "Team Cortex", warning: null }] }
        : before(path, opts)) as never);
    const post = jest.spyOn(api, "post").mockImplementation((async () => ({})) as never);
    await render(<AdminTeamsScreen />);
    await fireEvent.press(screen.getByText("Same day every week requests"));
    await wf(() => expect(screen.getByTestId("dayreq-r2-change")).toBeTruthy());
    expect(screen.queryByTestId("dayreq-r2-approve")).toBeNull();
    await fireEvent.press(screen.getByTestId("dayreq-r2-change"));
    await wf(() => expect(screen.getByTestId("dayreq-sheet-line").props.children).toContain("comes with their team again"));
    await fireEvent.changeText(screen.getByTestId("dayreq-note"), "Thursdays are full");
    await act(async () => {
      fireEvent.press(screen.getByTestId("dayreq-go"));
    });
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/day-requests/r2", { decision: "reject", note: "Thursdays are full", change: true }));
  });

  it("the old OPD timetable shows one line and a button to OPD teams in team mode", async () => {
    await render(<AdminOpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-by-teams")).toBeTruthy());
    expect(screen.getByTestId("opd-open-teams")).toBeTruthy();
    expect(screen.queryByTestId("opd-generate")).toBeNull();
  });
});
