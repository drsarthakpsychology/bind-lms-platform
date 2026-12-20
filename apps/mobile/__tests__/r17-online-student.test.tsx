/**
 * Online attendance, the student side (docs/app/ONLINE_ATTENDANCE.md): on the
 * Leave screen, "Attend online" lists the classes they may ask for (coming,
 * or over less than 2 days ago), sends one request per class with an
 * optional reason, shows where each stands, and withdraws a waiting one with
 * Undo. Before the database step or on an older server nothing new shows.
 */
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { setOnlineMock } from "@/clinic/mock-online";
import { askByLine, onlineOff, openChoices, readMyOnline, readRequest } from "@/clinic/online";
import { LeaveScreen } from "@/clinic/screens/leave";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const DASH = /[\u2013\u2014]/;
const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);

describe("readers and choices", () => {
  it("an odd answer never breaks: unknown status reads as waiting, missing lists as empty", () => {
    const d = readMyOnline({ ready: true, choices: [{ id: "s1", date: "2026-12-21", start: "10:00", end: "13:00" }, { title: "no id" }], requests: [{ id: "r1", status: "weird", session: { id: "s9" } }] });
    expect(d.choices).toHaveLength(1);
    expect(d.choices[0]!.past).toBe(false);
    expect(d.requests[0]!.status).toBe("pending");
    expect(d.requests[0]!.canWithdraw).toBe(true);
    expect(readMyOnline(null)).toMatchObject({ ready: false, choices: [], requests: [] });
    expect(readRequest({ id: "x", status: "approved" }).canWithdraw).toBe(false);
  });
  it("classes already asked for are left out; withdrawn ones can be asked again", () => {
    const c = (id: string, date: string, past: boolean): W.ClinicOnlineChoice => ({ id, date, start: "10:00", end: "13:00", title: id, kind: "class", askUntil: "", past });
    const req = (sid: string, status: W.ClinicOnlineStatus) => readRequest({ id: `r-${sid}`, status, session: { id: sid } });
    const out = openChoices({ choices: [c("a", "2026-12-18", true), c("b", "2026-12-19", true), c("x", "2026-12-24", false), c("y", "2026-12-22", false)], requests: [req("a", "withdrawn"), req("x", "declined")] });
    expect(out.over.map((x) => x.id)).toEqual(["b", "a"]);
    expect(out.coming.map((x) => x.id)).toEqual(["y"]);
  });
  it("the last moment to ask is in India time with plain words", () => {
    expect(askByLine("2026-12-22T07:30:00.000Z")).toMatch(/^Ask by Tue 22 Dec, 1(:00)? pm/);
    expect(askByLine("nonsense")).toBe("");
    expect(askByLine("2026-12-22T07:30:00.000Z")).not.toMatch(DASH);
  });
  it("404 and 503 read as not set up; other failures do not", () => {
    expect(onlineOff(new ApiFailure("not_found", "x", 404))).toBe(true);
    expect(onlineOff(new ApiFailure("unavailable", "x", 503))).toBe(true);
    // A 503 without the server's own code is a server down for a moment, not "not set up".
    expect(onlineOff(new ApiFailure("server_error", "x", 503))).toBe(false);
    expect(onlineOff(new ApiFailure("network", "x", 0))).toBe(false);
    expect(onlineOff(new ApiFailure("conflict", "x", 409))).toBe(false);
  });
});

describe("Attend online on the Leave screen", () => {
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

  it("picks classes, sends one request per class with a send-once key, and shows them waiting", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("online-ask", {}, { timeout: 8000 }));
    await wf(() => expect(screen.getByTestId("online-sheet")).toBeTruthy());
    // Sending with nothing picked says what to do.
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("online-error").props.children).toBe("Pick at least one class."));
    const picks = screen.getAllByTestId(/^online-pick-/);
    expect(picks.length).toBeGreaterThan(1);
    await fireEvent.press(picks[0]!);
    await fireEvent.press(picks[1]!);
    expect(screen.getByTestId("online-send")).toBeTruthy();
    await wf(() => expect(screen.getByText("Ask for 2 classes")).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId("online-reason"), "College exam");
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Sent. You will get a notification when it is decided."));
    const call = post.mock.calls.find((x) => x[0] === "/clinic/online");
    expect(call?.[1]).toMatchObject({ sessionIds: expect.any(Array), reason: "College exam", clientId: expect.stringMatching(/^on-/) });
    expect((call?.[1] as W.ClinicOnlineRequestBody).sessionIds).toHaveLength(2);
    await wf(() => expect(within(screen.getByTestId("online-requests")).getAllByText("Waiting")).toHaveLength(2));
  });

  it("Try again after a lost answer sends the same key, so nothing is stored twice", async () => {
    const real = api.post.bind(api);
    let first = true;
    const post = jest.spyOn(api, "post").mockImplementation(((path: string, body?: unknown) => {
      if (path === "/clinic/online" && first) {
        first = false;
        return real(path, body).then(() => Promise.reject(new ApiFailure("network", "Check your internet and try again.")));
      }
      return real(path, body);
    }) as typeof api.post);
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("online-ask", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getAllByTestId(/^online-pick-/)[0]!);
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("online-error").props.children).toBe("Check your internet and try again."));
    // A person reads the line before tapping again (the button holds a second tap for half a second).
    await new Promise((r) => setTimeout(r, 600));
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Sent. You will get a notification when it is decided."));
    const keys = post.mock.calls.filter((x) => x[0] === "/clinic/online").map((x) => (x[1] as W.ClinicOnlineRequestBody).clientId);
    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);
    await wf(() => expect(within(screen.getByTestId("online-requests")).getAllByText("Waiting")).toHaveLength(1));
  });

  it("after a failed send, an edited reason is a new request with a new key", async () => {
    const real = api.post.bind(api);
    let first = true;
    const post = jest.spyOn(api, "post").mockImplementation(((path: string, body?: unknown) => {
      if (path === "/clinic/online" && first) {
        first = false;
        return Promise.reject(new ApiFailure("network", "Check your internet and try again."));
      }
      return real(path, body);
    }) as typeof api.post);
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("online-ask", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getAllByTestId(/^online-pick-/)[0]!);
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("online-error").props.children).toBe("Check your internet and try again."));
    await fireEvent.changeText(screen.getByTestId("online-reason"), "College exam");
    await new Promise((r) => setTimeout(r, 600));
    await fireEvent.press(screen.getByTestId("online-send"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Sent. You will get a notification when it is decided."));
    const keys = post.mock.calls.filter((x) => x[0] === "/clinic/online").map((x) => (x[1] as W.ClinicOnlineRequestBody).clientId);
    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
  });

  it("a failed Undo of a withdraw offers Try again with the same key", async () => {
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("online-ask", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getAllByTestId(/^online-pick-/)[0]!);
    await fireEvent.press(screen.getByTestId("online-send"));
    await fireEvent.press((await screen.findAllByTestId(/^oreq-.+-withdraw$/, {}, { timeout: 8000 }))[0]!);
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Request withdrawn"));
    const real = api.post.bind(api);
    let fail = true;
    const post = jest.spyOn(api, "post").mockImplementation(((path: string, body?: unknown) => {
      if (path === "/clinic/online" && fail) {
        fail = false;
        return Promise.reject(new ApiFailure("network", "Check your internet and try again."));
      }
      return real(path, body);
    }) as typeof api.post);
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Check your internet and try again."));
    expect(within(screen.getByTestId("toast-action")).getByText("Try again")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. Your request is back."));
    const keys = post.mock.calls.filter((x) => x[0] === "/clinic/online").map((x) => (x[1] as W.ClinicOnlineRequestBody).clientId);
    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);
  });

  it("withdraws a waiting request at once, with Undo that asks again", async () => {
    const del = jest.spyOn(api, "del");
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("online-ask", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getAllByTestId(/^online-pick-/)[0]!);
    await fireEvent.press(screen.getByTestId("online-send"));
    const withdraw = (await screen.findAllByTestId(/^oreq-.+-withdraw$/, {}, { timeout: 8000 }))[0]!;
    await fireEvent.press(withdraw);
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Request withdrawn"));
    expect(del).toHaveBeenCalledWith(expect.stringMatching(/^\/clinic\/online\//));
    await wf(() => expect(screen.queryByTestId("online-requests")).toBeNull());
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. Your request is back."));
    await wf(() => expect(within(screen.getByTestId("online-requests")).getByText("Waiting")).toBeTruthy());
  });

  it("before the database step nothing new shows, and leave still works", async () => {
    setOnlineMock({ ready: false });
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByText("Leaves left")).toBeTruthy());
    expect(screen.queryByTestId("online-part")).toBeNull();
  });

  it("an older server without these routes: nothing new shows, nothing breaks", async () => {
    setOnlineMock({ missing: true });
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByText("Leaves left")).toBeTruthy());
    expect(screen.queryByTestId("online-part")).toBeNull();
    expect(screen.getByTestId("leave-ask")).toBeTruthy();
  });
});
