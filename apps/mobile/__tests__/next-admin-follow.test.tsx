/** A notice or a search leads to the right thing, whichever batch is picked; the week, the bell and a new class show what is true. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockParams: Record<string, string> = {};
/** What the server answers for one batch, or for all ("all"). */
let mockToday: Record<string, unknown> = {};
let mockUnread = 0;
const mockPost = jest.fn();
const mockGet = jest.fn(async (path: string, o?: { query?: { cohort?: string | null } }): Promise<unknown> => {
  if (path === "/admin/today") return mockToday[o?.query?.cohort ?? "all"];
  if (path === "/clinic/admin/overview") return { cohorts: [{ id: "b1", name: "Batch 1" }, { id: "b2", name: "Batch 2" }], cohortId: "b1", canWrite: true };
  if (path === "/me") return { id: "k", name: "Kavya", role: "admin", unreadNotifications: mockUnread };
  return {};
});
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: (...a: [string]) => mockGet(...a), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/home", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
jest.mock("@/next/today/pdf", () => ({ usePdf: () => ({ phase: "sample", pages: 1 }), usePage: () => null }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
const mockAsked = jest.fn();
jest.mock("@/next/api/teaching", () => ({
  ...jest.requireActual("@/next/api/teaching"),
  useSessionsOf: (...a: unknown[]) => (mockAsked(...a), { list: [], ready: true }),
  useSessions: () => ({ data: [] }),
}));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ canWrite: true }) }));
const mockStudents = [{ id: "s1", name: "Sandeep Rao", rollNumber: null, email: "x1@example.com", mobileNumber: null, cohorts: [], status: "active", blocked: false, presence: "today" }, { id: "s2", name: "Deepa Nair", rollNumber: null, email: "x2@example.com", mobileNumber: null, cohorts: [], status: "active", blocked: false, presence: "today" }];
jest.mock("@/admin/api", () => ({ ...jest.requireActual("@/admin/api"), useStudents: () => ({ data: { items: mockStudents } }), usePeople: () => ({ data: { items: [] } }), useCohorts: () => ({ data: { items: [] } }) }));

import { queryClient } from "@/api/queries";
import { session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { prefs } from "@/lib/storage";
import { answer, readToday, todayQuery, type Card, type CardAction } from "@/next/api/today";
import { changed } from "@/next/connections";
import { AboveHost } from "@/next/kit";
import { FirstActions } from "@/next/kit/page";
import { SessionEdit } from "@/next/teaching/session-edit";
import { Find } from "@/next/today/find";
import { Paper } from "@/next/today/paper";
import { Queue } from "@/next/today/queue";
import { WeekStrip } from "@/next/today/week";
import { takeBack } from "@/next/undo";

const B1 = { id: "b1", name: "Batch 1" };
const B2 = { id: "b2", name: "Batch 2" };
const base = { by: null, later: [], swipe: false, readFirst: [], since: "2026-12-30T04:50:00.000Z" };
const leave = (id: string, name: string, batch = B2) => ({
  ...base, key: `leave:${id}`, kind: "leave", place: 7, who: { userId: id, name, roll: null }, batch,
  actions: [{ key: "approve", main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" }, { key: "decline", method: "POST", path: "/admin/today/decide", body: {}, asks: ["note"], undo: "hold" }],
  about: { source: "day", date: "2026-12-31", what: "OPD", reason: null, opd: true, early: false, leaves: null, partners: [] },
});
const paper = (id: string, name: string, batch = B2) => ({
  ...base, key: `paper:${id}`, kind: "paper", place: 2, who: { userId: id, name, roll: null }, batch, readFirst: [{ path: `/f/${id}`, name: null, caseNo: 1 }],
  actions: [{ key: "accept", main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" }, { key: "sendBack", method: "POST", path: "/admin/today/decide", body: {}, asks: ["note"], undo: "hold" }],
  about: { source: "visit", date: "2026-12-23", batch: "evening", sessionId: "s", sentAt: null, cases: 1, progress: null, check: null, reached: null },
});
const today = (cards: unknown[], cohortId: string | null = null, now = "2026-12-30T05:50:00.000Z") => readToday({ now, today: "2026-12-30", canWrite: true, laterReady: true, batches: [B1, B2], cohortId, cards, counts: { waiting: cards.length, byKind: {} } });
const show = (page: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        {page}
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const once = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
/** Three times: what the first answer asks for next must come too. */
const settle = async (ms = 400) => {
  for (let i = 0; i < 3; i++) await once(ms);
};
const press = async (node: Parameters<typeof fireEvent.press>[0]) => {
  await act(async () => void fireEvent.press(node));
  await settle();
};
beforeEach(() => {
  jest.useFakeTimers({ now: new Date("2026-12-30T05:50:00.000Z") });
  mockParams = {};
  mockAsked.mockClear();
  mockPost.mockImplementation(async (path: string) => (path.endsWith("/undo") ? {} : { key: "", message: "", undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] }));
});
afterEach(async () => {
  await act(async () => {
    cohortStore.set({ id: null });
    queryClient.clear();
  });
});

it("a paper of another batch than the picked one can be accepted or sent back", async () => {
  cohortStore.set({ id: "b1" });
  mockToday = { b1: today([], "b1"), all: today([paper("p2", "Isha Verma")]) };
  mockParams = { id: "p2", name: "Isha Verma" };
  const r = await show(<Paper />);
  await settle();
  expect(r.getByTestId("accept")).toBeTruthy();
  expect(r.getByTestId("send-back")).toBeTruthy();
  await r.unmount();
});

it("a notice about a request shows the request first, one by one and in the list", async () => {
  mockToday = { all: today([paper("p1", "Isha Verma", B1), leave("l1", "Riya Shah")]) };
  queryClient.setQueryData(todayQuery(null).queryKey, mockToday.all);
  mockParams = { first: "requests", batch: "b2" };
  const r = await show(<Queue />);
  await settle();
  expect(r.getByTestId("front")).toHaveTextContent(/Riya/);
  await r.unmount();
  mockParams = { first: "requests" };
  const l = await show(<Queue list />);
  await settle();
  expect(l.getAllByTestId(/^wait-(leave|paper):/).map((x) => x.props.testID)).toEqual(["wait-leave:l1", "wait-paper:p1"]);
  await l.unmount();
});

it("the request comes to the front also when the list on the phone was older than the notice", async () => {
  queryClient.setQueryData(todayQuery(null).queryKey, today([paper("p1", "Isha Verma")]), { updatedAt: Date.now() - 60_000 });
  mockToday = { all: today([paper("p1", "Isha Verma"), leave("l1", "Riya Shah")], null, "2026-12-30T05:51:00.000Z") };
  mockParams = { first: "requests" };
  const r = await show(<Queue />);
  await settle();
  expect(r.getByTestId("front")).toHaveTextContent(/Riya/);
  await r.unmount();
});

it("a notice of another batch picks that batch, once", async () => {
  cohortStore.set({ id: "b1" });
  mockToday = { b1: today([paper("p1", "Isha Verma", B1)], "b1"), b2: today([paper("p2", "Ananya Rao")], "b2"), all: today([]) };
  mockParams = { kind: "paper", batch: "b2" };
  const r = await show(<Queue list />);
  await settle();
  expect(cohortStore.get().id).toBe("b2");
  expect(r.getByTestId("wait-paper:p2")).toBeTruthy();
  await act(async () => cohortStore.set({ id: "b1" }));
  await settle();
  expect(cohortStore.get().id).toBe("b1");
  await r.unmount();
});

it("Search looks inside a name only when nothing begins with the word", async () => {
  mockToday = { all: today([]) };
  const r = await show(<Find />);
  const type = async (t: string) => {
    await act(async () => void fireEvent.changeText(r.getByTestId("search-field"), t));
    await settle();
  };
  await type("andeep");
  expect(r.getByTestId("student-s1")).toBeTruthy();
  await type("deep");
  expect(r.getByTestId("student-s2")).toBeTruthy();
  expect(r.queryByTestId("student-s1")).toBeNull();
  await r.unmount();
});

it("Undo puts his own words back for the next time he opens the panel", async () => {
  const c = leave("l9", "Riya Shah") as unknown as Card;
  await act(async () => answer(c, c.actions[1] as CardAction, { word: "Declined", fill: { note: "Come on Friday" } }));
  await settle(50);
  expect(await prefs.get("vibha.next.typed.today:leave:l9:decline")).toBeNull();
  await act(async () => void takeBack());
  await settle();
  expect(await prefs.get("vibha.next.typed.today:leave:l9:decline")).toBe("Come on Friday");
});

it("the dot on the bell follows the notices on a first page", async () => {
  await session.setMe({ id: "k", name: "Kavya", role: "admin", unreadNotifications: 2 } as never);
  mockUnread = 2;
  const r = await show(<FirstActions />);
  await settle();
  expect(r.getByLabelText("Notices, 2 new")).toBeTruthy();
  mockUnread = 0;
  await act(async () => changed("all.admin"));
  await settle();
  expect(r.getByLabelText("Notices")).toBeTruthy();
  await r.unmount();
});

it("opening the month reads the whole month, and closing it the week on screen", async () => {
  const r = await show(<WeekStrip d={today([])} />);
  const from = () => mockAsked.mock.calls.at(-1)![1];
  expect(from()).toBe("2026-12-28");
  await press(r.getByTestId("week-month"));
  expect(from()).toBe("2026-12-01");
  await press(r.getByTestId("week-month"));
  expect(from()).toBe("2026-12-28");
  await r.unmount();
});

it("closing a day of an older week stays in that week", async () => {
  const r = await show(<WeekStrip d={today([])} />);
  await press(r.getByTestId("week-before"));
  await press(r.getByTestId("week-before"));
  await press(r.getByLabelText(/15 December/));
  expect(r.getByText("Nothing on this day.")).toBeTruthy();
  await press(r.getByLabelText(/15 December/));
  expect(r.queryByText("Nothing on this day.")).toBeNull();
  expect(r.getByLabelText(/15 December/)).toBeTruthy();
  await r.unmount();
});

it("a new class names its batch, and one tap opens the list", async () => {
  const r = await show(<SessionEdit />);
  await settle();
  expect(r.getByTestId("title-over")).toHaveTextContent("Batch 1");
  await press(r.getByTestId("title-over"));
  await press(r.getByTestId("session-batch-b2"));
  await press(r.getByTestId("session-batch-b1"));
  await press(r.getByText("Done"));
  expect(r.getByTestId("title-over")).toHaveTextContent("Batch 2");
  await r.unmount();
});
