import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen } from "@/clinic/admin/session";
import { NotDoingOpd } from "@/clinic/admin/not-doing-opd";
import { beforeStart, everyoneLabel, cameLine } from "@/clinic/admin/opd-session";
import { untrackedNow } from "@/clinic/admin/today";
import { cohortStore } from "@/clinic/api";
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

  it("list at once, Everyone came, then Absent for one, then Undo", async () => {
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
    const rows = screen.getAllByTestId(/^opd-row-/);
    expect(rows.length).toBeGreaterThan(0);
    await act(async () => {
      fireEvent.press(screen.getByTestId("opd-everyone"));
    });
    // Before its start time (the clock decides which) it asks once.
    if (screen.queryByTestId("confirm-go")) await act(async () => void fireEvent.press(screen.getByTestId("confirm-go")));
    await wf(() => expect(String(screen.getByTestId("opd-came").props.children)).not.toMatch(/not marked/));
    const all = String(screen.getByTestId("opd-came").props.children);
    const absent = screen.getAllByTestId(/^opd-.+-absent$/)[0]!;
    await act(async () => {
      fireEvent.press(absent);
    });
    if (screen.queryByTestId("confirm-go")) await act(async () => void fireEvent.press(screen.getByTestId("confirm-go")));
    await wf(() => expect(String(screen.getByTestId("opd-came").props.children)).not.toBe(all));
    await wf(() => expect(screen.getByTestId("toast-action")).toBeTruthy());
    await act(async () => {
      fireEvent.press(screen.getByTestId("toast-action"));
    });
    await wf(() => expect(String(screen.getByTestId("opd-came").props.children)).toBe(all));
  });

  it("names the session on the button, and knows when it has not started", () => {
    expect(everyoneLabel("opd_evening")).toBe("Everyone came, evening");
    const s = { date: "2026-12-14", start: "17:00" };
    expect(beforeStart(s, Date.parse("2026-12-14T16:59:00+05:30"))).toBe(true);
    expect(beforeStart(s, Date.parse("2026-12-14T17:00:00+05:30"))).toBe(false);
  });

  it("counts who came, who is not marked, and leaves approved leave out", () => {
    const r = (over: Partial<RosterRow>) => ({ studentId: "x", name: "X", state: "missing", inAt: null, outAt: null, ...over }) as RosterRow;
    expect(cameLine([r({ inAt: "a" }), r({ markedAbsent: true }), r({}), r({ state: "leave" })])).toBe("1 of 3 came. 1 not marked.");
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
