/**
 * Papers accepted in the reader, while the queue stands behind it: the next card must come, the accepted one may never
 * be offered twice, and nobody may read "It was taken back". Undo brings it to the front again.
 */
import { act, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPost = jest.fn();
let mockData: unknown = null;
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async () => mockData), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/queue", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({ kind: "paper" }) }));
// The swipe is not what is tried here.
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { answer, readToday, todayQuery, type Card } from "@/next/api/today";
import { queryClient } from "@/api/queries";
import { takeBack } from "@/next/undo";
import { Queue } from "@/next/today/queue";

const paper = (id: string, name: string) => ({
  key: `paper:${id}`, kind: "paper", place: 7, who: { userId: id, name, roll: null }, batch: null, since: "2026-12-29T09:50:00.000Z", by: null, later: [], swipe: false,
  readFirst: [{ path: `/f/${id}`, name: null, caseNo: 1 }],
  actions: [{ key: "accept", main: true, method: "POST", path: "/admin/today/decide", body: { door: "paper", paperId: id, decision: "accept", cases: 1 }, undo: "hold" }],
  about: { source: "visit", date: "2026-12-23", batch: "evening", sessionId: "s", sentAt: null, cases: 1, progress: null, check: null, reached: null },
});
const today = (cards: unknown[]) => readToday({ now: "2026-12-30T05:50:00.000Z", today: "2026-12-30", canWrite: true, laterReady: true, cards, counts: { waiting: cards.length, byKind: { paper: cards.length } } });

it("goes on to the next card, tells it once, and Undo brings it back", async () => {
  jest.useFakeTimers();
  const all = today([paper("a", "Isha Verma"), paper("b", "Ananya Rao")]);
  mockData = today([paper("b", "Ananya Rao")]);
  mockPost.mockImplementation(async (path: string) => (path.endsWith("/undo") ? { key: "paper:a", message: "" } : { key: "paper:a", message: "", undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] }));
  queryClient.setQueryData(todayQuery(null).queryKey, all);
  const r = await render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <Queue />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
  expect(r.getByText("Isha Verma, 1 case")).toBeTruthy();
  const c = all.cards[0] as Card;
  await act(async () => void answer(c, c.actions[0]!, { word: "Accepted" }));
  await act(async () => void jest.advanceTimersByTime(400));
  expect(r.getByText("Ananya Rao, 1 case")).toBeTruthy();
  expect(r.queryByText("Isha Verma, 1 case")).toBeNull();
  // The page was not left and not told anything wrong, also after the pause of two seconds.
  await act(async () => void jest.advanceTimersByTime(3000));
  expect(r.queryByText(/nothing to do any more/)).toBeNull();
  expect(r.getByText("Ananya Rao, 1 case")).toBeTruthy();
  expect(mockPost.mock.calls.filter(([p]) => p === "/admin/today/decide")).toHaveLength(1);
  // Undo within the ten seconds.
  mockData = all;
  await act(async () => void takeBack());
  await act(async () => void jest.advanceTimersByTime(400));
  expect(mockPost).toHaveBeenLastCalledWith("/admin/today/undo", { id: "h1" });
  expect(r.getByText("Isha Verma, 1 case")).toBeTruthy();
  await r.unmount();
  queryClient.clear();
});
