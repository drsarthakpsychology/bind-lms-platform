/** Many papers in a row: each answer brings the next paper, Undo brings the answered one back, one student's page is not left for others. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPost = jest.fn();
const mockBack = jest.fn();
let mockParams: Record<string, string> = {};
let mockData: unknown = null;
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async () => mockData), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: () => mockBack(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/queue", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
// The PDF itself is not what is tried here.
jest.mock("@/next/today/pdf", () => ({ usePdf: () => ({ phase: "sample", pages: 1 }), usePage: () => null }));
// The swipe is not what is tried here.
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { readToday, todayQuery } from "@/next/api/today";
import { queryClient } from "@/api/queries";
import { takeBack } from "@/next/undo";
import { Paper } from "@/next/today/paper";

const paper = (id: string, name: string) => ({
  key: `paper:${id}`, kind: "paper", place: 7, who: { userId: id, name, roll: null }, batch: null, since: "2026-12-29T09:50:00.000Z", by: null, later: [], swipe: false,
  readFirst: [{ path: `/f/${id}`, name: null, caseNo: 1 }],
  actions: [{ key: "accept", main: true, method: "POST", path: "/admin/today/decide", body: { door: "paper", paperId: id, decision: "accept", cases: 1 }, undo: "hold" }],
  about: { source: "visit", date: "2026-12-23", batch: "evening", sessionId: "s", sentAt: null, cases: 1, progress: null, check: null, reached: null },
});
const today = (cards: unknown[]) => readToday({ now: "2026-12-30T05:50:00.000Z", today: "2026-12-30", canWrite: true, laterReady: true, cards, counts: { waiting: cards.length, byKind: { paper: cards.length } } });

const show = () =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <Paper />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const settle = () => act(async () => void jest.advanceTimersByTime(400));
beforeEach(() => {
  jest.useFakeTimers();
  mockBack.mockClear();
  mockPost.mockImplementation(async (path: string) => (path.endsWith("/undo") ? { key: "", message: "" } : { key: "", message: "", undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] }));
  mockData = today([paper("a", "Isha Verma"), paper("b", "Ananya Rao")]);
  queryClient.setQueryData(todayQuery(null).queryKey, mockData);
});
afterEach(() => queryClient.clear());

it("opens the next paper after an answer, and Undo opens the answered one again", async () => {
  mockParams = { id: "a" };
  const r = await show();
  expect(r.getByText("1 more after this")).toBeTruthy();
  await settle();
  await act(async () => void fireEvent.press(r.getByTestId("accept")));
  await settle();
  expect(r.getAllByText(/^Ananya, /).length).toBeGreaterThan(0);
  expect(mockBack).not.toHaveBeenCalled();
  await act(async () => void takeBack());
  await settle();
  expect(r.getAllByText(/^Isha, /).length).toBeGreaterThan(0);
  await r.unmount();
});

it("goes back to the student when it was opened from there", async () => {
  mockParams = { id: "a", name: "Isha Verma" };
  const r = await show();
  await settle();
  await act(async () => void fireEvent.press(r.getByTestId("accept")));
  await settle();
  expect(mockBack).toHaveBeenCalledTimes(1);
  await r.unmount();
});
