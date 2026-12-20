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
import { nextSpan } from "@/clinic/range-pick";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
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

describe("Away for a week or more", () => {
  const from = addDays(todayIST(), 5);
  async function pick(a: string, b: string) {
    await fireEvent.press(await screen.findByTestId("avail-range-add", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId(`avail-range-sheet-grid-${a}`));
    await fireEvent.press(screen.getByTestId(`avail-range-sheet-grid-${b}`));
    await fireEvent.press(screen.getByTestId("avail-range-sheet-save"));
  }

  it("a week counts at once; more than 31 days waits for the admin; a waiting one can be taken back with Undo", async () => {
    await render(withToast(<AvailabilityScreen />));
    await pick(from, addDays(from, 6));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe(`Saved: ${rangeLine({ from, to: addDays(from, 6) })}.`));
    await wf(() => expect(screen.getByText(RANGE_STATE.approved)).toBeTruthy());
    const far = addDays(from, 20);
    await pick(far, addDays(far, 39));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Sent to the admin: .*It counts once they approve\.$/));
    await wf(() => expect(screen.getByText(RANGE_STATE.pending)).toBeTruthy());
    const back = screen.getAllByTestId(/^avail-range-.+-back$/);
    await fireEvent.press(back[0]!);
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Taken back: /));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Undone\. /));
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
    expect(screen.getByTestId(`avail-range-sheet-grid-${first}`)).toBeTruthy();
    expect(screen.queryByTestId(`avail-range-sheet-grid-${addDays(first, -1)}`)).toBeNull();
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
