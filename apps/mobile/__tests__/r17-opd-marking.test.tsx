import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { NotDoingOpd } from "@/clinic/admin/not-doing-opd";
import { beforeStart, everyoneLabel, cameLine, OpdSessionBody } from "@/clinic/admin/opd-session";
import { untrackedNow } from "@/clinic/admin/today";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import type { AdminSession, ClinicToday, RosterRow } from "@/clinic/contract";
import { offerScan, scanOpen } from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import { boardCalls } from "@/clinic/plan-api";
import { ruleLine } from "@/clinic/rounds";
import * as S from "@/clinic/safe";
import { TodayBlockView } from "@/clinic/today";
import { ToastHost, toast } from "@/ds/toast";
import { render } from "./utils";

/**
 * Owner, 23 Dec 2026: OPD attendance is marked by the admin only. Students are
 * never offered Scan for it; the admin sees the list at once, with Present,
 * Absent, Everyone came and Undo. Students not doing OPD are one quiet group.
 */
const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  clinicMock.reset();
  cohortStore.set({ id: null });
  params.mockReturnValue({});
  toast.hide();
});

const mine = (kind: string, state: string, over: object = {}) => ({ id: kind, kind, status: "scheduled", start: "11:00", end: "14:00", mine: { state, outAt: null }, ...over }) as never;

describe("when a student is offered Scan", () => {
  it("hidden only when every session today is known to be OPD", () => {
    expect(offerScan({ sessions: [mine("opd_evening", "in")] })).toBe(false);
    expect(offerScan({ sessions: [mine("opd_morning", "open"), mine("class", "upcoming")] })).toBe(true);
    expect(offerScan({ sessions: [mine("class", "leave")] })).toBe(true);
    expect(offerScan({ sessions: [mine("opd_morning", "open")], scan: true })).toBe(true); // a class of another cohort
    expect(offerScan({ sessions: [], scan: false })).toBe(false);
    expect(offerScan(undefined)).toBe(true); // not known yet
  });

  it("an optional class that is open (no state of their own) and a class on leave take a scan; OPD never does", () => {
    const optional = S.today({ sessions: [{ id: "a", kind: "class", status: "scheduled", start: "11:00", end: "14:00", compulsory: false, open: true, my: { status: "not_required" } }] }).sessions[0]!;
    expect(optional.mine).toBeNull();
    expect(scanOpen(optional)).toBe(true);
    expect(scanOpen({ ...optional, open: false })).toBe(false);
    expect(scanOpen(mine("class", "leave", { open: true }))).toBe(true);
    expect(scanOpen(mine("class", "done", { open: true, mine: { state: "done", outAt: "x" } }))).toBe(false);
    expect(scanOpen(mine("opd_morning", "open", { open: true }))).toBe(false);
  });

  it("an OPD day alone shows no Scan button on Today", async () => {
    const day = { date: "2026-12-28", opd: { batch: "morning", start: "11:00", end: "14:00" }, sessions: [mine("opd_morning", "open", { date: "2026-12-28", title: "OPD Morning" })], note: null, logsDue: 0 } as unknown as ClinicToday;
    await render(<TodayBlockView d={day} />);
    expect(screen.getByTestId("today-opd")).toBeTruthy();
    expect(screen.queryByTestId("today-scan")).toBeNull();
  });
});

describe("the admin marks OPD", () => {
  const opd = () => clinicMock.todaySessions().find((x) => x.kind === "opd_evening")!;

  it("never asks to start it", () => {
    const s = { ...opd(), status: "scheduled", start: "10:00", end: "13:00", date: "2026-12-14", tracking: { ready: true, state: "not_started", startedAt: null } } as unknown as AdminSession;
    expect(untrackedNow(s, "2026-12-14", 10 * 60 + 30)).toBe(false);
    expect(untrackedNow({ ...s, kind: "class" } as AdminSession, "2026-12-14", 10 * 60 + 30)).toBe(true);
  });

  /** The session as the server sends it: who sent cases, who did not. */
  const detail = (over: object[] = []) =>
    S.sessionDetail({
      session: { id: "s1", kind: "opd_evening", status: "scheduled", date: "2026-12-14", start: "17:00", end: "20:00", title: "OPD Evening" },
      canApprove: true,
      rows: [
        { userId: "u1", name: "Asha", status: "upcoming", visit: { state: "waiting", cases: 2, paperId: "p1", files: [] } },
        { userId: "u2", name: "Dev", status: "upcoming", visit: { state: "waiting", cases: 1, paperId: "p2", files: [] } },
        { userId: "u3", name: "Mira", status: "upcoming", visit: { state: "to_send", cases: null, paperId: null, files: [] } },
        { userId: "u4", name: "Zoya", status: "present", inAt: "2026-12-14T11:30:00Z", outAt: "2026-12-14T14:30:00Z", visit: { state: "accepted", cases: 2, paperId: "p4", files: [] } },
        ...over,
      ],
    });
  const show = (d = detail()) =>
    render(
      <>
        <OpdSessionBody d={d} />
        <ToastHost />
      </>,
    );
  const tap = async (id: string) => act(async () => void fireEvent.press(await screen.findByTestId(id, {}, { timeout: 8000 })));

  it("one page: says where each one stands, Approve all approves the ones who sent", async () => {
    const decide = jest.spyOn(adminClinicCalls, "decideVisit").mockResolvedValue({ state: "accepted", message: "Accepted. 2 cases counted. Marked present." });
    await show();
    expect(String(screen.getByTestId("opd-came").props.children)).toBe("1 of 4 present. 2 to approve. 1 not sent yet.");
    // By hand is out of sight while the page is about approving.
    expect(screen.queryByTestId("opd-everyone")).toBeNull();
    await tap("opd-approve-all");
    await wf(() => expect(decide.mock.calls).toEqual([["p1", { decision: "accept", cases: 2 }], ["p2", { decision: "accept", cases: 1 }]]));
    await wf(() => expect(screen.getByTestId("toast-action")).toBeTruthy());
    decide.mockClear();
    await tap("opd-u1-approve");
    await wf(() => expect(decide).toHaveBeenCalledWith("p1", { decision: "accept", cases: 2 }));
    decide.mockRestore();
  });

  it("a student marked Absent who sent cases is approved only after a question; Absent on an approved one asks about the cases", async () => {
    const decide = jest.spyOn(adminClinicCalls, "decideVisit").mockResolvedValue({ state: "accepted", message: "Saved." });
    const bulk = jest.spyOn(adminClinicCalls, "bulk");
    await show(detail([{ userId: "u5", name: "Ravi", status: "absent", markedAbsent: true, visit: { state: "waiting", cases: 3, paperId: "p5", files: [] } }]));
    await tap("opd-u5-approve");
    expect(decide).not.toHaveBeenCalled();
    await tap("confirm-go");
    await wf(() => expect(decide).toHaveBeenLastCalledWith("p5", { decision: "accept", cases: 3, present: true }));
    await tap("opd-u4-more");
    await tap("opd-u4-menu-absent");
    await tap("opd-cut-both");
    await wf(() => expect(decide).toHaveBeenLastCalledWith("p4", { decision: "absent" }));
    expect(bulk).not.toHaveBeenCalled();
    decide.mockRestore();
    bulk.mockRestore();
  });

  it("the day after, a student who sent nothing has the two buttons by hand", async () => {
    const bulk = jest.spyOn(adminClinicCalls, "bulk").mockResolvedValue({ changed: 1, skipped: 0, undoId: "x", onLeave: [] } as never);
    await show();
    await tap("opd-u3-present");
    await wf(() => expect(bulk).toHaveBeenCalledWith("s1", { userIds: ["u3"], action: "present" }));
    expect(screen.queryByTestId("opd-u1-present")).toBeNull();
    bulk.mockRestore();
  });

  it("the real screen: Everyone came is under the three dots", async () => {
    params.mockReturnValue({ id: opd().id });
    await render(
      <>
        <AdminSessionScreen />
        <ToastHost />
      </>,
    );
    await wf(() => expect(screen.getByTestId("opd-session")).toBeTruthy());
    expect(screen.queryByTestId("tracking-panel")).toBeNull();
    expect(screen.queryByTestId("session-code")).toBeNull();
    expect(screen.getAllByTestId(/^opd-row-/).length).toBeGreaterThan(0);
    await tap("opd-more");
    await tap("opd-everyone");
    // Before its start time (the clock decides which) it asks once.
    await act(async () => new Promise((r) => setTimeout(r, 800)));
    if (screen.queryByTestId("confirm-go")) await tap("confirm-go");
    await wf(() => expect(String(screen.getByTestId("opd-came").props.children)).not.toMatch(/not sent/));
  });

  it("names the session on the button, and knows when it has not started", () => {
    expect(everyoneLabel("opd_evening")).toBe("Everyone came, evening");
    const s = { date: "2026-12-14", start: "17:00" };
    expect(beforeStart(s, Date.parse("2026-12-14T16:59:00+05:30"))).toBe(true);
    expect(beforeStart(s, Date.parse("2026-12-14T17:00:00+05:30"))).toBe(false);
  });

  it("counts who came, who is not marked, and leaves approved leave out", () => {
    const r = (over: Partial<RosterRow>) => ({ studentId: "x", name: "X", state: "missing", inAt: null, outAt: null, ...over }) as RosterRow;
    expect(cameLine([r({ inAt: "a" }), r({ markedAbsent: true }), r({}), r({ state: "leave" })])).toBe("1 of 3 present. 1 not marked.");
  });
});

describe("students not doing OPD", () => {
  it("reads who they are from the server", () => {
    expect(S.trackers({ rows: [{ userId: "a", opd: false, cases: { total: 0 } }, { userId: "b" }] }).items.map((x) => x.opd)).toEqual([false, undefined]);
  });

  it("one folded group with Add to OPD", async () => {
    const setList = jest.spyOn(boardCalls, "setList").mockResolvedValue({ changed: 1 } as never);
    await render(<NotDoingOpd cohortId="c2" people={[{ userId: "u9", name: "Dev" }]} />);
    expect(screen.queryByText("Dev")).toBeNull();
    await fireEvent.press(screen.getByTestId("not-doing-opd-open"));
    await act(async () => {
      fireEvent.press(screen.getByTestId("not-doing-u9-add"));
    });
    await wf(() => expect(setList).toHaveBeenCalledWith({ cohortId: "c2", onList: true, userIds: ["u9"] }));
    setList.mockRestore();
  });
});

it("says how the sessions came out", () => {
  expect(ruleLine({ oneTeam: true, sessions: 3, mixed: 0, sizes: { morning: { 3: 2 }, evening: { 2: 1 } } })).toEqual({ text: "Teams: one team in every session.", sub: "3 students on 2 sessions, 2 students on 1 session." });
  expect(ruleLine(undefined)).toBeNull();
});
