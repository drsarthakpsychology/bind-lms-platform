/** Old OPD days: looking back never jumps to now, a cancelled day keeps its names, and the week on Today says what a day has. */
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockDays: string[] = [];
const mockMonths: string[] = [];
const mockShift = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const mockToday = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
jest.mock("@/next/mock/opd", () => {
  const real = jest.requireActual("@/next/mock/opd");
  const person = (o: object) => ({ id: "v1", userId: "u1", name: "Riya Shah", phone: null, caseNos: [], cases: null, mark: "open", reached: null, left: null, late: null, notThere: false, papers: "none", paperId: null, sentAt: null, backNote: null, reflection: "none", reflectionText: null, with: [], guests: 0, goingBack: null, note: null, first: false, extra: false, oftenLate: false, ...o });
  return {
    ...real,
    mockOpd: {
      ...real.mockOpd,
      overview: async () => ({ batches: [{ id: "b", name: "Batch" }], older: [{ id: "old", name: "Batch 1" }], batchId: "b", canWrite: true, ended: false, requests: 0, papers: 0, schedule: { state: "published", until: null, answered: 0, of: 0, undoUntil: null }, teams: 0, teamsWithoutLead: 0, stepsReady: true, holidays: {} }),
      month: async (from: string, to: string) => {
        mockMonths.push(from);
        // An OPD day every week, old and coming.
        return Array.from({ length: 60 }, (_, i) => mockShift(mockToday, (i - 40) * 7 + 2)).filter((d) => d >= from && d <= to).map((date) => ({ date, sessions: 1, come: 1, free: 0, cancelled: false, todo: false }));
      },
      day: async (date: string) => {
        mockDays.push(date);
        return { date, canWrite: true, sessions: [{ id: `s-${date}`, date, half: "morning", batch: "", start: "09:00", end: "13:00", seats: 3, cancelled: date < mockToday, note: "Holiday", bring: null, marked: false, visits: [person({})], gone: [{ userId: "u2", name: "Dev Rao", to: { date: "2027-01-12", half: "evening" } }], told: null, want: [] }] };
      },
      seats: async () => ({ sessions: [], people: [], until: null }),
    },
  };
});
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/opd", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { queryClient } from "@/api/queries";
import { TWICE_MS } from "@/next/kit/touch";
import { OpdDay } from "@/next/opd/day";
import { weekMarks } from "@/next/today/week";

const page = (children: React.ReactNode) =>
  render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>{children}</SafeAreaProvider>
    </QueryClientProvider>,
  );
const settle = (ms = 30) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

test("twelve weeks back stay there, the chosen day does not change by itself, and an old cancelled day keeps its names", async () => {
  const r = await page(<OpdDay />);
  await settle();
  const first = mockDays[mockDays.length - 1]!;
  for (let i = 0; i < 12; i++) {
    await act(async () => void fireEvent.press(screen.getByTestId("week-before")));
    // Two presses within a third of a second count once.
    await settle(TWICE_MS + 20);
  }
  const now = new Date(Date.parse(`${first}T00:00:00Z`));
  const monday = mockShift(first, -((now.getUTCDay() + 6) % 7) - 84);
  expect(screen.getByTestId(`day-${monday}`)).toBeTruthy();
  expect(mockDays[mockDays.length - 1]).toBe(first);
  const old = Array.from({ length: 6 }, (_, i) => mockShift(monday, i)).find((d) => screen.queryByTestId(`day-${d}`))!;
  await act(async () => void fireEvent.press(screen.getByTestId(`day-${old}`)));
  await settle();
  expect(screen.getByLabelText(/^Riya Shah, .*Cancelled/)).toBeTruthy();
  expect(screen.getByLabelText("Dev Rao, Moved, To Tue 12 Jan, evening")).toBeTruthy();
  expect(screen.getByTestId("to-older")).toBeTruthy();
  await r.unmount();
}, 30_000);

test("the week on Today tells an OPD day from a day with sessions, in words too", () => {
  const s = (date: string, kind: string, status = "planned") => ({ id: date + kind, date, kind, status }) as never;
  const m = weekMarks([s("2027-01-04", "opd_morning"), s("2027-01-05", "class"), s("2027-01-06", "class"), s("2027-01-06", "opd_evening"), s("2027-01-07", "class", "cancelled")]);
  expect(m["2027-01-04"]).toMatchObject({ full: true, word: "OPD" });
  expect(m["2027-01-05"]).toMatchObject({ full: false, word: "session" });
  expect(m["2027-01-06"]).toMatchObject({ full: true, word: "OPD and session" });
  expect(m["2027-01-07"]).toBeUndefined();
});
