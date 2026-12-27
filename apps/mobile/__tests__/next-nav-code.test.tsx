/**
 * The owner's fault of 27 December: something runs, Show code, "Who is in" threw him to Today. Here the real buttons of
 * the real pages are pressed (the card of Today, Teaching, the code), with the real router and the real addresses.
 */
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent } from "@testing-library/react-native";
import { Stack, Tabs, useNavigationContainerRef } from "expo-router";
import * as React from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.unmock("expo-router");
const mockToday = "2026-12-27";
const mockSession = {
  id: "s1", cohortIds: ["b1"], date: mockToday, start: "11:00", end: "13:00", kind: "discussion", title: "Case discussion", topic: "", status: "planned", place: "Room 2",
  counts: { expected: 13, in: 9, out: 0, late: 0, leave: 0, absent: 0 }, tracking: { ready: true, state: "tracking", canStart: false },
};
const mockQ = (data: unknown) => ({ data, isPending: false, isSuccess: true, refetch: jest.fn() });
jest.mock("@/next/api/teaching", () => ({
  ...jest.requireActual("@/next/api/teaching"),
  useBatch: () => ({ id: "b1", name: "Cohort 1", list: [{ id: "b1", name: "Cohort 1" }], pick: jest.fn() }),
  useSessions: () => mockQ([mockSession]),
  useWork: () => mockQ([]),
  useLectures: () => mockQ({ courses: [] }),
  useClass: () => mockQ({ students: [] }),
  useMistakes: () => mockQ({ items: [] }),
  useSession: () => mockQ({ session: mockSession, tracking: mockSession.tracking, roster: [], leaving: null, steps: null, open: true }),
  sessionCalls: { ...jest.requireActual("@/next/api/teaching").sessionCalls, code: async () => ({ qr: "vibha", code: "ABCDEF", validUntil: new Date(Date.now() + 25_000).toISOString(), refreshInMs: 25_000 }) },
}));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ canWrite: true, role: "super" }) }));
jest.mock("@/next/teaching/words", () => ({ ...jest.requireActual("@/next/teaching/words"), phaseOf: () => "open" }));
// The movement of the cards is not what is tried here.
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));

import { resetPushOnce } from "@/api/prefetch";
import { queryClient } from "@/api/queries";
import { readToday } from "@/next/api/today";
import { giveNav, goBack, open, openTab } from "@/next/nav/open";
import { openTarget } from "@/next/nav/target";
import { CodePage } from "@/next/teaching/code";
import { TeachingHome } from "@/next/teaching/home";
import { LiveDeck } from "@/next/today/live";
// After the pages: it brings its own stand-in for the movements, which the kit cannot use.
import { renderRouter } from "expo-router/testing-library";

const data = readToday({
  now: "2026-12-27T06:20:00.000Z", today: mockToday, canWrite: true, batches: [{ id: "b1", name: "Cohort 1" }],
  live: [
    { id: "s1", type: "session", state: "now", title: "Case discussion", date: mockToday, start: "11:00", end: "13:00", place: "Room 2", opdBatch: null, batches: [{ id: "b1", name: "Cohort 1" }], counts: { expected: 13, in: 9 }, people: [], heldUp: [], tracking: { state: "tracking", canStart: false } },
    { id: "o1", type: "opd", state: "now", title: "OPD", date: mockToday, start: "11:00", end: "14:00", place: null, opdBatch: "morning", batches: [{ id: "b1", name: "Cohort 1" }], counts: { expected: 1 }, people: [{ userId: "u1", name: "Riya Shah", state: "in", reachedAt: "2026-12-27T05:20:00.000Z" }], heldUp: [], tracking: null },
  ],
});
const Page = () => <Text>page</Text>;
function Root() {
  const ref = useNavigationContainerRef();
  React.useEffect(() => giveNav(ref as never), [ref]);
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <Stack />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
const APP = {
  _layout: Root,
  notifications: Page,
  "(admin)/_layout": () => <Stack />,
  "(admin)/(tabs)/_layout": () => (
    <Tabs backBehavior="history">
      {["home", "opd", "teaching", "messages"].map((x) => (
        <Tabs.Screen key={x} name={`admin/${x}`} />
      ))}
    </Tabs>
  ),
  "(admin)/(tabs)/admin/home": () => <LiveDeck d={data} />,
  "(admin)/(tabs)/admin/opd": Page,
  "(admin)/(tabs)/admin/teaching": TeachingHome,
  "(admin)/(tabs)/admin/messages": Page,
  "(admin)/admin/session/[id]/index": Page,
  "(admin)/admin/session/[id]/code": CodePage,
};
type R = Awaited<ReturnType<typeof renderRouter>>;
const go = (fn: () => unknown) =>
  act(async () => {
    fn();
    await jest.advanceTimersByTimeAsync(2000);
  });
const press = (r: R, id: string) => go(() => fireEvent.press(r.getByTestId(id)));
const at = (r: R) => r.getPathname();
const CODE = "/admin/session/s1/code";
const start = async (tab: string) => {
  resetPushOnce();
  const r = await renderRouter(APP as never, { initialUrl: "/admin/home" });
  await go(() => openTab(tab));
  expect(at(r)).toBe(tab);
  return r;
};
/** The code stands: "Who is in" opens the session, and Back leads to where he began. */
async function whoIsIn(r: R, from: string) {
  expect(at(r)).toBe(CODE);
  await press(r, "code-who");
  expect(at(r)).toBe("/admin/session/s1");
  await go(() => goBack("/admin/home"));
  expect(at(r)).toBe(from);
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date("2026-12-27T06:20:00.000Z") });
});
afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

it("from the card of Today", async () => {
  const r = await start("/admin/home");
  await press(r, "live-main");
  await whoIsIn(r, "/admin/home");
});
it("from Teaching", async () => {
  const r = await start("/admin/teaching");
  await press(r, "show-code");
  await whoIsIn(r, "/admin/teaching");
});
it("from a notice that was opened on the OPD tab: the notices, then OPD again", async () => {
  const r = await start("/admin/opd");
  await go(() => open("/notifications"));
  await go(() => openTarget({ screen: "unknown", web: "/admin/clinic/session/s1/code" }));
  await whoIsIn(r, "/notifications");
  await go(() => goBack("/admin/home"));
  expect(at(r)).toBe("/admin/opd");
});
it("Close on the code goes back to the page of the press", async () => {
  const r = await start("/admin/teaching");
  await press(r, "show-code");
  await press(r, "code-close");
  expect(at(r)).toBe("/admin/teaching");
});
it("the running OPD on Today opens the OPD page, and Back is Today", async () => {
  const r = await start("/admin/home");
  await go(() => fireEvent.press(r.getByText("See who is here")));
  expect(r.getPathnameWithParams()).toMatch(/^\/admin\/opd\?/);
  await go(() => goBack("/admin/home"));
  expect(at(r)).toBe("/admin/home");
});
