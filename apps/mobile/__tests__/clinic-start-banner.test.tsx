import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { adminHrefFromPush, isAdminPush } from "@/admin/push";
import { session } from "@/auth";
import { adminClinicCalls } from "@/clinic/api";
import { StartBanner, untrackedNow } from "@/clinic/admin/today";
import type { AdminSession, Tracking } from "@/clinic/contract";
import { hrefFromPush } from "@/push";
import { render } from "./utils";

jest.setTimeout(20_000);
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });

const TODAY = "2026-12-14";
const minutes = (h: number, m = 0) => h * 60 + m;
const tracking = (over: Partial<Tracking> = {}): Tracking => ({ ready: true, state: "not_started", startedAt: null, stoppedAt: null, line: "Not started", onTimeUntil: null, canStart: true, ...over });
const sess = (over: Partial<AdminSession> = {}): AdminSession =>
  ({ id: "s1", date: TODAY, start: "10:00", end: "13:00", kind: "class", title: "Case formulation", place: null, link: null, compulsory: true, status: "scheduled", counts: { expected: 4, in: 0, out: 0, missing: 4, late: 0, leave: 0 }, tracking: tracking(), ...over }) as unknown as AdminSession;

describe("when a session counts as started and not tracked", () => {
  it("only from the planned start until the planned end", () => {
    expect(untrackedNow(sess(), TODAY, minutes(9, 59))).toBe(false);
    expect(untrackedNow(sess(), TODAY, minutes(10))).toBe(true);
    expect(untrackedNow(sess(), TODAY, minutes(12, 59))).toBe(true);
    expect(untrackedNow(sess(), TODAY, minutes(13))).toBe(false);
  });

  it("never once tracking started, for a cancelled session, another day, or before the database step", () => {
    const now = minutes(10, 30);
    expect(untrackedNow(sess({ tracking: tracking({ state: "tracking", startedAt: "2026-12-14T04:40:00Z" }) }), TODAY, now)).toBe(false);
    expect(untrackedNow(sess({ status: "cancelled" }), TODAY, now)).toBe(false);
    expect(untrackedNow(sess({ date: "2026-12-15" }), TODAY, now)).toBe(false);
    expect(untrackedNow(sess({ tracking: tracking({ ready: false, state: "legacy" }) }), TODAY, now)).toBe(false);
    expect(untrackedNow(sess({ tracking: null }), TODAY, now)).toBe(false);
  });
});

describe("the notice's tap", () => {
  it("opens the session, and is not one of the switchable notices", () => {
    expect(isAdminPush({ admin: "session_not_tracked", id: "s1" })).toBe(true);
    expect(adminHrefFromPush({ admin: "session_not_tracked", id: "s 1" })).toBe("/admin/clinic/session/s%201");
    expect(adminHrefFromPush({ admin: "session_not_tracked" })).toBe("/admin/clinic");
    expect(hrefFromPush({ admin: "session_not_tracked", id: "s1" })).toBe("/admin/clinic/session/s1");
    expect(isAdminPush({ admin: "something_else" })).toBe(false);
  });
});

describe("the banner on Clinic", () => {
  let now: jest.SpyInstance;
  beforeAll(async () => {
    await session.boot();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  // 10:30 in India on TODAY.
  beforeEach(() => {
    now = jest.spyOn(Date, "now").mockReturnValue(Date.parse(`${TODAY}T05:00:00Z`));
  });
  afterEach(() => now.mockRestore());

  it("shows nothing when every session is tracked or has not begun", async () => {
    await render(<StartBanner today={TODAY} sessions={[sess({ tracking: tracking({ state: "tracking", startedAt: "2026-12-14T04:31:00Z" }) }), sess({ id: "s2", start: "14:00", end: "15:00" })]} />);
    expect(screen.queryByTestId("clinic-start-banner")).toBeNull();
  });

  it("says so and Start tracking is one tap, sent once", async () => {
    // The server never answers inside the same moment as the tap: a real reply takes at least a beat.
    const track = jest.spyOn(adminClinicCalls, "track").mockImplementation(() => new Promise((r) => setTimeout(() => r({} as never), 5)));
    try {
      await render(<StartBanner today={TODAY} sessions={[sess()]} />);
      await wf(() => expect(screen.getByTestId("clinic-start-banner")).toBeTruthy());
      expect(screen.getByText("Session started. Attendance is not being tracked yet.")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("clinic-banner-s1-start"));
      await fireEvent.press(screen.getByTestId("clinic-banner-s1-start"));
      await wf(() => expect(track).toHaveBeenCalledWith("s1", "start"));
      expect(track).toHaveBeenCalledTimes(1);
    } finally {
      track.mockRestore();
    }
  });

  it("a session that cannot be started from here offers no button", async () => {
    await render(<StartBanner today={TODAY} sessions={[sess({ tracking: tracking({ canStart: false }) })]} />);
    await wf(() => expect(screen.getByTestId("clinic-start-banner")).toBeTruthy());
    expect(screen.queryByTestId("clinic-banner-s1-start")).toBeNull();
    expect(screen.getByText("Ask a Super Admin to press Start tracking.")).toBeTruthy();
  });
});
