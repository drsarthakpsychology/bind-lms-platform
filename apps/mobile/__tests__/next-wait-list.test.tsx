/** The list of all that waits: every thing its own line, urgent marked, a concern without a word, one press opens exactly that one and the answer leads back. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPost = jest.fn();
const mockBack = jest.fn();
let mockParams: Record<string, string> = {};
let mockData: unknown = null;
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async (p: string) => (p === "/admin/today" ? mockData : {})), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: () => mockBack(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/waiting", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
// The swipe is not what is tried here.
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { readToday, todayQuery, type Card } from "@/next/api/today";
import { queryClient } from "@/api/queries";
import { Queue } from "@/next/today/queue";
import { lineHref } from "@/next/today/waiting";
import { lineOf } from "@/next/today/words";

const NOW = "2026-12-30T05:50:00.000Z";
const who = { userId: "riya", name: "Riya Shah", roll: "V1" };
const base = { place: 7, batch: { id: "b1", name: "Batch 1" }, by: null, later: [{ choice: "hour", at: "2026-12-30T06:50:00.000Z" }], swipe: true, readFirst: [] };
const yes = (key: string) => ({ key, main: true, method: "POST", path: "/admin/today/decide", body: {}, undo: "hold" });
const online = (id: string, reason: string, by: string | null) => ({ ...base, key: `online:${id}`, kind: "online", who, since: "2026-12-30T03:50:00.000Z", by, actions: [yes("approve")], about: { what: "Case discussion", reason, date: "2026-12-30", start: "17:00" } });
const concern = { ...base, key: "concern:d9", kind: "concern", who: null, since: "2026-12-29T05:50:00.000Z", actions: [{ key: "read", main: true, method: "GET", path: "/doubts/d9" }], about: { doubtId: "d9", again: false } };
const paper = { ...base, key: "paper:p1", kind: "paper", who, since: "2026-12-26T05:50:00.000Z", readFirst: [{ path: "/f", name: null, caseNo: 1 }], actions: [yes("accept")], about: { source: "visit", date: "2026-12-23", batch: "evening", sessionId: "s", sentAt: null, cases: 1, progress: null, check: null, reached: null } };
const cards = [concern, online("o1", "Bus strike today", "2026-12-30T11:30:00.000Z"), online("o2", "Fever since last night", null), paper];
const today = (list: { kind: string }[]) => readToday({ now: NOW, today: "2026-12-30", canWrite: true, laterReady: true, batches: [{ id: "b1", name: "Batch 1" }, { id: "b2", name: "Batch 2" }], cards: list as never, counts: { waiting: list.length, byKind: { concern: 1, online: 2, paper: 1 } } as never });
const show = (list?: boolean) =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <Queue list={list} />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const settle = (ms = 400) => act(async () => void jest.advanceTimersByTime(ms));
beforeEach(() => {
  jest.useFakeTimers();
  mockBack.mockClear();
  mockPost.mockImplementation(async () => ({ key: "", message: "", undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] }));
  mockData = today(cards);
  queryClient.setQueryData(todayQuery(null).queryKey, mockData);
});
afterEach(() => queryClient.clear());

it("shows two requests of one student as two lines, says what is urgent and tells nothing of a concern", async () => {
  mockParams = {};
  const r = await show(true);
  await settle();
  expect(r.getByText("All that waits")).toBeTruthy();
  expect(r.getByText("Online, today. Bus strike today")).toBeTruthy();
  expect(r.getByText("Online, today. Fever since last night")).toBeTruthy();
  expect(r.getByText("Before 5 pm")).toBeTruthy();
  expect(r.getByText("Waits 4 days")).toBeTruthy();
  const l = lineOf(concern as unknown as Card, { now: NOW, today: "2026-12-30" });
  expect([l.title, l.kind, l.words]).toEqual(["Private concern", "From a student", ""]);
  await r.unmount();
});

it("changes to one by one and back on the same page", async () => {
  mockParams = { kind: "online" };
  const r = await show(true);
  await settle();
  expect(r.queryByTestId("wait-paper:p1")).toBeNull();
  await act(async () => void fireEvent.press(r.getByTestId("way-0")));
  await settle();
  expect(r.getByText("1 of 2")).toBeTruthy();
  await act(async () => void fireEvent.press(r.getByTestId("way-1")));
  await settle();
  expect(r.getByTestId("wait-online:o2")).toBeTruthy();
  await r.unmount();
});

it("opens exactly that one, and after the answer the list is there again", async () => {
  expect(cards.map((c) => lineHref(c as unknown as Card))).toEqual(["/admin/conversation/d9?one=1", "/admin/queue?key=online%3Ao1&one=1", "/admin/queue?key=online%3Ao2&one=1", "/admin/paper/p1?one=1"]);
  mockParams = { key: "online:o2", one: "1" };
  const r = await show();
  await settle();
  expect(r.getByText(/Fever since last night/)).toBeTruthy();
  await act(async () => void fireEvent.press(r.getByTestId("yes")));
  await settle();
  expect(mockBack).toHaveBeenCalledTimes(1);
  await r.unmount();
});
