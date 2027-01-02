/** "I didn't get a case": the student's words, the small page, and the card of the admin, which has nothing to read first. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

const mockPost = jest.fn();
const mockBack = jest.fn();
let mockParams: Record<string, string> = {};
let mockData: unknown = null;
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(async () => mockData), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: () => mockBack(), replace: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/clinic/no-case", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));

import { queryClient } from "@/api/queries";
import { readAdminVisits, readVisitCase } from "@/clinic/requests";
import * as safe from "@/clinic/safe";
import { visitKeys } from "@/clinic/visit-upload";
import { toast } from "@/lib/toast";
import { readToday, todayQuery, type CardOf } from "@/next/api/today";
import { casesOf } from "@/next/clinic/logic";
import { casesNow, opdFace, type OpdThing } from "@/next/day/logic";
import { NoCasePage } from "@/next/day/no-case";
import { Paper } from "@/next/today/paper";
import { askOf, buttonWord, doneWords, said } from "@/next/today/words";

const DAY = "2026-12-28";
const server = (o: Record<string, unknown> = {}) => ({ assignmentId: "a1", date: DAY, batch: "morning", start: "11:00", end: "13:00", state: "waiting", cases: 0, paperId: null, fileName: null, sentAt: `${DAY}T09:00:00.000Z`, note: null, files: [], canSend: true, noCase: { note: "Two came, others took both" }, ...o });
const now = { ms: 0, today: DAY, minute: 900 };
const thing = (o: Record<string, unknown> = {}, step: OpdThing["step"] = "done"): OpdThing => ({ kind: "opd", key: "a1", id: "a1", date: DAY, start: "11:00", end: "13:00", place: null, sessionId: null, step, life: null, taps: true, leave: null, partners: [], sent: readVisitCase(server(o)), pack: null, from: 3, write: [] });
const show = (page: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient as QueryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 740 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>{page}</SafeAreaProvider>
    </QueryClientProvider>,
  );
beforeEach(() => {
  mockPost.mockReset();
  mockBack.mockClear();
});
afterEach(() => queryClient.clear());

describe("the student", () => {
  it("is read from the server, and an older server offers nothing", () => {
    expect(readVisitCase(server())).toMatchObject({ noCase: { note: "Two came, others took both" }, cases: 0 });
    expect(readVisitCase(server({ noCase: undefined, canNoCase: true }))).toMatchObject({ canNoCase: true });
    expect(readVisitCase(server({ noCase: undefined }))).not.toHaveProperty("canNoCase");
  });
  it("the day says it in words, never as a case; the next case stays the next one", () => {
    expect(opdFace(thing(), now, { way: 30, packed: false, list: false, read: null, canRead: false })).toMatchObject({ big: "No case", facts: [{ text: "Sent: no case. Kavya checks it" }] });
    expect(opdFace(thing({ state: "accepted" }), now, { way: 30, packed: false, list: false, read: null, canRead: false })).toMatchObject({ big: "Present" });
    expect(opdFace(thing({ state: "sent_back", note: "Say more" }, "back"), now, { way: 30, packed: false, list: false, read: null, canRead: false })).toMatchObject({ facts: [{ text: "Say more" }], button: { word: "Look at it" } });
    const visits = [{ id: "a1", date: DAY, batch: "morning", start: "11:00", end: "13:00", status: "sent", cases: null, note: null }] as never;
    const sent = [readVisitCase(server())!];
    expect(casesOf({ total: 8, done: 3, offline: 3, perVisit: 1, visits, sent, reflections: [], today: DAY }).filter((c) => c.state === "waiting")).toEqual([]);
    expect(casesNow({ total: 8, done: 3, extras: 0, casesPerVisit: 1, visits, batch: null, batchLocked: true } as never, sent, DAY)).toMatchObject({ done: 3, total: 8, sent: [], next: 4 });
  });
  it("one small page: an empty line may stay empty, Send goes once and the day shows it", async () => {
    mockParams = { day: "a1" };
    mockData = { v: 1, ready: true, cohortId: "c", maxBytes: 1, visits: [server({ state: "to_send", noCase: undefined, canNoCase: true, cases: null })] };
    mockPost.mockResolvedValue(server({ noCase: { note: null } }));
    const said = jest.spyOn(toast, "show");
    const r = await show(<NoCasePage />);
    await act(async () => void fireEvent.press(await r.findByTestId("no-case-send")));
    expect(mockPost).toHaveBeenCalledWith("/clinic/opd/visits/a1/no-case", {});
    expect(mockBack).toHaveBeenCalled();
    // The day itself shows it: no second line that says the same.
    expect(said).not.toHaveBeenCalled();
    said.mockRestore();
    await r.unmount();
  });
  it("an answer the app can not read is still said in words", async () => {
    mockParams = { day: "a1" };
    mockData = { v: 1, ready: true, cohortId: "c", maxBytes: 1, visits: [server({ state: "to_send", noCase: undefined, canNoCase: true, cases: null })] };
    mockPost.mockResolvedValue({});
    const said = jest.spyOn(toast, "show");
    const r = await show(<NoCasePage />);
    await act(async () => void fireEvent.press(await r.findByTestId("no-case-send")));
    expect(said).toHaveBeenCalledWith("Sent. Kavya checks it", undefined);
    said.mockRestore();
    await r.unmount();
  });
  it("a day it is not for offers no Send", async () => {
    mockParams = { day: "a1" };
    mockData = { v: 1, ready: true, cohortId: "c", maxBytes: 1, visits: [server({ state: "to_send", noCase: undefined, cases: null })] };
    queryClient.setQueryData(visitKeys.mine, mockData);
    const r = await show(<NoCasePage />);
    expect(r.queryByTestId("no-case-send")).toBeNull();
    expect(r.getByText("Nothing to send here")).toBeTruthy();
    await r.unmount();
  });
});

describe("the admin", () => {
  const body = { door: "paper", paperId: "a1" };
  const card = { key: "paper:a1", kind: "paper", place: 7, who: { userId: "u1", name: "Isha Verma", roll: null }, batch: null, since: "2026-12-29T09:50:00.000Z", by: null, later: [], swipe: false, readFirst: [{ path: "/clinic/admin/opd/papers/a1/file", name: null, caseNo: null }], actions: [{ key: "accept", main: true, method: "POST", path: "/admin/today/decide", body: { ...body, decision: "accept", cases: 0 }, undo: "hold" }, { key: "sendBack", method: "POST", path: "/admin/today/decide", body: { ...body, decision: "send_back" }, undo: "hold", asks: ["note"] }], about: { source: "visit", date: DAY, batch: "morning", sessionId: "s", sentAt: null, cases: 0, progress: { done: 3, total: 8 }, check: null, reached: null, noCase: { note: "Two came, others took both" } } };
  const today = readToday({ now: "2026-12-30T05:50:00.000Z", today: "2026-12-30", canWrite: true, laterReady: true, cards: [card], counts: { waiting: 1, byKind: { paper: 1 } } });
  const c = today.cards[0] as CardOf<"paper">;
  it("the words: name, what they wrote, and whether they tapped reached", () => {
    const s = said(c, today);
    expect(s).toMatchObject({ kind: "Went, got no case", title: "Isha Verma got no case", quote: "Two came, others took both" });
    expect(s.facts.map((f) => f.text)).toEqual(["Did not tap “I have reached”", "Has 3 of 8 cases. That stays"]);
    expect(buttonWord(c, c.actions[0]!, null, today.today)).toBe("Accept");
    expect(doneWords(c, c.actions[0]!).note).toContain("Present, with 0 cases");
    expect(askOf(c, c.actions[1]!, today.today).reasons.map((r) => r.say).join(" ")).not.toMatch(/blurry|whole PDF/);
  });
  it("Accept is there at once, without a PDF to read", async () => {
    mockParams = { id: "a1", one: "1" };
    mockData = today;
    mockPost.mockResolvedValue({ key: "paper:a1", message: "", undo: { id: "h1", seconds: 10 }, newDays: [], stillOwed: [] });
    queryClient.setQueryData(todayQuery(null).queryKey, today);
    const r = await show(<Paper />);
    await act(async () => void fireEvent.press(r.getByTestId("yes")));
    expect(mockPost).toHaveBeenCalledWith("/admin/today/decide", expect.objectContaining({ paperId: "a1", decision: "accept", cases: 0 }), {});
    await r.unmount();
  });
  it("is read on the lists of papers and of a session", () => {
    const list = readAdminVisits({ ready: true, waiting: [{ ...server({ paperId: "a1" }), userId: "u1", noCase: { note: null, reachedAt: null } }] });
    expect(list.waiting[0]!.noCase).toEqual({ note: null, reachedAt: null });
    const d = safe.sessionDetail({ session: { id: "s" }, rows: [{ userId: "u1", name: "Isha", visit: { state: "waiting", cases: 0, paperId: "a1", files: [], noCase: { note: "x" } } }] });
    expect(d.roster[0]!.visit).toMatchObject({ noCase: { note: "x" }, files: [] });
  });
});
