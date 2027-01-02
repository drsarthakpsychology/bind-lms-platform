/** On the OPD day itself: taps without signal show at once, papers can be sent from the start, and a stumble is told truly. */
import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

let mockDay: Record<string, unknown> = {};
let mockVisits: unknown[] = [];
const mockSend = jest.fn();
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));
jest.mock("@/api/queued", () => ({ ...jest.requireActual("@/api/queued"), queueWrite: () => new Promise(() => undefined) }));
jest.mock("@/next/day/use-day", () => ({ useDay: () => mockDay }));
jest.mock("@/next/clinic/data", () => ({ ...jest.requireActual("@/next/clinic/data"), useCases: () => ({ cases: undefined, today: "2026-12-28", refetch: jest.fn() }) }));
jest.mock("@/clinic/visit-upload", () => ({ ...jest.requireActual("@/clinic/visit-upload"), useMyVisits: () => ({ data: { ready: true, visits: mockVisits }, isPending: false, isError: false, refetch: jest.fn() }) }));
jest.mock("@/next/day/send", () => ({ ...jest.requireActual("@/next/day/send"), sendPack: (...a: unknown[]) => mockSend(...a) }));

import type { ClinicOpdDayAnswer } from "@/api/contract";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { session as readSession } from "@/clinic/safe";
import { dayKeys } from "@/next/api/day";
import { cantComeHref, sendsNow, sessionFace, sessionThing, type OpdThing } from "@/next/day/logic";
import { SendPapers } from "@/next/day/papers";
import { PapersBox, PapersButton } from "@/next/day/papers-box";
import { left, reached, undo, whenLeft } from "@/next/day/taps";
import { render } from "./utils";

const DAY = "2026-12-28";
const now = { ms: 0, today: DAY, minute: 700 };
const visit = { assignmentId: "a1", date: DAY, batch: "morning", start: "11:00", end: "13:00", state: "to_send", cases: null, files: [], canSend: true };
const thing = (o: Partial<OpdThing> = {}): OpdThing => ({ kind: "opd", key: "opd-a1", id: "a1", date: DAY, start: "11:00", end: "13:00", place: null, sessionId: "s1", step: "there", life: null, taps: true, leave: null, partners: [], sent: visit, pack: null, from: 2, write: [], ...o }) as unknown as OpdThing;
const life = () => queryClient.getQueryData<ClinicOpdDayAnswer>(dayKeys.life)?.day;

afterEach(() => {
  queryClient.clear();
  netStore.set({ offline: false });
  mockSend.mockClear();
});

describe("taps without signal", () => {
  const old = { date: "2026-12-27", reached: { at: "x", arrivedAt: "x", undoUntil: null }, left: { at: "x", arrivedAt: "x", undoUntil: null, later: false } };
  for (const [name, day] of [["nothing", null], ["yesterday", old]] as const)
    it(`show at once when the phone has saved ${name}`, () => {
      queryClient.setQueryData(dayKeys.life, { v: 1, ready: true, today: "2026-12-27", day });
      reached(DAY);
      expect(life()).toMatchObject({ date: DAY, left: null, reached: { arrivedAt: "" } });
      undo(DAY, "reached");
      expect(life()).toMatchObject({ date: DAY, reached: null });
      whenLeft(DAY, "13:00");
      expect(life()).toMatchObject({ date: DAY, left: { later: true } });
    });
  it("keep what is known of the same day", () => {
    queryClient.setQueryData(dayKeys.life, { v: 1, ready: true, today: DAY, day: { ...old, date: DAY, left: null, partners: [{ name: "Isha" }] } });
    jest.spyOn(Date, "now").mockReturnValue(Date.now() + 60_000);
    left(DAY);
    jest.restoreAllMocks();
    expect(life()).toMatchObject({ reached: { at: "x" }, left: { arrivedAt: "" }, partners: [{ name: "Isha" }] });
  });
});

describe("send papers on the day itself", () => {
  it("opens once the OPD has begun, whatever was tapped", () => {
    for (const step of ["way", "there", "left?"] as const) expect(sendsNow(thing({ step }), now)).toBe(true);
    expect(sendsNow(thing(), { ...now, minute: 659 })).toBe(false);
    for (const step of ["ready", "notgone", "leave", "cancelled", "done"] as const) expect(sendsNow(thing({ step }), now)).toBe(false);
    expect(sendsNow(thing({ sent: { ...visit, canSend: false } as never }), now)).toBe(false);
    expect(sendsNow(thing({ sent: null }), now)).toBe(false);
    expect(sendsNow(thing(), { ...now, today: "2026-12-27" })).toBe(false);
  });
  it("the page offers the PDF instead of Nothing to send", async () => {
    mockVisits = [visit];
    mockDay = { now, list: [thing()], packs: {}, refetch: jest.fn() };
    await render(<SendPapers />);
    expect(screen.getByTestId("paper-choose")).toBeTruthy();
    expect(screen.queryByText("Nothing to send")).toBeNull();
    await screen.unmount();
    mockDay = { ...mockDay, now: { ...now, minute: 600 } };
    await render(<SendPapers />);
    expect(screen.getByText("Nothing to send")).toBeTruthy();
  });
});

describe("papers that wait", () => {
  const pack = { id: "a1", date: DAY, files: [{ key: "k", name: "Case 3.pdf", paperId: "p" }], state: "wait", share: 0, error: null, found: null, falseAlarm: true };
  const both = () => {
    const p = { pack, fault: null, choose: jest.fn(), max: 1 } as never;
    return (
      <>
        <PapersBox t={thing({ step: "going" })} p={p} />
        <PapersButton t={thing({ step: "going" })} p={p} />
      </>
    );
  };
  it("with internet: it did not go, and Try now sends it with what was said before", async () => {
    await render(both());
    expect(screen.getByText("It did not go. Trying again")).toBeTruthy();
    await fireEvent.press(screen.getByText("Try now"));
    expect(mockSend).toHaveBeenCalledWith("a1", true);
  });
  it("without internet it waits", async () => {
    netStore.set({ offline: true });
    await render(both());
    expect(screen.queryByText("It did not go. Trying again")).toBeNull();
    expect(screen.queryByText("Try now")).toBeNull();
  });
});

it("a missed session says Missed in the big words, and says it once", () => {
  const s = readSession({ id: "s1", date: DAY, start: "11:00", end: "12:30", kind: "class", title: "Mood", status: "scheduled", required: true });
  const f = sessionFace(sessionThing(s, "missed", []), now);
  expect(f).toMatchObject({ lead: "It was at 11 am", big: "Missed" });
  expect(f.facts.map((x) => x.text)).toEqual(["Mood"]);
  // A session of long ago without a time.
  expect(sessionFace(sessionThing({ ...s, start: "00:00" }, "missed", []), now).lead).toBe("Monday 28 Dec");
});

it("I can't come names the session, so nobody is asked which one", () => {
  expect(cantComeHref(DAY, "s1")).toBe(`/clinic/cant-come?day=${DAY}&thing=s1`);
  expect(cantComeHref(DAY, null)).toBe(`/clinic/cant-come?day=${DAY}`);
});
