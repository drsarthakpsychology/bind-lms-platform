/** What stands where on the admin's first pages: what waits before the classes, one number, fixed names, one order of Call, Message, WhatsApp, Undo at the bottom. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockData: unknown = null;
let mockStudent: unknown = null;
let mockParams: Record<string, string> = {};
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async () => mockData), post: jest.fn(async () => ({ key: "", message: "", newDays: [], stillOwed: [] })) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/home", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
jest.mock("@/next/today/pdf", () => ({ usePdf: () => ({ phase: "sample", pages: 1 }), usePage: () => null }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/next/api/teaching", () => ({ ...jest.requireActual("@/next/api/teaching"), useSessionsOf: () => ({ list: [], ready: true }) }));
let mockInbox: unknown = null;
jest.mock("@/next/api/messages", () => ({ ...jest.requireActual("@/next/api/messages"), useInbox: () => ({ data: mockInbox, isPending: false, isError: false, error: null, refetch: jest.fn() }), useStuck: () => ({ data: undefined }), useSent: () => ({ data: undefined, refetch: jest.fn() }) }));
jest.mock("@/next/api/students", () => ({ ...jest.requireActual("@/next/api/students"), useCanWrite: () => true, useBatchList: () => ({ data: [] }), useStudentMessages: () => ({ data: [] }), useStudent: () => ({ data: mockStudent, error: null, isError: false, isPending: false, refetch: jest.fn() }) }));

import { queryClient } from "@/api/queries";
import { readToday, todayQuery } from "@/next/api/today";
import { api } from "@/auth";
import { studentsApi } from "@/next/api/students";
import { AboveHost, AskHost } from "@/next/kit";
import { MessagesPage, listStore } from "@/next/messages/list";
import { Reach } from "@/next/opd/parts";
import StudentPage from "@/next/students/student";
import { Today } from "@/next/today/home";
import { Paper } from "@/next/today/paper";
import { newsOf } from "@/next/today/words";
import { takeBack } from "@/next/undo";

const leave = (id: string, name: string) => ({
  key: `leave:${id}`, kind: "leave", place: 2, who: { userId: id, name, roll: null }, batch: null, since: "2026-12-30T04:50:00.000Z", by: null, later: [], swipe: false, readFirst: [],
  actions: [{ key: "approve", main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" }, { key: "decline", method: "POST", path: "/admin/today/decide", body: {}, asks: ["note"], undo: "hold" }],
  about: { source: "day", date: "2026-12-31", what: "OPD", reason: null, opd: true, early: false, leaves: null, partners: [] },
});
const paper = {
  key: "paper:p", kind: "paper", place: 7, who: { userId: "p", name: "Isha Verma", roll: null }, batch: null, since: "2026-12-29T09:50:00.000Z", by: null, later: [], swipe: false,
  readFirst: [{ path: "/f/6", name: null, caseNo: 6 }, { path: "/f/7", name: null, caseNo: 7 }],
  actions: [{ key: "accept", main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" }],
  about: { source: "visit", date: "2026-12-23", batch: "evening", sessionId: "s", sentAt: null, cases: 2, progress: null, check: null, reached: null },
};
const session = { id: "s1", type: "session", state: "next", title: "Case discussion", date: "2026-12-30", start: "15:00", end: "17:00", place: "Room 2", opdBatch: null, batches: [{ id: "b1", name: "Batch 1" }], counts: { expected: 13 }, people: [], heldUp: [], tracking: null };
const today = (cards: unknown[], waiting: number, more: object = {}) => readToday({ now: "2026-12-30T05:50:00.000Z", today: "2026-12-30", canWrite: true, laterReady: true, batches: [{ id: "b1", name: "Batch 1" }, { id: "b2", name: "Batch 2" }], live: [session], cards, counts: { waiting, byKind: { leave: waiting }, ...more } });
const show = (page: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 740 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        {page}
        <AskHost />
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
type R = Awaited<ReturnType<typeof show>>;
/** In which order these stand on the page. */
const order = (r: R, words: string[]) => {
  const all: string[] = [];
  const walk = (n: unknown): void => {
    if (Array.isArray(n)) return n.forEach(walk);
    const x = n as { props?: { testID?: string }; children?: unknown[] } | null;
    if (x?.props?.testID) all.push(x.props.testID);
    if (x?.children) walk(x.children);
  };
  walk(r.toJSON());
  for (const w of words) expect(all).toContain(w);
  return [...words].sort((p, q) => all.indexOf(p) - all.indexOf(q));
};
const settle = () => act(async () => void jest.advanceTimersByTime(500));
const put = (d: unknown) => {
  mockData = d;
  queryClient.setQueryData(todayQuery(null).queryKey, d);
};
beforeEach(() => void jest.useFakeTimers());
afterEach(() => queryClient.clear());

it("Today: the name is Today, what waits stands with its buttons before the classes, and every number is the same", async () => {
  put(today([leave("a", "Riya Shah"), leave("b", "Dev Patel")], 26));
  const r = await show(<Today />);
  await settle();
  expect(r.getByTestId("title")).toHaveTextContent("Today");
  expect(r.getByText("26 wait for you")).toBeTruthy();
  expect(r.getByText("See all 26")).toBeTruthy();
  expect(r.queryByText(/\d+ more/)).toBeNull();
  expect(r.queryByText(/messages? waits?/)).toBeNull();
  expect(order(r, ["today-week", "live-s1", "next-row", "yes"])).toEqual(["yes", "next-row", "live-s1", "today-week"]);
  // Undo stands at the bottom, and the name of the page stays.
  await act(async () => void fireEvent.press(r.getByTestId("yes")));
  await settle();
  expect(r.getByTestId("title")).toHaveTextContent("Today");
  expect(order(r, ["undo-bar", "title", "live-s1"])).toEqual(["title", "live-s1", "undo-bar"]);
  expect(r.getByText("25 wait for you")).toBeTruthy();
  await act(async () => void takeBack());
  await settle();
});

it("the line of Today has one number, also when some of it is due today", () => {
  expect(newsOf(today([], 26, { dueToday: { count: 3, last: "2026-12-30T11:30:00.000Z" } }), "")).toBe("26 wait for you, some before 5 pm");
  expect(newsOf(today([], 1, { dueToday: { count: 1, last: "2026-12-30T11:30:00.000Z" } }), "")).toBe("1 waits for you, before 5 pm");
  expect(newsOf(today([], 0), "")).toBe("Nothing waits for you. Next: Case discussion today at 3 pm");
});

it("a student: Call and Message are the two big buttons, WhatsApp is behind the dots", async () => {
  mockParams = { id: "u1" };
  mockStudent = { id: "u1", name: "Aditi Rao", roll: null, email: "a@example.com", mobile: "9000000001", photo: null, state: "active", login: "in", batches: [{ id: "b1", name: "Batch 1" }], reasons: [], fixes: [], waits: { papers: 2, paperId: "p", missing: 0 }, cases: null, sessions: null, opd: true, nextOpd: undefined, lectures: { done: 1, open: 4 }, lines: { learning: "", messages: "", certificates: "" }, loginLine: "", note: "" };
  const r = await show(<StudentPage />);
  await settle();
  expect(order(r, ["now-main", "student-message", "student-call"])).toEqual(["student-call", "student-message", "now-main"]);
  expect(r.getByText("Read the papers")).toBeTruthy();
  expect(r.queryByText("WhatsApp")).toBeNull();
  await act(async () => void fireEvent.press(r.getByTestId("student-dots")));
  await settle();
  expect(r.getByText("WhatsApp")).toBeTruthy();
  // The page under the panel is not read out: a Call here would be a second one.
  expect(r.queryByText("Call")).toBeNull();
});

it("a person of an OPD day: Call, Message, WhatsApp", async () => {
  const r = await show(<Reach userId="u1" phone="9000000001" name="Aditi" onMessage={() => undefined} />);
  expect(order(r, ["reach-whatsapp", "reach-message", "reach-call"])).toEqual(["reach-call", "reach-message", "reach-whatsapp"]);
  expect(r.getByText("Message")).toBeTruthy();
});

it("the reader names the case as its tab does", async () => {
  mockParams = { id: "p", name: "Isha Verma" };
  put(today([paper], 1));
  const r = await show(<Paper />);
  await settle();
  expect(r.getByTestId("title")).toHaveTextContent("Isha, case 6 (1 of 2)");
  await act(async () => void fireEvent.press(r.getByTestId("next-case")));
  await settle();
  expect(r.getByTestId("title")).toHaveTextContent("Isha, case 7 (2 of 2)");
});

it("a login link asks first, and a second tap while it goes sends nothing more", async () => {
  mockParams = { id: "u1" };
  let done = () => undefined as void;
  const send = jest.spyOn(studentsApi, "loginLinks").mockImplementation(() => new Promise((ok) => void (done = () => ok({ sent: 1, left: [], url: null }))));
  const r = await show(<StudentPage />);
  await settle();
  await act(async () => void fireEvent.press(r.getByTestId("student-dots")));
  await settle();
  await act(async () => void fireEvent.press(r.getByText("Send login link")));
  await settle();
  expect(send).not.toHaveBeenCalled();
  expect(r.getByText("Email Aditi Rao a login link?")).toBeTruthy();
  expect(r.getByText("It goes to a@example.com. Older links stop working. A password they already set stays.")).toBeTruthy();
  const yes = r.getByText("Send the link");
  await act(async () => void fireEvent.press(yes));
  await act(async () => void fireEvent.press(yes));
  await settle();
  expect(send).toHaveBeenCalledTimes(1);
  await act(async () => done());
  await settle();
  expect(r.queryByText("Email Aditi Rao a login link?")).toBeNull();
});

it("Start goes once, however often it is tapped, and says that it works", async () => {
  mockParams = {};
  put(readToday({ ...(today([leave("a", "Riya Shah")], 1) as object), live: [{ ...session, tracking: { state: "closed", canStart: true } }] }));
  const r = await show(<Today />);
  await settle();
  let done = () => undefined as void;
  const post = jest.mocked(api.post);
  post.mockClear();
  post.mockImplementationOnce(() => new Promise((ok) => void (done = () => ok({} as never))));
  const start = r.getByTestId("live-main");
  await act(async () => void (fireEvent.press(start), fireEvent.press(start)));
  await settle();
  expect(r.getByText("Starting")).toBeTruthy();
  await act(async () => void fireEvent.press(r.getByTestId("live-main")));
  expect(post).toHaveBeenCalledTimes(1);
  await act(async () => done());
  await settle();
  expect(r.queryByText("Starting")).toBeNull();
});

it("Messages: the tab counts all batches, the line only the chosen one, and the line below opens all", async () => {
  mockParams = {};
  const talk = (ref: string, who: string, batch: string) => ({ key: `doubt.${ref}`, ref, kind: "doubt", who, whoId: ref, batch, title: `Question ${ref}`, line: "", at: `2026-12-2${ref}T05:00:00Z`, state: "waiting", wrong: false, again: false, place: null, same: [] });
  mockInbox = { talks: [talk("1", "Riya", "Batch 1"), talk("2", "Dev", "Batch 2"), talk("3", "Mira", "Batch 2")], missing: [], canWrite: true, batches: [{ id: "b1", name: "Batch 1" }, { id: "b2", name: "Batch 2" }] };
  listStore.set({ batch: "Batch 2" });
  const r = await show(<MessagesPage />);
  await settle();
  expect(r.getByText("2 wait in Batch 2")).toBeTruthy();
  expect(r.getByTestId("messages-tabs")).toHaveTextContent(/3/);
  await act(async () => void fireEvent.press(r.getByTestId("talks-elsewhere")));
  await settle();
  expect(r.getByText("3 wait for you")).toBeTruthy();
  expect(r.queryByTestId("talks-elsewhere")).toBeNull();
});
