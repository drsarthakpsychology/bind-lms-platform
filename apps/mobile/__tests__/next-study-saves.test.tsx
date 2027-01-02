/** What a student did is kept and shown: a lecture, a section, a recording, a mock test, and the printed certificate. */
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { router } from "expo-router";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), setParams: jest.fn(), canGoBack: () => true, dismissTo: jest.fn(), navigate: jest.fn() }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/x", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
const mockDid: string[] = [];
let mockArrive: (() => void) | null = null;
jest.mock("@/api/outbox", () => ({
  outbox: {
    add: jest.fn(async () => void mockDid.push("add")),
    flush: jest.fn(() => new Promise<void>((r) => (mockArrive = () => (mockDid.push("sent"), r())))),
    items: () => [],
    state: { get: () => ({ pending: 0, retrying: false }), set: () => undefined, subscribe: () => () => undefined },
  },
}));
let mockTime: (t: number, d: number, playing: boolean) => void = () => undefined;
jest.mock("@/lecture/stream", () => ({
  ...jest.requireActual("@/lecture/stream"),
  LecturePlayer: (p: { onTime: typeof mockTime }) => {
    mockTime = p.onTime;
    return null;
  },
}));
const mockChanged = jest.fn((a: string) => void mockDid.push(a));
jest.mock("@/next/connections", () => ({ ...jest.requireActual("@/next/connections"), changed: (a: string) => mockChanged(a) }));
const mockPlay = jest.fn();
jest.mock("@/practise/api", () => ({ ...jest.requireActual("@/practise/api"), play: (...a: unknown[]) => mockPlay(...a), useRead: () => ({ data: { specs: [{ id: "full", title: "The paper", minutes: 60, marksPerRight: 1, marksPerWrong: 0, sections: [] }], history: [] }, isError: false, refetch: jest.fn() }) }));

import type { Achievements, LectureDetail, ModuleDetail, SectionContent } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { netStore } from "@/api/online";
import { keys, queryClient } from "@/api/queries";
import { api } from "@/auth";
import { saveDraft } from "@/lib/drafts";
import { permissions } from "@/lib/permissions";
import { AboveHost } from "@/next/kit";
import { Lecture } from "@/next/learn/lecture";
import { Section } from "@/next/learn/section";
import { Task } from "@/next/learn/task";
import { CertificatesPage } from "@/next/me/certificates";
import { RequestsPage } from "@/next/me/requests";
import { MockTest } from "@/next/practise/exam/mock";

const view = (el: React.ReactElement) =>
  render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <QueryClientProvider client={queryClient}>
        {el}
        <AboveHost />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 20))));
let answers: Record<string, unknown> = {};
beforeEach(() => {
  mockDid.length = 0;
  mockArrive = null;
  mockParams = {};
  answers = {};
  jest.clearAllMocks();
  queryClient.clear();
  netStore.set({ offline: false });
  jest.spyOn(api, "get").mockImplementation(async (path: string) => {
    if (path in answers) return answers[path] as never;
    throw new ApiFailure("network", "No internet", 0);
  });
});

describe("a lecture", () => {
  const lecture = (completed: boolean) => ({ id: "l1", title: "Memory", number: 1, week: 1, courseId: "c1", courseTitle: "Course", hasVideo: true, durationSeconds: 1000, materials: [], progress: { watchedSeconds: 0, completed }, assignment: null, requiresAssignment: false, next: null, prev: null }) as unknown as LectureDetail;
  const open = async () => {
    mockParams = { lessonId: "l1" };
    queryClient.setQueryData(keys.lecture("l1"), lecture(false));
    await view(<Lecture />);
  };

  it("near its end it is saved first, then the server says if it is watched", async () => {
    await open();
    const ask = jest.spyOn(queryClient, "invalidateQueries");
    await act(async () => mockTime(950, 1000, false));
    await settle();
    expect(mockDid).toEqual(["add"]);
    expect(ask).not.toHaveBeenCalled();
    // Ours is not the word that counts: until the server answered it is not watched.
    expect(screen.queryByText("Watched")).toBeNull();
    answers["/lectures/l1"] = lecture(true);
    await act(async () => mockArrive!());
    expect(await screen.findByText("Watched")).toBeTruthy();
    expect(ask).toHaveBeenCalledWith({ queryKey: keys.lecture("l1") });
  });

  it("in the middle it asks nothing", async () => {
    await open();
    await act(async () => mockTime(500, 1000, false));
    await settle();
    expect(mockDid).toEqual(["add"]);
    expect(mockArrive).toBeNull();
  });

  it("on leaving, the place is sent before the lists are fetched again", async () => {
    await open();
    await act(async () => mockTime(300, 1000, true));
    await act(async () => mockTime(307, 1000, true));
    mockDid.length = 0;
    await screen.unmount();
    await settle();
    expect(mockDid).toEqual(["add"]);
    mockArrive!();
    await settle();
    expect(mockDid).toEqual(["add", "sent", "lecture.change"]);
  });
});

it("a section read without internet is read in the list of sections too", async () => {
  mockParams = { moduleId: "m1", sectionId: "s1" };
  const toc = (id: string) => ({ id, num: id, title: id, part: null, tag: null, level: null, levelCheck: null, isTest: false, words: 200, doneOn: null });
  queryClient.setQueryData(keys.module("m1"), { id: "m1", num: 1, title: "Module", sections: [toc("s1"), toc("s2")] } as unknown as ModuleDetail);
  queryClient.setQueryData(keys.section("m1", "s1"), { moduleId: "m1", moduleNum: 1, moduleTitle: "Module", section: toc("s1"), chunks: [], recall: [], viva: [], mcq: [], links: [], words: [], checkpoints: [], next: null, prev: null } as unknown as SectionContent);
  queryClient.setQueryData(keys.learn, { state: { study: { done: {}, secs: {}, last: null } }, today: "2027-01-02" });
  jest.spyOn(api, "put").mockRejectedValue(new ApiFailure("network", "No internet", 0));
  await view(<Section />);
  await fireEvent.press(screen.getByTestId("section-finish"));
  await waitFor(() => expect(queryClient.getQueryData<ModuleDetail>(keys.module("m1"))!.sections.map((s) => s.doneOn)).toEqual(["2027-01-02", null]));
});

it("a recording that reaches ten minutes is stopped by us and kept", async () => {
  mockParams = { lessonId: "l1" };
  const recorder = { prepareToRecordAsync: jest.fn(async () => undefined), record: jest.fn(), stop: jest.fn(async (): Promise<void> => undefined), uri: "file:///cache/long.m4a" };
  (useAudioRecorder as jest.Mock).mockReturnValue(recorder);
  let turn: (s: { isRecording: boolean; durationMillis: number }) => void = () => undefined;
  const Rec = () => {
    const [s, set] = React.useState({ isRecording: false, durationMillis: 0 });
    React.useEffect(() => void (turn = set), []);
    return s;
  };
  (useAudioRecorderState as jest.Mock).mockImplementation(Rec);
  jest.spyOn(permissions, "read").mockResolvedValue("granted" as never);
  const a = { id: "a1", lessonId: "l1", courseId: "c1", title: "Say it", instructions: "", kind: null, submissionType: "audio", dueAt: null, allowLate: true, maxFiles: 1, maxFileMb: 20, acceptedFormats: [], submission: null };
  queryClient.setQueryData(keys.lecture("l1"), { id: "l1", title: "L", number: 1, assignment: a } as unknown as LectureDetail);
  await view(<Task />);
  expect(screen.getByText("Up to 10 minutes")).toBeTruthy();
  await act(async () => turn({ isRecording: true, durationMillis: 598_000 }));
  expect(recorder.stop).not.toHaveBeenCalled();
  recorder.stop.mockImplementation(async () => turn({ isRecording: false, durationMillis: 0 }));
  await act(async () => turn({ isRecording: true, durationMillis: 599_100 }));
  await settle();
  expect(recorder.stop).toHaveBeenCalledTimes(1);
  expect(await screen.findByText("Listen to it")).toBeTruthy();
});

describe("a mock test whose time is over", () => {
  const open = async () => {
    mockParams = { spec: "full" };
    const q = { id: "q1", stem: "One?", options: ["Yes", "No"] };
    await saveDraft("me:mock:full", { paper: { specId: "full", attemptId: "t1", deadline: Date.now() - 1000, serverNow: Date.now(), sections: [{ title: "A", questions: [q] }] }, skew: 0, answers: {}, flags: {}, seen: {}, times: {}, at: 0 });
    await view(<MockTest />);
  };

  it("while it is being sent there is no way out of it", async () => {
    mockPlay.mockImplementation(() => new Promise(() => undefined));
    await open();
    expect(await screen.findByText("Your paper is being handed in.")).toBeTruthy();
    expect(screen.queryByTestId("hand-in-later")).toBeNull();
  });

  it("when it did not go through he may leave and hand in later", async () => {
    mockPlay.mockRejectedValue(new ApiFailure("network", "No internet", 0));
    await open();
    await fireEvent.press(await screen.findByTestId("hand-in-later"));
    expect(router.back).toHaveBeenCalled();
  });
});

describe("the printed certificate", () => {
  const given = { earned: [{ credentialId: "V1", type: "certificate", kind: "course", status: "issued", title: "Course", issuedAt: "2026-12-20" }], progress: [] } as unknown as Achievements;
  const ask = (items: object[]) => ({ v: 1, ready: true, certificate: true, given: true, standing: { cases: { done: 2, needed: 8 }, attendance: null, ready: false }, items });
  const request = (o: object) => ({ id: "r1", kind: "certificate", status: "waiting", step: null, delivery: "collect", createdAt: "2026-12-21", updatedAt: "2026-12-21", ...o });
  const open = async (el: React.ReactElement, items: object[]) => {
    answers["/achievements"] = given;
    answers["/me/requests"] = ask(items);
    queryClient.setQueryData(keys.achievements, given);
    await view(el);
  };

  it("can be asked for once the certificate is given", async () => {
    await open(<CertificatesPage />, []);
    expect(await screen.findByText("Ask for a printed copy")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("cert-print"));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/requests?ask=certificate", expect.anything()));
  });

  it("is asked for once, and is gone when it was collected", async () => {
    await open(<CertificatesPage />, [request({ status: "ready", step: "posted" })]);
    expect(await screen.findByText("You asked for a printed copy")).toBeTruthy();
    expect(screen.queryByText("Ask for a printed copy")).toBeNull();
    await screen.unmount();
    queryClient.clear();
    await open(<CertificatesPage />, [request({ status: "ready", step: "collected" })]);
    await settle();
    expect(screen.queryByTestId("cert-print")).toBeNull();
  });

  it("its form says so, and lists nothing as missing", async () => {
    mockParams = { ask: "certificate" };
    await open(<RequestsPage />, []);
    expect(await screen.findByText("Ask for a printed copy")).toBeTruthy();
    expect(screen.queryByText("2 of 8 cases")).toBeNull();
    expect(screen.getByTestId("cert-post")).toBeTruthy();
  });
});
