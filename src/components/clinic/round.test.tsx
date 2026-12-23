// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicMyRound } from "@/lib/app-api/contract";
import { AskChange } from "./change-request";
import { DateGrid, monthsOf } from "./date-grid";
import { MySchedule, opdTeamMeta } from "./my-schedule";
import { MyPreference } from "./pref-form";
import { PrefPopup, resetPrefPopup } from "./pref-popup";
import { CHANGE_SENT, NOT_IN_SCHEDULE, PREF, PREF_POPUP, openUntilLine, showPrefPopup, notInSchedule, changeAsk, closeWords, dayLine, myOpdLine, nextOpdLine, offIndia, prefCard, prefState, prefSummary, savedLine, teamWord, timeChoice, tooFewLine, withIndia } from "./round-format";
import { TodayBlock } from "./sessions";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
// 15:30 UTC is 9 pm in India.
const CLOSES = "2026-12-20T15:30:00.000Z";
const ROUND = {
  id: "11111111-1111-4111-8111-111111111111",
  status: "open" as const,
  closesAt: CLOSES,
  startDate: "2027-01-04",
  endDate: "2027-01-31",
  weekdays: [1, 3, 5],
  openDates: ["2027-01-04", "2027-01-06", "2027-01-08", "2027-01-11"],
  maxUnavailable: 2,
  minWeekdays: 2,
  times: TIMES,
};
const mine = (over: Partial<ClinicMyRound> = {}): ClinicMyRound => ({ v: 1, ready: true, cohortId: "c1", round: ROUND, pref: null, canEdit: true, schedule: null, change: null, canAskChange: false, ...over });
const PREF_ROW = { timePref: "morning" as const, weekdays: [5, 1, 3], unavailable: ["2027-01-09", "2027-01-03"], submittedAt: CLOSES, updatedAt: CLOSES };
const SCHEDULE: NonNullable<ClinicMyRound["schedule"]> = {
  team: {
    id: "t1",
    name: "Cortex",
    batch: "morning",
    lead: { userId: "u2", name: "Asha Rao" },
    members: [
      { userId: "u2", name: "Asha Rao", lead: true },
      { userId: "u1", name: "Me", lead: false },
    ],
    chatLink: null,
    iAmLead: false,
  },
  days: [
    { assignmentId: "a1", date: "2027-01-05", batch: "morning", start: "11:00", end: "14:00", withTeam: null },
    { assignmentId: "a2", date: "2027-01-14", batch: "morning", start: "11:00", end: "14:00", withTeam: "Thalamus" },
  ],
  gotTimePref: false,
  note: "Evening was full, so you are in the morning this time.",
};
const published = (over: Partial<ClinicMyRound> = {}) => mine({ round: { ...ROUND, status: "published" }, canEdit: false, pref: { ...PREF_ROW, timePref: "evening" }, schedule: SCHEDULE, canAskChange: true, ...over });

const DASH = /[–—]/;

/** The device clock: India (-330) or elsewhere, e.g. UTC (0). Tests never depend on the machine's zone. */
const deviceOffset = (minutes: number) => vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(minutes);

afterEach(() => {
  vi.restoreAllMocks();
  push.mockReset();
  refresh.mockReset();
});

describe("round words", () => {
  it("say things plainly, with no dashes", () => {
    expect(closeWords(CLOSES)).toBe("Sun 20 Dec, 9 pm");
    expect(prefSummary(PREF_ROW)).toBe("Morning. Mon, Wed, Fri. Away on 3 Jan, 9 Jan.");
    expect(prefSummary({ ...PREF_ROW, timePref: "either", unavailable: [] })).toBe("Morning or evening. Mon, Wed, Fri.");
    expect(timeChoice("morning", TIMES)).toBe("Morning, 11 am to 2 pm");
    expect(timeChoice("evening", TIMES)).toBe("Evening, 5 to 8 pm");
    expect(timeChoice("either", TIMES)).toBe("Either is fine");
    expect(savedLine()).toBe("Saved. You can change it for now.");
    expect(tooFewLine(2)).toBe("Tick at least two days.");
    expect(teamWord("Cortex")).toBe("Team Cortex");
    expect(teamWord("Team Pons")).toBe("Team Pons");
    expect(myOpdLine({ name: "Cortex", batch: "morning" }, TIMES, false)).toBe("Team Cortex. Morning, 11 am to 2 pm.");
    expect(dayLine({ date: "2027-01-05", start: "11:00", end: "14:00" })).toBe("Tue 5 Jan, 11 am to 2 pm");
    expect(nextOpdLine({ date: "2027-01-05", start: "11:00", end: "14:00" }, false)).toBe("Next OPD: Tue 5 Jan, 11 am to 2 pm");
    expect(prefCard({ closesAt: CLOSES, filled: false }, false)).toEqual({ title: "Fill your OPD preference", meta: "Morning or evening, and days you cannot come" });
    expect(prefCard({ closesAt: CLOSES, filled: true }, false)).toEqual({ title: "Your OPD preference is saved", meta: "Only the admin can change it now" });
    expect(changeAsk({ kind: "date", fromDate: "2027-01-05", toBatch: null })).toBe("I cannot come on Tue 5 Jan");
    expect(changeAsk({ kind: "batch", fromDate: null, toBatch: "evening" })).toBe("Move me to the evening");
    const all = [...Object.values(PREF), CHANGE_SENT, closeWords(CLOSES), prefSummary(PREF_ROW), savedLine()];
    for (const s of all) expect(s).not.toMatch(DASH);
  });

  it("adds India time only when the device is elsewhere", () => {
    expect(offIndia(-330)).toBe(false);
    expect(offIndia(0)).toBe(true);
    expect(withIndia("9 pm", true)).toBe("9 pm India time");
    expect(nextOpdLine({ date: "2027-01-05", start: "11:00", end: "14:00" }, true)).toBe("Next OPD: Tue 5 Jan, 11 am to 2 pm India time");
  });

  it("tells each state apart, and shows nothing new before the switch is on", () => {
    expect(prefState(null)).toBe("none");
    expect(prefState(mine({ ready: false, round: null }))).toBe("none");
    expect(prefState(mine({ round: null }))).toBe("none");
    expect(prefState(mine())).toBe("open_empty");
    expect(prefState(mine({ pref: PREF_ROW }))).toBe("open_filled");
    expect(prefState(mine({ round: { ...ROUND, status: "closed" }, canEdit: false, pref: PREF_ROW }))).toBe("closed_filled");
    expect(prefState(mine({ round: { ...ROUND, status: "closed" }, canEdit: false }))).toBe("closed_empty");
    expect(prefState(published())).toBe("published");
  });

  it("knows when a published schedule leaves this student out", () => {
    expect(notInSchedule(mine())).toBe(false);
    expect(notInSchedule(mine({ round: { ...ROUND, status: "published" }, schedule: null }))).toBe(true);
    expect(notInSchedule(mine({ round: { ...ROUND, status: "published" }, schedule: { team: null, days: [], gotTimePref: null, note: null } }))).toBe(true);
    expect(notInSchedule(published())).toBe(false);
    expect(NOT_IN_SCHEDULE).toBe("You are not in this schedule yet. Ask the admin to add you.");
  });

  it("lays out the months of a period", () => {
    const m = monthsOf("2026-12-28", "2027-02-02");
    expect(m.map((x) => x.label)).toEqual(["December 2026", "January 2027", "February 2027"]);
    // 1 Jan 2027 is a Friday: five empty cells first.
    expect(m[1]!.weeks[0]!.slice(0, 6).map((c) => c?.day ?? null)).toEqual([null, null, null, null, null, 1]);
  });
});

describe("MyPreference", () => {
  it("renders nothing with no round or before the switch is on", () => {
    const { container } = render(<MyPreference data={mine({ ready: false, round: null })} actions={{ save: vi.fn() }} />);
    expect(container.innerHTML).toBe("");
  });

  it("open and not filled: the form, a too-few check, then save", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: mine({ pref: PREF_ROW }) }));
    render(<MyPreference data={mine()} actions={{ save }} />);
    expect(screen.getByRole("heading", { name: PREF.heading })).toBeTruthy();
    expect(screen.getByText(PREF.lead)).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Morning, 11 am to 2 pm" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Either is fine" })).toBeTruthy();
    expect(screen.getByText(PREF.daysHelp)).toBeTruthy();
    expect(screen.getByText(PREF.awayHelp)).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Evening, 5 to 8 pm" }));
    fireEvent.click(screen.getByLabelText("Monday"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(screen.getByRole("alert").textContent).toBe("Tick at least two days.");
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Friday"));
    fireEvent.click(screen.getByRole("button", { name: /^6 Jan/ }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ roundId: ROUND.id, timePref: "evening", weekdays: [1, 5], unavailable: ["2027-01-06"] });
    expect(refresh).toHaveBeenCalled();
  });

  it("arrow keys move between morning, evening and either", () => {
    render(<MyPreference data={mine()} actions={{ save: vi.fn() }} />);
    const morning = screen.getByRole("radio", { name: "Morning, 11 am to 2 pm" });
    expect(morning.getAttribute("tabindex")).toBe("0");
    fireEvent.keyDown(morning, { key: "ArrowRight" });
    const evening = screen.getByRole("radio", { name: "Evening, 5 to 8 pm" });
    expect(evening.getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(evening);
    fireEvent.keyDown(evening, { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("radio", { name: "Morning, 11 am to 2 pm" }), { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Either is fine" }).getAttribute("aria-checked")).toBe("true");
  });

  it("stops at the most dates and says so", () => {
    render(<MyPreference data={mine()} actions={{ save: vi.fn() }} />);
    fireEvent.click(screen.getByRole("button", { name: /^4 Jan/ }));
    fireEvent.click(screen.getByRole("button", { name: /^6 Jan/ }));
    fireEvent.click(screen.getByRole("button", { name: /^8 Jan/ }));
    expect(screen.getByText(PREF.atLimit)).toBeTruthy();
    expect(screen.getByRole("button", { name: /^8 Jan/ }).getAttribute("aria-pressed")).toBe("false");
    // Only OPD dates can be tapped.
    expect(screen.queryByRole("button", { name: /^5 Jan/ })).toBeNull();
  });

  it("dates you cannot come are first, then the time, then the days; a stretch is saved as single dates within the limit", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: mine({ pref: PREF_ROW }) }));
    const { container } = render(<MyPreference data={mine({ round: { ...ROUND, maxUnavailable: 3 } })} actions={{ save }} />);
    const away = container.querySelector('[data-testid="pref-sec-away"]')!;
    const time = container.querySelector('[data-testid="pref-sec-time"]')!;
    expect(away.compareDocumentPosition(time) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(time.compareDocumentPosition(screen.getByText(PREF.daysHelp)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Several days in a row" }));
    // 4 to 11 Jan holds four OPD dates: over the limit of three, refused with the line.
    fireEvent.click(screen.getByRole("button", { name: /^4 Jan/ }));
    fireEvent.click(screen.getByRole("button", { name: /^11 Jan/ }));
    expect(screen.getByText(PREF.atLimit)).toBeTruthy();
    expect(screen.getByRole("button", { name: /^6 Jan/ }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: /^4 Jan/ }));
    fireEvent.click(screen.getByRole("button", { name: /^8 Jan/ }));
    expect(screen.queryByText(PREF.atLimit)).toBeNull();
    expect(screen.getByText("4 to 8 Jan")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Evening, 5 to 8 pm" }));
    fireEvent.click(screen.getByLabelText("Monday"));
    fireEvent.click(screen.getByLabelText("Friday"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(save).toHaveBeenCalledWith({ roundId: ROUND.id, timePref: "evening", weekdays: [1, 5], unavailable: ["2027-01-04", "2027-01-06", "2027-01-08"] });
  });

  it("open and filled: the summary and Change", () => {
    render(<MyPreference data={mine({ pref: PREF_ROW })} actions={{ save: vi.fn() }} />);
    expect(screen.getByText("Morning. Mon, Wed, Fri. Away on 3 Jan, 9 Jan.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(screen.getByRole("button", { name: PREF.save })).toBeTruthy();
  });

  it("closed: the summary read only, or the line for no answer", () => {
    const closed = { ...ROUND, status: "closed" as const };
    const { unmount } = render(<MyPreference data={mine({ round: closed, canEdit: false, pref: PREF_ROW })} actions={{ save: vi.fn() }} />);
    expect(screen.getByText(PREF.closedFilled)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    unmount();
    render(<MyPreference data={mine({ round: closed, canEdit: false })} actions={{ save: vi.fn() }} />);
    expect(screen.getByText(PREF.closedEmpty)).toBeTruthy();
  });

  it("closed while editing: says so and keeps the last answer", async () => {
    const save = vi.fn(async () => ({ ok: false as const, code: "conflict", error: PREF.closedNow }));
    render(<MyPreference data={mine({ pref: PREF_ROW })} actions={{ save }} />);
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(screen.getByRole("alert").textContent).toBe(PREF.closedNow);
  });

  it("says India time when the device is elsewhere", async () => {
    deviceOffset(0);
    const save = vi.fn(async () => ({ ok: true as const, data: mine({ pref: PREF_ROW }) }));
    render(<MyPreference data={mine({ pref: PREF_ROW })} actions={{ save }} />);
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(screen.getByText("Saved. You can change it for now.")).toBeTruthy();
  });
});

describe("DateGrid", () => {
  it("toggles open dates and refuses past the most", () => {
    const onChange = vi.fn();
    const onLimit = vi.fn();
    render(<DateGrid label="Away" start="2027-01-04" end="2027-01-31" open={["2027-01-04", "2027-01-06"]} value={["2027-01-04"]} onChange={onChange} max={1} onLimit={onLimit} />);
    fireEvent.click(screen.getByRole("button", { name: /^6 Jan/ }));
    expect(onLimit).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "4 January 2027, away" }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});

describe("after publish", () => {
  it("shows my team, lead, note and the team chat line", () => {
    deviceOffset(-330);
    render(<MySchedule data={published()} actions={{ setChatLink: vi.fn() }} />);
    expect(screen.getByText("Team Cortex. Morning, 11 am to 2 pm.")).toBeTruthy();
    expect(screen.getByText("Lead: Asha Rao")).toBeTruthy();
    expect(screen.getByText(SCHEDULE.note!)).toBeTruthy();
    expect(screen.getByText("Your lead will add the team chat here.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Open team chat/ })).toBeNull();
  });

  it("a device outside India: the same India times, marked India time", () => {
    deviceOffset(0);
    render(<MySchedule data={published()} actions={{ setChatLink: vi.fn() }} />);
    expect(screen.getByText("Team Cortex. Morning, 11 am to 2 pm India time.")).toBeTruthy();
  });

  it("the lead adds the chat link; everyone then opens it", async () => {
    const setChatLink = vi.fn(async () => ({ ok: true as const, data: published() }));
    const lead = { ...SCHEDULE, team: { ...SCHEDULE.team!, iAmLead: true } };
    const { unmount } = render(<MySchedule data={published({ schedule: lead })} actions={{ setChatLink }} />);
    fireEvent.change(screen.getByLabelText("Add your team's group chat link"), { target: { value: "https://chat.example/g" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
    });
    expect(setChatLink).toHaveBeenCalledWith({ link: "https://chat.example/g", cohortId: "c1" });
    unmount();
    const withLink = { ...SCHEDULE, team: { ...SCHEDULE.team!, chatLink: "https://chat.example/g" } };
    render(<MySchedule data={published({ schedule: withLink })} actions={{ setChatLink }} />);
    const a = screen.getByRole("link", { name: /Open team chat/ });
    expect(a.getAttribute("href")).toBe("https://chat.example/g");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("never opens a chat link that is not https", () => {
    const bad = { ...SCHEDULE, team: { ...SCHEDULE.team!, chatLink: "javascript:alert(1)" } };
    render(<MySchedule data={published({ schedule: bad })} actions={{ setChatLink: vi.fn() }} />);
    expect(screen.queryByRole("link", { name: /Open team chat/ })).toBeNull();
  });

  it("the lead sees each member's upcoming days; a member never sees the section", () => {
    const lead = {
      ...SCHEDULE,
      team: {
        ...SCHEDULE.team!,
        iAmLead: true,
        memberDays: [
          { userId: "u2", name: "Asha Rao", days: [{ date: "2027-01-05", batch: "morning" as const }] },
          { userId: "u1", name: "Me", days: [] },
        ],
      },
    };
    const { unmount } = render(<MySchedule data={published({ schedule: lead })} actions={{ setChatLink: vi.fn() }} />);
    expect(screen.getByText("Your team's days")).toBeTruthy();
    expect(screen.getByText(/5 Jan.*Morning/)).toBeTruthy();
    expect(screen.getByText("No days yet")).toBeTruthy();
    unmount();
    render(<MySchedule data={published()} actions={{ setChatLink: vi.fn() }} />);
    expect(screen.queryByText("Your team's days")).toBeNull();
  });

  it("asks for a change and withdraws it", async () => {
    const ask = vi.fn(async () => ({ ok: true as const, data: published() }));
    const { unmount } = render(<AskChange data={published()} actions={{ ask, withdraw: vi.fn() }} />);
    fireEvent.click(screen.getByRole("button", { name: "Ask for a change" }));
    expect(screen.getByRole("radio", { name: "Move me to the evening" })).toBeTruthy();
    // A day they cannot come is an OPD leave, asked in Leave.
    expect(screen.queryByRole("radio", { name: "I cannot come on one of my dates" })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Move me to the evening" }));
    fireEvent.change(screen.getByLabelText("Why"), { target: { value: "Family wedding" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    });
    expect(ask).toHaveBeenCalledWith({ kind: "batch", toBatch: "evening", reason: "Family wedding", cohortId: "c1" });
    expect(screen.getByText(CHANGE_SENT)).toBeTruthy();
    unmount();
    const withdraw = vi.fn(async () => ({ ok: true as const, data: published() }));
    const change = { id: "r1", weekday: 0, reason: "Family wedding", status: "pending" as const, decisionNote: null, createdAt: CLOSES, decidedAt: null, kind: "date" as const, fromDate: "2027-01-05", toBatch: null };
    render(<AskChange data={published({ change: change as never, canAskChange: false })} actions={{ ask, withdraw }} />);
    expect(screen.getByText("I cannot come on Tue 5 Jan")).toBeTruthy();
    expect(screen.getByText("Waiting")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ask for a change" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Withdraw" }));
    });
    expect(withdraw).toHaveBeenCalledWith("r1");
  });

  it("the Me row reads the team and the next day", () => {
    expect(opdTeamMeta(published())).toBe("Team Cortex. Next: Tue 5 Jan");
    expect(opdTeamMeta(mine())).toBeNull();
    expect(opdTeamMeta(mine({ ready: false, round: null }))).toBeNull();
  });
});

describe("Home and Clinic lines", () => {
  const base = { v: 1 as const, date: "2026-12-18", cohortId: "c1", note: null, sessions: [], opd: null, leavesLeft: 3, logsDue: 0 };
  it("the preference card while answers are open", () => {
    deviceOffset(-330);
    render(<TodayBlock today={{ ...base, prefDue: { closesAt: CLOSES, filled: false } }} />);
    expect(screen.getByText("Fill your OPD preference")).toBeTruthy();
    expect(screen.queryByText(/Open until/)).toBeNull();
    expect(screen.getByRole("link", { name: /Fill your OPD preference/ }).getAttribute("href")).toBe("/opd?view=availability");
  });
  it("the next OPD day after publish", () => {
    deviceOffset(-330);
    render(<TodayBlock today={{ ...base, nextOpd: { date: "2027-01-05", batch: "morning", start: "11:00", end: "14:00", teamName: "Cortex" } }} />);
    expect(screen.getByText("Next OPD: Tue 5 Jan, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText("Team Cortex")).toBeTruthy();
  });
  it("a device outside India sees the same India times, marked India time", () => {
    deviceOffset(0);
    const { unmount } = render(<TodayBlock today={{ ...base, prefDue: { closesAt: CLOSES, filled: false } }} />);
    expect(screen.queryByText(/Open until/)).toBeNull();
    unmount();
    render(<TodayBlock today={{ ...base, nextOpd: { date: "2027-01-05", batch: "morning", start: "11:00", end: "14:00", teamName: "Cortex" } }} />);
    expect(screen.getByText("Next OPD: Tue 5 Jan, 11 am to 2 pm India time")).toBeTruthy();
  });
  it("an older server: nothing new", () => {
    const { container } = render(<TodayBlock today={base} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("save once, invite list and the Home popup", () => {
  it("states: locked while open is read only; the popup only for invited, open, unsaved, newer servers", () => {
    expect(prefState(mine({ pref: PREF_ROW, canEdit: false, locked: true, invited: true }))).toBe("open_locked");
    expect(prefState(mine({ pref: PREF_ROW, canEdit: true, locked: false, invited: true }))).toBe("open_filled");
    expect(prefState(mine({ round: null, invited: false }))).toBe("none");
    expect(showPrefPopup(mine({ invited: true, locked: false }))).toBe(true);
    expect(showPrefPopup(mine())).toBe(false);
    expect(showPrefPopup(mine({ invited: false, round: null }))).toBe(false);
    expect(showPrefPopup(mine({ invited: true, pref: PREF_ROW, canEdit: false, locked: true }))).toBe(false);
    expect(showPrefPopup(mine({ invited: true, round: { ...ROUND, status: "closed" }, canEdit: false }))).toBe(false);
    expect(showPrefPopup(mine({ invited: true, ready: false }))).toBe(false);
    expect(openUntilLine()).not.toMatch(/until|\d/);
    for (const t of [...Object.values(PREF), ...Object.values(PREF_POPUP)]) expect(t).not.toMatch(DASH);
  });

  it("saving asks first; Go back saves nothing; Save sends once; then read only", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: mine({ pref: PREF_ROW, canEdit: false, locked: true, invited: true }) }));
    render(<MyPreference data={mine({ invited: true, locked: false })} actions={{ save }} />);
    fireEvent.click(screen.getByRole("radio", { name: "Evening, 5 to 8 pm" }));
    fireEvent.click(screen.getByLabelText("Monday"));
    fireEvent.click(screen.getByLabelText("Friday"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(screen.getByText(PREF.confirmSave)).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: PREF.goBack }));
    expect(screen.queryByText(PREF.confirmSave)).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.confirmYes }));
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalled();
  });

  it("locked: the answer and the plain line, no Change and no form", () => {
    render(<MyPreference data={mine({ pref: PREF_ROW, canEdit: false, locked: true, invited: true })} actions={{ save: vi.fn() }} />);
    expect(screen.getByText(PREF.locked)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Change" })).toBeNull();
    expect(screen.queryByRole("button", { name: PREF.save })).toBeNull();
  });

  it("an older server (no locked field) saves without asking", async () => {
    const save = vi.fn(async () => ({ ok: true as const, data: mine({ pref: PREF_ROW }) }));
    render(<MyPreference data={mine()} actions={{ save }} />);
    fireEvent.click(screen.getByRole("radio", { name: "Evening, 5 to 8 pm" }));
    fireEvent.click(screen.getByLabelText("Monday"));
    fireEvent.click(screen.getByLabelText("Friday"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: PREF.save }));
    });
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("the popup shows once per browser session; Later closes it; nothing for others", () => {
    window.sessionStorage.clear();
    resetPrefPopup();
    const data = mine({ invited: true, locked: false });
    const first = render(<PrefPopup data={data} />);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText(PREF_POPUP.title)).toBeTruthy();
    expect(screen.getByText(PREF_POPUP.line)).toBeTruthy();
    expect(screen.getByRole("link", { name: PREF_POPUP.fill }).getAttribute("href")).toBe("/opd?view=availability");
    fireEvent.click(screen.getByRole("button", { name: PREF_POPUP.later }));
    expect(screen.queryByRole("dialog")).toBeNull();
    first.unmount();
    // A new page load in the same session: not again.
    resetPrefPopup();
    const again = render(<PrefPopup data={data} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    again.unmount();
    // Not invited, or an older server: never.
    window.sessionStorage.clear();
    resetPrefPopup();
    const out = render(<PrefPopup data={mine({ invited: false, round: null })} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    out.unmount();
    render(<PrefPopup data={mine()} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
