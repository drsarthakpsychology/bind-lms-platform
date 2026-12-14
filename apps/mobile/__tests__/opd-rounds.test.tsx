import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminRoundScreen, publishedRound, tabFor } from "@/clinic/admin/round";
import { monthWeeks } from "@/clinic/date-grid";
import { setPhoneOffsetForTest } from "@/clinic/logic";
import { setRoundsMock } from "@/clinic/mock-rounds";
import { closeLine, fairnessLines, leadsLiveLine, nextOpdCard, PREF_WORDS, prefCard, prefSummary, readMyRound, readPreview, readRoundAdmin, roomLines, suggestLine } from "@/clinic/rounds";
import { OpdScreen } from "@/clinic/screens/opd";
import { PrefPart } from "@/clinic/screens/pref-part";
import { SchedulePart } from "@/clinic/screens/schedule-part";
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
    expect(PREF_WORDS.saved(CLOSES)).toBe("Saved. You can change it until Sun 20 Dec, 9 pm.");
    setPhoneOffsetForTest(-300);
    expect(closeLine(CLOSES)).toBe("Sun 20 Dec, 9 pm India time");
  });
  it("summary, cards and lines have no dashes", () => {
    expect(prefSummary(FILLED.pref!)).toBe("Morning. Mon, Wed, Fri. Away on 4 Jan, 8 Jan.");
    expect(prefSummary({ timePref: "either", weekdays: [], unavailable: [] })).toBe("Morning or evening.");
    setPhoneOffsetForTest(330);
    expect(prefCard({ closesAt: CLOSES, filled: false })).toEqual({ title: "Fill your OPD preference", meta: "Open until Sun 20 Dec, 9 pm" });
    expect(prefCard({ closesAt: CLOSES, filled: true })?.title).toBe("Your OPD preference is saved");
    expect(nextOpdCard({ date: "2027-01-05", batch: "morning", start: null, end: null, teamName: "Team Cortex" })).toEqual({ title: "Next OPD: Tue 5 Jan, 11 am to 2 pm", meta: "Team Cortex" });
    expect(prefCard(null)).toBeNull();
    for (const w of Object.values(PREF_WORDS)) if (typeof w === "string") expect(w).not.toMatch(DASH);
    expect(PREF_WORDS.saved(CLOSES) + PREF_WORDS.tooFew(2) + PREF_WORDS.tooFew(1)).not.toMatch(DASH);
  });
  it("the lead suggestion and the live line", () => {
    const counts = { morning: 38, evening: 28, either: 0, none: 0 };
    expect(suggestLine({ counts, leads: { suggested: { morning: 6, evening: 5, total: 11 }, needed: 10, picked: { morning: 0, evening: 0, either: 0 } } })).toBe("So far 38 morning and 28 evening. Pick about 11 leads: 6 morning and 5 evening. That gives teams of 5 to 7.");
    const people = [...Array.from({ length: 6 }, (_, i) => ({ userId: `m${i}`, timePref: "morning" as const })), ...Array.from({ length: 5 }, (_, i) => ({ userId: `e${i}`, timePref: "evening" as const }))].map((p) => ({ ...p, name: null, roll: null, answered: true, weekdays: [], away: 0, awayDates: [], submittedAt: null, filledByAdmin: false, lead: false, source: "form" as const, inSchedule: false }));
    expect(leadsLiveLine({ counts, people }, people.map((p) => p.userId))).toEqual({ text: "11 leads picked: 6 morning, 5 evening. About 6 in each team.", alert: false });
    expect(leadsLiveLine({ counts, people }, ["m0", "m1", "m2", "m3", "m4", "e0", "e1", "e2", "e3", "e4"])).toEqual({ text: "Morning needs 1 more lead. Teams would be over 7.", alert: true });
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

  it("filled: the summary with Change opens the form with the answer", async () => {
    setPhoneOffsetForTest(330);
    await render(<PrefPart data={FILLED} />);
    expect(screen.getByTestId("pref-summary-line").props.children).toBe("Morning. Mon, Wed, Fri. Away on 4 Jan, 8 Jan.");
    expect(screen.getByText("You can change it until Sun 20 Dec, 9 pm.")).toBeTruthy();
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
      path === "/clinic/opd/round" ? Promise.reject(fail) : path === "/clinic/opd" ? real(path, o as never).then((r) => ({ ...(r as object), batch: null, canChooseBatch: true })) : real(path, o as never)) as never);
    const v = await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("opd-cases-line")).toBeTruthy());
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("batch-morning")).toBeNull();
    await v.unmount();
    fail = new ApiFailure("not_found", "That could not be found.", 404);
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("batch-morning")).toBeTruthy());
  });

  it("an open round shows the form at the top", async () => {
    await render(<OpdScreen />);
    await wf(() => expect(screen.getByTestId("pref-form")).toBeTruthy());
    expect(screen.getByTestId("opd-cases-line")).toBeTruthy();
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
    expect(screen.getByTestId("pref-form")).toBeTruthy();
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
    await fireEvent.press(screen.getByText("2 Leads"));
    await wf(() => expect(screen.getByTestId("lead-suggest")).toBeTruthy());
    const first = screen.getAllByTestId(/^lead-tick-/)[0]!;
    await fireEvent.press(first);
    await wf(() => expect(screen.getByTestId("lead-save")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("lead-save"));
    });
    await fireEvent.press(screen.getByText("3 Make schedule"));
    await wf(() => expect(screen.getByTestId("make-go")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("make-go"));
    });
    await wf(() => expect(screen.getByTestId("preview-view")).toBeTruthy());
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
    await fireEvent.press(screen.getByText("2 Leads"));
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
});
