import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { Linking } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminRoundScreen, publishedRound, tabFor } from "@/clinic/admin/round";
import { monthWeeks } from "@/clinic/date-grid";
import { setPhoneOffsetForTest, todayIST } from "@/clinic/logic";
import { setRoundsMock } from "@/clinic/mock-rounds";
import { PrefPopup, resetPrefPopupForTest } from "@/clinic/pref-popup";
import { seatChangesOf, closeLine, fairnessLines, INVITE_WORDS, inviteEveryone, inviteListMode, inviteResultLines, leadsLiveLines, nextOpdCard, POPUP_WORDS, popupDue, PREF_WORDS, prefCard, prefSummary, readMyRound, readPreview, readRoundAdmin, roomLines, suggestLine } from "@/clinic/rounds";
import { resetPushOnce } from "@/api/prefetch";
import { router } from "expo-router";
import { OpdScreen } from "@/clinic/screens/opd";
import { PrefPart } from "@/clinic/screens/pref-part";
import { SchedulePart } from "@/clinic/screens/schedule-part";
import { LOCK_MS } from "@/ds/press-lock";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const DASH = /[–—]/;
// Sun 20 Dec 2026, 9 pm India time.
const CLOSES = "2026-12-20T15:30:00.000Z";

const ROUND: W.ClinicMyRound = {
  v: 1,
  ready: true,
  cohortId: "c2",
  round: { id: "rd1", status: "open", closesAt: CLOSES, startDate: "2027-01-04", endDate: "2027-01-29", weekdays: [1, 3, 5], openDates: ["2027-01-04", "2027-01-06", "2027-01-08", "2027-01-11"], maxUnavailable: 2, minWeekdays: 2, times: TIMES },
  pref: null,
  canEdit: true,
  schedule: null,
  change: null,
  canAskChange: false,
};
const FILLED: W.ClinicMyRound = { ...ROUND, pref: { timePref: "morning", weekdays: [1, 3, 5], unavailable: ["2027-01-08", "2027-01-04"], submittedAt: "x", updatedAt: "x" } };
const PUBLISHED: W.ClinicMyRound = {
  ...FILLED,
  round: { ...ROUND.round!, status: "published" },
  canEdit: false,
  schedule: {
    team: { id: "t1", name: "Team Cortex", batch: "morning", lead: { userId: "a", name: "Asha Rao" }, members: [{ userId: "b", name: "Bina", lead: false }, { userId: "a", name: "Asha Rao", lead: true }], chatLink: null, iAmLead: false },
    days: [{ assignmentId: "x1", date: "2099-01-05", batch: "morning", start: "11:00", end: "14:00", withTeam: null }],
    gotTimePref: false,
    note: "Evening was full, so you are in the morning this time.",
  },
  canAskChange: true,
};

afterEach(() => {
  jest.restoreAllMocks();
  setPhoneOffsetForTest(null);
});

describe("OPD rounds: reading and words", () => {
  it("an older server or a missing step reads as nothing new", () => {
    expect(readMyRound(null)).toMatchObject({ ready: false, round: null, pref: null, schedule: null, change: null, canEdit: false });
    expect(readMyRound({ ready: false, round: ROUND.round }).round).toBeNull();
    expect(readMyRound({ ready: true, round: { id: "x", status: "weird" } }).round).toBeNull();
    expect(readRoundAdmin(undefined)).toMatchObject({ ready: false, round: null, people: [] });
    expect(readPreview({}).made).toBe(false);
  });
  it("drops bad dates, bad weekdays and a chat link that is not https", () => {
    const r = readMyRound({ ...ROUND, round: { ...ROUND.round, weekdays: [1, 9, "x", 3], openDates: ["2027-01-04", "nope"] }, schedule: { ...PUBLISHED.schedule, team: { ...PUBLISHED.schedule!.team, chatLink: "http://x" } } });
    expect(r.round?.weekdays).toEqual([1, 3]);
    expect(r.round?.openDates).toEqual(["2027-01-04"]);
    expect(r.schedule?.team?.chatLink).toBeNull();
  });
  it("the closing time, in India time, with India time said only on a phone abroad", () => {
    setPhoneOffsetForTest(330);
    expect(closeLine(CLOSES)).toBe("Sun 20 Dec, 9 pm");
    expect(PREF_WORDS.saved()).toBe("Saved. You can change it for now.");
    setPhoneOffsetForTest(-300);
    expect(closeLine(CLOSES)).toBe("Sun 20 Dec, 9 pm India time");
  });
  it("summary, cards and lines have no dashes", () => {
    expect(prefSummary(FILLED.pref!)).toBe("Morning. Mon, Wed, Fri. Away on 4 Jan, 8 Jan.");
    expect(prefSummary({ timePref: "either", weekdays: [], unavailable: [] })).toBe("Morning or evening.");
    setPhoneOffsetForTest(330);
    expect(prefCard({ closesAt: CLOSES, filled: false })).toEqual({ title: "Fill your OPD preference", meta: "Morning or evening, and days you cannot come" });
    expect(prefCard({ closesAt: CLOSES, filled: true })?.title).toBe("Your OPD preference is saved");
    expect(nextOpdCard({ date: "2027-01-05", batch: "morning", start: null, end: null, teamName: "Team Cortex" })).toEqual({ title: "Next OPD: Tue 5 Jan, 11 am to 2 pm", meta: "Team Cortex" });
    expect(prefCard(null)).toBeNull();
    for (const w of Object.values(PREF_WORDS)) if (typeof w === "string") expect(w).not.toMatch(DASH);
    expect(PREF_WORDS.saved() + PREF_WORDS.tooFew(2) + PREF_WORDS.tooFew(1)).not.toMatch(DASH);
  });
  it("the lead suggestion and the live line", () => {
    const counts = { morning: 38, evening: 28, either: 0, none: 0 };
    expect(suggestLine({ counts, leads: { suggested: { morning: 6, evening: 5, total: 11 }, needed: 10, picked: { morning: 0, evening: 0, either: 0 } } })).toBe("So far 38 morning and 28 evening. Pick about 11 leads: 6 morning and 5 evening. Teams are kept balanced.");
    const base = { name: null, roll: null, weekdays: [], away: 0, awayDates: [], submittedAt: null, filledByAdmin: false, lead: false, inSchedule: false };
    const people = [
      ...Array.from({ length: 38 }, (_, i) => ({ ...base, userId: `m${i}`, timePref: "morning" as const, answered: true, source: "form" as const })),
      ...Array.from({ length: 28 }, (_, i) => ({ ...base, userId: `e${i}`, timePref: "evening" as const, answered: true, source: "form" as const })),
    ];
    expect(leadsLiveLines({ people }, ["m0", "m1", "m2", "m3", "m4", "m5", "e0", "e1", "e2", "e3", "e4"])).toEqual([
      { text: "Morning 6 leads for 38 students, Evening 5 leads for 28 students.", alert: false },
      { text: "11 teams of about 6.", alert: false },
    ]);
    expect(leadsLiveLines({ people }, ["m0", "m1", "m2", "m3", "m4", "e0", "e1", "e2", "e3"])).toEqual([
      { text: "Morning 5 leads for 38 students, Evening 4 leads for 28 students.", alert: false },
      { text: "9 teams of about 7.", alert: false },
    ]);
    // Only students on the OPD list count (owner, 21 Dec 2026: 10 leads, yet "add one more"); missing answers are named.
    const listed = [
      ...Array.from({ length: 13 }, (_, i) => ({ ...base, userId: `a${i}`, timePref: "morning" as const, answered: true, source: "form" as const, taking: true })),
      ...Array.from({ length: 2 }, (_, i) => ({ ...base, userId: `b${i}`, timePref: "evening" as const, answered: true, source: "form" as const, taking: true })),
      ...Array.from({ length: 50 }, (_, i) => ({ ...base, userId: `n${i}`, timePref: null, answered: false, source: "none" as const, taking: true })),
      ...Array.from({ length: 4 }, (_, i) => ({ ...base, userId: `x${i}`, timePref: "morning" as const, answered: true, source: "form" as const, taking: false })),
    ];
    const lines = leadsLiveLines({ people: listed }, ["a0", "a1", "a2", "a3", "n0", "n1", "n2", "n3", "n4", "n5"]);
    expect(lines.some((l) => l.alert)).toBe(false);
    expect(lines.at(-1)!.text).toBe("50 have not answered yet, so these numbers will change.");
  });
  it("the fairness strip and the room lines", () => {
    const stats: W.ClinicPlanStats = { time: { asked: 60, got: 58 }, days: { visits: 264, onTicked: 214, all: 52, most: 11, none: 3 }, awayClashes: 0, cases: { visits: 264, min: 4, max: 4, below: [] }, sizes: { morning: { teams: 6, min: 6, max: 7 }, evening: { teams: 5, min: 5, max: 6 } }, noAnswer: 6, guests: 0 };
    const lines = fairnessLines({ stats, teams: [] }, 2).map((l) => l.text);
    expect(lines).toEqual([
      "Morning or evening: 58 of 60 got what they asked for.",
      "Days: 81 of every 100 OPD visits fall on a day the student ticked.",
      "Dates away: no student is placed on a date they cannot come.",
      "Cases: every student has 4 visits, about 8 cases.",
      "Teams: morning 6 teams of 6 or 7. Evening 5 teams of 5 or 6.",
      "Not answered: 6 students, placed where there was room.",
    ]);
    expect(roomLines({ morning: { need: 24, have: 26 }, evening: { need: 20, have: 16 } }, stats, 4).map((x) => x.text)).toEqual([
      "Each team needs 4 OPD days.",
      "Morning: 6 teams need 24 days, your dates have 26.",
      "Evening is short by 4 OPD days. Add an evening day of the week, a later end date, or more students in one session.",
    ]);
  });
  it("the date grid starts on Monday and covers every month of the range", () => {
    const m = monthWeeks("2027-01-04", "2027-02-02");
    expect(m.map((x) => x.title)).toEqual(["January 2027", "February 2027"]);
    expect(m[0]!.weeks[0]!.slice(0, 5)).toEqual([null, null, null, null, "2027-01-01"]);
    expect(monthWeeks("2027-02-01", "2027-01-01")).toEqual([]);
  });
  it("the admin opens on the step the round is at", () => {
    expect(tabFor(null)).toBe("prefs");
    const r = { id: "r", status: "draft" as const, closesAt: "", startDate: "", endDate: "", maxUnavailable: 8, leadIds: [], edits: 0, madeAt: null, publishedAt: null, open: false };
    expect(tabFor(r)).toBe("preview");
    expect(tabFor({ ...r, status: "collecting", open: true })).toBe("prefs");
    expect(tabFor({ ...r, status: "closed" })).toBe("leads");
    expect(publishedRound({ round: { ...r, status: "collecting" }, history: [{ id: "old", startDate: "2026-11-01", endDate: "2026-12-01", publishedAt: "2026-10-30T00:00:00Z" }] })?.id).toBe("old");
  });
});

describe("OPD rounds: the student's form", () => {
  it("shows nothing without a round or before the step", async () => {
    await render(<PrefPart data={{ ...ROUND, round: null }} />);
    expect(screen.queryByTestId("pref-part")).toBeNull();
    await render(<PrefPart data={{ ...ROUND, ready: false }} />);
    expect(screen.queryByTestId("pref-part")).toBeNull();
  });

  it("open and not filled: too few days is stopped, then one save with the answer", async () => {
    const put = jest.spyOn(api, "put").mockImplementation((async () => FILLED) as never);
    await render(<PrefPart data={ROUND} />);
    expect(screen.getByTestId("pref-form")).toBeTruthy();
    expect(screen.getByText(PREF_WORDS.intro)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await fireEvent.press(screen.getByTestId("pref-day-1"));
    await fireEvent.press(screen.getByTestId("pref-save"));
    expect(screen.getByTestId("pref-line").props.children).toBe("Tick at least two days.");
    expect(put).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("pref-day-5"));
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-06"));
    await act(async () => {
      fireEvent.press(screen.getByTestId("pref-save"));
      fireEvent.press(screen.getByTestId("pref-save"));
    });
    await wf(() => expect(put).toHaveBeenCalledTimes(1));
    expect(put).toHaveBeenCalledWith("/clinic/opd/round/pref", { roundId: "rd1", timePref: "morning", weekdays: [1, 5], unavailable: ["2027-01-06"] });
  });

  it("only OPD dates can be marked, and the limit says so", async () => {
    await render(<PrefPart data={ROUND} />);
    expect(screen.queryByTestId("pref-away-2027-01-05")).toBeNull();
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-04"));
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-06"));
    expect(screen.queryByTestId("pref-limit")).toBeNull();
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-08"));
    expect(screen.getByTestId("pref-limit").props.children).toBe(PREF_WORDS.atLimit);
  });

  it("dates you cannot come are first, then the time, then the days; a stretch saves as single dates within the limit", async () => {
    const put = jest.spyOn(api, "put").mockImplementation((async () => FILLED) as never);
    await render(<PrefPart data={{ ...ROUND, round: { ...ROUND.round!, maxUnavailable: 3 } }} />);
    const seen: string[] = [];
    type Node = { props?: { testID?: string }; children?: (Node | string)[] | null };
    const walk = (n: Node | Node[] | string | null) => {
      if (!n || typeof n === "string") return;
      if (Array.isArray(n)) return n.forEach(walk);
      if (n.props?.testID) seen.push(n.props.testID);
      (n.children ?? []).forEach((c) => walk(c));
    };
    walk(screen.toJSON() as never);
    expect(seen.indexOf("pref-sec-away")).toBeGreaterThan(-1);
    expect(seen.indexOf("pref-sec-away")).toBeLessThan(seen.indexOf("pref-sec-time"));
    expect(seen.indexOf("pref-sec-time")).toBeLessThan(seen.indexOf("pref-day-1"));
    await fireEvent.press(screen.getByTestId("pref-away-mode-span"));
    // 4 to 11 Jan holds four OPD dates: over the limit of three, refused with the line.
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-04"));
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-11"));
    expect(screen.getByTestId("pref-limit").props.children).toBe(PREF_WORDS.atLimit);
    expect(screen.getByTestId("pref-away-2027-01-06").props.accessibilityState.checked).toBe(false);
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-04"));
    await fireEvent.press(screen.getByTestId("pref-away-2027-01-08"));
    expect(screen.queryByTestId("pref-limit")).toBeNull();
    expect(screen.getByText("4 to 8 Jan")).toBeTruthy();
    expect(screen.getByTestId("pref-away-count").props.children).toBe("3 days away");
    await fireEvent.press(screen.getByTestId("pref-time-evening"));
    await fireEvent.press(screen.getByTestId("pref-day-1"));
    await fireEvent.press(screen.getByTestId("pref-day-5"));
    await fireEvent.press(screen.getByTestId("pref-save"));
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/round/pref", { roundId: "rd1", timePref: "evening", weekdays: [1, 5], unavailable: ["2027-01-04", "2027-01-06", "2027-01-08"] }));
  });

  it("filled: the summary with Change opens the form with the answer", async () => {
    setPhoneOffsetForTest(330);
    await render(<PrefPart data={FILLED} />);
    expect(screen.getByTestId("pref-summary-line").props.children).toBe("Morning. Mon, Wed, Fri. Away on 4 Jan, 8 Jan.");
    expect(screen.getByText("You can change it for now.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("pref-change"));
    await wf(() => expect(screen.getByTestId("pref-form")).toBeTruthy());
    expect(screen.getByTestId("pref-time-morning").props.accessibilityState.checked).toBe(true);
  });

  it("closed: read only, or the line for no answer", async () => {
    const v = await render(<PrefPart data={{ ...FILLED, round: { ...ROUND.round!, status: "closed" }, canEdit: false }} />);
    expect(screen.getByTestId("pref-closed")).toBeTruthy();
    expect(screen.getByText(PREF_WORDS.closedFilled)).toBeTruthy();
    expect(screen.queryByTestId("pref-change")).toBeNull();
    await v.unmount();
    await render(<PrefPart data={{ ...ROUND, round: { ...ROUND.round!, status: "closed" }, canEdit: false }} />);
    expect(screen.getByText(PREF_WORDS.closedEmpty)).toBeTruthy();
  });

  it("closed while editing: says the last saved answer is kept", async () => {
    jest.spyOn(api, "put").mockRejectedValue(new ApiFailure("conflict", "Preferences are closed now. Your last saved answer is kept.", 409));
    await render(<PrefPart data={FILLED} />);
    await fireEvent.press(screen.getByTestId("pref-change"));
    await wf(() => expect(screen.getByTestId("pref-save")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("pref-save"));
    });
    await wf(() => expect(screen.getByText(PREF_WORDS.closedWhileEditing)).toBeTruthy());
  });
});

describe("OPD rounds: the published schedule", () => {
  it("my OPD, the lead first, the note, and the chat wait line for a member", async () => {
    setPhoneOffsetForTest(330);
    await render(<SchedulePart data={PUBLISHED} />);
    expect(screen.getByTestId("my-opd-line").props.children).toBe("Team Cortex. Morning, 11 am to 2 pm.");
    expect(screen.getByText("Lead: Asha Rao")).toBeTruthy();
    expect(screen.getByTestId("my-opd-note")).toBeTruthy();
    expect(screen.getByTestId("team-chat-wait")).toBeTruthy();
    expect(screen.queryByTestId("team-chat-field")).toBeNull();
  });

  it("a team chat link shows Open team chat; the lead adds one (https only)", async () => {
    const v = await render(<SchedulePart data={{ ...PUBLISHED, schedule: { ...PUBLISHED.schedule!, team: { ...PUBLISHED.schedule!.team!, chatLink: "https://chat.example/x" } } }} />);
    expect(screen.getByTestId("team-chat-open")).toBeTruthy();
    await v.unmount();
    const put = jest.spyOn(api, "put").mockImplementation((async () => PUBLISHED) as never);
    await render(<SchedulePart data={{ ...PUBLISHED, schedule: { ...PUBLISHED.schedule!, team: { ...PUBLISHED.schedule!.team!, iAmLead: true } } }} />);
    await fireEvent.changeText(screen.getByTestId("team-chat-field"), "http://x");
    expect(screen.getByText("Paste a link that starts with https://")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("team-chat-field"), "https://chat.example/team");
    await act(async () => {
      fireEvent.press(screen.getByTestId("team-chat-save"));
    });
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/team/chat-link", { link: "https://chat.example/team" }));
  });

  it("asks for a change (date and reason) once, then shows Waiting with Withdraw", async () => {
    const waiting: W.ClinicMyRound = { ...PUBLISHED, canAskChange: false, change: { id: "c1", weekday: 0, reason: "Wedding", status: "pending", decisionNote: null, createdAt: "", decidedAt: null, kind: "date", fromDate: "2099-01-05", toBatch: null } };
    const post = jest.spyOn(api, "post").mockImplementation((async () => waiting) as never);
    await render(<SchedulePart data={PUBLISHED} />);
    await fireEvent.press(screen.getByTestId("change-open"));
    await wf(() => expect(screen.getByTestId("change-sheet")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("change-kind-date"));
    await fireEvent.press(screen.getByTestId("change-date-2099-01-05"));
    await fireEvent.changeText(screen.getByTestId("change-reason"), "Wedding");
    await act(async () => {
      fireEvent.press(screen.getByTestId("change-send"));
      fireEvent.press(screen.getByTestId("change-send"));
    });
    await wf(() => expect(post).toHaveBeenCalledTimes(1));
    expect(post).toHaveBeenCalledWith("/clinic/opd/change-request", { kind: "date", reason: "Wedding", fromDate: "2099-01-05" });
    const del = jest.spyOn(api, "del").mockImplementation((async () => PUBLISHED) as never);
    await render(<SchedulePart data={waiting} />);
    expect(screen.getByText("Waiting")).toBeTruthy();
    expect(screen.queryByTestId("change-open")).toBeNull();
    await fireEvent.press(screen.getByTestId("change-withdraw"));
    await wf(() => expect(screen.getByTestId("change-confirm-yes")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("change-confirm-yes"));
    });
    await wf(() => expect(del).toHaveBeenCalledWith("/clinic/opd/change-request/c1"));
  });

  it("the other time of day is offered as a move", async () => {
    await render(<SchedulePart data={PUBLISHED} />);
    await fireEvent.press(screen.getByTestId("change-open"));
    await wf(() => expect(screen.getByText("Move me to the evening")).toBeTruthy());
  });
});

describe("OPD rounds: the OPD screen", () => {
  beforeAll(async () => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => mock.reset());

  it("an older server (404 on the round) leaves the screen as today", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) => (path === "/clinic/opd/round" ? Promise.reject(new ApiFailure("not_found", "That could not be found.", 404)) : real(path, o as never))) as never);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    expect(screen.queryByTestId("pref-part")).toBeNull();
    expect(screen.queryByTestId("schedule-part")).toBeNull();
  });

  it("while the round answer is on the way, neither the old pick nor the old team part shows", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      path === "/clinic/opd/round" ? new Promise(() => undefined) : path === "/clinic/opd" ? real(path, o as never).then((r) => ({ ...(r as object), batch: null, canChooseBatch: true })) : real(path, o as never)) as never);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("batch-morning")).toBeNull();
    expect(screen.queryByTestId("opd-team-part")).toBeNull();
  });

  it("offline with no saved answer: the old pick is not offered; an older server (404) offers it as today", async () => {
    const real = api.get.bind(api);
    let fail: ApiFailure = new ApiFailure("network", "No internet", 0);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      path === "/clinic/opd/round" ? Promise.reject(fail) : path === "/clinic/opd" ? real(path, o as never).then((r) => ({ ...(r as object), batch: null, canChooseBatch: true, plan: undefined })) : real(path, o as never)) as never);
    const v = await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("batch-morning")).toBeNull();
    await v.unmount();
    fail = new ApiFailure("not_found", "That could not be found.", 404);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("batch-morning")).toBeTruthy());
  });

  it("an open round shows the one OPD form at the top, with the days that suit as step 3 of 4", async () => {
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-form")).toBeTruthy());
    expect(screen.queryByTestId("pref-form")).toBeNull();
    expect(screen.getByTestId("opd-cases-line")).toBeTruthy();
    if (screen.queryByTestId("opd-form-change")) await fireEvent.press(screen.getByTestId("opd-form-change"));
    expect(screen.getByTestId("opd-form-step-line").props.children).toBe("Step 1 of 4");
  });

  it("published: the schedule shows and the old team part does not", async () => {
    setRoundsMock("published");
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("schedule-part")).toBeTruthy());
    expect(screen.queryByTestId("opd-team-part")).toBeNull();
    expect(screen.queryByTestId("pref-part")).toBeNull();
  });

  it("the next period: the published schedule and the new form together", async () => {
    setRoundsMock("next");
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("schedule-part")).toBeTruthy());
    expect(screen.getByTestId("opd-form")).toBeTruthy();
    expect(screen.queryByTestId("pref-form")).toBeNull();
  });
});

describe("OPD rounds: admin", () => {
  const signIn = async (email: string) => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn(email, "pw");
    await session.choosePin("2580");
  };
  beforeEach(() => mock.reset());

  it("not switched on: one plain line", async () => {
    await signIn("admin@example.com");
    setRoundsMock("off");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-not-ready")).toBeTruthy());
  });

  it("preferences: who answered, remind once; then close, pick leads, make, preview and publish", async () => {
    await signIn("admin@example.com");
    const post = jest.spyOn(api, "post");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-answered")).toBeTruthy());
    expect(screen.getByTestId("round-counts")).toBeTruthy();
    // Remind asks first and says how many are told.
    await fireEvent.press(screen.getByTestId("round-remind"));
    await wf(() => expect(screen.getByTestId("round-remind-line")).toBeTruthy());
    expect(String(screen.getByTestId("round-remind-line").props.children)).toMatch(/^1 student who has not answered will be told/);
    expect(post.mock.calls.filter((c) => String(c[0]).endsWith("/remind")).length).toBe(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-remind-go"));
      fireEvent.press(screen.getByTestId("round-remind-go"));
    });
    await wf(() => expect(post.mock.calls.filter((c) => String(c[0]).endsWith("/remind")).length).toBe(1));
    await fireEvent.press(screen.getByTestId("round-close"));
    await wf(() => expect(screen.getByTestId("round-ask-go")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-ask-go"));
    });
    await wf(() => expect(screen.queryByTestId("round-remind")).toBeNull());
    await fireEvent.press(screen.getByText("Leads"));
    await wf(() => expect(screen.getByTestId("lead-suggest")).toBeTruthy());
    const first = screen.getAllByTestId(/^lead-tick-/)[0]!;
    await fireEvent.press(first);
    await wf(() => expect(screen.getByTestId("lead-save")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("lead-save"));
    });
    await fireEvent.press(screen.getByText("Make"));
    // The planner is on in the mock cohort: Make shows the one box instead of a dead button.
    await wf(() => expect(screen.getByTestId("make-planner-on")).toBeTruthy());
    expect(screen.queryByTestId("make-go")).toBeNull();
    // Students per day: morning and evening apart.
    expect(screen.getByTestId("make-seats-morning")).toBeTruthy();
    expect(screen.getByTestId("make-seats-evening")).toBeTruthy();
    expect(screen.getByTestId("seat-change-open")).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByTestId("make-planner-off"));
    });
    await wf(() => expect(screen.getByTestId("preview-view")).toBeTruthy());
    expect(post.mock.calls.find((c) => String(c[0]).endsWith("/make"))?.[1]).toMatchObject({ seats: { morning: expect.any(Number), evening: expect.any(Number) } });
    expect(screen.getByTestId("fair-time")).toBeTruthy();
    // Shuffle asks first, even with no changes by hand.
    const makes = () => post.mock.calls.filter((c) => String(c[0]).endsWith("/make")).length;
    const before = makes();
    await fireEvent.press(screen.getByTestId("pv-shuffle"));
    await wf(() => expect(screen.getByTestId("pv-shuffle-line")).toBeTruthy());
    expect(makes()).toBe(before);
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-shuffle-go"));
    });
    await wf(() => expect(makes()).toBe(before + 1));
    expect(post.mock.calls.filter((c) => String(c[0]).endsWith("/make")).pop()?.[1]).toEqual({ reroll: true });
    await wf(() => expect(screen.getByTestId("pv-publish")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("pv-publish"));
    await wf(() => expect(screen.getByTestId("pv-publish-line")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-publish-go"));
    });
    await wf(() => expect(post.mock.calls.some((c) => String(c[0]).endsWith("/publish") && (c[1] as { notify?: boolean }).notify === true)).toBe(true));
  });

  it("a view-only admin sees the round and no buttons", async () => {
    await signIn("viewadmin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-answered")).toBeTruthy());
    expect(screen.getByTestId("round-view-only")).toBeTruthy();
    expect(screen.queryByTestId("round-remind")).toBeNull();
    expect(screen.queryByTestId("round-cancel")).toBeNull();
    expect(screen.queryAllByTestId(/^round-fill-open-/)).toEqual([]);
    await fireEvent.press(screen.getByText("Leads"));
    await wf(() => expect(screen.getByTestId("lead-suggest")).toBeTruthy());
    expect(screen.queryAllByTestId(/^lead-tick-/)).toEqual([]);
    expect(screen.queryByTestId("lead-save")).toBeNull();
  });

  it("a published round with a change request: approve with a replacement day", async () => {
    setRoundsMock("published");
    await signIn("ananya@example.com");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    await api.post("/clinic/opd/change-request", { kind: "date", fromDate: r.schedule!.days[0]!.date, reason: "Exam at college" });
    await signIn("admin@example.com");
    const post = jest.spyOn(api, "post");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByText("Requests"));
    await wf(() => expect(screen.getAllByTestId(/^chg-ch\d+-approve$/).length).toBe(1));
    await fireEvent.press(screen.getAllByTestId(/^chg-ch\d+-approve$/)[0]!);
    await wf(() => expect(screen.getByTestId("chg-to-none")).toBeTruthy());
    expect(screen.getByTestId("chg-go").props.accessibilityState?.disabled).toBe(true);
    await fireEvent.press(screen.getByTestId("chg-to-none"));
    await act(async () => {
      fireEvent.press(screen.getByTestId("chg-go"));
    });
    await wf(() => expect(post.mock.calls.some((c) => String(c[0]).startsWith("/clinic/admin/opd/day-requests/") && JSON.stringify(c[1]).includes('"toDate":null'))).toBe(true));
  });

  it("a decided change request can be changed with a note; the line says what happens", async () => {
    setRoundsMock("published");
    await signIn("ananya@example.com");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    await api.post("/clinic/opd/change-request", { kind: "date", fromDate: r.schedule!.days[0]!.date, reason: "Exam at college" });
    await signIn("admin@example.com");
    const q = (await api.get("/clinic/admin/opd/day-requests?kinds=all")) as { requests: { id: string }[] };
    await api.post(`/clinic/admin/opd/day-requests/${q.requests[0]!.id}`, { decision: "approve", apply: { toDate: null } });
    const post = jest.spyOn(api, "post");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByText("Requests"));
    await fireEvent.press(screen.getByText("All"));
    await wf(() => expect(screen.getAllByTestId(/^chg-ch\d+-change$/).length).toBe(1));
    await fireEvent.press(screen.getAllByTestId(/^chg-ch\d+-change$/)[0]!);
    await wf(() => expect(screen.getByTestId("chg-change-line")).toBeTruthy());
    expect(screen.getByTestId("chg-change-line").props.children).toMatch(/gets .* back and loses the date given instead/);
    expect(screen.getByTestId("chg-change-line").props.children).not.toMatch(DASH);
    await act(async () => {
      fireEvent.press(screen.getByTestId("chg-go"));
    });
    expect(screen.getByTestId("chg-error").props.children).toBe("Write a short note for the student: why it changed.");
    expect(post).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.changeText(screen.getByTestId("chg-note"), "Seat freed");
    });
    await act(async () => {
      fireEvent.press(screen.getByTestId("chg-go"));
    });
    await wf(() => expect(post.mock.calls.some((c) => String(c[0]).startsWith("/clinic/admin/opd/day-requests/") && (c[1] as { change?: boolean; decision?: string }).change === true && (c[1] as { decision?: string }).decision === "reject")).toBe(true));
  });

  it("published: swap lead asks first with what happens, then sends the two team ids", async () => {
    setRoundsMock("published");
    await signIn("admin@example.com");
    const patch = jest.spyOn(api, "patch");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    const heads = screen.getAllByTestId(/^pv-swap-[^-]+$/);
    expect(heads.length).toBeGreaterThan(1);
    await fireEvent.press(heads[0]!);
    await wf(() => expect(screen.getByTestId("pv-swap-sheet")).toBeTruthy());
    await fireEvent.press(screen.getAllByTestId(/^pv-swap-.+-go$/)[0]!);
    await wf(() => expect(screen.getByTestId("pv-swap-line")).toBeTruthy());
    const line = String(screen.getByTestId("pv-swap-line").props.children);
    expect(line).toMatch(/each as lead\. Their OPD days from tomorrow follow the new team/);
    expect(line).toMatch(/Both teams are told\.$/);
    expect(line).not.toMatch(DASH);
    expect(patch).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-swap-go"));
    });
    await wf(() => expect(patch.mock.calls.some((c) => String(c[0]).endsWith("/live") && (c[1] as { action?: string }).action === "swapLead" && typeof (c[1] as { a?: string }).a === "string")).toBe(true));
  });

  it("published: Give days again, same teams asks first, keeps days up to today, then sends the rule", async () => {
    setRoundsMock("published");
    await signIn("admin@example.com");
    const patch = jest.spyOn(api, "patch");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("pv-regive"));
    await wf(() => expect(screen.getByTestId("pv-regive-sheet")).toBeTruthy());
    expect(patch).not.toHaveBeenCalled();
    expect(String(screen.getByTestId("pv-regive-line").props.children)).toMatch(/stay and count\. Days from .* are worked out again\./);
    expect(screen.queryByTestId("pv-regive-more")).toBeNull(); // the rule sets the number
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-regive-go"));
    });
    const sent = () => patch.mock.calls.filter((c) => String(c[0]).endsWith("/live")).map((c) => c[1]);
    const body = { action: "regive", keepUntil: todayIST(), oneTeam: true, notify: true };
    // First who changes on the first days; nothing is given yet.
    await wf(() => expect(screen.getByTestId("pv-regive-soon")).toBeTruthy());
    expect(sent()).toEqual([{ ...body, check: true }]);
    // Each student can be called from the list.
    const dial = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    await fireEvent.press(screen.getAllByTestId(/^pv-soon-call-/)[0]!);
    expect(dial).toHaveBeenCalledWith("tel:+919825012345");
    // A double tap must not confirm by accident (press-lock.ts): wait it out, as a person who reads the list does.
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-regive-go"));
    });
    expect(sent()).toHaveLength(1);
    await act(async () => {
      await new Promise((r) => setTimeout(r, LOCK_MS + 50));
    });
    await act(async () => {
      fireEvent.press(screen.getByTestId("pv-regive-go"));
    });
    await wf(() => expect(sent()).toEqual([{ ...body, check: true }, body]));
  });

  it("Make on a published schedule offers the next period and says what it does", async () => {
    setRoundsMock("published");
    await signIn("admin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByText("Make"));
    await wf(() => expect(screen.getByTestId("make-published")).toBeTruthy());
    expect(screen.getByText(/^This schedule stays live\./)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("make-next"));
    await wf(() => expect(screen.queryByTestId("make-published")).toBeNull());
  });

  it("a view-only admin gets no Change button on decided requests", async () => {
    setRoundsMock("published");
    await signIn("ananya@example.com");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    await api.post("/clinic/opd/change-request", { kind: "batch", reason: "Job" });
    void r;
    await signIn("admin@example.com");
    const q = (await api.get("/clinic/admin/opd/day-requests?kinds=all")) as { requests: { id: string }[] };
    await api.post(`/clinic/admin/opd/day-requests/${q.requests[0]!.id}`, { decision: "reject" });
    await signIn("viewadmin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByText("Requests"));
    await fireEvent.press(screen.getByText("All"));
    await wf(() => expect(screen.getAllByTestId(/^chg-ch\d+$/).length).toBe(1));
    expect(screen.queryAllByTestId(/^chg-ch\d+-change$/)).toEqual([]);
  });
});


/* ------------------------------------------------- invite list and save once */

const NEW: W.ClinicMyRound = { ...ROUND, invited: true, locked: false };

describe("OPD invite list and save once: reading and words", () => {
  it("an older server sends no invited or locked; a new one is read as sent", () => {
    const old = readMyRound(ROUND);
    expect("invited" in old).toBe(false);
    expect("locked" in old).toBe(false);
    const locked = readMyRound({ ...FILLED, invited: true, locked: true });
    expect(locked).toMatchObject({ invited: true, locked: true, canEdit: false });
    const out = readMyRound({ ...PUBLISHED, invited: false });
    expect(out.round).toBeNull();
    expect(out.pref).toBeNull();
    expect(out.canEdit).toBe(false);
    expect(out.schedule?.team?.name).toBe("Team Cortex");
  });
  it("the admin answer: invite, the result and the copied count only when sent", () => {
    expect("invite" in readRoundAdmin({ ready: true })).toBe(false);
    const a = readRoundAdmin({ ready: true, invite: { on: true, count: 3 }, inviteResult: { added: 2, already: 1, notFound: ["x@y.z"], notInCohort: [] }, inviteCopied: 4, people: [{ userId: "u", invited: false, locked: true, email: "u@x.in" }] });
    expect(a.invite).toEqual({ on: true, count: 3 });
    expect(readRoundAdmin({ ready: true, invite: { on: true, count: 0, mode: "list" } }).invite).toEqual({ on: true, count: 0, mode: "list" });
    expect(inviteListMode({ on: true, count: 0, mode: "list" })).toBe(true);
    expect(inviteEveryone({ on: false, count: 0, mode: "everyone" })).toBe(true);
    expect(inviteEveryone({ on: false, count: 0 })).toBe(true);
    expect(inviteEveryone(undefined)).toBe(false);
    expect(a.inviteCopied).toBe(4);
    expect(a.people[0]).toMatchObject({ invited: false, locked: true, email: "u@x.in" });
    expect(inviteResultLines(a.inviteResult!)).toEqual([
      { id: "added", text: "Added 2 students." },
      { id: "already", text: "Already on the list: 1." },
      { id: "notFound", text: "Not found: 1. No account has these emails.", emails: ["x@y.z"] },
    ]);
  });
  it("the popup is due only when the today answer says so, the round is open and nothing is saved", () => {
    const now = Date.parse("2026-12-15T10:00:00Z");
    const due = { closesAt: CLOSES, filled: false };
    expect(popupDue(undefined, undefined, now)).toBe(false);
    expect(popupDue(null, undefined, now)).toBe(false);
    expect(popupDue(due, undefined, now)).toBe(true);
    expect(popupDue({ ...due, filled: true }, undefined, now)).toBe(false);
    expect(popupDue(due, undefined, Date.parse("2026-12-21T00:00:00Z"))).toBe(false);
    expect(popupDue(due, NEW, now)).toBe(true);
    expect(popupDue(due, { ...NEW, invited: false }, now)).toBe(false);
    expect(popupDue(due, { ...FILLED, locked: true }, now)).toBe(false);
    expect(popupDue(due, { ...NEW, round: { ...NEW.round!, status: "closed" }, canEdit: false }, now)).toBe(false);
  });
  it("words have no dashes", () => {
    setPhoneOffsetForTest(330);
    const all = [...Object.values(POPUP_WORDS), ...Object.values(INVITE_WORDS), PREF_WORDS.locked, PREF_WORDS.confirmLine, PREF_WORDS.onceMore(), POPUP_WORDS.until(), INVITE_WORDS.copied(3)];
    for (const w of all) if (typeof w === "string") expect(w).not.toMatch(DASH);
    expect(POPUP_WORDS.until()).not.toMatch(/until|\d/);
    setPhoneOffsetForTest(-300);
    expect(prefCard({ closesAt: CLOSES, filled: true })?.meta).toBe("Only the admin can change it now");
  });
});

describe("OPD save once: the student's form", () => {
  const fill = async () => {
    await fireEvent.press(screen.getByTestId("pref-time-evening"));
    await fireEvent.press(screen.getByTestId("pref-day-1"));
    await fireEvent.press(screen.getByTestId("pref-day-3"));
  };

  it("Save asks first; Go back sends nothing; Save sends once", async () => {
    const put = jest.spyOn(api, "put").mockImplementation((async () => ({ ...FILLED, invited: true, locked: true, canEdit: false })) as never);
    await render(<PrefPart data={NEW} />);
    await fill();
    await fireEvent.press(screen.getByTestId("pref-save"));
    await wf(() => expect(screen.getByTestId("pref-confirm-line")).toBeTruthy());
    expect(screen.getByText(PREF_WORDS.confirmTitle)).toBeTruthy();
    expect(screen.getByTestId("pref-confirm-line").props.children).toBe("You cannot change it later. Only the admin can.");
    await fireEvent.press(screen.getByTestId("pref-confirm-back"));
    expect(put).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("pref-save"));
    await wf(() => expect(screen.getByTestId("pref-confirm-save")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("pref-confirm-save"));
      fireEvent.press(screen.getByTestId("pref-confirm-save"));
    });
    await wf(() => expect(put).toHaveBeenCalledTimes(1));
    expect(put).toHaveBeenCalledWith("/clinic/opd/round/pref", { roundId: "rd1", timePref: "evening", weekdays: [1, 3], unavailable: [] });
  });

  it("an older server (no locked) saves straight away as before", async () => {
    const put = jest.spyOn(api, "put").mockImplementation((async () => FILLED) as never);
    await render(<PrefPart data={ROUND} />);
    await fill();
    await act(async () => {
      fireEvent.press(screen.getByTestId("pref-save"));
    });
    await wf(() => expect(put).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("pref-confirm-line")).toBeNull();
  });

  it("locked: the answer read only with the admin line, and no Change", async () => {
    await render(<PrefPart data={{ ...FILLED, invited: true, locked: true, canEdit: false }} />);
    expect(screen.getByTestId("pref-locked")).toBeTruthy();
    expect(screen.getByTestId("pref-locked-line").props.children).toBe("Your preference is saved. Only the admin can change it now.");
    expect(screen.queryByTestId("pref-change")).toBeNull();
    expect(screen.queryByTestId("pref-form")).toBeNull();
  });

  it("unlocked by the admin: Change is back, once", async () => {
    setPhoneOffsetForTest(330);
    await render(<PrefPart data={{ ...FILLED, invited: true, locked: false }} />);
    expect(screen.getByText("You can change it once more.")).toBeTruthy();
    expect(screen.getByTestId("pref-change")).toBeTruthy();
  });

  it("not invited: nothing new shows", async () => {
    await render(<PrefPart data={{ ...ROUND, invited: false }} />);
    expect(screen.queryByTestId("pref-part")).toBeNull();
  });

  it("saved on another phone (409): the locked line, read only", async () => {
    jest.spyOn(api, "put").mockRejectedValue(new ApiFailure("conflict", "Your preference is saved. Only the admin can change it now.", 409));
    jest.spyOn(api, "get").mockImplementation((async () => ({ ...FILLED, invited: true, locked: true, canEdit: false })) as never);
    await render(<PrefPart data={{ ...FILLED, invited: true, locked: false }} />);
    await fireEvent.press(screen.getByTestId("pref-change"));
    await wf(() => expect(screen.getByTestId("pref-save")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("pref-save"));
    await wf(() => expect(screen.getByTestId("pref-confirm-save")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("pref-confirm-save"));
    });
    await wf(() => expect(screen.getByTestId("pref-locked")).toBeTruthy());
  });
});

describe("OPD invite: the popup on opening the app", () => {
  beforeAll(async () => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => {
    mock.reset();
    resetPrefPopupForTest();
    resetPushOnce();
    (router.push as jest.Mock).mockClear();
  });

  it("an invited student with an open, unsaved round sees it once per app run; Later, then a new run shows it again", async () => {
    setPhoneOffsetForTest(330);
    setRoundsMock("open", { invite: "me" });
    const v = await render(<PrefPopup />);
    await wf(() => expect(screen.getByTestId("pref-popup-until")).toBeTruthy());
    expect(screen.getByText(POPUP_WORDS.title)).toBeTruthy();
    expect(screen.getByText(POPUP_WORDS.line)).toBeTruthy();
    expect(String(screen.getByTestId("pref-popup-until").props.children)).not.toMatch(/until/);
    await fireEvent.press(screen.getByTestId("pref-popup-later"));
    await wf(() => expect(screen.queryByTestId("pref-popup-until")).toBeNull());
    await v.unmount();
    // Same run (Home shown again): not again.
    const again = await render(<PrefPopup />);
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("pref-popup-until")).toBeNull();
    await again.unmount();
    // A new app run: back until saved.
    resetPrefPopupForTest();
    await render(<PrefPopup />);
    await wf(() => expect(screen.getByTestId("pref-popup-until")).toBeTruthy());
  });

  it("Fill now opens the OPD screen", async () => {
    setRoundsMock("open", { invite: "me" });
    await render(<PrefPopup />);
    await wf(() => expect(screen.getByTestId("pref-popup-fill")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("pref-popup-fill"));
    expect(router.push).toHaveBeenCalledWith("/clinic/opd");
  });

  it("never: on an older server, when saved, when not invited, or when no list is sent", async () => {
    for (const [state, o] of [
      ["open", { lock: false, invite: "me" }],
      ["answered", { invite: "me" }],
      ["open", { invite: "others" }],
      ["closed", { invite: "me" }],
      ["open", {}],
    ] as const) {
      mock.reset();
      resetPrefPopupForTest();
      setRoundsMock(state, o);
      const v = await render(<PrefPopup />);
      await new Promise((r) => setTimeout(r, 300));
      expect(screen.queryByTestId("pref-popup-until")).toBeNull();
      await v.unmount();
    }
  });

  it("not over the PIN screen", async () => {
    setRoundsMock("open", { invite: "me" });
    session.lock();
    await wf(() => expect(session.store.get().phase).toBe("locked"));
    const v = await render(<PrefPopup />);
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("pref-popup-until")).toBeNull();
    await v.unmount();
    await session.unlock("2580");
  });
});

describe("OPD invite: admin", () => {
  const signIn = async (email: string) => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn(email, "pw");
    await session.choosePin("2580");
  };
  beforeEach(() => mock.reset());

  it("no list: the warning line; add emails, see what matched, then Invited N and the filter", async () => {
    await signIn("admin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-no-list")).toBeTruthy());
    expect(screen.getByText(INVITE_WORDS.everyone)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("round-invite-open"));
    await wf(() => expect(screen.getByTestId("round-invite-emails")).toBeTruthy());
    expect(screen.getByTestId("round-invite-back-to-list").props.children).toBe("Adding students switches this round back to invite only.");
    await fireEvent.changeText(screen.getByTestId("round-invite-emails"), "Meera@example.com, sana@example.com\nneha@example.com; nobody@example.com");
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-invite-go"));
    });
    await wf(() => expect(screen.getByTestId("round-invite-result")).toBeTruthy());
    expect(screen.getByText("Added 2 students.")).toBeTruthy();
    expect(screen.getByTestId("round-invite-notFound-emails").props.children).toBe("nobody@example.com");
    expect(screen.getByTestId("round-invite-notFound-emails").props.selectable).toBe(true);
    expect(screen.getByTestId("round-invite-notInCohort-emails").props.children).toBe("neha@example.com");
    await wf(() => expect(screen.getByTestId("round-invited").props.children).toBe("Invited 2"));
    expect(screen.queryByTestId("round-no-list")).toBeNull();
    expect(screen.getByTestId("round-answered").props.children).toMatch(/of 2 have answered$/);
    // Invited shows only the two; Everyone in cohort shows the rest with Not invited.
    expect(screen.queryByTestId("round-person-u-student")).toBeNull();
    await fireEvent.press(screen.getByText(INVITE_WORDS.filterAll));
    await wf(() => expect(screen.getByTestId("round-person-u-student")).toBeTruthy());
    expect(screen.getAllByText(INVITE_WORDS.notInvited).length).toBeGreaterThan(0);
  });

  it("everyone mode with a kept list: the line says adding students goes back to invite only", async () => {
    setRoundsMock("answered", { invite: "me" });
    await signIn("admin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-invite-all")).toBeTruthy());
    expect(screen.queryByTestId("round-invite-kept")).toBeNull();
    await fireEvent.press(screen.getByTestId("round-invite-all"));
    await wf(() => expect(screen.getByTestId("round-all-go")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-all-go"));
    });
    await wf(() => expect(screen.getByTestId("round-invite-kept")).toBeTruthy());
    expect(screen.getByTestId("round-invite-kept").props.children).toBe("Adding students switches this round back to invite only, together with the 5 students on the earlier list.");
    expect(readRoundAdmin({ ready: true, invite: { on: true, count: 2, mode: "list", kept: 3 } }).invite?.kept).toBeUndefined();
  });

  it("Remove from list, Let them change it and Clear the list each ask first", async () => {
    setRoundsMock("answered", { invite: "me" });
    await signIn("admin@example.com");
    const patch = jest.spyOn(api, "patch");
    const sent = (a: string) => patch.mock.calls.filter((c) => (c[1] as { action?: string }).action === a);
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-invited")).toBeTruthy());
    await wf(() => expect(screen.getByTestId("round-unlock-u-student")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("round-unlock-u-student"));
    await wf(() => expect(screen.getByTestId("round-row-line").props.children).toBe(INVITE_WORDS.unlockLine));
    expect(sent("unlock").length).toBe(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-row-go"));
    });
    await wf(() => expect(sent("unlock")).toEqual([[expect.stringContaining("/clinic/admin/opd/round/"), { action: "unlock", userId: "u-student" }]]));
    await wf(() => expect(screen.queryByTestId("round-unlock-u-student")).toBeNull());
    await fireEvent.press(screen.getByTestId("round-uninvite-u-student"));
    await wf(() => expect(screen.getByTestId("round-row-line").props.children).toBe(INVITE_WORDS.removeLine));
    expect(sent("uninvite").length).toBe(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-row-go"));
    });
    await wf(() => expect(sent("uninvite")[0]?.[1]).toEqual({ action: "uninvite", userIds: ["u-student"] }));
    await fireEvent.press(screen.getByTestId("round-invite-clear"));
    await wf(() => expect(screen.getByTestId("round-clear-line").props.children).toBe("Nobody will see the form until you invite students."));
    expect(sent("clearInvites").length).toBe(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-clear-go"));
    });
    await wf(() => expect(sent("clearInvites").length).toBe(1));
    // Invite only: an empty list is nobody, so no "everyone" warning.
    await wf(() => expect(screen.getByTestId("round-invited").props.children).toBe("Invited 0"));
    expect(screen.queryByTestId("round-no-list")).toBeNull();
    await fireEvent.press(screen.getByTestId("round-invite-all"));
    await wf(() => expect(screen.getByTestId("round-all-line").props.children).toBe("Every student in this cohort, including online-only students, will see the form."));
    expect(sent("inviteAll").length).toBe(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-all-go"));
    });
    await wf(() => expect(sent("inviteAll").length).toBe(1));
    await wf(() => expect(screen.getByTestId("round-no-list")).toBeTruthy());
    expect(screen.queryByTestId("round-invite-all")).toBeNull();
  });

  it("removing the last student says nobody will see the form", async () => {
    await signIn("admin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-invite-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("round-invite-open"));
    await wf(() => expect(screen.getByTestId("round-invite-emails")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("round-invite-emails"), "meera@example.com");
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-invite-go"));
    });
    await wf(() => expect(screen.getByTestId("round-invited").props.children).toBe("Invited 1"));
    // In list mode the Add box has no switch-back line.
    await fireEvent.press(screen.getByTestId("round-invite-open"));
    await wf(() => expect(screen.getByTestId("round-invite-emails")).toBeTruthy());
    expect(screen.queryByTestId("round-invite-back-to-list")).toBeNull();
    await fireEvent.press(screen.getByTestId("round-uninvite-u3"));
    await wf(() => expect(screen.getByTestId("round-row-line").props.children).toBe(`${INVITE_WORDS.removeLine} Nobody will see the form until you invite students.`));
  });

  it("opening with no emails and no list to copy asks first; Add emails first goes back; with emails it opens for them", async () => {
    setRoundsMock("none");
    await signIn("admin@example.com");
    const post = jest.spyOn(api, "post");
    const opens = () => post.mock.calls.filter((c) => c[0] === "/clinic/admin/opd/round");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("round-open"));
    await wf(() => expect(screen.getByTestId("round-nolist-line").props.children).toBe("No invite list. Every student in this cohort, including online-only students, will see the form. Open anyway?"));
    await fireEvent.press(screen.getByTestId("round-nolist-back"));
    expect(opens().length).toBe(0);
    await fireEvent.changeText(screen.getByTestId("round-open-emails"), "meera@example.com\nnobody@example.com");
    await fireEvent.press(screen.getByTestId("round-open"));
    await wf(() => expect(screen.getByTestId("round-open-line").props.children).toBe("Only the students you listed will see the form. They will be told now."));
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-open-go"));
    });
    await wf(() => expect(opens().length).toBe(1));
    expect((opens()[0]![1] as W.ClinicRoundOpenBody).emails).toEqual(["meera@example.com\nnobody@example.com"]);
    await wf(() => expect(screen.getByTestId("round-invite-result")).toBeTruthy());
    expect(screen.getByTestId("round-invite-notFound-emails").props.children).toBe("nobody@example.com");
    await wf(() => expect(screen.getByTestId("round-invited").props.children).toBe("Invited 1"));
  });

  it("Open anyway opens for everyone", async () => {
    setRoundsMock("none");
    await signIn("admin@example.com");
    const post = jest.spyOn(api, "post");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("round-open"));
    await wf(() => expect(screen.getByTestId("round-nolist-go")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-nolist-go"));
    });
    await wf(() => expect(post.mock.calls.filter((c) => c[0] === "/clinic/admin/opd/round").length).toBe(1));
    expect((post.mock.calls.find((c) => c[0] === "/clinic/admin/opd/round")![1] as W.ClinicRoundOpenBody).emails).toBeUndefined();
    await wf(() => expect(screen.getByTestId("round-no-list")).toBeTruthy());
  });

  it("the next period with a list before: no ask, the last list is used", async () => {
    setRoundsMock("published", { invite: "me" });
    await signIn("admin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("published-view")).toBeTruthy());
    await fireEvent.press(screen.getByText("Answers"));
    await wf(() => expect(screen.getByTestId("round-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("round-open"));
    await wf(() => expect(String(screen.getByTestId("round-open-line").props.children)).toMatch(/^The last round's invite list is used: \d+ students\. They will be told now\.$/));
    expect(screen.queryByTestId("round-nolist-line")).toBeNull();
    await act(async () => {
      fireEvent.press(screen.getByTestId("round-open-go"));
    });
    await wf(() => expect(screen.getByTestId("round-invited")).toBeTruthy());
  });

  it("a view-only admin sees the list and no invite buttons", async () => {
    setRoundsMock("open", { invite: "me" });
    await signIn("viewadmin@example.com");
    await render(<AdminRoundScreen />);
    await wf(() => expect(screen.getByTestId("round-invited")).toBeTruthy());
    expect(screen.queryByTestId("round-invite-open")).toBeNull();
    expect(screen.queryByTestId("round-invite-clear")).toBeNull();
    expect(screen.queryByTestId("round-invite-all")).toBeNull();
    expect(screen.queryAllByTestId(/^round-uninvite-/)).toEqual([]);
    expect(screen.queryAllByTestId(/^round-unlock-/)).toEqual([]);
  });
});

describe("different numbers for some dates (app adapter)", () => {
  it("keeps good rows, drops bad ones; a side that is not a number stays as usual", () => {
    expect(seatChangesOf([{ from: "2027-01-04", to: "2027-01-09", morning: 3, evening: null }, { from: "x", to: "2027-01-01" }, null, { from: "2027-01-05", to: "2027-01-05", morning: "7", evening: 0 }])).toEqual([
      { from: "2027-01-04", to: "2027-01-09", morning: 3, evening: null },
      { from: "2027-01-05", to: "2027-01-05", morning: null, evening: 0 },
    ]);
  });
});
