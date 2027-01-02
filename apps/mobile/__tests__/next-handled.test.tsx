/** What was answered stays readable: a notice always opens its record, the list says how each thing stands, and Done holds the decisions of everybody. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPost = jest.fn();
const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockParams: Record<string, string> = {};
let mockAnswers: Record<string, unknown> = {};
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), useSession: (f: (s: unknown) => unknown) => f({ me: { id: "k", name: "Kavya", role: "admin" } }), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async (p: string) => mockAnswers[p] ?? {}), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: (h: string) => mockPush(h), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: (h: string) => mockReplace(h), dismissTo: (h: string) => mockReplace(h), prefetch: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/notifications", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { notificationListView } from "@/api/adapt-learn";
import { keys, queryClient } from "@/api/queries";
import { aboutHref, recordHref } from "@/next/api/records";
import { readToday, todayQuery } from "@/next/api/today";
import { Notices } from "@/next/today/notices";
import { Queue } from "@/next/today/queue";
import { AboveHost } from "@/next/kit";
import { RecordPage } from "@/next/today/record";
import { groupOf } from "@/next/today/words";

const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();
const who = { userId: "riya", name: "Riya Shah", roll: "V1" };
const leave = { place: 7, batch: null, by: null, later: [], swipe: true, readFirst: [], key: "leave:l1", kind: "leave", who, since: ago(30), actions: [{ key: "approve", main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" }, { key: "decline", method: "POST", path: "/admin/today/decide", body: {}, undo: "hold", asks: ["note"] }], about: { source: "leave", what: "Evening OPD", reason: "Fever", date: null, early: false, opd: true, leaves: null, partners: [] } };
const record = { key: "leave:l2", kind: "leave", who, title: "Riya Shah asked for OPD leave", what: "Evening OPD, Tue, 5 Jan, 5 pm", words: "Fever.", askedAt: ago(90), state: "no", word: "Declined", line: "You declined this.", at: ago(5), note: "You need this day.", files: [], change: { path: "/admin/today/decide", body: { door: "request", source: "leave", id: "l2", decision: "take_back" }, tells: true }, web: null };
const note = (id: string, min: number, x: object) => ({ id, type: "message", title: "3 requests waiting", body: "Newest: Riya.", createdAt: ago(min), readAt: ago(1), target: { screen: "notification", notificationId: id, web: `/notifications/${id}` }, ...x });
const item = (key: string, state: string, word: string, kind = "leave") => ({ key, kind, state, word });

const show = (el: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>{el}<AboveHost /></SafeAreaProvider>
    </QueryClientProvider>,
  );
const settle = (ms = 400) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
beforeEach(() => {
  jest.useFakeTimers({ now });
  [mockPost, mockPush, mockReplace].forEach((m) => m.mockClear());
  mockPost.mockImplementation(async () => ({ undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] }));
  const today = readToday({ now: ago(0), canWrite: true, cards: [leave] as never, counts: { waiting: 1, byKind: { leave: 1 } } as never });
  mockAnswers = { "/admin/today": today, "/admin/today/record": { v: 1, records: [record] }, "/admin/today/done": { v: 1, records: [record, { ...record, key: "leave:l3", title: "Kabir Mehta asked for leave", state: "yes", word: "Accepted", line: "Meera accepted this.", who: { ...who, name: "Kabir Mehta", roll: "V2" } }] } };
  queryClient.setQueryData(todayQuery(null).queryKey, today);
});
afterEach(() => queryClient.clear());

describe("the list of notices", () => {
  const put = (items: object[]) => {
    const l = { items, nextCursor: null, unread: 1 };
    mockAnswers["/notifications"] = l;
    queryClient.setQueryData(keys.notifications, notificationListView(l));
  };
  it("a handled one has a small word and no button, an open one two buttons; a tap opens the record", async () => {
    put([note("n1", 3, { readAt: null, about: { title: "Riya Shah asked for OPD leave", sub: "Evening OPD", items: [item("leave:l1", "waiting", "Waiting")] } }), note("n2", 4, { about: { title: "Riya Shah asked for leave", sub: null, items: [item("leave:l2", "yes", "Accepted")] } })]);
    const r = await show(<Notices />);
    await settle();
    expect(r.getByText("Accepted")).toBeTruthy();
    expect(r.queryByText("Waiting")).toBeNull();
    expect([r.getAllByTestId("yes").length, r.getAllByTestId("no-decline").length, r.getAllByTestId("unread-dot").length]).toEqual([1, 1, 1]);
    await act(async () => void fireEvent.press(r.getByTestId("notice-n2")));
    await settle(60);
    expect(mockPush).toHaveBeenCalledWith("/admin/record?key=leave%3Al2");
    // Answered right here: the buttons go and the word stands at once.
    await act(async () => void fireEvent.press(r.getByTestId("yes")));
    await settle(60);
    expect(r.queryByTestId("yes")).toBeNull();
    // The bar with Undo says it too.
    expect(r.getByTestId("notice-n1").props.accessibilityLabel).toContain("Accepted");
    await r.unmount();
  });
});

it("every kind of notice has a place to open, and one about nothing any more opens itself", () => {
  const at = (...items: ReturnType<typeof item>[]) => aboutHref("n1", { title: null, sub: null, items } as never);
  expect([at(item("leave:a", "waiting", "")), at(item("paper:a", "waiting", "", "paper")), at(item("call:a", "waiting", "", "call")), at(item("doubt:a", "yes", "", "concern"))]).toEqual(["/admin/queue?key=leave%3Aa&one=1", "/admin/paper/a?one=1", "/admin/conversation/call.a?one=1", "/admin/conversation/a?one=1"]);
  for (const kind of ["leave", "dayChange", "online", "paper", "letter", "callAfter", "task", "written", "deletion", "leftEarly"] as const) expect(recordHref({ key: "k:a", kind, state: "yes" })).toBe("/admin/record?key=k%3Aa");
  expect(at(item("leave:a", "yes", ""), item("leave:b", "waiting", ""))).toBe("/admin/record?notice=n1");
  expect(at()).toBeNull();
  const days = ["2027-01-10", "2027-01-09", "2027-01-05", "2026-12-20"].map((d) => groupOf(`${d}T08:00:00Z`, "2027-01-10"));
  expect(days).toEqual(["Today", "Yesterday", "This week", "Earlier"]);
});

describe("the record", () => {
  it("says who, what, the decision with its time, and the note; Change takes it back", async () => {
    mockParams = { key: "leave:l2" };
    const r = await show(<RecordPage />);
    await settle();
    for (const t of ["Riya Shah asked for OPD leave", "“Fever.”", "You need this day."]) expect(r.getByText(t)).toBeTruthy();
    expect(r.getByText(/^You declined this\. (Today|Yesterday) \d+:?\d* [ap]m$/)).toBeTruthy();
    await act(async () => void fireEvent.press(r.getByTestId("record-change")));
    await settle();
    await act(async () => void fireEvent.press(r.getByTestId("confirm-yes")));
    await settle();
    expect(mockPost).toHaveBeenCalledWith("/admin/today/decide", record.change.body);
    expect(mockReplace).toHaveBeenCalledWith("/admin/queue?key=leave%3Al2&one=1");
    await r.unmount();
  });
  it("a deleted one says so", async () => {
    mockParams = { key: "leave:l9" };
    mockAnswers["/admin/today/record"] = { v: 1, records: [] };
    const r = await show(<RecordPage />);
    await settle();
    expect(r.getByText("This was deleted")).toBeTruthy();
    await r.unmount();
  });
  it("the card page of something answered shows the decision, with the list address and with the queue address", async () => {
    for (const p of [{ key: "leave:l2", one: "1" }, { key: "leave:l2" }]) {
      mockParams = p as never;
      const r = await show(<Queue />);
      await settle();
      expect(r.getByTestId("record-decision")).toBeTruthy();
      await r.unmount();
    }
  });
  it("something put off is not called answered: it opens with its buttons", async () => {
    const today = readToday({ now: ago(0), canWrite: true, later: [{ ...leave, until: ago(-60) }] as never });
    mockAnswers["/admin/today"] = today;
    queryClient.setQueryData(todayQuery(null).queryKey, today);
    mockParams = { key: "leave:l1", one: "1" };
    const r = await show(<Queue />);
    await settle();
    expect(r.getByTestId("yes")).toBeTruthy();
    await r.unmount();
  });
});

it("Done says what was decided and by whom", async () => {
  mockParams = { tab: "done" };
  const r = await show(<Queue list />);
  await settle();
  expect(r.getByText(/^Meera accepted this\./)).toBeTruthy();
  expect(r.getByText(/^You declined this\./)).toBeTruthy();
  await act(async () => void fireEvent.press(r.getByTestId("record-leave:l3")));
  await settle(60);
  expect(mockPush).toHaveBeenCalledWith("/admin/record?key=leave%3Al3");
  await r.unmount();
});
