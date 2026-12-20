/**
 * Leave beyond the allowance (owner, 20 Dec): from the same Leave screen a student asks for
 * sessions or for days off OPD, with a reason, even with no leaves left; days off starting soon
 * go to the admin. An older server (no daysOff) shows sessions only.
 */
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { addDays, todayIST } from "@/clinic/logic";
import * as S from "@/clinic/safe";
import { LeaveScreen, requestsAndDaysOff } from "@/clinic/screens/leave";
import { AdminLeavesScreen, bulkWords, queueRows } from "@/clinic/admin/leaves";
import { clinicMock } from "@/clinic/mock";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);

describe("reading the Leave answer", () => {
  it("days off come through when sent, and stay absent from an older server", () => {
    const old = S.leavePage({ balance: { allowance: 2, used: 2, pending: 0, left: 0 }, requests: [] }, []);
    expect(old.daysOff).toBeUndefined();
    const p = S.leavePage({ balance: {}, requests: [], daysOff: { ranges: [{ id: "g", from: "2026-12-21", to: "2026-12-22", status: "pending", reason: "Fever", createdAt: "2026-12-20T00:00:00Z" }], editableFrom: "2026-12-22", today: "2026-12-20", maxDays: 31, reasonMax: 300 } }, []);
    expect(p.daysOff).toMatchObject({ editableFrom: "2026-12-22", today: "2026-12-20", maxDays: 31, reasonMax: 300 });
    expect(p.daysOff!.ranges.map((r) => r.id)).toEqual(["g"]);
  });
  it("My requests: leave requests and days off together, newest first", () => {
    const l = { id: "l", createdAt: "2026-12-19T00:00:00Z" } as never;
    const d = { id: "d", createdAt: "2026-12-20T00:00:00Z" } as never;
    expect(requestsAndDaysOff([l], [d]).map((x) => x.r.id)).toEqual(["d", "l"]);
  });
});

describe("Leave screen: days off OPD", () => {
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

  it("a stretch starting tomorrow needs a reason, says the admin decides, and is sent with ask", async () => {
    await render(withToast(<LeaveScreen />));
    await fireEvent.press(await screen.findByTestId("leave-days-off", {}, { timeout: 8000 }));
    const t = todayIST();
    await fireEvent.press(await screen.findByTestId(`days-sheet-grid-${addDays(t, 1)}`));
    await fireEvent.press(screen.getByTestId(`days-sheet-grid-${addDays(t, 2)}`));
    expect(screen.getByTestId("days-sheet-soon")).toBeTruthy();
    const post = jest.spyOn(api, "post");
    await fireEvent.press(screen.getByTestId("days-sheet-save"));
    await wf(() => expect(screen.getByText("Write the reason, so the admin can decide.")).toBeTruthy());
    expect(post).not.toHaveBeenCalledWith("/clinic/opd/away-ranges", expect.anything());
    await fireEvent.changeText(screen.getByTestId("days-sheet-reason"), "Fever since last night");
    await fireEvent.press(screen.getByTestId("days-sheet-save"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/opd/away-ranges", { from: addDays(t, 1), to: addDays(t, 2), reason: "Fever since last night", ask: true }));
    await wf(() => expect(screen.getByText("Sent. The admin reads your reason and decides.")).toBeTruthy());
    // It shows in My requests, waiting, with Take back.
    await wf(() => expect(screen.getAllByText("Days off OPD").length).toBeGreaterThan(1));
    expect(screen.getByText("Fever since last night")).toBeTruthy();
    const back = await screen.findByTestId(/^days-.+-take-back$/);
    const del = jest.spyOn(api, "del");
    await fireEvent.press(back);
    await wf(() => expect(del).toHaveBeenCalledWith(expect.stringMatching(/^\/clinic\/opd\/away-ranges\//)));
  });

  it("an older server (no daysOff) shows no days off button", async () => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
      const out = (await (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest)) as Record<string, unknown>;
      if (path === "/clinic/leave") {
        const { daysOff: _d, ...rest2 } = out;
        return rest2;
      }
      return out;
    }) as typeof api.get);
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByText("Leaves left")).toBeTruthy());
    expect(screen.queryByTestId("leave-days-off")).toBeNull();
  });
});

describe("admin leave queue: beyond allowance, full reason, bulk with Undo, days off in the same list", () => {
  beforeAll(async () => {
    await session.boot();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => {
    mock.reset();
    cohortStore.set({ id: null });
  });
  afterEach(() => jest.restoreAllMocks());

  it("words for a bulk, and rows sorted waiting first oldest first", () => {
    expect(bulkWords("approve", { done: [1, 2], failed: [] })).toBe("Approved: 2 requests.");
    expect(bulkWords("undo", { done: [1], failed: [{ message: "This request is already waiting." }] })).toBe("Back to waiting: 1 request. 1 not changed. This request is already waiting.");
    const rows = queueRows({ leaves: [{ id: "b", status: "pending", createdAt: "2026-12-20T02:00:00Z" } as never], daysOff: [{ id: "a", status: "pending", createdAt: "2026-12-20T01:00:00Z" } as never] });
    expect(rows.map((x) => x.id)).toEqual(["a", "b"]);
  });

  it("ticks waiting requests and approves them together; Undo sends them back to waiting", async () => {
    await render(withToast(<AdminLeavesScreen />));
    await wf(() => expect(screen.getByTestId("aleave-lv4")).toBeTruthy());
    expect(within(screen.getByTestId("aleave-lv4")).getByText("Beyond allowance")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("aleave-lv1-pick-check"));
    await fireEvent.press(screen.getByTestId("aleave-lv4-pick-check"));
    const post = jest.spyOn(api, "post");
    await fireEvent.press(await screen.findByTestId("aleave-bar-approve"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/leave/bulk", { ids: ["lv1", "lv4"], decision: "approve" }));
    await wf(() => expect(clinicMock.state().leaves.find((l) => l.id === "lv4")?.status).toBe("approved"));
    await wf(() => expect(screen.getByText("Approved: 2 requests.")).toBeTruthy());
    await fireEvent.press(screen.getByText("Undo"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/leave/bulk", { ids: ["lv1", "lv4"], decision: "undo" }));
    await wf(() => expect(clinicMock.state().leaves.find((l) => l.id === "lv4")?.status).toBe("pending"));
  });

  it("days off OPD show in the queue with the whole reason (Read all) and Approve sends the stretch's status", async () => {
    const long = "My grandmother is in hospital in Jaipur and I have to stay with her. ".repeat(5).trim();
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
      const out = (await (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest)) as Record<string, unknown>;
      if (path === "/clinic/admin/leave") return { ...out, daysOff: [{ id: "g1", userId: "u12", cohortId: "c2", name: "Kabir Mehta", roll: "R12", from: "2027-01-04", to: "2027-01-08", days: 5, status: "pending", reason: long, byAdmin: false, createdAt: "2026-12-20T01:00:00Z" }] };
      return out;
    }) as typeof api.get);
    const patch = jest.spyOn(api, "patch").mockResolvedValue({ range: { id: "g1", userId: "u12", from: "2027-01-04", to: "2027-01-08", days: 5, status: "approved", reason: long, byAdmin: false, createdAt: "2026-12-20T01:00:00Z" } } as never);
    await render(withToast(<AdminLeavesScreen />));
    await wf(() => expect(screen.getByTestId("adays-g1")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("adays-g1-reason-more"));
    await wf(() => expect(screen.getByText("Show less")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("adays-g1-approve"));
    await wf(() => expect(patch).toHaveBeenCalledWith("/clinic/admin/opd/away-ranges/g1", { cohortId: "c2", status: "approved" }));
  });
});
