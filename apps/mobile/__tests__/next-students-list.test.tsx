/** The names stand there as soon as they answer; what stands beside them comes later, or fails by itself. */
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockAsked: string[] = [];
let mockAnswer: (path: string, query?: Record<string, unknown>) => unknown = () => ({});
jest.mock("@/auth", () => ({
  ...jest.requireActual("@/auth"),
  api: { ...jest.requireActual("@/auth").api, get: jest.fn(async (path: string, o?: { query?: Record<string, unknown> }) => (mockAsked.push(o?.query?.cohort ? `${path} ${String(o.query.cohort)}` : path), mockAnswer(path, o?.query))) },
}));
jest.mock("@/lib/config", () => {
  const real = jest.requireActual("@/lib/config");
  return { ...real, config: { ...real.config, apiMode: "live" } };
});
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ role: "super", canWrite: true }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/students", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));

import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { joinSides, type Sides } from "@/next/api/students-join";
import { liveStudents } from "@/next/api/students-live";
import { AboveHost } from "@/next/kit";
import StudentsPage from "@/next/students/list";

const row = (id: string, name: string, batch = "b1") => ({ id, name, email: `${id}@example.com`, rollNumber: null, mobileNumber: "9000000001", status: "active", presence: "today", flags: [], cohorts: [{ id: batch, name: "Batch A" }], lecturesDone: 1, lecturesAvailable: 4 });
const names = { items: [row("u1", "Asha Rao"), row("u2", "Meera Iyer")], nextCursor: null, total: 2, cohorts: [{ id: "b1", name: "Batch A" }] };
const hidden = { batches: [{ id: "b2", name: "Batch B" }], students: 70, people: [{ id: "u9", name: "Kabir Sen", email: "u9@example.com", roll: null, mobile: null, batch: "Batch B" }] };
const never = new Promise(() => undefined);
const down = () => {
  throw new ApiFailure("unavailable", "Not now", 503);
};
const fine = (path: string): unknown =>
  path === "/admin/students" ? names : path === "/admin/cohorts" ? { items: [{ id: "b1", name: "Batch A", status: "active", members: 2 }, { id: "b2", name: "Batch B", status: "active", members: 70 }] } : path === "/admin/batches" ? { batches: [{ id: "b1", name: "Batch A", seen: true }, { id: "b2", name: "Batch B", seen: false }] } : path === "/admin/need-help" ? { students: [] } : path === "/admin/removal" ? { people: [] } : path === "/clinic/admin/opd/board" ? { rows: [] } : {};
const show = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <StudentsPage />
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
beforeEach(() => void (mockAsked.length = 0));
afterEach(() => queryClient.clear());

it("the names show while every other read still hangs, and nothing is called failed or on track", async () => {
  mockAnswer = (p) => (p === "/admin/students" ? names : never);
  const r = await show();
  await waitFor(() => expect(r.getByText("Asha Rao")).toBeTruthy());
  expect(r.getByText("Meera Iyer")).toBeTruthy();
  expect(r.queryByText(/Could not check/)).toBeNull();
  expect(r.queryByText(/on track/)).toBeNull();
});

it("the names show when every other read fails, and the page says what it could not check", async () => {
  mockAnswer = (p) => (p === "/admin/students" ? names : down());
  const r = await show();
  await waitFor(() => expect(r.getByText(/Could not check cases and OPD days/)).toBeTruthy());
  expect(r.getByText(/Could not check who needs help/)).toBeTruthy();
  expect(r.getByText("Asha Rao")).toBeTruthy();
  expect(r.queryByText(/on track/)).toBeNull();
});

it("only the batches in the list are asked for OPD, so a hidden one cannot cause the line", async () => {
  mockAnswer = (p, q) => (p === "/clinic/admin/opd/board" && q?.cohort !== "b1" ? down() : fine(p));
  const r = await show();
  await waitFor(() => expect(r.getByText("All 2 are on track")).toBeTruthy());
  await waitFor(() => expect(mockAsked.filter((x) => x.startsWith("/clinic/admin/opd/board"))).toEqual(["/clinic/admin/opd/board b1"]));
  expect(r.queryByText(/Could not check/)).toBeNull();
});

it("a hidden batch is said, leads to Batches I see, and answers a search", async () => {
  mockAnswer = (p) => (p === "/admin/students" ? { ...names, hidden } : fine(p));
  const r = await show();
  await waitFor(() => expect(r.getByText("1 batch is hidden (70 students).")).toBeTruthy());
  expect(r.queryByText("All batches")).toBeNull();
  expect(r.getAllByText("Batches you see").length).toBeGreaterThan(0);
  await act(async () => void fireEvent.changeText(r.getByPlaceholderText("Name or number"), "kabir"));
  await waitFor(() => expect(r.getByText("Kabir Sen is in a hidden batch")).toBeTruthy());
  await act(async () => void fireEvent.press(r.getByTestId("found-hidden-button")));
  await waitFor(() => expect(r.getByText("Batches I see")).toBeTruthy());
});

const side = <T,>(data?: T, failed = false) => ({ data, failed });
const sides = (o: Partial<Sides> = {}): Sides => ({ batches: side(), help: side(), gone: side(), boards: {}, ...o });
it("facts are filled in beside the names, and an older server still tells about a hidden batch", async () => {
  mockAnswer = fine;
  const list = await liveStudents.list();
  expect(mockAsked).toEqual(["/admin/students"]);
  const bare = joinSides(list, sides());
  expect(bare.batches).toEqual([expect.objectContaining({ id: "b1", size: 2, hidden: false })]);
  expect(bare.students[0]).toMatchObject({ nextOpd: undefined, cases: null });
  // The server says it in words, and a date nobody can read must never take the page down.
  for (const wrote of ["Messaged yesterday", "2026-12-20 09:10:00.123+00", ""]) expect(joinSides(list, sides({ help: side([{ id: "u1", reasons: [], wrote }]) })).students.length).toBe(list.students.length);
  expect(joinSides(list, sides({ help: side([{ id: "u1", reasons: [], wrote: "Messaged yesterday" }]) })).students.find((x) => x.id === "u1")?.already).toBe("Messaged yesterday");
  const full = joinSides(list, sides({ batches: side(await liveStudents.sides!.batches()), help: side([{ id: "u1", reasons: [{ key: "quiet" as const, words: "Quiet" }], wrote: null }]), boards: { b1: side([{ id: "u1", onList: true, cases: { done: 1, asked: 8, extra: 0 }, left: 7, papersDue: 0, next: null }]) } }));
  expect(full.students[0]).toMatchObject({ opd: true, nextOpd: null, cases: { done: 1, asked: 8 }, reasons: [{ key: "quiet" }], fixes: ["opdDay"] });
  expect(full.hidden).toEqual({ batches: [{ id: "b2", name: "Batch B" }], students: 70, people: [] });
});

it("a stale answer that calls a listed batch hidden drops nobody", async () => {
  mockAnswer = fine;
  const r = joinSides(await liveStudents.list(), sides({ batches: side([{ id: "b1", name: "Batch A", state: "running", starts: null, ends: null, size: 2, hidden: true }]) }));
  expect(r.batches[0]!.hidden).toBe(false);
});
