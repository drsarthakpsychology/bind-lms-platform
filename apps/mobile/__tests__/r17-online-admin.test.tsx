/**
 * Online attendance, the admin side (docs/app/ONLINE_ATTENDANCE.md): the
 * requests queue (finder, chips Waiting / Approved / Not approved, approve
 * or not approve one or many, Undo in the notice), Mark online (pick
 * students, then classes or every chosen weekday; the server's count first,
 * only Confirm saves; Undo), read only for a View Admin, and a calm line on
 * a server without it.
 */
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOnlineScreen, assignBody, assignMissing, queueOrder } from "@/clinic/admin/online";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { cohortStore } from "@/clinic/api";
import { setOnlineMock } from "@/clinic/mock-online";
import { todayIST } from "@/clinic/logic";
import { assignLine, decideLine, onlineOff, previewLine, readQueue } from "@/clinic/online";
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
async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("words and rules", () => {
  const res = (o: Partial<W.ClinicOnlineAssignResult>): W.ClinicOnlineAssignResult => ({ batchId: "b", sessions: [{ id: "s", date: "2026-12-22", start: "10:00", end: "13:00", title: "Class", kind: "class" }], students: 2, marked: 3, held: 5, skipped: { already: 0, inPerson: 1, onLeave: 1 }, ...o });
  it("the count before Confirm says marked, held and skipped", () => {
    expect(previewLine(res({}))).toBe("3 will be marked online, 5 held for future classes, 2 skipped.");
    expect(previewLine(res({ sessions: [] }))).toBe("No in-person classes in those dates.");
    expect(assignLine(res({}))).toBe("Marked online present: 3 now, 5 after their class. 2 skipped.");
    expect(assignLine(res({ marked: 0, held: 0 }))).toBe("Nothing new was marked.");
    expect(decideLine("approve", { changed: 3, skipped: 1 })).toBe("Approved: 3 requests. 1 skipped (already approved or on leave).");
    expect(decideLine("decline", { changed: 1, skipped: 0 })).toBe("Not approved: 1 request.");
    for (const line of [previewLine(res({})), assignLine(res({})), decideLine("approve", { changed: 1, skipped: 0 })]) expect(line).not.toMatch(DASH);
  });
  it("waiting oldest first, then decided newest first; withdrawn left out", () => {
    const q = readQueue({ ready: true, requests: [
      { id: "a", status: "pending", createdAt: "2026-12-19T10:00:00Z", session: { id: "s" } },
      { id: "b", status: "pending", createdAt: "2026-12-18T10:00:00Z", session: { id: "s" } },
      { id: "c", status: "approved", createdAt: "2026-12-10T10:00:00Z", decidedAt: "2026-12-11T10:00:00Z", session: { id: "s" } },
      { id: "d", status: "declined", createdAt: "2026-12-10T10:00:00Z", decidedAt: "2026-12-15T10:00:00Z", session: { id: "s" } },
      { id: "e", status: "withdrawn", createdAt: "2026-12-10T10:00:00Z", session: { id: "s" } },
    ] });
    expect(queueOrder(q.requests).map((r) => r.id)).toEqual(["b", "a", "d", "c"]);
  });
  it("the class is over: from the server, or worked out from its end when an older answer has no such field", () => {
    const q = readQueue({ ready: true, requests: [
      { id: "a", status: "pending", over: false, session: { id: "s", date: "2020-01-01", end: "13:00" } },
      { id: "b", status: "pending", session: { id: "s", date: "2020-01-01", end: "13:00" } },
      { id: "c", status: "pending", session: { id: "s", date: "2099-01-01", end: "13:00" } },
    ] });
    expect(q.requests.map((r) => r.over)).toEqual([false, true, false]);
  });
  it("what Confirm sends, and what is missing first", () => {
    const base = { cohortId: "c2", userIds: ["u5", "u3"], sessionIds: [], days: ["tue" as const, "mon" as const], from: "2026-12-01", to: "2026-12-31", reason: " college " };
    expect(assignBody({ ...base, mode: "week" })).toEqual({ cohortId: "c2", userIds: ["u3", "u5"], reason: "college", rule: { weekdays: [1, 2], from: "2026-12-01", to: "2026-12-31" } });
    expect(assignBody({ ...base, mode: "pick", sessionIds: ["b", "a"], reason: "" })).toEqual({ cohortId: "c2", userIds: ["u3", "u5"], sessionIds: ["a", "b"] });
    expect(assignMissing({ ...base, mode: "week", userIds: [] })).toBe("Pick at least one student.");
    expect(assignMissing({ ...base, mode: "pick" })).toBe("Pick at least one class.");
    expect(assignMissing({ ...base, mode: "week", days: [] })).toBe("Pick at least one weekday.");
    expect(assignMissing({ ...base, mode: "week", to: "2026-11-01" })).toBe("The last date is before the first. Pick the dates again.");
    expect(assignMissing({ ...base, mode: "week" })).toBeNull();
  });
});

describe("the requests queue", () => {
  beforeAll(async () => {
    await session.boot();
  });
  beforeEach(async () => {
    mock.reset();
    cohortStore.set({ id: null });
    await signInAs("admin@example.com");
  });
  afterEach(() => jest.restoreAllMocks());

  it("approves a picked request with Undo that puts it back waiting", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOnlineScreen />));
    const row = await screen.findByTestId("oq-or1", {}, { timeout: 8000 });
    expect(within(row).getByText("Waiting")).toBeTruthy();
    expect(within(row).getByText("Meera Pillai")).toBeTruthy();
    // The finder narrows by name.
    await fireEvent.changeText(screen.getByTestId("online-find-search"), "zzz");
    await wf(() => expect(screen.queryByTestId("oq-or1")).toBeNull());
    await fireEvent.press(screen.getByTestId("online-find-clear"));
    await fireEvent.press(await screen.findByTestId("oq-or1-check"));
    await fireEvent.press(await screen.findByTestId("online-approve"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Approved: 1 request."));
    expect(post).toHaveBeenCalledWith("/clinic/admin/online/decide", { ids: ["or1"], decision: "approve" });
    await fireEvent.press(screen.getByTestId("online-find-chips-approved"));
    await wf(() => expect(within(screen.getByTestId("oq-or1")).getByText("Approved")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone."));
    expect(post).toHaveBeenCalledWith("/clinic/admin/online/undo", { batchId: expect.any(String) });
    await fireEvent.press(screen.getByTestId("online-find-chips-pending"));
    await wf(() => expect(within(screen.getByTestId("oq-or1")).getByText("Waiting")).toBeTruthy());
  });

  it("not approve with a note the student sees", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOnlineScreen />));
    await fireEvent.press(await screen.findByTestId("online-pick-all", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("online-decline"));
    await fireEvent.changeText(await screen.findByTestId("online-decline-note"), "Please come in person");
    await fireEvent.press(screen.getByTestId("online-decline-go"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Not approved: 1 request."));
    expect(post).toHaveBeenCalledWith("/clinic/admin/online/decide", { ids: ["or1"], decision: "decline", note: "Please come in person" });
    await fireEvent.press(screen.getByTestId("online-find-chips-declined"));
    await wf(() => expect(screen.getByText("Your note: Please come in person")).toBeTruthy());
  });

  it("a View Admin reads the queue but cannot pick or act", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOnlineScreen />);
    await screen.findByTestId("oq-or1", {}, { timeout: 8000 });
    expect(screen.queryByTestId("oq-or1-check")).toBeNull();
    expect(screen.queryByTestId("online-pick-all")).toBeNull();
    await fireEvent.press(screen.getByText("Mark online"));
    await wf(() => expect(screen.getByTestId("online-mark-locked")).toBeTruthy());
    expect(screen.queryByTestId("online-students-find-search")).toBeNull();
  });

  it("before the database step: one calm line", async () => {
    setOnlineMock({ ready: false });
    await render(<AdminOnlineScreen />);
    await wf(() => expect(screen.getByText("Online attendance is not set up yet")).toBeTruthy());
  });
  it("an older server without these routes: the same calm line", async () => {
    setOnlineMock({ missing: true });
    await render(<AdminOnlineScreen />);
    await wf(() => expect(screen.getByText("Online attendance is not set up yet")).toBeTruthy());
  });

  it("one entry in the clinic tools, with how many are waiting", async () => {
    await render(<AdminClinicScreen />);
    await wf(() => expect(within(screen.getByTestId("clinic-online")).getByText("1 waiting")).toBeTruthy());
  });

  it("a server that is down (503 without its own code) is an error to pull again, not 'not set up'", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, opts?: unknown) => (path.startsWith("/clinic/admin/online") ? Promise.reject(new ApiFailure("server_error", "Something went wrong on our side. Try again in a minute.", 503)) : real(path, opts as never))) as typeof api.get);
    await render(<AdminOnlineScreen />);
    await wf(() => expect(screen.getByText("Could not load. Pull to try again.")).toBeTruthy());
    expect(screen.queryByText("Online attendance is not set up yet")).toBeNull();
    expect(onlineOff(new ApiFailure("server_error", "x", 503))).toBe(false);
    expect(onlineOff(new ApiFailure("unavailable", "x", 503))).toBe(true);
  });

  it("a failed Undo says why and offers Try again", async () => {
    const real = api.post.bind(api);
    let fail = true;
    const post = jest.spyOn(api, "post").mockImplementation(((path: string, body?: unknown) => {
      if (path === "/clinic/admin/online/undo" && fail) {
        fail = false;
        return Promise.reject(new ApiFailure("network", "Check your internet and try again."));
      }
      return real(path, body);
    }) as typeof api.post);
    await render(withToast(<AdminOnlineScreen />));
    await fireEvent.press(await screen.findByTestId("oq-or1-check", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("online-approve"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Approved: 1 request."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Check your internet and try again."));
    expect(within(screen.getByTestId("toast-action")).getByText("Try again")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone."));
    expect(post.mock.calls.filter((x) => x[0] === "/clinic/admin/online/undo")).toHaveLength(2);
  });
});

describe("Mark online", () => {
  beforeAll(async () => {
    await session.boot();
  });
  beforeEach(async () => {
    mock.reset();
    cohortStore.set({ id: null });
    await signInAs("admin@example.com");
  });
  afterEach(() => jest.restoreAllMocks());

  it("every chosen weekday: the count first, only Confirm saves, then Undo", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminOnlineScreen />));
    await screen.findByTestId("oq-or1", {}, { timeout: 8000 });
    await fireEvent.press(screen.getByText("Mark online"));
    await fireEvent.changeText(await screen.findByTestId("online-students-find-search", {}, { timeout: 8000 }), "sana");
    await fireEvent.press(await screen.findByTestId("os-u5-check"));
    await fireEvent.press(screen.getByTestId("online-students-find-clear"));
    await fireEvent.press(await screen.findByTestId("os-u8-check"));
    await fireEvent.press(screen.getByTestId("online-next"));
    await fireEvent.press(await screen.findByTestId("online-mode-week"));
    // Asking for the count with no weekday says what to do; nothing is sent.
    await fireEvent.press(screen.getByTestId("online-check"));
    await wf(() => expect(screen.getByTestId("online-mark-error").props.children).toBe("Pick at least one weekday."));
    for (const d of ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]) await fireEvent.press(screen.getByTestId(`online-day-${d}`));
    expect(screen.queryByTestId("online-confirm")).toBeNull();
    await fireEvent.press(screen.getByTestId("online-check"));
    await wf(() => expect(screen.getByTestId("online-preview").props.children).toMatch(/^\d+ will be marked online, \d+ held for future classes, \d+ skipped\.$/));
    const dry = post.mock.calls.filter((x) => x[0] === "/clinic/admin/online/assign");
    expect(dry).toHaveLength(1);
    expect(dry[0]![1]).toMatchObject({ cohortId: "c2", userIds: ["u5", "u8"], rule: { weekdays: [0, 1, 2, 3, 4, 5, 6] }, dryRun: true });
    // Changing what is picked drops the count: Confirm waits for a new one.
    await fireEvent.press(screen.getByTestId("online-day-sun"));
    await wf(() => expect(screen.queryByTestId("online-confirm")).toBeNull());
    expect(screen.getByTestId("online-check")).toBeTruthy();
    // The same picks again: the count already asked for still holds.
    await fireEvent.press(screen.getByTestId("online-day-sun"));
    await fireEvent.press(await screen.findByTestId("online-confirm"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Marked online present: /));
    const saves = post.mock.calls.filter((x) => x[0] === "/clinic/admin/online/assign" && !(x[1] as W.ClinicOnlineAssignBody).dryRun);
    expect(saves).toHaveLength(1);
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone."));
    expect(post).toHaveBeenCalledWith("/clinic/admin/online/undo", { batchId: expect.any(String) });
  });

  it("picked classes: one student, one class, then back to the students with nothing picked", async () => {
    await render(withToast(<AdminOnlineScreen />));
    await screen.findByTestId("oq-or1", {}, { timeout: 8000 });
    await fireEvent.press(screen.getByText("Mark online"));
    await fireEvent.press(await screen.findByTestId("os-u12-check", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("online-next"));
    const first = (await screen.findAllByTestId(/^oc-.+-check$/, {}, { timeout: 8000 }))[0]!;
    await fireEvent.press(first);
    await fireEvent.press(screen.getByTestId("online-check"));
    await wf(() => expect(screen.getByTestId("online-preview").props.children).toMatch(/^(1 will be marked online, 0|0 will be marked online, 1) held for future classes, 0 skipped\.$/));
    await fireEvent.press(screen.getByTestId("online-confirm"));
    await wf(() => expect(screen.getByTestId("toast").props.children).toMatch(/^Marked online present: 1 (now|after their class)\.$/));
    // Back at the students, with nothing picked.
    await wf(() => expect(screen.getByTestId("online-students-find-search")).toBeTruthy());
    expect(screen.queryByTestId("online-students-bar")).toBeNull();
  });

  it("classes hidden by a date change are dropped: never counted or saved", async () => {
    const post = jest.spyOn(api, "post");
    const today = todayIST();
    await render(withToast(<AdminOnlineScreen />));
    await screen.findByTestId("oq-or1", {}, { timeout: 8000 });
    await fireEvent.press(screen.getByText("Mark online"));
    await fireEvent.press(await screen.findByTestId("os-u12-check", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("online-next"));
    await fireEvent.press(await screen.findByTestId("online-classes-all", {}, { timeout: 8000 }));
    const all = screen.getAllByTestId(/^oc-.+-check$/).map((x) => String(x.props.testID).slice(3, -6));
    const later = all.filter((id) => !id.endsWith(today) && /\d{4}-\d{2}-\d{2}$/.test(id) && id.slice(-10) > today);
    expect(later.length).toBeGreaterThan(0);
    // The last day becomes today: the later classes leave the list.
    await fireEvent.press(screen.getByTestId("online-to"));
    await fireEvent.press(await screen.findByTestId("date-today"));
    await wf(() => expect(screen.queryByTestId(`oc-${later[0]}-check`)).toBeNull());
    await fireEvent.press(screen.getByTestId("online-check"));
    await wf(() => expect(post.mock.calls.some((x) => x[0] === "/clinic/admin/online/assign")).toBe(true));
    const sent = (post.mock.calls.find((x) => x[0] === "/clinic/admin/online/assign")![1] as W.ClinicOnlineAssignBody).sessionIds ?? [];
    expect(sent.length).toBeGreaterThan(0);
    for (const id of later) expect(sent).not.toContain(id);
    // Back to the wider dates: the hidden picks did not come back.
    await fireEvent.press(screen.getByTestId("online-to"));
    await fireEvent.press(await screen.findByTestId("date-next"));
    const y = Number(today.slice(0, 4));
    const m = Number(today.slice(5, 7));
    const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
    await fireEvent.press(await screen.findByTestId(`date-${next}-28`));
    const back = await screen.findByTestId(`oc-${later[0]}-check`, {}, { timeout: 8000 });
    expect(back.props.accessibilityState).toMatchObject({ checked: false });
  });
});
