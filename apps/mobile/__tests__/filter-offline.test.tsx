/**
 * No internet, and a list that was never loaded: every screen with a filter says it opens when the
 * internet is back. Never a grey shape for ever, never "nothing here", never the rows of the choice before.
 */
import { onlineManager, QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { AdminCertificatesScreen } from "@/admin/screens/certificates";
import { AdminFormScreen } from "@/admin/screens/forms";
import { AdminIssueScreen } from "@/admin/screens/issue";
import { AdminLabScreen } from "@/admin/screens/lab";
import { AdminLeaderboardScreen } from "@/admin/screens/leaderboard";
import { AdminPeopleScreen } from "@/admin/screens/people";
import { AdminSearchScreen } from "@/admin/screens/search";
import { AdminStudentsScreen } from "@/admin/screens/students";
import { useCertDrawing } from "@/admin/api";
import type { StudioIssueInput } from "@/admin/extra";
import { ApiFailure } from "@/api/errors";
import * as online from "@/api/online";
import { api, session } from "@/auth";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { AdminOnlineScreen } from "@/clinic/admin/online";
import { AdminOpdPapersScreen } from "@/clinic/admin/papers";
import { SessionCalendar } from "@/clinic/admin/session-calendar";
import { AdminRequestsScreen } from "@/clinic/admin/requests";
import { AdminSessionsScreen } from "@/clinic/admin/sessions";
import { AdminTeamUpdatesScreen } from "@/clinic/admin/team-updates";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { clinicKeys, clinicQo, cohortStore } from "@/clinic/api";
import { todayIST } from "@/clinic/logic";
import { AvailabilityScreen } from "@/clinic/screens/availability";
import { OpdScreen } from "@/clinic/screens/opd";
import { ScheduleScreen } from "@/clinic/screens/schedule";
import { Loads } from "@/library/kit";
import { LoadSwap } from "@/motion";
import { Fetched } from "@/screens/learn/parts";
import { Load } from "@/screens/me/parts";
import { Loaded } from "@/ds";
import { PlainLoaded } from "@/admin/ui";
import { pickFilter, render } from "./utils";

jest.setTimeout(30_000);
const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
const goOffline = () => jest.spyOn(onlineManager, "isOnline").mockReturnValue(false);
/** The phone's own switch, for the tests where the internet comes back. */
const internet = (on: boolean) => act(async () => onlineManager.setOnline(on));
const saysOffline = () => wf(() => expect(screen.getAllByTestId("waiting-online").length).toBeGreaterThan(0));
const some = (id: RegExp) => wf(() => expect(screen.queryAllByTestId(id).length).toBeGreaterThan(0));
const none = (id: RegExp) => expect(screen.queryAllByTestId(id)).toHaveLength(0);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => params.mockReturnValue({}));
afterEach(async () => {
  jest.restoreAllMocks();
  await internet(true);
  await act(async () => cohortStore.set({ id: null }));
});

describe("first opened without internet", () => {
  const screens: [string, () => React.ReactElement, Record<string, string>][] = [
    ["Students", () => <AdminStudentsScreen />, {}],
    ["Enquiries", () => <AdminPeopleScreen />, {}],
    ["Certificates", () => <AdminCertificatesScreen />, {}],
    ["A form", () => <AdminFormScreen />, { id: "f1" }],
    ["Lab work", () => <AdminLabScreen />, {}],
    ["Leaderboard", () => <AdminLeaderboardScreen />, {}],
    ["Team updates", () => <AdminTeamUpdatesScreen />, {}],
    ["Attendance by session", () => <AdminSessionsScreen />, {}],
    ["Clinic", () => <AdminClinicScreen />, {}],
    ["OPD board", () => <AdminOpdBoardScreen />, {}],
    ["Offline papers", () => <AdminOpdPapersScreen />, { show: "waiting" }],
    ["Mark online", () => <AdminOnlineScreen />, {}],
    ["Schedule", () => <ScheduleScreen />, {}],
  ];
  it.each(screens)("%s says it opens when the internet is back", async (_name, ui, p) => {
    params.mockReturnValue(p);
    goOffline();
    await render(ui());
    await saysOffline();
    expect(screen.queryByTestId("hold-place")).toBeNull();
  });

  it("Search says so too, not Nothing found", async () => {
    goOffline();
    await render(<AdminSearchScreen />);
    await fireEvent.changeText(screen.getByTestId("admin-search-input"), "asha");
    await saysOffline();
    expect(screen.queryByTestId("admin-search-empty")).toBeNull();
  });
});

describe("another choice without internet", () => {
  it("Enquiries, a form, Lab work and certificates: the filter stays, the rows go, the offline line shows", async () => {
    const cases: [React.ReactElement, RegExp, string, string, Record<string, string>][] = [
      [<AdminPeopleScreen key="p" />, /^person-/, "people-filter", "people-view-joined", {}],
      [<AdminFormScreen key="f" />, /^resp-/, "form-filter", "form-show-no", { id: "f1" }],
      [<AdminLabScreen key="l" />, /^lab-row-/, "lab-work-filter", "lab-cohort-none", {}],
      [<AdminCertificatesScreen key="c" />, /^cert-VIBHA/, "certs-filter", "certs-show-badge", {}],
    ];
    for (const [ui, rows, button, choice, p] of cases) {
      params.mockReturnValue(p);
      const r = await render(ui);
      await some(rows);
      const off = goOffline();
      await pickFilter(button, choice);
      await saysOffline();
      none(rows);
      expect(screen.getByTestId(`${button}-line`)).toBeTruthy();
      off.mockRestore();
      await r.unmount();
    }
  });

  it("Clinic: another batch is marked, and its day opens by itself once the internet is back", async () => {
    await render(<AdminClinicScreen />);
    const other = await screen.findByTestId("clinic-cohort-c1", {}, { timeout: 8000 });
    await internet(false);
    await fireEvent.press(other);
    await saysOffline();
    none(/^a-s-/);
    expect(screen.getByTestId("clinic-cohort-c1").props.accessibilityState).toMatchObject({ selected: true });
    await internet(true);
    await wf(() => expect(screen.getByTestId("clinic-quick")).toBeTruthy());
  });

  it("the OPD board: another batch says so, and shows nobody from the batch before", async () => {
    await render(<AdminOpdBoardScreen />);
    await some(/^board-row-/);
    goOffline();
    await act(async () => cohortStore.set({ id: "another" }));
    await saysOffline();
    none(/^board-row-/);
    expect(screen.getByTestId("board-find-search")).toBeTruthy();
  });

  it.each([
    ["the kit", Loaded],
    ["admin", PlainLoaded],
    ["Learn", Fetched],
    ["Me", Load],
    ["look-up pages", Loads],
  ] as const)("Try now checks the connection at once: %s", async (_name, Part) => {
    const check = jest.spyOn(online, "tryNow");
    const Wait = Part as typeof Loaded;
    function Probe() {
      const q = useQuery({ queryKey: ["never"], queryFn: async () => "x" });
      return <Wait q={q}>{() => <View />}</Wait>;
    }
    goOffline();
    await render(<Probe />);
    await saysOffline();
    await fireEvent.press(screen.getByText("Try now"));
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("Requests: another batch is marked at once and its buttons stay; the old requests go", async () => {
    await render(<AdminRequestsScreen />);
    const pills = () => screen.getAllByTestId(/^req-cohort-/);
    await some(/^req-cohort-/);
    const n = pills().length;
    const other = pills().find((x) => !x.props.accessibilityState.selected)!;
    const id = other.props.testID as string;
    await internet(false);
    await fireEvent.press(other);
    await saysOffline();
    expect(pills()).toHaveLength(n);
    expect(screen.getByTestId(id).props.accessibilityState).toMatchObject({ selected: true });
    none(/^req-(leave|opd|online)/);
    await internet(true);
    await some(/^req-online/);
    expect(pills()).toHaveLength(n);
  });

  it.each(["month", "week"] as const)("the calendar in %s view: the offline line, never No sessions", async (view) => {
    const today = todayIST();
    goOffline();
    await render(<SessionCalendar date={today} today={today} days={[]} onPick={jest.fn()} />);
    if (view === "week") await fireEvent.press(screen.getByTestId("cal-view-week"));
    await saysOffline();
    expect(screen.queryByText("No sessions")).toBeNull();
    expect(screen.getByTestId(`cal-${today}`).props.accessibilityLabel).not.toMatch(/no sessions/);
    // The way to other months and days still works.
    expect(screen.getByTestId("cal-next")).toBeTruthy();
  });

  it("the calendar that failed says so with Try again, never No sessions", async () => {
    jest.spyOn(api, "get").mockRejectedValue(new ApiFailure("server_error", "The server is busy.", 500));
    await render(<SessionCalendar date={todayIST()} today={todayIST()} days={[]} onPick={jest.fn()} />);
    await fireEvent.press(screen.getByTestId("cal-view-week"));
    await wf(() => expect(screen.getByTestId("load-error")).toBeTruthy());
    expect(screen.queryByText("No sessions")).toBeNull();
  });

  it("Mark online, new dates: the date fields and the picked students stay, the offline line stands for the classes", async () => {
    await render(<AdminOnlineScreen />);
    await some(/^os-/);
    await fireEvent.press(screen.getByTestId("online-students-all"));
    await fireEvent.press(screen.getByTestId("online-next"));
    goOffline();
    await fireEvent.press(screen.getByTestId("online-to"));
    await fireEvent.press(await screen.findByTestId("date-today"));
    await saysOffline();
    none(/^oc-/);
    expect(screen.getByTestId("online-from")).toBeTruthy();
    expect(screen.getByText(/students? picked$/)).toBeTruthy();
    expect(screen.queryByText(/No in-person classes/)).toBeNull();
  });

  it("Mark online, another batch: its button stays usable, nobody from the batch before", async () => {
    await render(<AdminOnlineScreen />);
    await some(/^os-/);
    goOffline();
    const other = screen.getAllByTestId(/^online-cohort-/).find((x) => !x.props.accessibilityState.selected)!;
    await fireEvent.press(other);
    await saysOffline();
    none(/^os-/);
    expect(screen.getAllByTestId(/^online-cohort-/).length).toBeGreaterThan(1);
  });
});

describe("a certificate for a whole batch", () => {
  const open = async () => {
    await render(<AdminIssueScreen />);
    await fireEvent.press(screen.getByTestId("kind-completion"));
    await fireEvent.press(screen.getByTestId("issue-next"));
    await fireEvent.press(await screen.findByText("A whole batch"));
    await some(/^issue-cohort-/);
    return screen.getAllByTestId(/^issue-cohort-/);
  };
  it("without internet: says so, and keeps nobody from the batch before", async () => {
    const rows = await open();
    expect(rows.length).toBeGreaterThan(1);
    await fireEvent.press(rows[0]!);
    await wf(() => expect(screen.getByText(/certificates? to issue$/)).toBeTruthy());
    await internet(false);
    await fireEvent.press(rows[1]!);
    await saysOffline();
    expect(screen.queryByText(/to issue$/)).toBeNull();
    expect(screen.queryByText("Nobody picked yet")).toBeNull();
    expect(screen.queryByText("Loading the students of this batch")).toBeNull();
    await internet(true);
    await wf(() => expect(screen.getByText(/certificates? to issue$/)).toBeTruthy());
  });
  it("a failure says so, and Try again loads them", async () => {
    const rows = await open();
    const bad = jest.spyOn(api, "get").mockRejectedValue(new ApiFailure("server_error", "The server is busy.", 500));
    await fireEvent.press(rows[0]!);
    await wf(() => expect(screen.getByText("Could not load the students of this batch")).toBeTruthy());
    expect(screen.queryByText("Nobody picked yet")).toBeNull();
    bad.mockRestore();
    await fireEvent.press(screen.getByText("Try again"));
    await wf(() => expect(screen.getByText(/certificates? to issue$/)).toBeTruthy());
  });
  it("the picture: a new wording keeps the last one, another person never does, even in the same place", async () => {
    jest.spyOn(api, "post").mockResolvedValueOnce({ width: 842, height: 595, ops: [], problems: [] } as never).mockReturnValue(new Promise(() => undefined) as never);
    let seen: unknown;
    const body = (userId: string, title: string) => ({ title, recipients: [{ userId, name: userId }] }) as unknown as StudioIssueInput;
    function Probe({ b }: { b: StudioIssueInput }) {
      const q = useCertDrawing(b, 0);
      React.useEffect(() => {
        seen = q.data;
      });
      return null;
    }
    let set: (b: StudioIssueInput) => void = () => undefined;
    function Host() {
      const [b, setB] = React.useState(body("u1", "One"));
      React.useEffect(() => {
        set = setB;
      }, []);
      return <Probe b={b} />;
    }
    await render(<Host />);
    await wf(() => expect(seen).toBeDefined());
    await act(async () => set(body("u1", "Two")));
    expect(seen).toBeDefined();
    await act(async () => set(body("u2", "Two")));
    expect(seen).toBeUndefined();
  });
});

it("an older server without counts: other views show no count while a filtered view is open", async () => {
  const items = [
    { key: "a", name: "Asha", email: "a@example.com", stage: "new", kind: "lead" },
    { key: "b", name: "Ravi", email: "b@example.com", stage: "joined", kind: "lead" },
  ];
  jest.spyOn(api, "get").mockImplementation((async (path: string, o?: { query?: { view?: string } }) => (path === "/admin/people" ? { items: o?.query?.view === "joined" ? items.slice(1) : items, nextCursor: null } : {})) as never);
  await render(<AdminPeopleScreen />);
  await some(/^person-/);
  await pickFilter("people-filter", "people-view-joined");
  await wf(() => expect(screen.queryByTestId("person-a")).toBeNull());
  await screen.findByTestId("person-b", {}, { timeout: 8000 });
  await fireEvent.press(screen.getByTestId("people-filter"));
  // "All" would have read 1 from the one joined row; with no true number it shows none.
  expect(screen.getByTestId("people-view-all")).not.toHaveTextContent(/\d/);
});

it("a plain grey block holds its place unseen for the first moment, then shows", async () => {
  const ui = (ready: boolean) => (
    <LoadSwap ready={ready} skeleton={<View testID="plain-block" />}>
      <View testID="content" />
    </LoadSwap>
  );
  let set: (r: boolean) => void = () => undefined;
  function Host() {
    const [ready, setReady] = React.useState(true);
    React.useEffect(() => {
      set = setReady;
    }, []);
    return ui(ready);
  }
  await render(<Host />);
  await act(async () => set(false));
  expect(screen.getByTestId("hold-place", { includeHiddenElements: true }).props.style).toMatchObject({ opacity: 0 });
  await wf(() => expect(screen.queryByTestId("hold-place", { includeHiddenElements: true })).toBeNull());
  expect(screen.getByTestId("plain-block")).toBeTruthy();
});

describe("the student's OPD form, saved days but no round or team on the phone", () => {
  /** The OPD page as saved on the phone; the round and the team were never loaded. */
  const saved = async (over: Record<string, unknown>) => {
    const page = (await clinicQo.opd().queryFn()) as { plan?: { availability: Record<string, unknown> } | null };
    expect(page.plan).toBeTruthy();
    page.plan!.availability = { ...page.plan!.availability, ...over };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, staleTime: 60_000 } } });
    client.setQueryData(clinicKeys.opd, page);
    return function Saved({ children }: { children: React.ReactNode }) {
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    };
  };
  const toFill = { canEdit: true, canEditDetails: true, shift: null, datesSet: true, locked: false };
  // While nobody listens, the phone's own online state is read afresh at the next screen. One listener keeps "offline" from before the first read.
  let letGo = () => {};
  beforeEach(() => {
    letGo = onlineManager.subscribe(() => {});
  });
  afterEach(() => letGo());
  beforeAll(async () => {
    await session.signOut();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });

  it.each([
    ["My OPD answers", AvailabilityScreen],
    ["My OPD days", OpdScreen],
  ] as const)("%s: says so instead of staying grey, and the form opens when the internet is back", async (_name, Page) => {
    const Saved = await saved(toFill);
    await internet(false);
    await render(<Saved><Page /></Saved>);
    await saysOffline();
    expect(screen.getAllByTestId("waiting-online")).toHaveLength(1);
    none(/^opd-form/);
    await internet(true);
    await some(/^opd-form/);
    none(/^waiting-online$/);
  });

  it("My OPD days with nothing to fill: the days show, and the team part says it waits", async () => {
    const Saved = await saved({ canEdit: false, canEditDetails: false, shift: "morning", datesSet: true, locked: true });
    await internet(false);
    await render(<Saved><OpdScreen /></Saved>);
    await saysOffline();
    expect(screen.getAllByTestId("waiting-online")).toHaveLength(1);
    expect(screen.getByTestId("opd-cases")).toBeTruthy();
  });
});
