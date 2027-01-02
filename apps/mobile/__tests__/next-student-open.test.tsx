/** What a student still has to do is said where they look: Today, My journey, Me and the task itself. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, usePathname: () => "/assignment/l1", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({ lessonId: "l1" }), useNavigation: () => ({ setOptions: () => undefined }) }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/auth", () => {
  const real = jest.requireActual("@/auth");
  real.api.del = jest.fn(async () => ({ removed: true }));
  return real;
});

import type { AssignmentRow, ClinicVisitCase, CourseRecord, LectureDetail } from "@/api/contract";
import type { ReflectionCase } from "@/api/contract-day";
import { netStore } from "@/api/online";
import { keys, queryClient } from "@/api/queries";
import { api } from "@/auth";
import { EarlierDecisions } from "@/next/clinic/earlier";
import { casesOf, type Case } from "@/next/clinic/logic";
import { dueTasks, firstWrong } from "@/next/day/logic";
import { AboveHost } from "@/next/kit";
import { Task } from "@/next/learn/task";
import { letterLine, openThings, roadOf } from "@/next/me/journey";

const NOW = Date.parse("2026-12-20T06:00:00Z");
const TODAY = "2026-12-20";
const task = (id: string, state: string, dueAt: string | null = null) => ({ id, lessonId: `l-${id}`, lessonTitle: "Lecture", title: id, dueAt, state, status: "not_started" }) as unknown as AssignmentRow;
const refl = (caseId: string, state: "todo" | "late" | "written") => ({ caseId, assignmentId: null, date: "2026-12-10", batch: null, caseNo: 1, accepted: true, state, dueAt: "2026-12-12T18:30:00Z", canEdit: true, written: null }) as unknown as ReflectionCase;
const kase = (n: number, state: Case["state"], o: Partial<Case> = {}): Case => ({ n, state, date: "2026-12-10", start: null, end: null, visitId: `v${n}`, caseNo: 1, sentAt: null, paperId: null, note: null, lastDate: null, reflection: null, ...o });

test("a task that was sent back says so, comes first, and is not simply due or late", () => {
  const [a, b] = dueTasks([task("x", "not_done", "2026-12-21T06:00:00Z"), task("y", "redo", "2026-12-01T06:00:00Z")], NOW);
  expect([a!.id, a!.back, a!.late]).toEqual(["y", true, false]);
  expect(b!.back).toBe(false);
});

test("the reflections still owed are named by their case, also when the server sends no stamps", () => {
  const record = { from: null, to: null, cases: { done: 2, base: 8, extra: 0 } } as unknown as CourseRecord;
  const cases = [kase(1, "accepted", { reflection: refl("r1", "written") }), kase(2, "accepted", { reflection: refl("r2", "late") })];
  const one = roadOf({ record, reflections: [refl("r1", "written"), refl("r2", "late")], cases }).missing.find((m) => m.id === "reflections")!;
  expect(one).toMatchObject({ title: "The reflection for case 2", late: true, met: false, to: "/clinic/reflection/r2" });
  expect(roadOf({ record, reflections: [refl("r1", "written")], cases }).missing.find((m) => m.id === "reflections")).toMatchObject({ met: true });
});

test("what is open: sent back, to do, waiting, done, each with its page", () => {
  const o = openThings({ cases: [kase(1, "accepted"), kase(2, "waiting"), kase(3, "back", { note: "Page 2 is missing" }), kase(4, "send")], tasks: [task("t1", "redo"), task("t2", "not_done"), task("t3", "sent"), task("t4", "accepted")], reflections: [refl("r1", "late")], asks: [{ status: "waiting" }, { status: "declined" }], today: TODAY });
  expect(o.back.map((x) => [x.title, x.sub, x.to])).toEqual([["Case 3", "Page 2 is missing", "/clinic/papers?day=v3"], ["t1", "Do it again", "/assignment/l-t1"]]);
  expect(o.todo.map((x) => x.id)).toEqual(["case-4", "write-r1", "task-t2"]);
  expect([o.waits, o.did]).toEqual(["1 case, 1 task and 1 letter", "1 case and 1 task"]);
});

test("a letter that was declined stays in the line on Me until another is asked for", () => {
  const no = { kind: "letter", status: "declined", createdAt: "2026-12-10" };
  expect(letterLine([no])).toBe(no);
  const again = { kind: "letter", status: "waiting", createdAt: "2026-12-12" };
  expect(letterLine([no, again])).toBe(again);
});

test("of three PDFs one is wrong: that case is named with its reason, the others are not sent back", () => {
  const sent = { assignmentId: "a", date: "2026-12-10", batch: "morning", state: "sent_back", cases: 3, note: "Case 2: Too dark", canSend: true, paperId: "p1", sentAt: null, files: [{ paperId: "p1", name: null, caseNo: 1, fix: false, note: null }, { paperId: "p2", name: null, caseNo: 2, fix: true, note: "Too dark" }, { paperId: "p3", name: null, caseNo: 3, fix: false, note: null }] } as unknown as ClinicVisitCase;
  expect(firstWrong(sent)).toEqual({ no: 2, note: "Too dark" });
  const list = casesOf({ total: 4, done: 0, offline: 0, perVisit: 3, visits: [{ id: "a", date: "2026-12-10", batch: "morning", start: "11:00", end: "13:00", status: "to_log", cases: null, note: null, back: true }] as never, sent: [sent], reflections: [], today: TODAY });
  expect(list.slice(0, 3).map((c) => [c.state, c.note])).toEqual([["waiting", null], ["back", "Too dark"], ["waiting", null]]);
});

test("earlier decisions stay folded until they are asked for", async () => {
  await render(<EarlierDecisions list={[{ at: "2026-12-10T06:00:00Z", decision: "sent_back", reason: "Too dark" }]} />);
  expect(screen.queryByText("Too dark")).toBeNull();
  await fireEvent.press(screen.getByTestId("earlier"));
  expect(screen.getByText("Too dark")).toBeTruthy();
});

const lecture = (state: string): LectureDetail => ({ id: "l1", title: "L", number: 1, assignment: { id: "a1", title: "My task", instructions: null, submissionType: "text", kind: "text", allows: ["text"], resubmit: "until_accepted", dueAt: null, allowLate: true, maxFiles: 1, maxFileMb: 5, acceptedFormats: [], submission: { id: "s", status: "pending_review", state, text: "My words", files: [], submittedAt: "2026-12-20T05:00:00Z", editable: state === "sent", isLate: false, note: null, hasAudio: false, score: null, feedback: null } } }) as unknown as LectureDetail;
const view = async (state: string) => {
  netStore.set({ offline: false });
  queryClient.setQueryData(keys.lecture("l1"), lecture(state));
  await render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}><QueryClientProvider client={queryClient}><Task /><AboveHost /></QueryClientProvider></SafeAreaProvider>);
};
test("a sent task can be taken back; one that is accepted cannot", async () => {
  await view("sent");
  await fireEvent.press(screen.getByTestId("task-take-back"));
  const yes = await screen.findAllByText("Take it back");
  await fireEvent.press(yes[yes.length - 1]!);
  await waitFor(() => expect(api.del).toHaveBeenCalledWith("/assignments/a1/submission"));
  await screen.unmount();
  await view("accepted");
  expect(screen.queryByTestId("task-take-back")).toBeNull();
});
