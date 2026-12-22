// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicDayRequestQueue, ClinicRoundAdmin, ClinicRoundPreview } from "@/lib/app-api/contract";
import { PrefsTab, RoundNotReady } from "./round";
import { RoundLeads } from "./round-leads";
import {
  NOT_READY_LINE,
  answeredLine,
  countsLine,
  defaultTab,
  fairnessLines,
  leadsLiveLines,
  publishAsk,
  publishedLine,
  remakeAsk,
  remindAsk,
  roomLines,
  shuffleAsk,
  suggestLine,
  swapLine,
  ruleLine,
} from "./round-logic";
import { GiveDaysAgain, RoundPreview } from "./round-preview";
import { PLANNER_ON_LINE, RoundMake, makeBlockedWhy } from "./round-make";
import { DayRequestQueue, noReplacementLine } from "./team-schedule";
import { addDays, localDate } from "@/lib/clinic/time";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined, refresh: () => undefined }) }));

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const RID = "11111111-1111-4111-8111-111111111111";
const person = (i: number, timePref: "morning" | "evening" | "either" | null, answered = true) => ({
  userId: `u${i}`,
  name: `Student ${i}`,
  roll: null,
  answered,
  timePref,
  weekdays: answered ? [1, 3] : [],
  away: 0,
  awayDates: [],
  submittedAt: null,
  filledByAdmin: false,
  lead: false,
  source: (answered ? "form" : "none") as "form" | "none",
  inSchedule: false,
});
const admin = (over: Partial<ClinicRoundAdmin> = {}): ClinicRoundAdmin => ({
  v: 1,
  ready: true,
  cohortId: "c1",
  canWrite: true,
  mode: "round",
  times: TIMES,
  round: { id: RID, status: "collecting", closesAt: "2026-12-20T15:30:00.000Z", startDate: "2027-01-04", endDate: "2027-02-28", maxUnavailable: 8, leadIds: [], edits: 0, madeAt: null, publishedAt: null, open: true },
  answered: { count: 41, total: 66 },
  counts: { morning: 24, evening: 13, either: 4, none: 25 },
  people: [...Array.from({ length: 38 }, (_, i) => person(i, "morning")), ...Array.from({ length: 28 }, (_, i) => person(100 + i, "evening"))],
  leads: { suggested: { morning: 6, evening: 5, total: 11 }, needed: 10, picked: { morning: 0, evening: 0, either: 0 } },
  defaults: { startDate: "2027-01-04", endDate: "2027-02-28", weekdays: [1, 3, 5], seatsPerSession: 7, caseTarget: 7, casesPerVisit: 2 },
  liveTeams: 0,
  history: [],
  ...over,
});
const STATS = {
  time: { asked: 60, got: 58 },
  days: { visits: 264, onTicked: 214, all: 52, most: 11, none: 3 },
  awayClashes: 0,
  cases: { visits: 264, min: 4, max: 4, below: [] },
  sizes: { morning: { teams: 6, min: 6, max: 7 }, evening: { teams: 5, min: 5, max: 6 } },
  noAnswer: 6,
  guests: 2,
};
const member = (u: string, name: string, lead = false, locked = false) => ({ userId: u, name, lead, locked, gotTime: true, onTickedDay: 4, visits: 4, reasons: [] });
const preview = (over: Partial<ClinicRoundPreview> = {}): ClinicRoundPreview => ({
  v: 1,
  roundId: RID,
  status: "draft",
  made: true,
  seed: 1,
  edits: 0,
  visitsEach: 4,
  teams: [
    { key: "k1", teamId: null, name: "Cortex", batch: "morning", leadId: "u1", leadName: "Asha", members: [member("u1", "Asha", true), member("u2", "Ravi", false, true)], days: ["2027-01-05", "2027-01-12"] },
    { key: "k2", teamId: null, name: "Pons", batch: "evening", leadId: "u3", leadName: "Meera", members: [member("u3", "Meera", true)], days: ["2027-01-06"] },
  ],
  days: [{ date: "2027-01-05", weekday: 2, batch: "morning", seats: 7, used: 2, teams: ["Cortex"], guests: [] }],
  stats: STATS,
  room: { morning: { need: 24, have: 26 }, evening: { need: 20, have: 26 } },
  problems: [],
  stale: [],
  noSession: [],
  handLeads: 0,
  ...over,
});
const actions = { edit: vi.fn(), make: vi.fn(), publish: vi.fn(), live: vi.fn(), visitChoices: vi.fn() };
const DASH = /[–—]/;

describe("OPD schedule words", () => {
  it("counts, suggestions and the live lead line", () => {
    const a = admin();
    expect(answeredLine(a)).toBe("41 of 66 have answered");
    expect(countsLine(a.counts)).toBe("Morning 24, Evening 13, Either 4, Not answered 25");
    expect(suggestLine(a)).toBe("So far 38 morning and 28 evening. Pick about 11 leads: 6 morning and 5 evening. Teams are kept balanced.");
    const six = ["u0", "u1", "u2", "u3", "u4", "u5"];
    expect(leadsLiveLines(a.people, [...six, "u100", "u101", "u102", "u103", "u104"])).toEqual([
      { text: "Morning 6 leads for 38 students, Evening 5 leads for 28 students.", alert: false },
      { text: "11 teams of about 6.", alert: false },
    ]);
    expect(leadsLiveLines(a.people, ["u0", "u1", "u2", "u3", "u4", "u100", "u101", "u102", "u103"])).toEqual([
      { text: "Morning 5 leads for 38 students, Evening 4 leads for 28 students.", alert: false },
      { text: "9 teams of about 7.", alert: false },
    ]);
  });

  it("the lead check counts only students on the OPD list, and says when answers are missing", () => {
    // Owner, 21 Dec 2026: 10 leads picked, yet "add one more". Students off the OPD list were counted.
    const onList = [...Array.from({ length: 13 }, (_, i) => person(i, "morning")), person(13, "evening"), person(14, "evening"), person(15, "either"), ...Array.from({ length: 49 }, (_, i) => person(200 + i, null, false))];
    const offList = Array.from({ length: 4 }, (_, i) => ({ ...person(300 + i, "morning"), taking: false }));
    const people = [...onList.map((p) => ({ ...p, taking: true })), ...offList];
    const leads = ["u0", "u1", "u2", "u3", "u200", "u201", "u202", "u203", "u204", "u205"];
    const lines = leadsLiveLines(people, leads);
    expect(lines.some((l) => l.alert)).toBe(false);
    expect(lines[0]!.text).toMatch(/^Morning \d+ leads for \d+ students, Evening \d+ leads? for \d+ students\.$/);
    const nums = [...lines[0]!.text.matchAll(/(\d+) leads? for (\d+) students/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(nums.reduce((n, [l]) => n + l!, 0)).toBe(10);
    expect(nums.reduce((n, [, s]) => n + s!, 0)).toBe(65);
    expect(lines.at(-1)!.text).toBe("49 have not answered yet, so these numbers will change.");
    for (const l of lines) expect(l.text).not.toMatch(DASH);
  });

  it("room, fairness and publish lines", () => {
    expect(roomLines({ morning: { need: 24, have: 26, teams: 6 }, evening: { need: 20, have: 16, teams: 5 } }, 4).map((l) => l.text)).toEqual([
      "Each student needs 4 OPD visits.",
      "Morning: 24 visits needed, your dates hold 26 seats.",
      "Evening is short by 4 seats. Add an evening day of the week, a later end date, or more students in one session.",
    ]);
    const lines = fairnessLines(STATS, { people: 66, visitsEach: 4, casesPerVisit: 2, names: (u) => u });
    expect(lines.map((l) => l.text)).toEqual([
      "Morning or evening: 58 of 60 got what they asked for.",
      "Days: 81 of every 100 OPD visits fall on a day the student ticked.",
      "Dates away: no student is placed on a date they cannot come.",
      "Cases: every student has 4 visits, about 8 cases.",
      "Teams: morning 6 teams of 6 or 7. Evening 5 teams of 5 or 6.",
      "Not answered: 6 students, placed where there was room.",
    ]);
    expect(lines[1]!.sub).toBe("52 students have every visit on a ticked day, 11 have most, 3 have none.");
    const short = fairnessLines({ ...STATS, cases: { visits: 259, min: 3, max: 4, below: ["u1", "u2"] } }, { people: 66, visitsEach: 4, casesPerVisit: 2, names: (u) => u });
    expect(short.find((l) => l.key === "cases")).toEqual({ key: "cases", text: "64 students have 4 visits. 2 have 3 visits, about 6 cases.", sub: "u1, u2" });
    expect(publishAsk({ start: "2027-01-04", end: "2027-02-28", students: 66, tell: true })).toBe("Publish the OPD schedule for 4 Jan to 28 Feb? 66 students will be told once.");
    expect(publishAsk({ start: "2027-01-04", end: "2027-02-28", students: 66, tell: false })).toBe("Publish the OPD schedule for 4 Jan to 28 Feb? Students are not told.");
    expect(remindAsk(25)).toBe("Remind 25 students who have not answered?");
    expect(remakeAsk(0)).toBeNull();
    expect(remakeAsk(3)).toBe("You made 3 changes by hand. Keep those moves?");
    expect(noReplacementLine("Asha", "2027-01-05")).toBe("Asha loses Tue 5 Jan and gets no other day. Asha is told.");
    expect(publishedLine({ published: 260, removed: 0, notified: 66, teams: 11, archived: 0, already: false })).toBe("Published. 66 students told.");
    expect(publishedLine({ published: 0, removed: 0, notified: 0, teams: 11, archived: 0, already: true })).toBe("This schedule was already published. Nobody was told again.");
    expect(shuffleAsk(preview())).toEqual({ moved: 1, title: "You moved 1 student by hand. Keep those moves?", body: null });
    expect(shuffleAsk(preview({ handLeads: 2 }))).toEqual({ moved: 1, title: "You moved 1 student by hand. Keep those moves?", body: "Lead changes made by hand are not kept." });
    const unlocked = preview().teams.map((t) => ({ ...t, members: t.members.map((m) => ({ ...m, locked: false })) }));
    expect(shuffleAsk({ teams: unlocked, handLeads: 1 })).toEqual({ moved: 0, title: "Shuffle teams again?", body: "Lead changes made by hand are not kept." });
    expect(shuffleAsk({ teams: unlocked, handLeads: 0 })).toEqual({ moved: 0, title: "Shuffle teams again?", body: "Teams and days are made again from the answers." });
    for (const l of [...lines.map((x) => x.text), NOT_READY_LINE, suggestLine(admin())]) expect(l).not.toMatch(DASH);
  });

  it("opens the step that fits", () => {
    const r = admin().round!;
    expect(defaultTab(admin({ round: null }))).toBe("prefs");
    expect(defaultTab(admin())).toBe("prefs");
    expect(defaultTab(admin({ round: { ...r, status: "closed" } }))).toBe("leads");
    expect(defaultTab(admin({ round: { ...r, status: "closed", leadIds: ["u1"] } }))).toBe("make");
    expect(defaultTab(admin({ round: { ...r, status: "draft" } }))).toBe("preview");
    expect(defaultTab(admin({ round: { ...r, status: "published" } }))).toBe("published");
  });
});

describe("OPD schedule screens", () => {
  it("not switched on: one line", () => {
    render(<RoundNotReady />);
    expect(screen.getByText(NOT_READY_LINE)).toBeTruthy();
  });

  it("preferences: buttons for the Super Admin, none for view-only", async () => {
    const remind = vi.fn(async () => ({ ok: true as const, data: { notified: 25 } }));
    const { unmount } = render(<PrefsTab data={admin()} actions={{ open: vi.fn(), patch: vi.fn(), remind }} canWrite />);
    expect(screen.getByText("41 of 66 have answered")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remind those who have not" }));
    expect(remind).not.toHaveBeenCalled();
    expect(screen.getByText("Remind 25 students who have not answered?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Remind" }));
    });
    expect(remind).toHaveBeenCalledWith(RID);
    expect(screen.getByText("Reminded 25 students.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close now" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Fill for this student" }).length).toBe(66);
    unmount();
    render(<PrefsTab data={admin({ canWrite: false })} actions={{ open: vi.fn(), patch: vi.fn(), remind }} canWrite={false} />);
    expect(screen.queryByRole("button", { name: /Remind|Close now|Give more time|Cancel this round|Fill for this student/ })).toBeNull();
  });

  it("no round: open preferences asks before it tells everyone", async () => {
    const open = vi.fn(async () => ({ ok: true as const, data: admin() }));
    render(<PrefsTab data={admin({ round: null })} actions={{ open, patch: vi.fn(), remind: vi.fn() }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Open preferences" }));
    expect(screen.getByText("66 students will be told now.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Open preferences" }).at(-1)!);
    });
    expect(open).toHaveBeenCalledTimes(1);
    expect((open.mock.calls as unknown[][])[0]![0]).toMatchObject({ cohortId: "c1", startDate: "2027-01-04", endDate: "2027-02-28", closesTime: "21:00", notify: true });
  });

  it("leads: the suggestion and save; view-only sees the names only", async () => {
    const patch = vi.fn(async () => ({ ok: true as const, data: admin() }));
    const { unmount } = render(<RoundLeads data={admin()} patch={patch} canWrite />);
    expect(screen.getByText(/Pick about 11 leads/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("checkbox")[0]!);
    expect(screen.getByText("Morning 1 lead for 38 students, Evening 0 leads for 28 students.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save leads" }));
    });
    expect(patch).toHaveBeenCalledWith(RID, { action: "leads", leadIds: ["u0"] });
    unmount();
    render(<RoundLeads data={admin({ canWrite: false })} patch={patch} canWrite={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("preview: the fairness strip, publish blocked by a hard problem, no buttons view-only", () => {
    const a = admin({ round: { ...admin().round!, status: "draft", open: false, leadIds: ["u1", "u3"] } });
    const { unmount } = render(<RoundPreview admin={a} preview={preview()} actions={actions} canWrite publishedHref="/x" />);
    expect(screen.getByText("Morning or evening: 58 of 60 got what they asked for.")).toBeTruthy();
    expect(screen.getByText("Team Cortex")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Publish" }) as HTMLButtonElement).disabled).toBe(false);
    unmount();
    const { unmount: u2 } = render(<RoundPreview admin={a} preview={preview({ problems: [{ code: "away", hard: true, text: "Asha is placed on a date away." }] })} actions={actions} canWrite publishedHref="/x" />);
    expect((screen.getByRole("button", { name: "Publish" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/Fix these before you publish: Asha is placed on a date away\./)).toBeTruthy();
    u2();
    render(<RoundPreview admin={a} preview={preview()} actions={actions} canWrite={false} publishedHref="/x" />);
    expect(screen.queryByRole("button", { name: /Publish|Shuffle|Start over/ })).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("shuffle with hand moves asks to keep them", async () => {
    const make = vi.fn(async () => ({ ok: true as const, data: preview() }));
    const a = admin({ round: { ...admin().round!, status: "draft", open: false } });
    render(<RoundPreview admin={a} preview={preview()} actions={{ ...actions, make }} canWrite publishedHref="/x" />);
    fireEvent.click(screen.getByRole("button", { name: "Shuffle teams again" }));
    expect(screen.getByText("You moved 1 student by hand. Keep those moves?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Keep my moves" }));
    });
    expect(make).toHaveBeenCalledWith(RID, { reroll: true, keepHandMoves: true });
  });

  it("shuffle with only lead changes is one plain confirm", async () => {
    const make = vi.fn(async () => ({ ok: true as const, data: preview() }));
    const a = admin({ round: { ...admin().round!, status: "draft", open: false } });
    const unlocked = preview().teams.map((t) => ({ ...t, members: t.members.map((m) => ({ ...m, locked: false })) }));
    render(<RoundPreview admin={a} preview={preview({ teams: unlocked, handLeads: 1 })} actions={{ ...actions, make }} canWrite publishedHref="/x" />);
    fireEvent.click(screen.getByRole("button", { name: "Shuffle teams again" }));
    expect(make).not.toHaveBeenCalled();
    expect(screen.getByText("Lead changes made by hand are not kept.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Keep my moves" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Shuffle teams again" }).at(-1)!);
    });
    expect(make).toHaveBeenCalledWith(RID, { reroll: true });
  });

  it("publish confirm follows the Tell students tick", () => {
    const a = admin({ round: { ...admin().round!, status: "draft", open: false } });
    render(<RoundPreview admin={a} preview={preview()} actions={actions} canWrite publishedHref="/x" />);
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(screen.getByText(/3 students will be told once\./)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Tell students"));
    expect(screen.getByText(/Students are not told\./)).toBeTruthy();
  });

  it("making a draft again with hand changes asks first", async () => {
    const make = vi.fn(async () => ({ ok: true as const, data: preview() }));
    const a = admin({ round: { ...admin().round!, status: "draft", open: false, leadIds: ["u0", "u100"], edits: 2 } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" />);
    fireEvent.click(screen.getByRole("button", { name: "Make schedule again" }));
    expect(make).not.toHaveBeenCalled();
    expect(screen.getByText("You made 2 changes by hand. Keep those moves?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Start fresh" }));
    });
    expect(make).toHaveBeenCalledTimes(1);
    expect((make.mock.calls as unknown[][])[0]![1]).toMatchObject({ reroll: true, keepHandMoves: false });
  });

  it("one team per session is on for a new schedule, and can be turned off", async () => {
    const make = vi.fn(async () => ({ ok: true as const, data: preview() }));
    const a = admin({ round: { ...admin().round!, status: "collecting", open: false, leadIds: ["u0", "u100"], edits: 0 } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" />);
    const tick = screen.getByRole("checkbox", { name: /One team per session/ }) as HTMLInputElement;
    expect(tick.checked).toBe(true);
    expect((screen.getByLabelText("Morning") as HTMLInputElement).value).toBe("4");
    fireEvent.click(tick);
    expect((screen.getByLabelText("Morning") as HTMLInputElement).value).toBe("7");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Make schedule" }));
    });
    expect((make.mock.calls as unknown[][])[0]![1]).toMatchObject({ oneTeam: false, seats: { morning: 7, evening: 7 } });
  });

  it("Make on a published schedule offers the next period, with one line saying what it does", () => {
    const a = admin({ round: { ...admin().round!, status: "published", open: false } });
    const { rerender } = render(<RoundMake data={a} make={vi.fn()} canWrite previewHref="/p" nextHref="/n" />);
    expect(screen.getByRole("link", { name: "Start next period" }).getAttribute("href")).toBe("/n");
    expect(screen.getByText(/This schedule stays live\./)).toBeTruthy();
    rerender(<RoundMake data={a} make={vi.fn()} canWrite={false} previewHref="/p" nextHref="/n" />);
    expect(screen.queryByRole("link", { name: "Start next period" })).toBeNull();
  });

  it("Give days again sends the date to keep up to (today first) and the one team rule", async () => {
    const soon = [{ date: "2026-12-24", batch: "morning" as const, people: [{ userId: "u1", name: "Asha", phone: "98250 12345", state: "new" as const }, { userId: "u2", name: "Dev", phone: null, state: "off" as const }] }];
    const live = vi.fn(async (_id: string, b: { check?: boolean }) => ({ ok: true as const, data: { ...preview(), regive: b.check ? { changed: true, notified: 0, soon, short: [] } : { changed: true, notified: 3 } } }));
    const today = localDate(Date.now());
    const until = addDays(today, 5);
    const p = { ...preview(), status: "published" as const, days: [{ date: addDays(today, 30), weekday: 1, batch: "morning" as const, seats: 4, used: 3, teams: ["Team Cortex"], guests: [] }] };
    render(<GiveDaysAgain preview={p} live={live} />);
    fireEvent.click(screen.getByRole("button", { name: "Give days again, same teams" }));
    const box = screen.getByLabelText("Keep days up to") as HTMLInputElement;
    expect(box.value).toBe(today);
    fireEvent.change(box, { target: { value: until } });
    // First who changes on the first days, with a call link; nothing is given yet.
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "See who changes first" }));
    });
    expect((live.mock.calls as unknown[][])[0]![1]).toEqual({ action: "regive", keepUntil: until, oneTeam: true, notify: true, check: true });
    expect(screen.getByText("Comes, new")).toBeTruthy();
    expect(screen.getByText("Does not come any more")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Call Asha" }).getAttribute("href")).toBe("tel:9825012345");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Give these days and tell students" }));
    });
    expect((live.mock.calls as unknown[][])[1]![1]).toEqual({ action: "regive", keepUntil: until, oneTeam: true, notify: true });
    expect(screen.getByText("Days given again. Each student is told once.")).toBeTruthy();
  });

  it("says how the sessions came out", () => {
    const base = { oneTeam: true, sessions: 5, mixed: 0, sizes: { morning: { 3: 3 }, evening: { 3: 1, 2: 1 } } };
    expect(ruleLine(base)).toEqual({ key: "rule", text: "Teams: one team in every session.", sub: "3 students on 4 sessions, 2 students on 1 session." });
    expect(ruleLine({ ...base, mixed: 1 })).toMatchObject({ text: "Teams: 1 session has more than one team, 4 have one." });
    expect(ruleLine(undefined)).toBeNull();
  });

  it("students per day: morning and evening apart, and different numbers for some dates", async () => {
    const make = vi.fn(async () => ({ ok: true as const, data: preview() }));
    const a = admin({ round: { ...admin().round!, status: "collecting", open: false, leadIds: ["u0", "u100"], edits: 0 } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" />);
    fireEvent.change(screen.getByLabelText("Evening"), { target: { value: "4" } });
    expect(screen.queryByLabelText("First day")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Change for some dates" }));
    fireEvent.change(screen.getByLabelText("First day"), { target: { value: "2027-01-11" } });
    fireEvent.change(screen.getByLabelText("Last day (empty: one day)"), { target: { value: "2027-01-16" } });
    fireEvent.change(screen.getByLabelText("Morning (empty: as usual)"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Add these dates" }));
    expect(screen.getByText(/morning no OPD, evening as usual/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Make schedule" }));
    });
    expect((make.mock.calls as unknown[][])[0]![1]).toMatchObject({ oneTeam: true, seats: { morning: 4, evening: 4 }, seatChanges: [{ from: "2027-01-11", to: "2027-01-16", morning: 0, evening: null }] });
  });

  it("planner on: one box, Switch planner off and make saves mode off, then makes", async () => {
    const order: string[] = [];
    const make = vi.fn(async () => (order.push("make"), { ok: true as const, data: preview() }));
    const switchOff = vi.fn(async () => (order.push("off"), { ok: true as const, data: {} }));
    const a = admin({ round: { ...admin().round!, status: "closed", open: false, leadIds: ["u0", "u100"] } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" plannerOn switchOff={switchOff} />);
    expect(screen.getByText(PLANNER_ON_LINE)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Make schedule" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Switch planner off and make" }));
    });
    expect(switchOff).toHaveBeenCalledWith({ cohortId: "c1", mode: "off" });
    expect(order).toEqual(["off", "make"]);
  });

  it("planner on: a failed switch shows the message and does not make", async () => {
    const make = vi.fn();
    const switchOff = vi.fn(async () => ({ ok: false as const, error: "Could not save the rules." }));
    const a = admin({ round: { ...admin().round!, status: "closed", open: false, leadIds: ["u0", "u100"] } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" plannerOn switchOff={switchOff} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Switch planner off and make" }));
    });
    expect(make).not.toHaveBeenCalled();
    expect(screen.getByText("Could not save the rules.")).toBeTruthy();
  });

  it("a Make error is shown on screen", async () => {
    const make = vi.fn(async () => ({ ok: false as const, error: "Something is wrong with the leads." }));
    const a = admin({ round: { ...admin().round!, status: "closed", open: false, leadIds: ["u0", "u100"] } });
    render(<RoundMake data={a} make={make} canWrite previewHref="/p" nextHref="/n" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Make schedule" }));
    });
    expect(screen.getByText("Something is wrong with the leads.")).toBeTruthy();
  });

  it("a disabled Make says why", () => {
    const a = admin({ round: { ...admin().round!, status: "closed", open: false, leadIds: [] } });
    render(<RoundMake data={a} make={vi.fn()} canWrite previewHref="/p" nextHref="/n" />);
    expect((screen.getByRole("button", { name: "Make schedule" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId("make-why").textContent).toMatch(/no leads are picked/);
    expect(makeBlockedWhy({ stillOpen: false, noLeads: false, days: 3, dates: 5, from: "2027-01-04", to: "2027-02-28" })).toBeNull();
    expect(makeBlockedWhy({ stillOpen: true, noLeads: false, days: 3, dates: 5, from: "a", to: "b" })).toMatch(/still open/);
  });

  it("change requests: approve with no replacement asks first", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    const data = {
      v: 1,
      ready: true,
      requests: [{ id: "r2", weekday: 0, reason: "Exam", status: "pending", decisionNote: null, createdAt: "2026-12-20T00:00:00Z", decidedAt: null, userId: "u1", name: "Asha", roll: null, batch: "morning", teamName: "Cortex", warning: null, kind: "date", fromDate: "2027-01-05", toBatch: null, replacements: [] }],
    } as unknown as ClinicDayRequestQueue;
    render(<DayRequestQueue data={data} decide={decide} canWrite label="Change requests" />);
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(decide).not.toHaveBeenCalled();
    expect(screen.getByText("Approve with no replacement?")).toBeTruthy();
    expect(screen.getByText("Asha loses Tue 5 Jan and gets no other day. Asha is told.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Approve" }).at(-1)!);
    });
    expect(decide).toHaveBeenCalledWith("r2", { decision: "approve", apply: { toDate: null } });
  });

  it("change requests: the not ready line can name the OPD preferences update", () => {
    render(<DayRequestQueue data={{ v: 1, ready: false, requests: [] }} decide={vi.fn()} canWrite label="Change requests" notReady="Change requests are not switched on yet. They start once the OPD preferences database update is run." />);
    expect(screen.getByText(/OPD preferences database update/)).toBeTruthy();
  });

  it("change requests: approve with a replacement date", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    const data = {
      v: 1,
      ready: true,
      requests: [
        {
          id: "r1",
          weekday: 0,
          reason: "Family wedding",
          status: "pending",
          decisionNote: null,
          createdAt: "2026-12-20T00:00:00Z",
          decidedAt: null,
          userId: "u1",
          name: "Asha",
          roll: null,
          batch: "morning",
          teamName: "Cortex",
          warning: null,
          kind: "date",
          fromDate: "2027-01-05",
          toBatch: null,
          replacements: [{ date: "2027-01-07", batch: "morning", teamKey: "k2", teamName: "Pons", freeSeats: 2, ticked: true }],
        },
      ],
    } as unknown as ClinicDayRequestQueue;
    render(<DayRequestQueue data={data} decide={decide} canWrite label="Change requests" />);
    expect(screen.getByText("I cannot come on Tue 5 Jan")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    });
    expect(decide).toHaveBeenCalledWith("r1", { decision: "approve", apply: { toDate: "2027-01-07", toBatch: "morning" } });
    expect(screen.getByRole("button", { name: "Not approve" })).toBeTruthy();
  });

  it("change requests: two free slots on one date keep the picked time of day", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    const data = {
      v: 1,
      ready: true,
      requests: [
        {
          id: "r5",
          weekday: 0,
          reason: "Exam",
          status: "pending",
          decisionNote: null,
          createdAt: "2026-12-20T00:00:00Z",
          decidedAt: null,
          userId: "u1",
          name: "Asha",
          roll: null,
          batch: "morning",
          teamName: "Cortex",
          warning: null,
          kind: "date",
          fromDate: "2027-01-05",
          toBatch: null,
          replacements: [
            { date: "2027-01-07", batch: "morning", teamKey: "k1", teamName: "Cortex", freeSeats: 1, ticked: true },
            { date: "2027-01-07", batch: "evening", teamKey: "k2", teamName: "Pons", freeSeats: 1, ticked: false },
          ],
        },
      ],
    } as unknown as ClinicDayRequestQueue;
    render(<DayRequestQueue data={data} decide={decide} canWrite label="Change requests" />);
    // The evening slot is the second radio; the first (morning) is preselected.
    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[1]!);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    });
    expect(decide).toHaveBeenCalledWith("r5", { decision: "approve", apply: { toDate: "2027-01-07", toBatch: "evening" } });
  });

  const decidedRow = (o: Record<string, unknown>) =>
    ({ v: 1, ready: true, requests: [{ id: "r3", weekday: 0, reason: "Exam", decisionNote: null, createdAt: "2026-12-20T00:00:00Z", decidedAt: "2026-12-21T00:00:00Z", userId: "u1", name: "Asha", roll: null, batch: "morning", teamName: "Cortex", warning: null, toBatch: null, ...o }] }) as unknown as ClinicDayRequestQueue;

  it("change requests: a decided one can be changed with a note; view admins see no button", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    const data = decidedRow({ status: "approved", kind: "date", fromDate: "2027-01-05" });
    const { unmount } = render(<DayRequestQueue data={data} decide={decide} canWrite={false} label="Change requests" />);
    expect(screen.queryByRole("button", { name: "Change to not approved" })).toBeNull();
    unmount();
    render(<DayRequestQueue data={data} decide={decide} canWrite label="Change requests" />);
    fireEvent.click(screen.getByRole("button", { name: "Change to not approved" }));
    expect(screen.getByText(/Asha gets Tue 5 Jan back and loses the date given instead/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Change it" }));
    });
    expect(decide).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Write a short note for the student: why it changed.");
    fireEvent.change(screen.getByPlaceholderText("Note to the student"), { target: { value: "Seat freed" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Change it" }));
    });
    expect(decide).toHaveBeenCalledWith("r3", { decision: "reject", note: "Seat freed", change: true });
  });

  it("change requests: not approved to approved offers the replacement dates again", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    const data = decidedRow({ status: "rejected", kind: "date", fromDate: "2027-01-05", replacements: [{ date: "2027-01-07", batch: "morning", teamKey: "k2", teamName: "Pons", freeSeats: 2, ticked: false }] });
    render(<DayRequestQueue data={data} decide={decide} canWrite label="Change requests" />);
    expect(screen.queryByText("Give them instead")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Change to approved" }));
    expect(screen.getByText("Give them instead")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Note to the student"), { target: { value: "OK after all" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Change it" }));
    });
    expect(decide).toHaveBeenCalledWith("r3", { decision: "approve", note: "OK after all", change: true, apply: { toDate: "2027-01-07", toBatch: "morning" } });
  });

  it("weekday requests: a decided one can be changed too", async () => {
    const decide = vi.fn(async () => ({ ok: true as const, data: {} }));
    render(<DayRequestQueue data={decidedRow({ status: "approved", weekday: 2 })} decide={decide} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Change to not approved" }));
    fireEvent.change(screen.getByPlaceholderText("Note to the student"), { target: { value: "Tuesdays are full" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Change it" }));
    });
    expect(decide).toHaveBeenCalledWith("r3", { decision: "reject", note: "Tuesdays are full", change: true });
  });
});

describe("OPD schedule: invite list", () => {
  const listed = (i: number, invited: boolean, extra: Partial<ReturnType<typeof person>> & { locked?: boolean } = {}) => ({ ...person(i, "morning"), invited, locked: true, email: `s${i}@example.com`, ...extra });
  const withList = (over: Partial<ClinicRoundAdmin> = {}) =>
    admin({ invite: { on: true, count: 2 }, answered: { count: 2, total: 2 }, people: [listed(1, true), listed(2, true), listed(3, false)], ...over });
  const ok = (data: ClinicRoundAdmin) => vi.fn(async () => ({ ok: true as const, data }));

  it("list on: Invited N, the filter, and each row's confirms", async () => {
    const patch = ok(withList());
    render(<PrefsTab data={withList()} actions={{ open: vi.fn(), patch, remind: vi.fn() }} canWrite />);
    expect(screen.getByText("Invited 2")).toBeTruthy();
    expect(screen.queryByText("s3@example.com")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Everyone in cohort" }));
    expect(screen.getByText("s3@example.com")).toBeTruthy();
    expect(screen.getByText("Not invited")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Invited" }));
    // Remove from list asks first.
    fireEvent.click(screen.getAllByRole("button", { name: "Remove from list" })[0]!);
    expect(screen.getByText("Remove Student 1 from the list?")).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(within(screen.getByRole("group", { name: "Confirm" })).getByRole("button", { name: "Remove from list" }));
    });
    expect(patch).toHaveBeenCalledWith(RID, { action: "uninvite", userIds: ["u1"] });
    // Let them change it asks first.
    fireEvent.click(screen.getAllByRole("button", { name: "Let them change it" })[1]!);
    expect(screen.getByText("Let Student 2 change their preference?")).toBeTruthy();
    await act(async () => {
      fireEvent.click(within(screen.getByRole("group", { name: "Confirm" })).getByRole("button", { name: "Let them change it" }));
    });
    expect(patch).toHaveBeenLastCalledWith(RID, { action: "unlock", userId: "u2" });
    // Clear the list asks first.
    fireEvent.click(screen.getByRole("button", { name: "Clear the list" }));
    expect(screen.getByText("Nobody will see the form until you invite students.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Clear the list" }).at(-1)!);
    });
    expect(patch).toHaveBeenLastCalledWith(RID, { action: "clearInvites" });
  });

  it("removing while a draft exists says they drop out at the next Make", () => {
    const data = withList({ round: { ...admin().round!, status: "draft", open: false } });
    render(<PrefsTab data={data} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove from list" })[0]!);
    expect(screen.getByText(/They drop out of the schedule the next time you make it\./)).toBeTruthy();
  });

  it("let every student answer asks first; an empty invite only list says nobody can see it", async () => {
    const patch = ok(withList());
    render(<PrefsTab data={withList({ invite: { on: true, count: 0, mode: "list" }, people: [listed(3, false)] })} actions={{ open: vi.fn(), patch, remind: vi.fn() }} canWrite />);
    expect(screen.getByText("Nobody can see this form until you invite students.")).toBeTruthy();
    expect(screen.queryByText("Everyone in the cohort can see this form.")).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear the list" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Let every student in the cohort answer" }));
    expect(screen.getByText("Every student in this cohort, including online-only students, will see the form.")).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(within(screen.getByRole("group", { name: "Confirm" })).getByRole("button", { name: "Let every student in the cohort answer" }));
    });
    expect(patch).toHaveBeenCalledWith(RID, { action: "inviteAll" });
  });

  it("everyone mode with a kept list: the Add box says adding switches back with them", () => {
    render(<PrefsTab data={admin({ invite: { on: false, count: 0, mode: "everyone", kept: 4 }, people: [listed(1, true)] })} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    expect(screen.getByText("Adding students switches this round back to invite only, together with the 4 students on the earlier list.")).toBeTruthy();
  });

  it("removing the last student says nobody will see the form", () => {
    render(<PrefsTab data={withList({ invite: { on: true, count: 1, mode: "list" }, people: [listed(1, true)] })} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Remove from list" }));
    expect(screen.getByText(/Nobody will see the form until you invite students\./)).toBeTruthy();
  });

  it("add these students: sends the pasted text and lists what did not match", async () => {
    const patch = ok(withList({ inviteResult: { added: 3, already: 1, notFound: ["nobody@example.com"], notInCohort: ["far@example.com"] } }));
    render(<PrefsTab data={withList()} actions={{ open: vi.fn(), patch, remind: vi.fn() }} canWrite />);
    const box = screen.getByLabelText("Invite students by email");
    fireEvent.change(box, { target: { value: "a@x.com, b@x.com\nB@X.com; nobody@example.com" } });
    expect(screen.getByText("3 emails pasted.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Add these students" }));
    });
    expect(patch).toHaveBeenCalledWith(RID, { action: "invite", emails: ["a@x.com, b@x.com\nB@X.com; nobody@example.com"] });
    expect(screen.getByText("Added 3 students.")).toBeTruthy();
    expect(screen.getByText("1 student was already on the list.")).toBeTruthy();
    expect(screen.getByText("nobody@example.com")).toBeTruthy();
    expect(screen.getByText("far@example.com")).toBeTruthy();
    expect(screen.getByText("Not in this cohort")).toBeTruthy();
  });

  it("no list while open: the warning line; view-only sees no list buttons; older server shows nothing new", () => {
    const off = admin({ invite: { on: false, count: 0 }, people: [listed(1, true)] });
    const a = render(<PrefsTab data={off} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    expect(screen.getByText("Everyone in the cohort can see this form.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Clear the list" })).toBeNull();
    a.unmount();
    const v = render(<PrefsTab data={withList({ canWrite: false })} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite={false} />);
    expect(screen.getByText("Invited 2")).toBeTruthy();
    expect(screen.queryByLabelText("Invite students by email")).toBeNull();
    expect(screen.queryByRole("button", { name: /Add these students|Remove from list|Let them change it|Clear the list|Let every student/ })).toBeNull();
    v.unmount();
    render(<PrefsTab data={admin()} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    expect(screen.queryByLabelText("Invite students by email")).toBeNull();
    expect(screen.queryByText("Everyone in the cohort can see this form.")).toBeNull();
    expect(screen.queryByText(/^Invited/)).toBeNull();
  });

  it("opening with no list warns first; Add emails first goes back; with emails only they are told", async () => {
    const open = vi.fn(async () => ({ ok: true as const, data: withList({ inviteResult: { added: 2, already: 0, notFound: [], notInCohort: [] } }) }));
    render(<PrefsTab data={admin({ round: null, invite: { on: false, count: 0 } })} actions={{ open, patch: vi.fn(), remind: vi.fn() }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Open preferences" }));
    expect(screen.getByText("No invite list. Every student in this cohort, including online-only students, will see the form. Open anyway?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add emails first" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Invite students by email (optional)"));
    fireEvent.change(screen.getByLabelText("Invite students by email (optional)"), { target: { value: "s1@example.com s2@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Open preferences" }));
    expect(screen.getByText("2 emails pasted. Only the students on the list are told now.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Open preferences" }).at(-1)!);
    });
    expect((open.mock.calls as unknown[][])[0]![0]).toMatchObject({ emails: ["s1@example.com s2@example.com"] });
  });

  it("opening when the last round had a list: no warning, the last list is told", () => {
    render(<PrefsTab data={admin({ round: null, invite: { on: true, count: 3 } })} actions={{ open: vi.fn(), patch: vi.fn(), remind: vi.fn() }} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Open preferences" }));
    expect(screen.getByText("The students on the last invite list are told now.")).toBeTruthy();
  });
});

describe("OPD published schedule: swap lead (round 15)", () => {
  const livePreview = () =>
    preview({
      status: "published",
      teams: preview().teams.map((t, i) => ({ ...t, teamId: `00000000-0000-4000-8000-00000000000${i + 1}` })),
    });

  it("asks first with what happens, then sends the two team ids; view-only gets no swap", async () => {
    const a = admin({ round: { ...admin().round!, status: "published", open: false, leadIds: ["u1", "u3"] } });
    const live = vi.fn(async () => ({ ok: true as const, data: livePreview() }));
    const { unmount } = render(<RoundPreview admin={a} preview={livePreview()} actions={{ ...actions, live }} canWrite publishedHref="/x" />);
    fireEvent.change(screen.getByLabelText("Swap the lead of Team Cortex with"), { target: { value: "k2" } });
    const line = swapLine(livePreview().teams[0]!, livePreview().teams[1]!);
    expect(screen.getByText(line)).toBeTruthy();
    expect(line).toBe("Asha moves to Team Pons and Meera to Team Cortex, each as lead. Their OPD days from tomorrow follow the new team; days already gone or with cases logged stay. Each changes time of day with the team. Both teams are told.");
    expect(line).not.toMatch(DASH);
    expect(live).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Swap lead" }));
    });
    expect(live).toHaveBeenCalledWith(RID, { action: "swapLead", a: "00000000-0000-4000-8000-000000000001", b: "00000000-0000-4000-8000-000000000002" });
    unmount();
    render(<RoundPreview admin={a} preview={livePreview()} actions={actions} canWrite={false} publishedHref="/x" />);
    expect(screen.queryByLabelText("Swap the lead of Team Cortex with")).toBeNull();
  });
});
