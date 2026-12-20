/**
 * OPD days away as stretches (a week, a month): the student picks the first
 * and last day, sees where each stretch stands and takes one back while it is
 * allowed; single dates that would make more than 31 days in a row are refused
 * with the server's plain line. An older server shows none of it.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { addDays, todayIST } from "@/clinic/logic";
import { canTakeBack, RANGE_STATE, rangeLine, readRanges } from "@/clinic/plan";
import { joins, nextSpan } from "@/clinic/range-pick";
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

describe("Away for a week or more", () => {
  beforeAll(() => signInAs("ananya@example.com"));
  const from = addDays(todayIST(), 5);
  async function pick(a: string, b: string) {
    await fireEvent.press(await screen.findByTestId("avail-range-add", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId(`avail-range-sheet-grid-${a}`));
    await fireEvent.press(screen.getByTestId(`avail-range-sheet-grid-${b}`));
    await fireEvent.press(screen.getByTestId("avail-range-sheet-save"));
  }

  it("a stretch of any length counts at once (owner, 20 Dec 2026); one can be taken back with Undo", async () => {
    await render(withToast(<AvailabilityScreen />));
    await pick(from, addDays(from, 6));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe(`Saved: ${rangeLine({ from, to: addDays(from, 6) })}.`));
    await wf(() => expect(screen.getByText(RANGE_STATE.approved)).toBeTruthy());
    const far = addDays(from, 10);
    await pick(far, addDays(far, 22));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe(`Saved: ${rangeLine({ from: far, to: addDays(far, 22) })}.`));
    await wf(() => expect(screen.getAllByText(RANGE_STATE.approved)).toHaveLength(2));
    const back = screen.getAllByTestId(/^avail-range-.+-back$/);
    await fireEvent.press(back[0]!);
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Taken back: /));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Undone\. /));
  });
  it("a new stretch next to other days away says the admin may need to OK it", async () => {
    await render(<AvailabilityScreen />);
    await pick(from, addDays(from, 3));
    await wf(() => expect(screen.getByText(RANGE_STATE.approved)).toBeTruthy());
    await fireEvent.press(screen.getByTestId("avail-range-add"));
    await fireEvent.press(await screen.findByTestId(`avail-range-sheet-grid-${addDays(from, 4)}`));
    await fireEvent.press(screen.getByTestId(`avail-range-sheet-grid-${addDays(from, 6)}`));
    expect(screen.getByTestId("avail-range-sheet-joins")).toBeTruthy();
    expect(screen.queryByTestId("avail-range-sheet-over")).toBeNull();
  });
  it("Take back is sent once however fast it is pressed", async () => {
    await render(<AvailabilityScreen />);
    await pick(addDays(from, 10), addDays(from, 20));
    await wf(() => expect(screen.getByText(RANGE_STATE.approved)).toBeTruthy());
    const del = jest.spyOn(api, "del");
    const back = screen.getAllByTestId(/^avail-range-.+-back$/)[0]!;
    await fireEvent.press(back);
    await fireEvent.press(back);
    await wf(() => expect(del).toHaveBeenCalledTimes(1));
  });
  it("single dates that would make too long a block are refused with the server's line", async () => {
    const line = "That makes more than 31 days in a row away. Add it as a stretch under Away for a week or more, so the admin can approve it.";
    jest.spyOn(api, "put").mockRejectedValue(new ApiFailure("bad_request", line, 400));
    await render(<AvailabilityScreen />);
    await fireEvent.press((await screen.findAllByTestId(/^avail-away-\d{4}/, {}, { timeout: 8000 }))[0]!);
    await fireEvent.press(screen.getByTestId("avail-save"));
    await wf(() => expect(screen.getByTestId("avail-error").props.children).toBe(line));
  });
  it("the calendar starts at the first date that can still change", async () => {
    await render(<AvailabilityScreen />);
    await fireEvent.press(await screen.findByTestId("avail-range-add", {}, { timeout: 8000 }));
    const first = addDays(todayIST(), 3);
    // Nothing before the first changeable date; the first day shown is on or after it (OPD days only).
    expect(screen.queryByTestId(`avail-range-sheet-grid-${addDays(first, -1)}`)).toBeNull();
    const days = screen.getAllByTestId(/^avail-range-sheet-grid-\d{4}-\d{2}-\d{2}$/).map((n) => String(n.props.testID).slice(-10));
    expect(days.length).toBeGreaterThan(0);
    expect(days.every((d) => d >= first)).toBe(true);
  });
  it("an older server sends no stretches: the section is not there", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) =>
      real(path, o as never).then((r) => {
        if (path !== "/clinic/opd") return r;
        const x = r as { plan: { availability: Record<string, unknown> } };
        const { ranges: _r, maxRangeDays: _m, ...availability } = x.plan.availability;
        return { ...x, plan: { ...x.plan, availability } };
      })) as never);
    await render(<AvailabilityScreen />);
    await wf(() => expect(screen.getByTestId("avail-save")).toBeTruthy());
    expect(screen.queryByTestId("avail-range-add")).toBeNull();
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
