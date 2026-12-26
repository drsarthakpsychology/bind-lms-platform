/**
 * One Requests page, one case PDF for each OPD day, extra cases, Mark present
 * for a class, and the attendance a certificate needs (owner, 23 Dec 2026).
 */
import { File, UploadTask } from "expo-file-system";
import { fireEvent, screen, waitFor, within } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type * as W from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { attendanceLine } from "@/admin/screens/issue";
import { AdminAllowancesScreen } from "@/clinic/admin/allowances";
import { AdminOpdPapersScreen } from "@/clinic/admin/papers";
import { AdminRequestsScreen } from "@/clinic/admin/requests";
import { AdminSessionScreen, canPresent } from "@/clinic/admin/session";
import { AdminTrackersScreen, trackerChips } from "@/clinic/admin/trackers";
import { cohortStore } from "@/clinic/api";
import { caseTarget, casesLine, todayIST } from "@/clinic/logic";
import { clinicMock } from "@/clinic/mock";
import { PATIENT_DETAILS, readRequests, requestCost } from "@/clinic/requests";
import * as S from "@/clinic/safe";
import { PapersScreen } from "@/clinic/screens/papers";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);
async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
const toastIs = (t: string | RegExp) => wf(() => expect(String(screen.getByTestId("toast").props.children)).toMatch(t));

beforeAll(async () => {
  await session.boot();
});
beforeEach(() => {
  mock.reset();
  cohortStore.set({ id: null });
});
afterEach(() => {
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
  jest.restoreAllMocks();
});

describe("words", () => {
  it("extra cases never change the base", () => {
    expect(caseTarget(8, 0)).toBe("8");
    expect(caseTarget(10, 2)).toBe("8 + 2 extra");
    expect(casesLine(3, 10, 2)).toBe("3 of 8 + 2 extra cases done");
  });
  it("what a request costs", () => {
    expect(requestCost(null)).toBeNull();
    expect(requestCost({ uses: 1, left: 2, over: false })).toBe("Uses 1 leave, 2 left");
    expect(requestCost({ uses: 2, left: 0, over: true })).toBe("Uses 2 leaves, none left");
  });
  it("an answer with missing parts never breaks the page", () => {
    expect(readRequests({}).sections).toEqual({ leave: { waiting: [], decided: [] }, opd: { waiting: [], decided: [] }, online: { waiting: [], decided: [] } });
  });
  it("the attendance needed is the batch's own number, 80 from an older server", () => {
    expect(S.trackers({ rows: [] }).attendanceMin).toBe(80);
    expect(S.trackers({ rows: [], attendanceMin: 0 }).attendanceMin).toBe(0);
    expect(trackerChips(60)[1]!.label).toBe("Under 60%");
    const a = { min: { u: 80, v: 80, w: 80 }, percent: { u: 79, v: 80, w: null } };
    expect(attendanceLine(a, "u")).toEqual({ text: "Attendance 79%, needs 80%", low: true });
    expect(attendanceLine(a, "v")).toEqual({ text: "Attendance 80%", low: false });
    expect(attendanceLine(a, "w")).toEqual({ text: "No attendance yet", low: false });
    expect(attendanceLine(undefined, "u")).toBeNull();
    const some = { ...a, cases: { u: { done: 7, needed: 8 }, v: { done: 7, needed: 8 }, w: null } };
    expect(attendanceLine(some, "u")).toEqual({ text: "7 of 8 cases. Attendance 79%, needs 80%", low: true });
    expect(attendanceLine(some, "v")).toEqual({ text: "7 of 8 cases. Attendance 80%", low: true });
  });
  it("Mark present: only from the start on, never on leave, never when both times are there", () => {
    const r = { inAt: null, outAt: null, state: "missing" as const, leaveAt: null };
    expect(canPresent(r, "before")).toBe(false);
    expect(canPresent(r, "running")).toBe(true);
    expect(canPresent({ ...r, inAt: "x" }, "over")).toBe(true);
    expect(canPresent({ ...r, inAt: "x", outAt: "y" }, "over")).toBe(false);
    expect(canPresent({ ...r, state: "leave" }, "over")).toBe(false);
  });
});

describe("Requests, one page", () => {
  beforeEach(() => signInAs("admin@example.com"));

  it("three parts; Approve acts at once, Undo makes it wait again", async () => {
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminRequestsScreen />));
    for (const id of ["leave", "opd", "online"]) await wf(() => expect(screen.getByTestId(`req-${id}`)).toBeTruthy());
    expect(within(screen.getByTestId("req-lv4")).getByText("More than allowed")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("req-lv1-approve"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/requests/decide", { source: "leave", id: "lv1", decision: "approve" }));
    await toastIs(/Approved\. The student is told\.$/);
    expect(clinicMock.state().leaves.find((l) => l.id === "lv1")?.status).toBe("approved");
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(clinicMock.state().leaves.find((l) => l.id === "lv1")?.status).toBe("pending"));
    expect(post).toHaveBeenLastCalledWith("/clinic/admin/requests/decide", { source: "leave", id: "lv1", decision: "take_back" });
  });

  it("Decline with a reason; Take back later from Decided; online goes through the same page", async () => {
    await render(withToast(<AdminRequestsScreen />));
    await fireEvent.press(await screen.findByTestId("req-or1-decline", {}, { timeout: 8000 }));
    await fireEvent.changeText(await screen.findByTestId("req-decline-note"), "Please come in person");
    const post = jest.spyOn(api, "post");
    await fireEvent.press(screen.getByTestId("req-decline-go"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/requests/decide", { source: "online", id: "or1", decision: "decline", note: "Please come in person" }));
    await fireEvent.press(await screen.findByTestId("req-online-decided", {}, { timeout: 8000 }));
    await wf(() => expect(screen.getByText("Your note: Please come in person")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("req-or1-back"));
    await wf(() => expect(screen.getByTestId("req-or1-approve")).toBeTruthy());
  });

  it("travel partners: one Approve moves them together; days still missing stay on the page", async () => {
    const real = api.get.bind(api);
    const x = { id: "ch1", section: "opd", source: "change", userId: "u1", name: "Asha Rao", roll: null, what: "Move to the evening", reason: null, status: "waiting", note: null, createdAt: "x", decidedAt: null, leaves: null, partners: { names: "Ravi", note: null } };
    const post = jest.spyOn(api, "post").mockResolvedValue({ ok: true, status: "approved", message: "Approved. The student is told.", giveDay: { userId: "u1", dates: ["2026-12-28"] } } as never);
    jest.spyOn(api, "get").mockImplementation((async (path: string, o?: unknown) => (path === "/clinic/admin/requests" ? { v: 1, cohorts: [], cohortId: "c2", canWrite: true, needsDay: post.mock.calls.length ? [{ userId: "u1", name: "Asha Rao", dates: ["2026-12-28"] }] : [], sections: { leave: {}, opd: { waiting: [x], decided: [] }, online: {} } } : real(path, o as never))) as never);
    await render(withToast(<AdminRequestsScreen />));
    await wf(() => expect(screen.getByText("Travels with Ravi, so they move together.")).toBeTruthy());
    expect(screen.queryByTestId("req-ch1-alone")).toBeNull();
    await fireEvent.press(screen.getByTestId("req-ch1-approve"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/requests/decide", { source: "change", id: "ch1", decision: "approve", partners: "together" }));
    // The server keeps saying so until a day is given; the row opens the picker with her picked.
    await wf(() => expect(screen.getByTestId("req-needs-u1")).toBeTruthy());
  });

  it("a cancelled OPD says so, with the suggested day", async () => {
    const real = api.get.bind(api);
    const needsDay = [{ userId: "u1", name: "Asha Rao", dates: ["2026-12-28"], cancelled: ["2026-12-28"], suggested: { date: "2026-12-30", batch: "morning" } }];
    jest.spyOn(api, "get").mockImplementation((async (path: string, o?: unknown) => (path === "/clinic/admin/requests" ? { v: 1, cohorts: [], cohortId: "c2", canWrite: true, needsDay, sections: { leave: {}, opd: {}, online: {} } } : real(path, o as never))) as never);
    await render(withToast(<AdminRequestsScreen />));
    await wf(() => expect(screen.getByText(/^OPD cancelled on .*28 Dec.*Suggested: .*30 Dec.*, morning\. Tap to give a day$/)).toBeTruthy());
  });

  it("a View Admin reads and cannot decide", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminRequestsScreen />);
    await wf(() => expect(screen.getByTestId("req-lv1")).toBeTruthy());
    expect(screen.queryByTestId("req-lv1-approve")).toBeNull();
  });
});

describe("one PDF for an OPD day", () => {
  const V: W.ClinicAdminVisitCase = { assignmentId: "a1", date: "2026-12-21", batch: "morning", start: "11:00", end: "14:00", state: "waiting", cases: 2, paperId: "p1", fileName: "x.pdf", sentAt: "2026-12-21T09:00:00Z", note: null, canSend: false, userId: "u3", name: "Riya Shah", roll: null, attendance: "none" };
  const visits = (o: Partial<W.ClinicAdminVisitCases>): W.ClinicAdminVisitCases => ({ v: 1, ready: true, cohorts: [], cohortId: "c2", waiting: [], sentBack: [], accepted: [], notSent: [], ...o });
  const serve = (d: W.ClinicAdminVisitCases, canReview = true) => {
    const real = api.get.bind(api);
    jest.spyOn(api, "get").mockImplementation((async (path: string, o?: unknown) => (path === "/clinic/admin/opd/visits" ? d : path === "/clinic/admin/opd/papers" ? { ...((await real(path, o as never)) as object), canReview } : real(path, o as never))) as never);
  };

  it("student: the number of cases and one PDF for each go together, once", async () => {
    await signInAs("ananya@example.com");
    (UploadTask as unknown as jest.Mock).mockImplementation(() => ({ cancel: jest.fn(), uploadAsync: async () => ({ status: 200, body: "" }) }));
    (File.pickFileAsync as jest.Mock).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///day.pdf", name: "day.pdf", size: 2048 } }).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///two.pdf", name: "two.pdf", size: 3000 } }).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///three.pdf", name: "three.pdf", size: 4000 } });
    const day = ((await api.get("/clinic/opd/visits")) as W.ClinicMyVisitCases).visits.find((v) => v.state === "to_send")!;
    const id = `send-${day.assignmentId}`;
    const post = jest.spyOn(api, "post");
    await render(withToast(<PapersScreen />));
    await fireEvent.press(await screen.findByTestId(`${id}-form-next`, {}, { timeout: 8000 }));
    await wf(() => expect(screen.getByText(/Add your PDF first|Add the PDF of case 1/)).toBeTruthy());
    expect(post).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId(`${id}-form-cases-more`));
    await fireEvent.press(screen.getByTestId(`${id}-form-pdf`));
    await wf(() => expect(screen.getByTestId(`${id}-form-pdf-file`).props.children).toBe("day.pdf"));
    for (const n of [2, 3]) {
      await fireEvent.press(screen.getByTestId(`${id}-form-pdf-${n}`));
      await wf(() => expect(screen.getByTestId(`${id}-form-pdf-${n}-file`)).toBeTruthy());
    }
    const sends = () => post.mock.calls.filter((c) => String(c[0]).endsWith("/send"));
    // The patient's details first: without the tick nothing leaves the phone.
    await fireEvent.press(screen.getByTestId(`${id}-form-next`));
    await wf(() => expect(screen.getByText(PATIENT_DETAILS.missing)).toBeTruthy());
    expect(post).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId(`${id}-form-clean-Yes, I agree`));
    await fireEvent.press(screen.getByTestId(`${id}-form-next`));
    expect(await screen.findByText(/The admin approves it, then you are present and the cases count/, {}, { timeout: 8000 })).toBeTruthy();
    await fireEvent.press(screen.getByTestId("visit-sent-go"));
    expect(sends()).toEqual([[expect.any(String), { paperIds: [expect.any(String), expect.any(String), expect.any(String)], cases: 3, detailsRemoved: true }]]);
    await wf(() => expect(within(screen.getByTestId(`sent-${day.assignmentId}`)).getByText("Waiting for approval")).toBeTruthy());
    (UploadTask as unknown as jest.Mock).mockReset();
  });

  it("admin: Accept is one tap, with Undo", async () => {
    await signInAs("admin@example.com");
    serve(visits({ waiting: [V] }));
    const post = jest.spyOn(api, "post").mockImplementation((async (_p: string, b: W.ClinicVisitDecideBody) => (b.decision === "accept" ? { state: "accepted", message: "Accepted. 2 cases counted. Marked present." } : { state: "waiting", message: "Taken back. The cases and the attendance are undone." })) as never);
    await render(withToast(<AdminOpdPapersScreen />));
    await fireEvent.press(await screen.findByTestId("visit-a1-accept", {}, { timeout: 8000 }));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/visits/p1", { decision: "accept", cases: 2 }));
    await toastIs(/^Riya Shah: Accepted\. 2 cases counted\. Marked present\.$/);
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(post).toHaveBeenLastCalledWith("/clinic/admin/opd/visits/p1", { decision: "take_back" }));
  });

  it("admin: a scan and a false alarm carry a mark", async () => {
    await signInAs("admin@example.com");
    serve(visits({ waiting: [{ ...V, check: { scan: true, found: ["phone"] } }] }));
    await render(withToast(<AdminOpdPapersScreen />));
    expect(await screen.findByText("Scan, please look", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.getByText("Please look: this may hold a phone number. The student chose false alarm.")).toBeTruthy();
  });

  it("admin: Send back needs what to fix; an accepted one can be taken back", async () => {
    await signInAs("admin@example.com");
    serve(visits({ waiting: [V], accepted: [{ ...V, assignmentId: "a2", paperId: "p2", state: "accepted", attendance: "present" }] }));
    const post = jest.spyOn(api, "post").mockResolvedValue({ state: "sent_back", message: "Sent back. The student is told why." } as never);
    await render(withToast(<AdminOpdPapersScreen />));
    await fireEvent.press(await screen.findByTestId("visit-a1-back", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("visit-back-go"));
    await wf(() => expect(screen.getByText("Write what the student has to fix.")).toBeTruthy());
    expect(post).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("visit-back-note"), "Page 2 is missing");
    await fireEvent.press(screen.getByTestId("visit-back-go"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/visits/p1", { decision: "send_back", note: "Page 2 is missing" }));
    await fireEvent.press(screen.getByTestId("visits-accepted"));
    await fireEvent.press(await screen.findByTestId("visit-a2-undo"));
    await wf(() => expect(post).toHaveBeenLastCalledWith("/clinic/admin/opd/visits/p2", { decision: "take_back" }));
  });

  it("admin: patient details showing is one tap in Send back", async () => {
    await signInAs("admin@example.com");
    serve(visits({ waiting: [V] }));
    const post = jest.spyOn(api, "post").mockResolvedValue({ state: "sent_back", message: "Sent back. The student is told why." } as never);
    await render(withToast(<AdminOpdPapersScreen />));
    await fireEvent.press(await screen.findByTestId("visit-a1-back", {}, { timeout: 8000 }));
    expect(screen.getByText(PATIENT_DETAILS.check)).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("visit-back-details"));
    await fireEvent.press(screen.getByTestId("visit-back-go"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/visits/p1", { decision: "send_back", note: PATIENT_DETAILS.note }));
  });

  it("without the review permission there is nothing to press but Open PDF", async () => {
    await signInAs("viewadmin@example.com");
    serve(visits({ waiting: [V] }), false);
    await render(<AdminOpdPapersScreen />);
    await wf(() => expect(screen.getByTestId("visit-a1-pdf")).toBeTruthy());
    expect(screen.queryByTestId("visit-a1-accept")).toBeNull();
    expect(screen.queryByTestId("visit-a1-back")).toBeNull();
  });
});

describe("extra cases, attendance needed, Mark present", () => {
  beforeEach(() => signInAs("admin@example.com"));

  it("gives extra cases with no note, and takes one gift away again", async () => {
    const post = jest.spyOn(api, "post");
    const del = jest.spyOn(api, "del");
    await render(withToast(<AdminAllowancesScreen />));
    await fireEvent.press(await screen.findByTestId("allow-u5", {}, { timeout: 8000 }));
    await fireEvent.press(await screen.findByTestId("edit-extra-plus"));
    await fireEvent.press(screen.getByTestId("edit-save"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/extras", { cohortId: "c2", userId: "u5", count: 1 }));
    await wf(() => expect(screen.getByText(/8 \+ 3 extra cases/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId("allow-u5"));
    await fireEvent.press(await screen.findByTestId("edit-extra-ex1-remove"));
    await wf(() => expect(del).toHaveBeenCalledWith("/clinic/admin/opd/case-extras/ex1"));
    await wf(() => expect(screen.getByText(/8 \+ 1 extra cases/)).toBeTruthy());
  });

  it("the attendance needed: a whole number from 0 to 100, and the chip follows it", async () => {
    const put = jest.spyOn(api, "put");
    await render(withToast(<AdminTrackersScreen />));
    await fireEvent.press(await screen.findByTestId("trk-min", {}, { timeout: 8000 }));
    await fireEvent.changeText(await screen.findByTestId("trk-min-value"), "101");
    await fireEvent.press(screen.getByTestId("trk-min-save"));
    await wf(() => expect(screen.getByText("Write a whole number from 0 to 100.")).toBeTruthy());
    expect(put).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("trk-min-value"), "60");
    await fireEvent.press(screen.getByTestId("trk-min-save"));
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/admin/attendance-min", { cohortId: "c2", min: 60 }));
    await wf(() => expect(within(screen.getByTestId("trk-min")).getByText("60%")).toBeTruthy());
  });

  it("Mark present fills check-in and check-out for one student; Undo removes only that", async () => {
    // A class that is over: yesterday or before, so the time of day the test runs at never matters.
    const x = clinicMock.state().sessions.filter((s) => s.kind === "class" && s.date < todayIST() && !s.cancelled && s.cohortIds.includes("c2")).at(-1)!;
    delete clinicMock.state().scans[`${x.id}|u3`];
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: x.id });
    const post = jest.spyOn(api, "post");
    await render(withToast(<AdminSessionScreen />));
    await fireEvent.press(await screen.findByTestId("roster-u3-present", {}, { timeout: 8000 }));
    await wf(() => expect(post).toHaveBeenCalledWith(`/clinic/admin/sessions/${x.id}/attendance/bulk`, { userIds: ["u3"], action: "present" }));
    await wf(() => expect(clinicMock.state().scans[`${x.id}|u3`]).toMatchObject({ inAt: expect.any(String), outAt: expect.any(String) }));
    await toastIs(/ is present\.$/);
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(clinicMock.state().scans[`${x.id}|u3`]).toBeUndefined());
  });
});
