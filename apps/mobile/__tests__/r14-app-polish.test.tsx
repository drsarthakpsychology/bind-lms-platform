import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { ClinicDaySkeleton, ClinicListSkeleton, ClinicRequestsSkeleton, ClinicSectionsSkeleton, ClinicSessionSkeleton } from "@/clinic/admin/kit";
import { AdminAllowancesScreen } from "@/clinic/admin/allowances";
import { AdminTrackersScreen } from "@/clinic/admin/trackers";
import { clinicCalls, clinicQo, cohortStore, useClinicToday } from "@/clinic/api";
import { LeaveScreen } from "@/clinic/screens/leave";
import { ScanScreen } from "@/clinic/screens/scan";
import { clinicMock } from "@/clinic/mock";
import { TodaySkeleton } from "@/clinic/today";
import { HomeScreen, HomeSkeleton } from "@/screens/home/home";
import { NotificationPrefsSkeleton } from "@/screens/notifications/prefs";
import { render } from "./utils";

// Counts how often Home draws its body: HomeView renders the clinic block once per render of its own.
let todayBlockRenders = 0;
jest.mock("@/clinic/today", () => {
  const actual = jest.requireActual("@/clinic/today");
  return {
    ...actual,
    TodayBlock: () => {
      todayBlockRenders += 1;
      return null;
    },
  };
});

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
beforeEach(() => {
  mock.reset();
  cohortStore.set({ id: null });
});

/** Waits until no query is fetching. */
async function settle(client: QueryClient) {
  await wf(() => expect(client.isFetching()).toBe(0));
}

describe("speed: renders caused by unstable results", () => {
  beforeEach(() => signInAs("ananya@example.com"));

  it("today's clinic hook re-renders a caller only when what it reads changes (the old copy re-rendered on every fetch)", async () => {
    let client: QueryClient | null = null;
    const counts = { now: 0, old: 0 };
    function Now() {
      client = useQueryClient();
      const d = useClinicToday().data;
      counts.now += 1;
      return d ? null : null;
    }
    /** The old shape, kept here to measure against: a copy of the whole result. */
    function Old() {
      const q = useQuery(clinicQo.today());
      const copy = { ...q, data: q.data };
      counts.old += 1;
      return copy.data ? null : null;
    }
    // A real network takes a moment: the fetch starts, then ends, in two separate updates.
    const real = api.get.bind(api);
    const slow = jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) => new Promise((res) => setTimeout(() => res(real(path, o as never)), 40))) as never);
    await render(
      <>
        <Now />
        <Old />
      </>,
    );
    await wf(() => expect(client).not.toBeNull());
    await settle(client!);
    const before = { ...counts };
    // A background refresh that brings back the same answer (focus, pull, a mark elsewhere).
    await act(async () => {
      await client!.invalidateQueries({ queryKey: ["clinic"] });
    });
    await settle(client!);
    const extra = { now: counts.now - before.now, old: counts.old - before.old };
    // Measured: the copy draws again for the fetch starting and ending; the select draws nothing.
    slow.mockRestore();
    expect(extra.now).toBe(0);
    expect(extra.old).toBeGreaterThanOrEqual(2);
  });

  it("Home's body does not draw again when only the refresh state changes", async () => {
    let client: QueryClient | null = null;
    function Grab() {
      client = useQueryClient();
      return null;
    }
    todayBlockRenders = 0;
    const real = api.get.bind(api);
    const slow = jest.spyOn(api, "get").mockImplementation(((path: string, o?: unknown) => new Promise((res) => setTimeout(() => res(real(path, o as never)), 40))) as never);
    // The screen itself does draw again (its refresh state changes): counted with React's Profiler.
    const commits: { phase: string; ms: number }[] = [];
    await render(
      <>
        <Grab />
        <React.Profiler id="home" onRender={(_id, phase, ms) => commits.push({ phase, ms })}>
          <HomeScreen />
        </React.Profiler>
      </>,
    );
    await wf(() => expect(screen.getByTestId("home-continue")).toBeTruthy());
    await settle(client!);
    const before = todayBlockRenders;
    const firstMs = commits.find((x) => x.phase === "mount")?.ms ?? 0;
    const updatesBefore = commits.length;
    await act(async () => {
      await client!.refetchQueries({ queryKey: ["home"] });
    });
    await settle(client!);
    slow.mockRestore();
    const refreshMs = commits.slice(updatesBefore).reduce((n, x) => n + x.ms, 0);
    // For the round report: first draw of Home against a whole quiet refresh (jest, mock data).
    console.info(`r14 Home render cost: first draw ${firstMs.toFixed(1)}ms, quiet refresh ${refreshMs.toFixed(1)}ms over ${commits.length - updatesBefore} commits`);
    expect(commits.length - updatesBefore).toBeGreaterThan(0);
    // Same data back (structural sharing keeps it the same object), so HomeView is skipped.
    expect(todayBlockRenders - before).toBe(0);
  });
});

describe("clinic polish", () => {
  beforeEach(() => signInAs("ananya@example.com"));

  it("a code check that runs past a second shows the calm wait above the button", async () => {
    let release: (() => void) | null = null;
    const spy = jest.spyOn(clinicCalls, "identify").mockImplementation(() => new Promise((_res, rej) => (release = () => rej(new Error("stop")))));
    await render(<ScanScreen />);
    await wf(() => expect(screen.getByTestId("scan-code")).toBeTruthy());
    const c = clinicMock.todaySessions().find((x) => x.kind === "class")!;
    await fireEvent.changeText(screen.getByTestId("scan-code"), clinicMock.codeFor(c.id).toLowerCase());
    await fireEvent.press(screen.getByTestId("scan-send"));
    expect(screen.queryByTestId("scan-checking")).toBeNull();
    await waitFor(() => expect(screen.getByTestId("scan-checking")).toBeTruthy(), { timeout: 3000 });
    expect(screen.getByTestId("scan-checking-line").props.children).toBe("Checking the code");
    await act(async () => {
      release?.();
    });
    spy.mockRestore();
  });

  it("a sent leave request lands in My requests (the new row drops in; Reduce Motion in tests draws it in place)", async () => {
    await render(<LeaveScreen />);
    await wf(() => expect(screen.getByText("Leaves left")).toBeTruthy());
    const rowsBefore = screen.queryAllByTestId(/^req-[^-]+$/).length;
    await fireEvent.press(screen.getByTestId("leave-ask"));
    await wf(() => expect(screen.getAllByTestId(/^leave-pick-/).length).toBeGreaterThan(0));
    await fireEvent.press(screen.getAllByTestId(/^leave-pick-/)[0]!);
    await fireEvent.changeText(screen.getByTestId("leave-reason"), "Family function");
    await act(async () => {
      fireEvent.press(screen.getByTestId("leave-send"));
    });
    await wf(() => expect(screen.queryAllByTestId(/^req-[^-]+$/).length).toBe(rowsBefore + 1));
  });
});

describe("real-shape skeletons, round 14", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const shown = async (ui: React.ReactElement, id: string) => {
    await render(ui);
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.getByTestId(id)).toBeTruthy();
    expect(screen.getByTestId(id).props.accessibilityRole).toBe("progressbar");
  };

  it("Home: keep going, quick, after that, today", () => shown(<HomeSkeleton />, "home-skeleton"));
  it("Home's Your day while it loads", () => shown(<TodaySkeleton />, "today-skeleton"));
  it("notification choices: four groups of switch rows", () => shown(<NotificationPrefsSkeleton />, "prefs-skeleton"));
  it("admin clinic day", () => shown(<ClinicDaySkeleton />, "clinic-day-skeleton"));
  it("admin session", () => shown(<ClinicSessionSkeleton />, "clinic-session-skeleton"));
  it("admin lists", () => shown(<ClinicListSkeleton search figures={4} chips />, "clinic-list-skeleton"));
  it("admin requests", () => shown(<ClinicRequestsSkeleton />, "clinic-requests-skeleton"));
  it("admin grouped screens", () => shown(<ClinicSectionsSkeleton button />, "clinic-sections-skeleton"));
});

describe("long admin clinic lists go to the screen's virtual list", () => {
  beforeEach(() => signInAs("admin@example.com"));

  /** In list mode the screen's children sit in the list's header (the layer) and the rows follow it, outside the layer. */
  const outsideLayer = (id: string) => !!screen.getByTestId(id) && within(screen.getByTestId("layer")).queryByTestId(id) === null;

  it("Allowances: rows come through the list, the action bar stays below them", async () => {
    await render(<AdminAllowancesScreen />);
    await wf(() => expect(screen.getByTestId("allow-u-student")).toBeTruthy());
    expect(outsideLayer("allow-u-student")).toBe(true);
    expect(within(screen.getByTestId("layer")).getByTestId("allow-search")).toBeTruthy();
  });

  it("Trackers: rows come through the list", async () => {
    await render(<AdminTrackersScreen />);
    await wf(() => expect(screen.getByTestId("trk-u-student")).toBeTruthy());
    expect(outsideLayer("trk-u-student")).toBe(true);
  });
});
