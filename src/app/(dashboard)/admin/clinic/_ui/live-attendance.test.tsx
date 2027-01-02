// @vitest-environment jsdom
import { filterButton, filterChoices, pickFilter } from "@/components/filters/testing";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ClinicAttendanceRow, ClinicLiveAttendance } from "@/lib/clinic/types";
import { sessionPhase } from "./attendance-tools";
import { LiveAttendance, missingDraft } from "./live-attendance";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const row = (o: Partial<ClinicAttendanceRow>): ClinicAttendanceRow => ({ userId: "u", name: "A", roll: null, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...o });
const IN = "2026-11-16T02:35:00Z";
const people = [
  row({ userId: "1", name: "Zoya Khan" }),
  row({ userId: "2", name: "Asha Rao", status: "in", inAt: IN }),
  row({ userId: "3", name: "Dev Shah" }),
  row({ userId: "4", name: "Kabir Asthana", status: "on_leave" }),
  row({ userId: "5", name: "Prakash Mehta", status: "late", inAt: IN, late: true }),
];
const live = (over: Partial<ClinicLiveAttendance> = {}): ClinicLiveAttendance => ({
  v: 1,
  session: { id: "s", cohortIds: ["c"], date: "2026-11-16", start: "08:00", end: "10:00", kind: "class", title: "Case formulation", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, movedFrom: null, batch: null },
  open: true,
  lateMinutes: 10,
  counts: { expected: 4, in: 2, out: 0, late: 1, onLeave: 1, missing: 2 },
  rows: people,
  tracking: { ready: true, state: "tracking", startedAt: "2026-11-16T02:30:00Z", stoppedAt: null, line: "Tracking since 8 am", onTimeUntil: null, canStart: false },
  ...over,
});

/** The names in the desktop table, top to bottom. */
const names = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((tr) => tr.querySelector("td span.font-semibold")?.textContent).filter(Boolean);
const box = () => screen.getByRole("textbox", { name: "Find a student" });
const type = (v: string) => fireEvent.change(box(), { target: { value: v } });

function setup(first = live(), opts: { canWrite?: boolean; notify?: ReturnType<typeof vi.fn>; find?: { query?: string; chip?: string } } = {}) {
  const load = vi.fn(async () => ({ ok: true as const, data: first }));
  const mark = vi.fn(async () => ({ ok: true as const, data: first }));
  const tools = {
    track: vi.fn(),
    bulk: vi.fn(async () => ({ ok: true as const, data: { changed: 1, skipped: 0, live: first } })),
    onTimeAll: vi.fn(),
    csv: vi.fn(async () => ({ ok: true as const, data: { filename: "a.csv", csv: "" } })),
    checkOutAll: vi.fn(),
    full: vi.fn(),
  };
  render(<LiveAttendance first={{ ok: true, data: first }} sessionId="s" load={load} mark={mark} canWrite={opts.canWrite ?? true} tools={tools as never} notify={opts.notify as never} find={opts.find} />);
  return { load, mark, tools };
}

beforeEach(() => {
  toast.success.mockClear();
  toast.error.mockClear();
  window.history.replaceState(null, "", "/admin/clinic/session/s?cohort=c1");
});

describe("live attendance: even rows", () => {
  it("phones: the three dots stand beside the status, and a row with nothing to press has no second line", () => {
    setup();
    const phone = screen.getAllByRole("list").find((l) => within(l).queryByText("Kabir Asthana"))!;
    const item = (name: string) => within(phone).getByText(name).closest("li")!;
    const dots = within(item("Dev Shah")).getByRole("button", { name: "More for Dev Shah" });
    expect(dots.parentElement).toHaveTextContent("Not in");
    expect(within(item("Dev Shah")).getByRole("button", { name: "Mark Dev Shah present" }).parentElement).not.toContainElement(dots);
    expect(within(item("Kabir Asthana")).getAllByRole("button")).toHaveLength(1);
    expect(item("Kabir Asthana").lastElementChild).toBeEmptyDOMElement();
  });

  it("under 1280px the times and how long stand under the status instead of in three columns of their own", () => {
    setup(live({ rows: [row({ userId: "1", name: "Zoya Khan", status: "present", inAt: IN, outAt: "2026-11-16T04:35:00Z", minutes: 120 })] }));
    const t = within(screen.getByRole("table"));
    for (const name of ["In", "Out", "Time"]) expect(t.getByRole("columnheader", { name }).className).toContain("hidden");
    expect(t.getByText(/^In 8:05 am, Out 10:05 am, 2 h/).className).toContain("xl:hidden");
  });
});

describe("live attendance: finding a student", () => {
  it("lists by name, whatever each student's state", () => {
    setup();
    expect(names()).toEqual(["Asha Rao", "Dev Shah", "Kabir Asthana", "Prakash Mehta", "Zoya Khan"]);
  });

  it("the 5 second refresh changes a row where it sits: the order does not move", async () => {
    vi.useFakeTimers();
    try {
      const next = live({ rows: people.map((r) => (r.userId === "1" ? { ...r, status: "in" as const, inAt: IN } : r)) });
      const { load } = setup();
      load.mockResolvedValue({ ok: true, data: next });
      const before = names();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5100);
      });
      expect(load).toHaveBeenCalled();
      expect(names()).toEqual(before);
    } finally {
      vi.useRealTimers();
    }
  });

  it("two letters find a student by the start of a name, and the count says how many are shown", () => {
    setup();
    type("as");
    expect(names()).toEqual(["Asha Rao", "Kabir Asthana"]);
    expect(screen.getByRole("status").textContent).toBe("2 of 5");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(names()).toHaveLength(5);
    expect(screen.getByRole("status").textContent).toBe("5 students");
  });

  it("the state chips carry the counts and narrow the list; one count line replaces the figures", () => {
    setup();
    expect(filterChoices("Show")).toEqual(["Everyone 5", "Missing 2", "In now 2", "Late 1", "Left 0", "On leave 1", "Typed the code 0"]);
    pickFilter(/Missing/);
    expect(names()).toEqual(["Dev Shah", "Zoya Khan"]);
    expect(filterButton().getAttribute("aria-label")).toBe("Filter, 1 on: Missing");
    // The line says what it counts: came (ever checked in), in now, left.
    expect(screen.getByText("2 of 4 came")).toBeTruthy();
    expect(screen.getByText(/2 in now, 0 left\./)).toBeTruthy();
    expect(screen.getByText(/Late 10 min after Start/)).toBeTruthy();
  });

  it("Esc clears the search; / jumps to the box", () => {
    setup();
    type("dev");
    fireEvent.keyDown(box(), { key: "Escape" });
    expect((box() as HTMLInputElement).value).toBe("");
    (document.activeElement as HTMLElement | null)?.blur();
    fireEvent.keyDown(document.body, { key: "/" });
    expect(document.activeElement).toBe(box());
  });

  it("keeps the search and chip in the address, with the other parameters", async () => {
    vi.useFakeTimers();
    try {
      setup();
      type("as");
      pickFilter(/Missing/);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      expect(window.location.search).toBe("?cohort=c1&q=as&show=missing");
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens with the search and chip the address held", () => {
    setup(live(), { find: { query: "zo", chip: "missing" } });
    expect(names()).toEqual(["Zoya Khan"]);
  });
});

describe("live attendance: marking at the desk", () => {
  it("Enter on one match opens Mark; Check in saves, offers Undo, and clears the box for the next student", async () => {
    const first = live();
    const { mark, tools } = setup(first);
    // The server says this mark created the check-in.
    tools.bulk.mockResolvedValueOnce({ ok: true, data: { changed: 1, skipped: 0, live: first, made: ["3"] } } as never);
    type("dev");
    fireEvent.keyDown(box(), { key: "Enter" });
    const form = screen.getAllByRole("group", { name: "Mark Dev Shah" })[0]!;
    await act(async () => fireEvent.click(within(form).getByRole("button", { name: "Check in" })));
    expect(tools.bulk).toHaveBeenCalledWith("s", { userIds: ["3"], action: "in", at: undefined, note: undefined, onTime: false });
    expect((box() as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("group", { name: "Mark Dev Shah" })).toBeNull();
    const [text, opts] = toast.success.mock.calls.at(-1)!;
    expect(text).toBe("Dev Shah checked in.");
    // Undo takes the new check-in away again.
    await act(async () => opts.action.onClick());
    expect(mark).toHaveBeenLastCalledWith("s", { userId: "3", direction: "clear" });
  });

  it("no Undo when the student scanned in while the screen was old: the server says the mark made nothing, and their scan is never cleared", async () => {
    const first = live();
    const { mark, tools } = setup(first);
    // The screen still shows Dev as missing, but his own scan landed first, so the server kept it.
    tools.bulk.mockResolvedValueOnce({ ok: true, data: { changed: 0, skipped: 1, live: first, made: [] } } as never);
    type("dev");
    fireEvent.keyDown(box(), { key: "Enter" });
    const form = screen.getAllByRole("group", { name: "Mark Dev Shah" })[0]!;
    await act(async () => fireEvent.click(within(form).getByRole("button", { name: "Check in" })));
    expect(toast.success.mock.calls.at(-1)).toEqual(["Dev Shah was already in. Their time is kept."]);
    expect(mark).not.toHaveBeenCalled();
    expect(within(form).queryByRole("alert")).toBeNull();
  });

  it("an older server reply with no word on who made the mark offers no Undo", async () => {
    setup();
    type("dev");
    fireEvent.keyDown(box(), { key: "Enter" });
    const form = screen.getAllByRole("group", { name: "Mark Dev Shah" })[0]!;
    await act(async () => fireEvent.click(within(form).getByRole("button", { name: "Check in" })));
    expect(toast.success.mock.calls.at(-1)![1]).toBeUndefined();
  });

  it("a typed time that is out of order is an error, not a mark", async () => {
    const first = live();
    const { tools } = setup(first);
    tools.bulk.mockResolvedValueOnce({ ok: true, data: { changed: 0, skipped: 1, live: first, made: [] } } as never);
    fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
    const form = screen.getAllByRole("group", { name: "Mark Asha Rao" })[0]!;
    fireEvent.change(form.querySelector("input[type=time]")!, { target: { value: "09:55" } });
    await act(async () => fireEvent.click(within(form).getByRole("button", { name: "Check in" })));
    expect(within(form).getByRole("alert").textContent).toBe("In must be before out.");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("Enter does nothing while more than one student matches", () => {
    setup();
    type("as");
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(screen.queryByRole("group", { name: /^Mark / })).toBeNull();
  });

  it("checking out offers Undo, which removes the check-out and the note typed with it", async () => {
    const first = live();
    const { tools, mark } = setup(first);
    mark.mockResolvedValueOnce({ ok: true, data: { ...first, madeMark: true } } as never);
    fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
    const form = screen.getAllByRole("group", { name: "Mark Asha Rao" })[0]!;
    fireEvent.change(within(form).getByRole("textbox", { name: "Note for Asha Rao" }), { target: { value: "left for a class" } });
    await act(async () => fireEvent.click(within(form).getByRole("button", { name: "Check out" })));
    expect(mark).toHaveBeenCalledWith("s", { userId: "2", direction: "out", note: "left for a class" });
    await act(async () => toast.success.mock.calls.at(-1)![1].action.onClick());
    // Asha had no note before, so the note goes back to nothing.
    expect(tools.bulk).toHaveBeenLastCalledWith("s", { userIds: ["2"], action: "clear_out", note: "" });
  });

  it("undoing a check-out with no note typed leaves the note alone; a check-out that was already there has no Undo", async () => {
    const first = live();
    const { tools, mark } = setup(first);
    mark.mockResolvedValueOnce({ ok: true, data: { ...first, madeMark: true } } as never);
    fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
    await act(async () => fireEvent.click(within(screen.getAllByRole("group", { name: "Mark Asha Rao" })[0]!).getByRole("button", { name: "Check out" })));
    await act(async () => toast.success.mock.calls.at(-1)![1].action.onClick());
    expect(tools.bulk).toHaveBeenLastCalledWith("s", { userIds: ["2"], action: "clear_out" });
    // Again, and this time the server says a check-out was already there.
    mark.mockResolvedValueOnce({ ok: true, data: { ...first, madeMark: false } } as never);
    fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
    await act(async () => fireEvent.click(within(screen.getAllByRole("group", { name: "Mark Asha Rao" })[0]!).getByRole("button", { name: "Check out" })));
    expect(toast.success.mock.calls.at(-1)).toEqual(["Asha Rao was already checked out. Their time is kept."]);
  });

  it("the open Mark form stays when a refresh moves its student out of the chip", async () => {
    vi.useFakeTimers();
    try {
      const { load } = setup();
      pickFilter(/Missing/);
      fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
      const note = screen.getAllByRole("textbox", { name: "Note for Dev Shah" })[0]!;
      fireEvent.change(note, { target: { value: "phone dead" } });
      // Dev scans in while the admin is typing the note.
      load.mockResolvedValue({ ok: true, data: live({ rows: people.map((r) => (r.userId === "3" ? { ...r, status: "in" as const, inAt: IN } : r)) }) });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5100);
      });
      expect(names()).toEqual(["Dev Shah", "Zoya Khan"]);
      expect((screen.getAllByRole("textbox", { name: "Note for Dev Shah" })[0] as HTMLInputElement).value).toBe("phone dead");
    } finally {
      vi.useRealTimers();
    }
  });

  it("a wrong mark is still corrected from the row: Clear is there for a student who is in", () => {
    setup();
    fireEvent.click(within(screen.getByRole("table")).getAllByRole("button", { name: /^More for / })[0]!);
    const form = screen.getAllByRole("group", { name: "Mark Asha Rao" })[0]!;
    expect(within(form).getByRole("button", { name: "Clear" })).not.toBeDisabled();
    expect(within(form).getByRole("button", { name: "Check out" })).not.toBeDisabled();
  });
});

describe("live attendance: the session tools are folded into More", () => {
  it("nothing but the finder stands between the tracking bar and the list", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Mark everyone on time" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Check everyone out/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Download CSV/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More for this session" }));
    const sheet = within(screen.getByRole("dialog", { name: "More for this session" }));
    expect(sheet.getByRole("button", { name: "Mark everyone on time" })).toBeTruthy();
    expect(sheet.getByRole("button", { name: /Check everyone out/ })).toBeTruthy();
    expect(sheet.getByRole("button", { name: "Give full attendance" })).toBeTruthy();
    expect(sheet.getByRole("button", { name: /Download CSV/ })).toBeTruthy();
  });

  it("a view-only admin gets the download and no menu", () => {
    setup(live(), { canWrite: false });
    expect(screen.queryByRole("button", { name: "More for this session" })).toBeNull();
    expect(screen.getByRole("button", { name: /Download CSV/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^(More for|Mark) / })).toBeNull();
  });

  /** 2026-11-16, clinic time. The session is 8:00 to 10:00. */
  const at = (hhmm: string) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`2026-11-16T${hhmm}:00+05:30`));
  };

  it("Message the missing shows who gets it and sends through the notification sender given", async () => {
    at("08:30");
    try {
      const notify = vi.fn(async () => ({ error: null, created: 2, emailed: 0, emailFailed: 0 }));
      setup(live(), { notify });
      fireEvent.click(screen.getByRole("button", { name: "More for this session" }));
      fireEvent.click(screen.getByRole("button", { name: "Message the missing (2)" }));
      const sheet = within(screen.getByRole("dialog", { name: "Send a message" }));
      expect(sheet.getByText("Goes to 2 students")).toBeTruthy();
      expect(sheet.getByText("Dev Shah, Zoya Khan")).toBeTruthy();
      expect(notify).not.toHaveBeenCalled();
      await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Send to 2 students" })));
      const draft = missingDraft(live().session);
      expect(notify).toHaveBeenCalledTimes(1);
      expect(notify).toHaveBeenCalledWith({ userIds: ["3", "1"], title: draft.title, html: expect.stringContaining("check in now"), alsoEmail: false });
      expect(await sheet.findByText("Sent to 2 students.")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("once the session is over the draft is in the past and does not say check in now", () => {
    at("10:05");
    try {
      setup(live(), { notify: vi.fn() });
      fireEvent.click(screen.getByRole("button", { name: "More for this session" }));
      fireEvent.click(screen.getByRole("button", { name: "Message the missing (2)" }));
      const sheet = within(screen.getByRole("dialog", { name: "Send a message" }));
      const text = (sheet.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement).value;
      expect(text).toContain("You were not marked in for Case formulation");
      expect(text).not.toMatch(/check in now/);
      expect(sheet.getByText("To students who were not marked in for this session.")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("is not offered before the session has started", () => {
    at("07:40");
    try {
      setup(live({ tracking: { ready: true, state: "not_started", startedAt: null, stoppedAt: null, line: "Not started", onTimeUntil: null, canStart: true } }), { notify: vi.fn() });
      fireEvent.click(screen.getByRole("button", { name: "More for this session" }));
      expect(screen.queryByRole("button", { name: /Message the missing/ })).toBeNull();
      expect(screen.getByRole("button", { name: /Download CSV/ })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("knows before, running and over", () => {
    const s = live();
    const idle = { ...s, tracking: { ...s.tracking!, state: "not_started" as const, startedAt: null } };
    const ms = (hhmm: string) => Date.parse(`2026-11-16T${hhmm}:00+05:30`);
    expect(sessionPhase(idle, ms("07:59"))).toBe("before");
    expect(sessionPhase(s, ms("07:45"))).toBe("running"); // Start was pressed early
    expect(sessionPhase(idle, ms("08:00"))).toBe("running");
    expect(sessionPhase(idle, ms("10:00"))).toBe("over");
    expect(sessionPhase({ ...s, tracking: { ...s.tracking!, state: "ended" as const } }, ms("09:00"))).toBe("over");
  });

  it("without a sender there is no Message the missing", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "More for this session" }));
    expect(screen.queryByRole("button", { name: /Message the missing/ })).toBeNull();
  });

  it("the draft has no dashes and names the session", () => {
    for (const over of [false, true]) {
      const d = missingDraft(live().session, over);
      expect(`${d.title} ${d.text}`).not.toMatch(/[\u2013\u2014]/);
      expect(d.text).toContain("Case formulation");
    }
  });
});
