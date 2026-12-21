/**
 * OPD days away on one calendar: separate single days and stretches (a week,
 * a month) together; the list with remove, the count, where each saved
 * stretch stands; single dates that would make more than 31 days in a row are
 * refused with the server's plain line. An older server gets single days.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { addDays, todayIST } from "@/clinic/logic";
import { canTakeBack, RANGE_STATE, rangeLine, readRanges } from "@/clinic/plan";
import { joins, nextSpan } from "@/clinic/range-pick";
import { AWAY_WORDS, spanWords } from "@/clinic/away-cal";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { AdminOpdStudentScreen } from "@/clinic/admin/student-sheet";
import { useLocalSearchParams } from "expo-router";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
beforeAll(async () => {
  await session.boot();
});
beforeEach(() => mock.reset());
afterEach(() => jest.restoreAllMocks());

const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);

describe("stretches: reading and words", () => {
  it("keeps good stretches only, and words each one plainly", () => {
    const rs = readRanges([
      { id: "a", from: "2027-01-04", to: "2027-02-10", status: "pending" },
      { id: "b", from: "2027-01-10", to: "2027-01-04", status: "approved" },
      { id: "c", from: "2027-01-04", to: "2027-01-04", status: "weird" },
    ]);
    expect(rs.map((r) => r.id)).toEqual(["a"]);
    expect(rs[0]!.days).toBe(38);
    expect(rangeLine(rs[0]!)).toBe("Mon 4 Jan to Wed 10 Feb, 38 days");
    expect(RANGE_STATE.pending).toBe("Waiting for the admin's OK");
    expect(RANGE_STATE.declined).toBe("Not approved");
  });
  it("take back: a waiting one, or a counted one that has not reached the notice days", () => {
    const r = (status: W.ClinicOpdAwayRangeStatus, from: string): W.ClinicOpdAwayRange => ({ id: "x", from, to: from, days: 1, status, reason: null, byAdmin: false, createdAt: "" });
    expect(canTakeBack(r("pending", "2026-12-21"), "2026-12-23")).toBe(true);
    expect(canTakeBack(r("approved", "2026-12-21"), "2026-12-23")).toBe(false);
    expect(canTakeBack(r("approved", "2026-12-23"), "2026-12-23")).toBe(true);
    expect(canTakeBack(r("declined", "2027-01-23"), "2026-12-23")).toBe(false);
  });
  it("picking: first tap starts, a later tap ends, an earlier tap starts again", () => {
    let s = nextSpan({ from: null, to: null }, "2027-01-10");
    expect(s).toEqual({ from: "2027-01-10", to: null });
    s = nextSpan(s, "2027-01-20");
    expect(s).toEqual({ from: "2027-01-10", to: "2027-01-20" });
    expect(nextSpan(s, "2027-01-12")).toEqual({ from: "2027-01-12", to: null });
    expect(nextSpan({ from: "2027-01-10", to: null }, "2027-01-05")).toEqual({ from: "2027-01-05", to: null });
  });
});

describe("joining other days away", () => {
  it("overlap, the next day, or only a Sunday between joins; a real gap does not", () => {
    expect(joins({ from: "2027-01-04", to: "2027-01-09" }, { from: "2027-01-08", to: "2027-01-12" })).toBe(true);
    expect(joins({ from: "2027-01-04", to: "2027-01-06" }, { from: "2027-01-07", to: "2027-01-08" })).toBe(true);
    expect(joins({ from: "2026-12-28", to: "2027-01-02" }, { from: "2027-01-04", to: "2027-01-08" })).toBe(true); // Sunday 3 Jan between
    expect(joins({ from: "2027-01-04", to: "2027-01-08" }, { from: "2026-12-28", to: "2027-01-02" })).toBe(true);
    expect(joins({ from: "2026-12-28", to: "2027-01-02" }, { from: "2027-01-05", to: "2027-01-08" })).toBe(false);
  });
});

describe("Dates you cannot come: one calendar for single days and stretches", () => {
  beforeAll(() => signInAs("ananya@example.com"));
  const DAY = /^opd-form-away-\d{4}-\d{2}-\d{2}$/;
  const dateOf = (n: { props: { testID?: string } }) => String(n.props.testID).slice(-10);
  /** The tappable dates on the month shown. */
  /** The tappable dates on the first month that has enough of them (the test never depends on today's date). */
  /** The one OPD form: open its steps (Change on a filled answer), pick a time, Next to the dates. */
  const toDates = async () => {
    await screen.findByTestId("opd-form", {}, { timeout: 8000 });
    if (screen.queryByTestId("opd-form-change")) await fireEvent.press(screen.getByTestId("opd-form-change"));
    // The time can be fixed already (then step 1 shows it read only).
    const time = screen.queryByTestId("pref-time-morning");
    if (time && !screen.queryAllByTestId(/^pref-time-/).some((t) => t.props.accessibilityState?.checked)) await fireEvent.press(time);
    await fireEvent.press(screen.getByTestId("opd-form-next"));
  };
  /** Next through the rest of the steps (ticking days that suit when asked), then Submit. */
  const finish = async () => {
    for (let i = 0; i < 4 && !screen.queryByTestId("opd-form-submit"); i++) {
      for (const t of screen.queryAllByTestId(/^opd-form-day-\d$/).slice(0, 2)) if (!t.props.accessibilityState?.checked) await fireEvent.press(t);
      if (screen.queryByTestId("opd-form-all-days") && !screen.queryAllByTestId(/^opd-form-away-item-/).length) await fireEvent(screen.getByTestId("opd-form-all-days"), "onChange", true);
      await fireEvent.press(screen.getByTestId("opd-form-next"));
    }
    await fireEvent.press(screen.getByTestId("opd-form-submit"));
  };
  const days = async (need = 9) => {
    if (!screen.queryByTestId("opd-form-step-dates")) await toDates();
    let d = (await screen.findAllByTestId(DAY, {}, { timeout: 8000 })).map(dateOf);
    for (let i = 0; d.length < need && i < 3 && screen.queryByTestId("opd-form-away-next"); i++) {
      await fireEvent.press(screen.getByTestId("opd-form-away-next"));
      d = screen.getAllByTestId(DAY).map(dateOf);
    }
    return d;
  };
  const tap = (d: string) => fireEvent.press(screen.getByTestId(`opd-form-away-${d}`));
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

  it("the one form, step by step: morning or evening first, then the dates you cannot come, then the review", async () => {
    await render(<AvailabilityScreen />);
    await screen.findByTestId("opd-form", {}, { timeout: 8000 });
    if (screen.queryByTestId("opd-form-change")) await fireEvent.press(screen.getByTestId("opd-form-change"));
    expect(screen.getByTestId("opd-form-step-time")).toBeTruthy();
    expect(screen.getByTestId("opd-form-step-line").props.children).toMatch(/^Step 1 of [34]$/);
    await days();
    expect(screen.getByTestId("opd-form-step-line").props.children).toMatch(/^Step 2 of [34]$/);
    expect(screen.getByTestId("opd-form-away-mode-day").props.accessibilityState.checked).toBe(true);
    expect(screen.getByTestId("opd-form-away-help").props.children).toBe(AWAY_WORDS.help);
    expect(screen.getByTestId("opd-form-back")).toBeTruthy();
  });

  it("taps separate single days; tap again undoes; the list and count follow; Save sends them", async () => {
    const put = jest.spyOn(api, "put");
    await render(withToast(<AvailabilityScreen />));
    const d = await days();
    const [a, b, c] = [d[0]!, d[2]!, d[4]!];
    await tap(a);
    await tap(b);
    await tap(c);
    await tap(b);
    expect(screen.getByTestId(`opd-form-away-${a}`).props.accessibilityState.checked).toBe(true);
    expect(screen.getByTestId(`opd-form-away-${b}`).props.accessibilityState.checked).toBe(false);
    expect(screen.getByTestId("opd-form-away-count").props.children).toBe("2 days away");
    expect(screen.getByTestId(`opd-form-away-item-day:${a}`)).toBeTruthy();
    // Remove one from the list.
    await fireEvent.press(screen.getByTestId(`opd-form-away-remove-day:${c}`));
    expect(screen.queryByTestId(`opd-form-away-item-day:${c}`)).toBeNull();
    expect(screen.getByTestId("opd-form-away-count").props.children).toBe("1 day away");
    await finish();
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/availability", expect.objectContaining({ away: expect.arrayContaining([a]) })));
    const sent = (put.mock.calls[0]![1] as { away: string[] }).away;
    expect(sent).not.toContain(b);
    expect(sent).not.toContain(c);
  });

  it("several days in a row: first tap, then last tap marks the whole stretch as one band; Save adds it as a stretch", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AvailabilityScreen />));
    const d = await days();
    await fireEvent.press(screen.getByTestId("opd-form-away-mode-span"));
    expect(screen.getByTestId("opd-form-away-help").props.children).toBe(AWAY_WORDS.spanFirst);
    const [from, to] = [d[1]!, d[5]!];
    await tap(from);
    expect(screen.getByTestId("opd-form-away-help").props.children).toBe(AWAY_WORDS.spanLast);
    await tap(to);
    expect(screen.getByTestId("opd-form-away-help").props.children).toBe(AWAY_WORDS.spanFirst);
    for (const x of d.filter((x) => x >= from && x <= to)) expect(screen.getByTestId(`opd-form-away-${x}`).props.accessibilityState.checked).toBe(true);
    expect(screen.getAllByTestId(/^opd-form-away-band-/).length).toBeGreaterThan(0);
    expect(screen.getByText(spanWords(from, to))).toBeTruthy();
    await finish();
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/opd/away-ranges", { from, to }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Saved/));
  });

  it("single days and a stretch together: both are saved, each the way the server takes it", async () => {
    const put = jest.spyOn(api, "put");
    const post = jest.spyOn(api, "post");
    await render(<AvailabilityScreen />);
    const d = await days();
    await tap(d[0]!);
    await fireEvent.press(screen.getByTestId("opd-form-away-mode-span"));
    await tap(d[3]!);
    await tap(d[6]!);
    await fireEvent.press(screen.getByTestId("opd-form-away-mode-day"));
    await tap(d[8]!);
    // A day inside the stretch says how to change it.
    await tap(d[4]!);
    expect(screen.getByTestId("opd-form-away-note").props.children).toBe(AWAY_WORDS.inSpan(spanWords(d[3]!, d[6]!)));
    await finish();
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/opd/away-ranges", { from: d[3], to: d[6] }));
    const sent = (put.mock.calls[0]![1] as { away: string[] }).away;
    expect(sent).toEqual(expect.arrayContaining([d[0], d[8]]));
    expect(sent).not.toContain(d[4]);
  });

  it("a saved stretch is listed with where it stands; taking it off is sent once with Save, however fast Save is pressed", async () => {
    await render(<AvailabilityScreen />);
    const d = await days();
    await fireEvent.press(screen.getByTestId("opd-form-away-mode-span"));
    await tap(d[2]!);
    await tap(d[4]!);
    await finish();
    // After Submit: the summary with Change; Change opens the steps again with the saved stretch listed.
    await fireEvent.press(await screen.findByTestId("opd-form-change", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getAllByTestId(/^opd-form-away-remove-range:/).length).toBeGreaterThan(0));
    const del = jest.spyOn(api, "del");
    const rm = screen.getAllByTestId(/^opd-form-away-remove-range:/)[0]!;
    await fireEvent.press(rm);
    // The button holds a press for half a second after a save that went to the server.
    await act(() => new Promise((r) => setTimeout(r, 600)));
    await finish();
    if (screen.queryByTestId("opd-form-submit")) await fireEvent.press(screen.getByTestId("opd-form-submit"));
    await wf(() => expect(del).toHaveBeenCalledTimes(1));
  });

  it("Sundays and days with no OPD are greyed and cannot be tapped; the calendar starts at the first date that can change", async () => {
    await render(<AvailabilityScreen />);
    const d = await days(1);
    const first = addDays(todayIST(), 3);
    expect(d.every((x) => x >= first)).toBe(true);
    const off = screen.getAllByTestId(/^opd-form-away-off-\d{4}/, { includeHiddenElements: true }).map(dateOf);
    expect(off.length).toBeGreaterThan(0);
    for (const x of off) expect(screen.queryByTestId(`opd-form-away-${x}`)).toBeNull();
    // Every Sunday shown is off.
    for (const x of off.concat(d)) if (new Date(`${x}T00:00:00Z`).getUTCDay() === 0) expect(off).toContain(x);
  });

  it("more than one month: the arrows move between months", async () => {
    await render(<AvailabilityScreen />);
    await days(1);
    const title = screen.getByTestId("opd-form-away-month").props.children as string;
    await fireEvent.press(screen.getByTestId("opd-form-away-next"));
    await wf(() => expect(screen.getByTestId("opd-form-away-month").props.children).not.toBe(title));
    await fireEvent.press(screen.getByTestId("opd-form-away-prev"));
    await wf(() => expect(screen.getByTestId("opd-form-away-month").props.children).toBe(title));
  });

  it("single dates that would make too long a block are refused with the server's line", async () => {
    const line = "That makes more than 31 days in a row away. Mark them with Several days in a row instead, so the admin can approve it.";
    jest.spyOn(api, "put").mockRejectedValue(new ApiFailure("bad_request", line, 400));
    await render(<AvailabilityScreen />);
    await tap((await days(1))[0]!);
    await finish();
    await wf(() => expect(screen.getByTestId("opd-form-gap").props.children).toBe(line));
  });

  it("an older server sends no stretches: a stretch is saved as single OPD days", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      real(path, o as never).then((r) => {
        if (path !== "/clinic/opd") return r;
        const x = r as { plan: { availability: Record<string, unknown> } };
        const { ranges: _r, maxRangeDays: _m, ...availability } = x.plan.availability;
        return { ...x, plan: { ...x.plan, availability } };
      })) as never);
    const put = jest.spyOn(api, "put");
    const post = jest.spyOn(api, "post");
    await render(<AvailabilityScreen />);
    const d = await days();
    await fireEvent.press(screen.getByTestId("opd-form-away-mode-span"));
    await tap(d[0]!);
    await tap(d[3]!);
    await finish();
    await wf(() => expect(put).toHaveBeenCalled());
    expect((put.mock.calls[0]![1] as { away: string[] }).away).toEqual(expect.arrayContaining(d.slice(0, 4)));
    expect(post).not.toHaveBeenCalled();
  });
});

describe("admin: days away to approve and each student's stretches", () => {
  beforeAll(() => signInAs("admin@example.com"));
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("the board lists stretches waiting for approval; Approve saves at once and Undo puts it back to waiting", async () => {
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdBoardScreen />));
    const box = await screen.findByTestId("board-away", {}, { timeout: 8000 });
    expect(box).toBeTruthy();
    const approve = screen.getAllByTestId(/^board-away-.+-approve$/)[0]!;
    const id = String(approve.props.testID).replace(/^board-away-/, "").replace(/-approve$/, "");
    await fireEvent.press(approve);
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Approved: .+, .+ days\.$/));
    expect(patch).toHaveBeenCalledWith(`/clinic/admin/opd/away-ranges/${id}`, expect.objectContaining({ status: "approved" }));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith(`/clinic/admin/opd/away-ranges/${id}`, expect.objectContaining({ status: "pending" })));
    await wf(() => expect(screen.getByTestId("board-away")).toBeTruthy());
  });
  it("Decline from the board", async () => {
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdBoardScreen />));
    await fireEvent.press((await screen.findAllByTestId(/^board-away-.+-decline$/, {}, { timeout: 8000 }))[0]!);
    await wf(() => expect(patch).toHaveBeenCalledWith(expect.stringMatching(/^\/clinic\/admin\/opd\/away-ranges\//), expect.objectContaining({ status: "declined" })));
    await wf(() => expect(screen.queryByTestId("board-away")).toBeNull());
  });
  it("a student's stretches: add, then remove with Undo by the status it had", async () => {
    const board = await (async () => {
      const r = (await api.get<W.ClinicOpdBoard>("/clinic/admin/opd/board")) as W.ClinicOpdBoard;
      return r;
    })();
    const userId = board.rows[0]!.userId;
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: userId });
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdStudentScreen />));
    await fireEvent.press(await screen.findByTestId("opd-range-add", {}, { timeout: 8000 }));
    const a = addDays(todayIST(), 4);
    await fireEvent.press(await screen.findByTestId(`opd-range-pick-grid-${a}`));
    await fireEvent.press(screen.getByTestId(`opd-range-pick-grid-${addDays(a, 9)}`));
    await fireEvent.press(screen.getByTestId("opd-range-pick-save"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe(`Added: ${rangeLine({ from: a, to: addDays(a, 9) })}. It counts at once.`));
    const row = await screen.findByText(rangeLine({ from: a, to: addDays(a, 9) }), {}, { timeout: 8000 });
    await fireEvent.press(row);
    await fireEvent.press(await screen.findByTestId("opd-range-remove"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Removed: /));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith(expect.stringMatching(/^\/clinic\/admin\/opd\/away-ranges\//), expect.objectContaining({ status: "approved" })));
    await wf(() => expect(screen.getByText(rangeLine({ from: a, to: addDays(a, 9) }))).toBeTruthy());
  });
  it("approved and not approved stretches on the student's row can be changed and removed", async () => {
    const board = (await api.get<W.ClinicOpdBoard>("/clinic/admin/opd/board")) as W.ClinicOpdBoard;
    const row = board.rows.find((r) => (r.ranges ?? []).length)!;
    const g = row.ranges![0]!;
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: row.userId });
    const patch = jest.spyOn(api, "patch");
    await render(withToast(<AdminOpdStudentScreen />));
    // Approve it: the row then lists it as counted, and it can still be changed.
    await fireEvent.press(await screen.findByTestId(`opd-range-${g.id}`, {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("opd-range-approve"));
    await wf(() => expect(screen.getByTestId(`opd-range-${g.id}`)).toBeTruthy());
    await wf(() => expect(screen.getByText(/^Counted/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`opd-range-${g.id}`));
    expect(screen.queryByTestId("opd-range-approve")).toBeNull();
    await fireEvent.press(await screen.findByTestId("opd-range-decline"));
    await wf(() => expect(screen.getByText(/^Not approved/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`opd-range-${g.id}`));
    await fireEvent.press(await screen.findByTestId("opd-range-change"));
    const to = addDays(g.from, 3);
    await fireEvent.press(await screen.findByTestId(`opd-range-pick-grid-${g.from}`));
    await fireEvent.press(screen.getByTestId(`opd-range-pick-grid-${to}`));
    await fireEvent.press(screen.getByTestId("opd-range-pick-save"));
    await wf(() => expect(patch).toHaveBeenLastCalledWith(`/clinic/admin/opd/away-ranges/${g.id}`, expect.objectContaining({ from: g.from, to })));
    await wf(() => expect(screen.getByText(rangeLine({ from: g.from, to }))).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`opd-range-${g.id}`));
    await fireEvent.press(await screen.findByTestId("opd-range-remove"));
    await wf(() => expect(screen.queryByTestId(`opd-range-${g.id}`)).toBeNull());
  });
  it("no stretches section when the server sends neither the row's stretches nor the requests", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      real(path, o as never).then((r) => {
        if (path !== "/clinic/admin/opd/board") return r;
        const b = r as W.ClinicOpdBoard;
        const { awayRequests: _a, ...rest } = b;
        return { ...rest, rows: b.rows.map(({ ranges: _r, ...x }) => x) };
      })) as never);
    const board = (await real<W.ClinicOpdBoard>("/clinic/admin/opd/board")) as W.ClinicOpdBoard;
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: board.rows[0]!.userId });
    await render(<AdminOpdStudentScreen />);
    await wf(() => expect(screen.getByTestId("opd-days")).toBeTruthy());
    expect(screen.queryByTestId("opd-ranges")).toBeNull();
    expect(screen.queryByTestId("opd-range-add")).toBeNull();
  });
  it("changing a stretch that ends more than a year away shows it whole on the calendar", async () => {
    const real = api.get.bind(api);
    const far = { id: "far", from: addDays(todayIST(), 300), to: addDays(todayIST(), 420), days: 121, status: "approved" as const, reason: null, byAdmin: true, createdAt: "" };
    const board = (await real<W.ClinicOpdBoard>("/clinic/admin/opd/board")) as W.ClinicOpdBoard;
    const userId = board.rows[0]!.userId;
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      real(path, o as never).then((r) => (path === "/clinic/admin/opd/board" ? { ...(r as W.ClinicOpdBoard), rows: (r as W.ClinicOpdBoard).rows.map((x) => (x.userId === userId ? { ...x, ranges: [far] } : x)) } : r))) as never);
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: userId });
    await render(<AdminOpdStudentScreen />);
    await fireEvent.press(await screen.findByTestId("opd-range-far", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("opd-range-change"));
    expect(await screen.findByTestId(`opd-range-pick-grid-${far.to}`)).toBeTruthy();
  });
});
