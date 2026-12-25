/**
 * Ask for leave on the calendar (owner, 21 Dec): one day at a time or several days in a row,
 * only days with a session can be tapped, the picked days listed with a remove button, a line
 * "This uses N leaves. You have M left.", and a plain line when it is more than is left (asking
 * still allowed). What is sent stays session ids. Ask for leave is at the top of the Leave screen,
 * and the OPD form's Save is pinned at the bottom (never below a long scroll).
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { session } from "@/auth";
import { clinicCalls } from "@/clinic/api";
import type { ClinicSession, LeavePage } from "@/clinic/contract";
import { LeaveScreen } from "@/clinic/screens/leave";
import { askable, AskForm, askParts } from "@/clinic/screens/ask";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { askForDay } from "@/clinic/leave-form";
import { mock } from "@/api/mock/server";
import { cohortStore } from "@/clinic/api";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

const sess = (id: string, date: string, start = "10:00"): ClinicSession => ({ id, date, start, end: "12:00", kind: "class", title: `Class ${id}`, place: null, link: null, compulsory: true, status: "scheduled", note: null, cohortIds: ["c"] }) as unknown as ClinicSession;

// Wed 13, Thu 14, Fri 15 Jan; Wed 20 Jan has two sessions; Fri 22 Jan.
const JAN = [sess("s13", "2027-01-13"), sess("s14", "2027-01-14"), sess("s15", "2027-01-15"), sess("s20", "2027-01-20"), sess("s20b", "2027-01-20", "15:00"), sess("s22", "2027-01-22")];
const page = (over: Partial<LeavePage> = {}): LeavePage => ({ allowance: 4, used: 1, pending: 0, left: 3, requests: [], upcoming: JAN, ...over });

const tap = (d: string) => fireEvent.press(screen.getByTestId(`leave-cal-${d}`));
const count = () => screen.queryByTestId("leave-count")?.props.children as string | undefined;
const press = (id: string) => fireEvent.press(screen.getByTestId(id));
/** On from the days: why, in the student's own words, check, send. */
const sendWith = async (why: string) => {
  await press("ask-next");
  await press("ask-reason-Other");
  await fireEvent.changeText(screen.getByTestId("ask-reason-more"), why);
  await press("ask-next");
  await press("ask-next");
};
const sheet = (p = page(), onDone = jest.fn()) => render(<AskForm start="leave" parts={askParts(p, undefined)} left={p.left} onClose={() => {}} onDone={onDone} />);

describe("Ask for leave: the calendar", () => {
  afterEach(() => jest.restoreAllMocks());

  it("only days with a session can be tapped; the rest are greyed", async () => {
    await sheet();
    expect(screen.getByTestId("leave-cal-month").props.children).toBe("January 2027");
    expect(screen.getByTestId("leave-cal-2027-01-13")).toBeTruthy();
    expect(screen.queryByTestId("leave-cal-2027-01-16")).toBeNull();
    expect(screen.getByTestId("leave-cal-off-2027-01-16", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId("leave-cal-off-2027-01-21", { includeHiddenElements: true })).toBeTruthy();
    expect(count()).toBeUndefined();
    expect(screen.getByTestId("leave-cal-help").props.children).toBe("Tap the days you will miss. Tap again to undo.");
  });

  it("separate single days: listed, one leave per session, tap again to undo", async () => {
    await sheet();
    await tap("2027-01-13");
    expect(count()).toBe("This uses 1 leave. You have 3 left.");
    await tap("2027-01-20");
    expect(screen.getByTestId("leave-cal-item-day:2027-01-13")).toBeTruthy();
    expect(screen.getByTestId("leave-cal-item-day:2027-01-20-note").props.children).toBe("2 sessions");
    expect(count()).toBe("This uses 3 leaves. You have 3 left.");
    expect(screen.queryByTestId("leave-over")).toBeNull();
    await tap("2027-01-13");
    expect(count()).toBe("This uses 2 leaves. You have 3 left.");
  });

  it("several days in a row: first day, then last (13 to 15 Jan)", async () => {
    await sheet();
    await fireEvent.press(screen.getByTestId("leave-cal-mode-span"));
    expect(screen.getByTestId("leave-cal-help").props.children).toBe("Tap the first day you will miss.");
    await tap("2027-01-13");
    expect(screen.getByTestId("leave-cal-help").props.children).toBe("Now tap the last day.");
    await tap("2027-01-15");
    expect(screen.getByText("13 to 15 Jan")).toBeTruthy();
    expect(screen.getByText("3 days")).toBeTruthy();
    expect(count()).toBe("This uses 3 leaves. You have 3 left.");
  });

  it("more than is left: a plain line, and asking still goes", async () => {
    const ask = jest.spyOn(clinicCalls, "askLeave").mockResolvedValue({} as never);
    await sheet(page({ left: 1 }));
    await fireEvent.press(screen.getByTestId("leave-cal-mode-span"));
    await tap("2027-01-13");
    await tap("2027-01-15");
    expect(count()).toBe("This uses 3 leaves. You have 1 left.");
    expect(screen.getByTestId("leave-over").props.children).toBe("You have 1 leave left. You can still ask. If the admin approves, your attendance is not cut.");
    await sendWith("Family wedding");
    await wf(() => expect(ask).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s13", "s14", "s15"], reason: "Family wedding" })));
  });

  it("a stretch and single days together, one removed: sends the session ids left, earliest first, with one form id", async () => {
    const ask = jest.spyOn(clinicCalls, "askLeave").mockResolvedValue({} as never);
    const done = jest.fn();
    await sheet(page(), done);
    await fireEvent.press(screen.getByTestId("leave-cal-mode-span"));
    await tap("2027-01-15");
    await tap("2027-01-13");
    await fireEvent.press(screen.getByTestId("leave-cal-mode-day"));
    await tap("2027-01-22");
    await tap("2027-01-20");
    expect(count()).toBe("This uses 6 leaves. You have 3 left.");
    await fireEvent.press(screen.getByTestId("leave-cal-remove-day:2027-01-20"));
    expect(count()).toBe("This uses 4 leaves. You have 3 left.");
    await sendWith("Exams");
    await wf(() => expect(ask).toHaveBeenCalledTimes(1));
    expect(ask.mock.calls[0]![0]).toEqual({ sessionIds: ["s13", "s14", "s15", "s22"], reason: "Exams", clientId: expect.stringMatching(/^lv-/) });
    await wf(() => expect(done).toHaveBeenCalled());
  });

  it("no day picked: asks for one and sends nothing", async () => {
    const ask = jest.spyOn(clinicCalls, "askLeave");
    await sheet();
    await press("ask-next");
    await wf(() => expect(screen.getByText("Pick at least one day.")).toBeTruthy());
    expect(ask).not.toHaveBeenCalled();
  });

  it("days already asked for (waiting or approved) are not offered again", () => {
    const req = (status: "pending" | "approved" | "rejected", id: string) => ({ id: `r-${id}`, kind: "leave" as const, sessions: [{ id, title: "", date: "", start: "" }], reason: "", leaveAt: null, status, overLimit: false, cost: 1, adminNote: null, createdAt: "", decidedAt: null });
    const p = page({ requests: [req("pending", "s13"), req("approved", "s14"), req("rejected", "s15")] as LeavePage["requests"] });
    expect(askable(p).map((s) => s.id)).toEqual(["s15", "s20", "s20b", "s22"]);
  });

  it("a day already picked: the reason first, one tap, then send", async () => {
    const ask = jest.spyOn(clinicCalls, "askLeave").mockResolvedValue({} as never);
    const from = askForDay(JAN, "2027-01-20")!;
    const p = page();
    await render(<AskForm start={from.what} days={from.days} parts={askParts(p, undefined)} left={p.left} onClose={() => {}} onDone={() => {}} />);
    await press("ask-reason-Exam or college");
    await press("ask-next");
    await press("ask-next");
    await wf(() => expect(ask).toHaveBeenCalledWith(expect.objectContaining({ sessionIds: ["s20", "s20b"], reason: "Exam or college" })));
  });

  it("one month at a time, arrows to move", async () => {
    await sheet(page({ upcoming: [...JAN, sess("f1", "2027-02-03")] }));
    expect(screen.getByTestId("leave-cal-month").props.children).toBe("January 2027");
    expect(screen.queryByTestId("leave-cal-2027-02-03")).toBeNull();
    await fireEvent.press(screen.getByTestId("leave-cal-next"));
    await wf(() => expect(screen.getByTestId("leave-cal-month").props.children).toBe("February 2027"));
    expect(screen.getByTestId("leave-cal-2027-02-03")).toBeTruthy();
  });
});

const order = (...ids: string[]) => {
  const seen: string[] = [];
  type Node = { props?: { testID?: string }; children?: (Node | string)[] | null };
  const walk = (n: Node | Node[] | string | null) => {
    if (!n || typeof n === "string") return;
    if (Array.isArray(n)) return n.forEach(walk);
    if (n.props?.testID) seen.push(n.props.testID);
    (n.children ?? []).forEach((c) => walk(c));
  };
  walk(screen.toJSON() as never);
  return ids.map((id) => seen.indexOf(id));
};

describe("the main action is in reach without scrolling", () => {
  beforeAll(async () => {
    await session.boot();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => {
    mock.reset();
    cohortStore.set({ id: null });
  });

  it("Leave: Ask for leave and the other asks come first, above My requests", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    const [actions, ask, early, mine] = order("leave-actions", "ask-what-leave", "ask-what-early", "leave-mine");
    expect(actions).toBeGreaterThan(-1);
    expect(ask).toBeGreaterThan(actions!);
    expect(early).toBeGreaterThan(ask!);
    expect(mine).toBeGreaterThan(early!);
  });

  it("OPD form: Back and Next are pinned at the bottom of the screen, not under the calendar", async () => {
    await render(<AvailabilityScreen />);
    await screen.findByTestId("opd-form", {}, { timeout: 8000 });
    if (screen.queryByTestId("opd-form-change")) await fireEvent.press(screen.getByTestId("opd-form-change"));
    if (screen.queryByTestId("pref-time-morning")) await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getByTestId("opd-form-back")).toBeTruthy());
    const [cal, bar, next] = order("opd-form-step-dates", "opd-form-bar", "opd-form-next");
    expect(bar).toBeGreaterThan(cal!);
    expect(next).toBeGreaterThan(bar!);
  });
});
