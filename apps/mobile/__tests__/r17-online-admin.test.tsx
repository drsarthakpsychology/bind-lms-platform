/**
 * Online attendance, the admin side (docs/app/ONLINE_ATTENDANCE.md): Mark online (pick
 * students, then classes or every chosen weekday; the server's count first,
 * only Confirm saves; Undo), read only for a View Admin, and a calm line on
 * a server without it.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOnlineScreen, assignBody, assignMissing } from "@/clinic/admin/online";
import { cohortStore } from "@/clinic/api";
import { setOnlineMock } from "@/clinic/mock-online";
import { todayIST } from "@/clinic/logic";
import { assignLine, onlineOff, previewLine } from "@/clinic/online";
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
    for (const line of [previewLine(res({})), assignLine(res({}))]) expect(line).not.toMatch(DASH);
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

describe("the screen", () => {
  beforeAll(async () => {
    await session.boot();
  });
  beforeEach(async () => {
    mock.reset();
    cohortStore.set({ id: null });
    await signInAs("admin@example.com");
  });
  afterEach(() => jest.restoreAllMocks());

  it("a View Admin cannot pick or act", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOnlineScreen />);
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

  it("a server that is down (503 without its own code) is an error with Try again, not 'not set up'", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation(((path: string, opts?: unknown) => (path.startsWith("/clinic/admin/online") ? Promise.reject(new ApiFailure("server_error", "Something went wrong on our side. Try again in a minute.", 503)) : real(path, opts as never))) as typeof api.get);
    await render(<AdminOnlineScreen />);
    await wf(() => expect(screen.getByText("Could not load the classes")).toBeTruthy());
    expect(screen.getByText("Try again")).toBeTruthy();
    expect(screen.queryByText("Online attendance is not set up yet")).toBeNull();
    expect(onlineOff(new ApiFailure("server_error", "x", 503))).toBe(false);
    expect(onlineOff(new ApiFailure("unavailable", "x", 503))).toBe(true);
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
