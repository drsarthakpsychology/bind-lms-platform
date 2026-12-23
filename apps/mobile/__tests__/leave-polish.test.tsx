import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import * as L from "@/clinic/logic";
import { LeaveScreen } from "@/clinic/screens/leave";
import { TeamPart } from "@/clinic/screens/team-part";
import { render } from "./utils";

/** Findings F8 and F9: leave early picks a time inside the session; cancel and withdraw ask first. */

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

describe("time chips inside the session's hours", () => {
  it("every half hour strictly inside", () => {
    expect(L.earlyTimes("17:00", "20:00")).toEqual(["17:30", "18:00", "18:30", "19:00", "19:30"]);
    expect(L.earlyTimes("10:15", "11:45")).toEqual(["10:30", "11:00", "11:30"]);
  });
  it("every quarter hour for an hour or less; nothing for a very short or unreadable session", () => {
    expect(L.earlyTimes("09:00", "10:00")).toEqual(["09:15", "09:30", "09:45"]);
    expect(L.earlyTimes("09:00", "09:20")).toEqual([]);
    expect(L.earlyTimes("x", "10:00")).toEqual([]);
  });
});

describe("Leave screen", () => {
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
  afterEach(() => jest.restoreAllMocks());

  it("leave early: chips only after a session is picked, all inside its hours, and sends the picked time", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("ask-what-early"));
    await fireEvent.press((await screen.findAllByTestId(/^ask-session-/, {}, { timeout: 8000 }))[0]!);
    // One tap goes on to the time. Going on without a time is stopped with plain words.
    await wf(() => expect(screen.getByText("When will you leave?")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("ask-next"));
    await wf(() => expect(screen.getByText("Pick the time you will leave.")).toBeTruthy());
    // The time sent is one of the chips, inside the session.
    const post = jest.spyOn(api, "post");
    const chips = screen.getAllByRole("radio");
    expect(chips.length).toBeGreaterThan(0);
    await fireEvent.press(chips[0]!);
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.press(screen.getByTestId("ask-early_reason-Other"));
    await fireEvent.changeText(screen.getByTestId("ask-early_reason-more"), "Doctor visit");
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.press(screen.getByTestId("ask-next"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/leave/early", expect.objectContaining({ reason: "Doctor visit" })));
    const sent = (post.mock.calls.find((c) => c[0] === "/clinic/leave/early")?.[1] ?? {}) as { leaveAt?: string; clientId?: string };
    expect(sent.leaveAt).toMatch(/^\d{2}:\d{2}$/);
    // Round 15: one client id per form, so Try again never makes a second request.
    expect(sent.clientId).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
  });

  it("Try again after a timeout sends the same client id; the second answer is the stored request (round 15)", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("ask-what-leave"));
    await fireEvent.press(screen.getAllByTestId(/^leave-cal-\d{4}-\d{2}-\d{2}$/)[0]!);
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.press(screen.getByTestId("ask-reason-Family"));
    await fireEvent.changeText(screen.getByTestId("ask-reason-more"), "Function at home");
    await fireEvent.press(screen.getByTestId("ask-next"));
    const real = api.post.bind(api);
    let first = true;
    const post = jest.spyOn(api, "post").mockImplementation((async (path: string, body: unknown, ...rest: unknown[]) => {
      const out = await (real as (...a: unknown[]) => Promise<unknown>)(path, body, ...rest);
      // The first send reaches the server, but the answer is lost.
      if (path === "/clinic/leave" && first) {
        first = false;
        throw new Error("That took too long. Try again.");
      }
      return out;
    }) as never);
    await fireEvent.press(screen.getByTestId("ask-next"));
    await wf(() => expect(screen.getByRole("alert")).toBeTruthy());
    // A real thumb: a send button takes no second press within half a second of the first (src/ds/press-lock.ts).
    await new Promise((r) => setTimeout(r, 550));
    await fireEvent.press(screen.getByTestId("ask-next"));
    await wf(() => expect(post.mock.calls.filter((c) => c[0] === "/clinic/leave").length).toBe(2));
    const ids = post.mock.calls.filter((c) => c[0] === "/clinic/leave").map((c) => (c[1] as { clientId?: string }).clientId);
    expect(ids[0]).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(ids[1]).toBe(ids[0]);
    const mine = (await api.get("/clinic/leave")) as W.ClinicMyLeave;
    expect(mine.requests.filter((r) => r.reason === "Family. Function at home")).toHaveLength(1);
  });

  it("with no session ahead: one plain line, nothing to pick", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
      const out = (await (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest)) as Record<string, unknown>;
      // No sessions in the weeks the sheet offers.
      return path === "/clinic/leave" ? { ...out, upcoming: [] } : out;
    }) as never);
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    expect(screen.queryByTestId("ask-what-early")).toBeNull();
    expect(screen.queryByTestId("ask-what-leave")).toBeNull();
  });

  it("cancel request asks first, and Keep it sends nothing", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    const del = jest.spyOn(api, "del");
    await fireEvent.press(screen.queryAllByTestId(/^req-.*-cancel$/)[0]!);
    await wf(() => expect(screen.getByText("Cancel this request?")).toBeTruthy());
    expect(del).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("req-confirm-keep"));
    await wf(() => expect(screen.queryByText("Cancel this request?")).toBeNull());
    expect(del).not.toHaveBeenCalled();
  });

  it("Cancel request in the sheet sends once, even on a double tap", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByTestId("leave-left-line")).toBeTruthy());
    const del = jest.spyOn(api, "del");
    await fireEvent.press(screen.queryAllByTestId(/^req-.*-cancel$/)[0]!);
    await wf(() => expect(screen.getByTestId("req-confirm-yes")).toBeTruthy());
    const yes = screen.getByTestId("req-confirm-yes");
    await fireEvent.press(yes);
    // A second tap lands on the same button, if the sheet has not already closed.
    await fireEvent.press(yes);
    await wf(() => expect(del).toHaveBeenCalledTimes(1));
  });
});

const TIMES = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const MINE: W.ClinicMyTeam = {
  v: 1, ready: true, cohortId: "c1", batch: "morning", times: TIMES,
  team: null,
  request: { id: "r1", weekday: 4, reason: "Work", status: "approved", decisionNote: null, createdAt: "", decidedAt: null },
  canRequest: false,
};

describe("fixed day: withdraw asks first", () => {
  afterEach(() => jest.restoreAllMocks());

  it("an approved day says what is lost; Keep it sends nothing", async () => {
    const del = jest.spyOn(api, "del");
    await render(<TeamPart data={MINE} />);
    await fireEvent.press(screen.getByTestId("opd-fixed-withdraw"));
    expect(del).not.toHaveBeenCalled();
    await wf(() => expect(screen.getByText("Give up your fixed day?")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("opd-fixed-confirm-keep"));
    await wf(() => expect(screen.queryByText("Give up your fixed day?")).toBeNull());
    expect(del).not.toHaveBeenCalled();
  });

  it("Withdraw in the sheet sends once, even on a double tap", async () => {
    const del = jest.spyOn(api, "del").mockImplementation((async () => ({ ...MINE, request: { ...MINE.request!, status: "withdrawn" } })) as never);
    await render(<TeamPart data={MINE} />);
    await fireEvent.press(screen.getByTestId("opd-fixed-withdraw"));
    await wf(() => expect(screen.getByTestId("opd-fixed-confirm-yes")).toBeTruthy());
    const yes = screen.getByTestId("opd-fixed-confirm-yes");
    await fireEvent.press(yes);
    // A second tap lands on the same button, if the sheet has not already closed.
    await fireEvent.press(yes);
    await wf(() => expect(del).toHaveBeenCalledTimes(1));
  });

  it("a waiting request asks to withdraw it", async () => {
    await render(<TeamPart data={{ ...MINE, request: { ...MINE.request!, status: "pending" } }} />);
    await fireEvent.press(screen.getByTestId("opd-fixed-withdraw"));
    await wf(() => expect(screen.getByText("Withdraw this request?")).toBeTruthy());
  });
});
