/** The people who want to join and the colleges: who stands first, and that each tap sends only what was changed. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(), post: jest.fn(async () => ({ saved: true })), del: jest.fn(async () => ({ deleted: true })) } }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ role: "super" }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/college/c1", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({ id: "c1" }) }));

import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { crmAddDays, type College } from "@/api/contract-crm";
import { AboveHost, todayIn } from "@/next/kit";
import { liveStudents } from "@/next/api/students-live";
import type { Enquiry } from "@/next/api/students";
import { enquiryGroup, enquiryLine, shownEnquiries } from "@/next/students/logic";
import { nextLine, StepPanel } from "@/next/crm/parts";
import { collegeLine } from "@/next/crm/colleges";
import { oneNumber } from "@/next/students/open";
import CollegePage from "@/next/crm/college";
import { PasteColleges } from "@/next/crm/paste";

const TODAY = todayIn();
const person = (name: string, over: Partial<Enquiry> = {}): Enquiry => ({ key: name, name, email: "", phone: "9000000001", stage: "called", asked: "", message: null, source: "", how: "other", day: TODAY, lastTouch: null, callBack: null, paid: null, invited: false, studentId: null, batch: null, step: "talked", from: "website", lost: null, fresh: false, ...over });
const on = (node: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 740 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        {node}
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const tap = (node: unknown) => act(async () => void fireEvent.press(node as never));
afterEach(() => {
  queryClient.clear();
  jest.clearAllMocks();
});

describe("who to call", () => {
  const people = [person("Soon", { callBack: crmAddDays(TODAY, 3) }), person("Quiet"), person("New", { fresh: true, step: "new" }), person("Late", { callBack: crmAddDays(TODAY, -2), step: "price" }), person("Gone", { step: "lost", lost: "price" }), person("Payer", { step: "paid" })];
  it("late first, then today and new ones, then no day, then the coming days", () => {
    const list = shownEnquiries(people, "contact", null, "");
    expect(list.map((e) => e.name)).toEqual(["Late", "New", "Quiet", "Soon"]);
    expect(list.map((e) => enquiryGroup(e))).toEqual(["Today and late", "Today and late", "No day yet", "Coming days"]);
  });
  it("one step, where they came from, and a name looked for in everybody", () => {
    expect(shownEnquiries(people, "lost", null, "").map((e) => e.name)).toEqual(["Gone"]);
    expect(shownEnquiries(people, "all", "event", "")).toEqual([]);
    expect(shownEnquiries(people, "contact", null, "pay").map((e) => e.name)).toEqual(["Payer"]);
    expect(enquiryLine(people[3]!)).toBe("Price sent");
  });
  it("an older server sends no step: it is read from the stage of before", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ key: "k", name: "Riya", email: "r@example.com", stage: "no_reply", source: "call form", isStudent: false, isEnquiry: true, joined: false, cohorts: [], timeline: [], facts: [] });
    expect(await liveStudents.enquiry("k")).toMatchObject({ step: "lost", lost: "no_answer", from: "website", crmReady: false });
  });
});

describe("how did it go", () => {
  it("no answer: again in two days, and nothing else is sent", async () => {
    const save = jest.fn();
    const r = await on(<StepPanel open called onClose={jest.fn()} title="How did it go?" steps={[{ id: "a", label: "Step A" }]} step="a" next={crmAddDays(TODAY, -1)} onSave={save} />);
    await tap(r.getByText("No answer"));
    expect(r.queryByText("Step A")).toBeNull();
    await tap(r.getByTestId("step-save"));
    expect(save).toHaveBeenCalledWith({ call: "no_answer", next: crmAddDays(TODAY, 2) });
  });
});

describe("the words", () => {
  it("the next day reads as a sentence, also when it is late", () => {
    const line = (d: string) => nextLine(d, "2027-01-10");
    expect(["2027-01-09", "2027-01-10", "2027-01-11", "2027-01-13", "2027-02-05"].map(line)).toEqual(["1 day late.", "Today.", "Next: tomorrow.", "Next: in 3 days.", "Next: 5 Feb."]);
  });
  it("two numbers in one field: the first is called, and one number with a stroke stays whole", () => {
    expect(oneNumber("9000000001 / 9000000002")).toBe("9000000001");
    expect(oneNumber("079/20000000")).toBe("079/20000000");
    expect(oneNumber("+91 90000 00001")).toBe("+91 90000 00001");
  });
  it("First asked is the first time, and an older server leaves it out", async () => {
    const p = { key: "k", name: "Riya", email: "r@example.com", stage: "new", isEnquiry: true, enquiredAt: "2027-01-05T06:00:00Z", timeline: [], facts: [] };
    (api.get as jest.Mock).mockResolvedValueOnce({ ...p, firstEnquiredAt: "2026-12-01T06:00:00Z" }).mockResolvedValueOnce(p);
    expect(await liveStudents.enquiry("k")).toMatchObject({ day: "2027-01-05", firstDay: "2026-12-01" });
    expect((await liveStudents.enquiry("k")).firstDay).toBeUndefined();
  });
});

describe("one college", () => {
  const college: College = { id: "c1", name: "Example College", city: "North Town", kind: null, stage: "called", score: { need: null, door: null, students: null, distance: null, money: null }, contact: "", role: "", phone: "9000000001", email: "", next: null, touched: "2027-01-01T00:00:00Z" };
  it("the city stands first in a row", () => expect(collegeLine(college)).toBe("North Town · Called"));
  it("Resting brings its own day, three months from now", async () => {
    (api.get as jest.Mock).mockResolvedValue({ v: 1, college, notes: [], canWrite: true });
    queryClient.setQueryData(["next", "crm", "college", "c1"], { v: 1, college, notes: [], canWrite: true });
    const r = await on(<CollegePage />);
    expect(r.getByText("Called. No day yet.")).toBeTruthy();
    await tap(r.getByTestId("college-next"));
    await tap(r.getByText("Resting"));
    await tap(r.getByTestId("step-save"));
    expect(api.post).toHaveBeenCalledWith("/admin/colleges/c1", { stage: "resting", next: crmAddDays(TODAY, 91) });
  });
  it("a pasted list is looked at first, and saved only then", async () => {
    const row = { line: 1, name: "Example College", city: "North Town", kind: null, contact: "", role: "", phone: "", email: "", note: "", skip: null };
    (api.post as jest.Mock).mockResolvedValueOnce({ rows: [row, { ...row, line: 2, skip: "have" }], fresh: 1, saved: 0, cut: 0 }).mockResolvedValueOnce({ rows: [], fresh: 1, saved: 1, cut: 0 });
    const r = await on(<PasteColleges onClose={jest.fn()} />);
    await act(async () => void fireEvent.changeText(r.getByTestId("paste-text"), "Example College, North Town"));
    await tap(r.getByTestId("paste-look"));
    expect(api.post).toHaveBeenLastCalledWith("/admin/colleges/paste", { text: "Example College, North Town", save: false });
    expect(r.getByText("Already in the list")).toBeTruthy();
    await tap(r.getByTestId("paste-save"));
    expect(api.post).toHaveBeenLastCalledWith("/admin/colleges/paste", { text: "Example College, North Town", save: true });
  });
});
