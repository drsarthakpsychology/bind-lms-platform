/** A case done outside our OPD shows where its paper stands, and the paper is sent from there. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, usePathname: () => "/clinic/case/1", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}), useNavigation: () => ({ setOptions: () => undefined }) }));
jest.mock("@/clinic/pick-pdf", () => ({ pickPdf: jest.fn(async () => ({ uri: "file:///a.pdf", name: "a.pdf", size: 1000, mimeType: "application/pdf" })) }));
jest.mock("@/clinic/papers", () => ({ ...jest.requireActual("@/clinic/papers"), uploadPaper: jest.fn(async () => ({})) }));

import type { ClinicOpdCase, ClinicOpdPaperState } from "@/api/contract";
import { netStore } from "@/api/online";
import { uploadPaper } from "@/clinic/papers";
import { casesLine, casesOf } from "@/next/clinic/logic";
import { OutsideCase } from "@/next/clinic/outside";

beforeEach(() => netStore.set({ offline: false }));

const TODAY = "2026-12-20";
const one = (id: string, state: ClinicOpdPaperState, o: Partial<ClinicOpdCase> = {}, note: string | null = null): ClinicOpdCase => ({
  id, source: "offline", completion: "completed", date: "2026-12-10", label: null, assignmentId: null, paperDueOn: "2026-12-24", history: [],
  papers: [{ kind: "case", state, current: state === "pending" || state === "overdue" ? null : { id: `${id}-p`, kind: "case", version: 1, status: state, bytes: 1, name: "a.pdf", uploadedAt: "2026-12-12T10:00:00Z", late: false, reviewedAt: null, reviewNote: note } }],
  ...o,
});
const list = (outside: ClinicOpdCase[], done = outside.length) => casesOf({ total: 6, done, offline: outside.length, perVisit: 1, visits: [], sent: [], reflections: [], today: TODAY, outside });

test("each one shows its true state, and a checked case is done without a paper", () => {
  const all = list([one("a", "pending"), one("b", "submitted"), one("c", "changes_requested", {}, "Page 2 is missing"), one("d", "approved"), one("e", "pending", { completion: "verified" })]);
  expect(all.slice(0, 5).map((c) => [c.state, c.outside])).toEqual([["send", true], ["waiting", true], ["back", true], ["accepted", true], ["accepted", true]]);
  expect(casesLine(all, TODAY).text).toBe("Case 3 came back: Page 2 is missing");
});
test("they count once: never a second block for the same case, and OPD cases keep their numbers", () => {
  const visits = [{ id: "v", date: "2026-12-15", batch: "morning" as const, start: "11:00", end: "13:00", status: "to_log" as const, cases: null, note: null }];
  const o = { total: 6, done: 2, offline: 2, perVisit: 1, visits, sent: [], reflections: [], today: TODAY };
  const before = casesOf(o).find((c) => c.visitId === "v")!.n;
  const after = casesOf({ ...o, outside: [one("a", "changes_requested"), one("b", "pending")] });
  expect(after.find((c) => c.visitId === "v")!.n).toBe(before);
  expect(after.filter((c) => c.outside)).toHaveLength(2);
});
test("a paper that came back says why, and a new PDF goes to that case", async () => {
  await render(<OutsideCase c={list([one("c", "rejected", {}, "This is another patient")])[0]!} today={TODAY} />);
  expect(screen.getByText("Not accepted")).toBeTruthy();
  expect(screen.getByText("This is another patient")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("outside-choose"));
  await fireEvent.press(await screen.findByTestId("outside-send"));
  await waitFor(() => expect(uploadPaper).toHaveBeenCalledWith("c", "case", expect.objectContaining({ name: "a.pdf" }), expect.any(Function), expect.any(Object)));
});
test("a checked case asks for nothing, and a PDF may still be added", async () => {
  await render(<OutsideCase c={list([one("e", "approved", { completion: "verified", papers: [{ kind: "case", state: "approved", current: null }] })])[0]!} today={TODAY} />);
  expect(screen.queryByTestId("outside-choose")).toBeNull();
  expect(screen.getByText("Accepted")).toBeTruthy();
  expect(screen.getByTestId("outside-change")).toBeTruthy();
});
