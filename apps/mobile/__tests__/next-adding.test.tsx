/** New students: what is said about each login email, the next steps, and an enquiry that had only a phone number. */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

let mockParams: Record<string, string> = {};
jest.mock("@/auth", () => ({ ...jest.requireActual("@/auth"), api: { ...jest.requireActual("@/auth").api, get: jest.fn(), post: jest.fn() } }));
jest.mock("@/lib/open", () => ({ openLink: jest.fn() }));
jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureDetector: ({ children }: { children: unknown }) => children }));
jest.mock("@/admin/role", () => ({ ...jest.requireActual("@/admin/role"), useAdminRole: () => ({ role: "super" }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/admin/students/add", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));

import { router } from "expo-router";
import { ApiFailure } from "@/api/errors";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { openLink } from "@/lib/open";
import type { Asked, Certificates, EnquiryList, Given, StudentPage } from "@/next/api/students";
import type { EmailCheck } from "@/next/api/students-types";
import { studentListQuery, studentsApi } from "@/next/api/students";
import { liveStudents } from "@/next/api/students-live";
import { AboveHost } from "@/next/kit";
import AddPage from "@/next/students/add";
import CertificatesPage from "@/next/students/certificates";
import EnquiriesPage from "@/next/students/enquiries";
import { matters } from "@/next/students/logic";
import { callStudent } from "@/next/today/live";

const on = (node: React.ReactElement) =>
  render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        {node}
        <AboveHost />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const tap = (node: unknown) => act(async () => void fireEvent.press(node as never));
/** The answers come in on a timer. */
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 60))));
/** A second tap in the same moment counts as one, and a button says Done before it can be pressed again. */
const pause = () => act(async () => void (await new Promise((r) => setTimeout(r, 1300))));
const post = api.post as jest.Mock;
const WAITING = "Account ready, email failed: Today's emails are used up. It is waiting and goes first when emails are sent again.";
const body = { people: [{ email: "a@x.in", name: "", mobile: "" }], batchId: "b1", firstDay: "2027-01-05", lecturesOnly: false, opd: true, mail: true };

beforeEach(() => {
  mockParams = {};
  netStore.set({ offline: false });
});
afterEach(() => {
  queryClient.clear();
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe("the answer of the server", () => {
  const rows = [
    { email: "a@x.in", outcome: "created", mailed: true, id: "u1", waiting: false },
    { email: "b@x.in", outcome: "created", mailed: false, reason: WAITING, id: "u2", waiting: true },
    { email: "c@x.in", outcome: "created", mailed: false, reason: "Account ready, email failed: refused", id: "u3", waiting: false },
    { email: "d@x.in", outcome: "added", mailed: false, reason: "Account ready, email failed: refused", id: "u4", waiting: false },
    { email: "e@x.in", outcome: "added", mailed: false, id: "u5", waiting: false },
  ];
  it("only an email that waits goes tomorrow; a refused one is named, also for somebody who had an account", async () => {
    post.mockResolvedValueOnce({ rows, invalid: [] });
    const r = await liveStudents.add(body);
    expect(r).toMatchObject({ added: 5, mailed: 1, tomorrow: 1, ids: ["u1", "u2", "u3", "u4", "u5"] });
    expect(r.failed).toEqual(["c@x.in", "d@x.in"].map((email) => ({ email, reason: "Account ready, email failed: refused", in: true })));
  });
  it("an older server says it only in words", async () => {
    post.mockResolvedValueOnce({ rows: rows.map(({ id: _id, waiting: _w, ...x }) => x), invalid: [] });
    const r = await liveStudents.add(body);
    expect([r.tomorrow, r.failed.length, r.ids]).toEqual([1, 2, []]);
  });
});

describe("the page", () => {
  const start = async (email: string, known: EmailCheck[] = []) => {
    jest.spyOn(studentsApi, "batches").mockResolvedValue([{ id: "b1", name: "Batch", state: "running", starts: null, ends: null, size: 3, hidden: false }]);
    jest.spyOn(studentsApi, "checkEmails").mockResolvedValue(known);
    const r = await on(<AddPage />);
    await settle();
    await act(async () => void fireEvent.changeText(r.getByTestId("one-email"), email));
    await tap(r.getByTestId("add-next"));
    await pause();
    return r;
  };
  it("a refused email is named with Try again, nobody is counted twice, and the next steps know who it is", async () => {
    const add = jest
      .spyOn(studentsApi, "add")
      .mockResolvedValueOnce({ added: 1, mailed: 0, tomorrow: 0, ids: ["u1"], failed: [{ email: "a@x.in", reason: "Email refused", in: true }] })
      .mockResolvedValueOnce({ added: 1, mailed: 1, tomorrow: 0, ids: ["u1"], failed: [] });
    const r = await start("a@x.in");
    await tap(r.getByTestId("add-yes"));
    expect(r.getByText("Email refused")).toBeTruthy();
    expect(r.queryByText(/go tomorrow/)).toBeNull();
    await tap(r.getByText("Try this one again"));
    expect(add).toHaveBeenCalledTimes(2);
    expect(r.getAllByText("1 student added").length).toBeGreaterThan(0);
    expect(r.queryByText("2 students added")).toBeNull();
    await pause();
    await tap(r.getByText("Give an OPD day"));
    await settle();
    expect((router.push as jest.Mock).mock.calls[0]![0]).toBe("/admin/opd/seat?who=u1");
  });

  const lead = { key: "k", name: "Riya", email: "", phone: "9000000001" } as never;
  it("only a phone number: the email goes on the enquiry first, once, and the student is made from there", async () => {
    mockParams = { enquiry: "k" };
    jest.spyOn(studentsApi, "enquiry").mockResolvedValue(lead);
    const email = jest.spyOn(studentsApi, "addEmail").mockResolvedValue({ key: "k2" });
    const add = jest.spyOn(studentsApi, "add").mockRejectedValueOnce(new ApiFailure("network", "No answer.", 0)).mockResolvedValueOnce({ added: 1, mailed: 1, tomorrow: 0, ids: [], failed: [] });
    const r = await start("a@x.in");
    await tap(r.getByTestId("add-yes"));
    await pause();
    expect(r.getByText(/Press Add again/)).toBeTruthy();
    await tap(r.getByTestId("add-yes"));
    expect(email.mock.calls).toEqual([["k", "a@x.in"]]);
    expect(add.mock.calls.map((c) => c[0].enquiry)).toEqual(["k2", "k2"]);
  });
  it("another person has that email: nobody is added, and that person can be opened", async () => {
    mockParams = { enquiry: "k" };
    jest.spyOn(studentsApi, "enquiry").mockResolvedValue(lead);
    jest.spyOn(studentsApi, "addEmail").mockRejectedValue(new ApiFailure("conflict", "Another person already has this email.", 409, { openKey: "o1" }));
    const add = jest.spyOn(studentsApi, "add");
    const r = await start("a@x.in");
    await tap(r.getByTestId("add-yes"));
    expect(add).not.toHaveBeenCalled();
    await tap(r.getByText("Open"));
    expect((router.push as jest.Mock).mock.calls[0]![0]).toBe("/admin/enquiry/o1");
  });
  it("that email is a student of another batch: this batch is added, as the check said", async () => {
    mockParams = { enquiry: "k" };
    jest.spyOn(studentsApi, "enquiry").mockResolvedValue(lead);
    jest.spyOn(studentsApi, "addEmail").mockRejectedValue(new ApiFailure("conflict", "Another person already has this email.", 409, { openKey: "o1" }));
    const add = jest.spyOn(studentsApi, "add").mockResolvedValue({ added: 1, mailed: 0, tomorrow: 0, ids: ["u1"], failed: [] });
    const r = await start("a@x.in", [{ email: "a@x.in", is: "elsewhere", words: null }]);
    await tap(r.getByTestId("add-yes"));
    expect(add.mock.calls.map((c) => c[0].enquiry)).toEqual(["k"]);
  });
});

describe("a printed certificate is asked for", () => {
  const ask: Asked = { id: "r1", kind: "certificate", studentId: "u1", name: "Riya Shah", title: "Printed certificate, to collect", words: "No date given", stage: "asked", delivery: "collect", address: null, standing: null, day: "2027-01-02" };
  const given = (o: Partial<Given>): Given => ({ id: "c1", studentId: "u1", name: "Riya Shah", title: "T", type: "certificate", kind: "Completion", day: "2027-01-01", state: "valid", stateWords: "Valid", email: "", emailWords: "", emailBad: false, page: null, canCorrect: false, hasPdf: false, ...o });
  const show = async (list: Given[]) => {
    jest.spyOn(studentsApi, "certificates").mockResolvedValue({ asked: [ask], given: list, emailsWait: 0 } satisfies Certificates);
    const r = await on(<CertificatesPage />);
    await settle();
    await tap(r.getByTestId("ask-r1"));
    return r;
  };
  it("before it is given the one button gives it", async () => {
    const r = await show([given({ type: "badge" }), given({ id: "c2", state: "cancelled" })]);
    expect(r.queryByTestId("ask-next")).toBeNull();
    await tap(r.getByTestId("ask-give"));
    expect((router.push as jest.Mock).mock.calls[0]![0]).toBe("/admin/certificates/give?who=u1");
  });
  it("once given it can be marked printed", async () => {
    const r = await show([given({})]);
    expect(r.getByTestId("ask-next")).toBeTruthy();
    expect(r.queryByTestId("ask-give")).toBeNull();
  });
});

it("opening WhatsApp for many writes down the touch and moves nobody to Talked", async () => {
  const one = { key: "k", name: "Riya", email: "", phone: "9000000001", stage: "new", asked: "", message: null, source: "", how: "other", day: "2027-01-01", lastTouch: null, callBack: null, paid: null, invited: false, studentId: null, batch: null, step: "new", from: "website", lost: null, fresh: true } as const;
  jest.spyOn(studentsApi, "enquiries").mockResolvedValue({ items: [one, { ...one, key: "k2", name: "Kabir", phone: "9000000002" }], emailsLeft: null } satisfies EnquiryList);
  const change = jest.spyOn(studentsApi, "change").mockResolvedValue(undefined as never);
  const r = await on(<EnquiriesPage />);
  await settle();
  await tap(r.getByTestId("enquiry-pick"));
  await tap(r.getByTestId("enquiry-k"));
  await tap(r.getByTestId("enquiry-message"));
  await tap(r.getByTestId("send-whatsapp"));
  await tap(r.getByTestId("send-next"));
  await tap(r.getByText("9000000001"));
  expect(change).toHaveBeenCalledWith("k", { touch: "whatsapp" });
});

describe("Call in a running class", () => {
  const list = { students: [{ id: "u1", mobile: "90000 00001" }, { id: "u2", mobile: null }] } as never;
  it("waits for the names instead of saying there is no number", async () => {
    const ask = jest.spyOn(queryClient, "fetchQuery").mockResolvedValue(list);
    await callStudent("u1");
    expect(ask).toHaveBeenCalledWith(studentListQuery);
    expect(openLink).toHaveBeenCalledWith("tel:9000000001");
  });
  it("uses the names that are there, and asks nothing without internet", async () => {
    const ask = jest.spyOn(queryClient, "fetchQuery");
    netStore.set({ offline: true });
    queryClient.setQueryData(studentListQuery.queryKey, list);
    await callStudent("u1");
    await callStudent("u2");
    expect(openLink).toHaveBeenCalledTimes(1);
    expect(ask).not.toHaveBeenCalled();
  });
});

it("the next OPD day is said once on the page of a student who does OPD", () => {
  const p = { state: "active", login: "in", batches: [{ id: "b", name: "B" }], waits: { papers: 0, missing: 0 }, reasons: [], sessions: null, cases: null, startsOn: null, nextOpd: { date: "2027-01-08", time: null, with: null } } as unknown as StudentPage;
  expect(matters({ ...p, opd: true }, "2027-01-02")[0]!.words).toBe("On track.");
  expect(matters({ ...p, opd: false }, "2027-01-02")[0]!.words).toMatch(/^On track\. OPD /);
});
