/**
 * OPD travel pairs and OPD emails, the admin side of the app: an admin links
 * students who travel together (students never see this), unlinks with Undo,
 * sees the days they are apart; the board shows the schedule email (every N
 * days), the "your OPD days changed" email switch and a test send to me or a
 * test account. Older servers send none of it, and nothing new shows.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { changeLine, scheduleLine } from "@/clinic/admin/emails";
import { splitsFor } from "@/clinic/admin/pairs";
import { AdminOpdStudentScreen } from "@/clinic/admin/student-sheet";
import { findPartner, pairTitle, readBoard, readEmailReminders, readPairResult } from "@/clinic/plan";
import { ToastHost } from "@/ds/toast";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);
const DASH = /[\u2013\u2014]/;

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}
const withToast = (ui: React.ReactElement) => (
  <>
    {ui}
    <ToastHost />
  </>
);

beforeAll(async () => {
  await session.boot();
});
afterEach(() => jest.restoreAllMocks());

describe("readers and words", () => {
  it("reads partners and days apart; an older server sends neither and nothing is made up", () => {
    const b = readBoard({
      rows: [{ userId: "a", travelsWith: [{ userId: "b", name: "Ravi", roll: "V-2" }, { name: "no id" }] }, { userId: "b" }],
      pairSplits: [{ pairId: "p", date: "2027-01-05", batch: "morning", userIds: ["a", "b"], text: "Asha and Ravi split on Tue 5 Jan \u2014 Ravi is away." }, { pairId: "p", date: null, batch: null, userIds: [], text: "And 2 more." }, { text: "" }],
    });
    expect(b.rows[0]!.travelsWith).toEqual([{ userId: "b", name: "Ravi", roll: "V-2" }]);
    expect(b.rows[1]!.travelsWith).toBeUndefined();
    expect(b.pairSplits).toHaveLength(2);
    expect(b.pairSplits![0]!.text).not.toMatch(DASH);
    expect(splitsFor(b.pairSplits!, "a")).toHaveLength(2);
    expect(splitsFor(b.pairSplits!, "z")).toHaveLength(0);
    expect(readBoard({}).pairSplits).toBeUndefined();
    expect(readPairResult({ pairId: "p", members: [{ userId: "a" }] }).members[0]).toEqual({ userId: "a", name: null, roll: null });
  });
  it("finds a partner by roll number or a name only one student has", () => {
    const rows = [
      { userId: "b", name: "Ravi K", roll: "V-02" },
      { userId: "c", name: "Mira", roll: "V-03" },
      { userId: "d", name: "Mira", roll: "V-04" },
    ];
    expect(findPartner(" v-03 ", rows)?.userId).toBe("c");
    expect(findPartner("ravi k", rows)?.userId).toBe("b");
    expect(findPartner("Mira", rows)).toBeNull();
    expect(findPartner("", rows)).toBeNull();
    expect(pairTitle([{ userId: "b", name: "Ravi", roll: null }, { userId: "c", name: null, roll: "V-03" }])).toBe("Travels with Ravi and V-03");
  });
  it("email settings read safely, and the lines are plain", () => {
    const e = readEmailReminders({ cohortId: "c", enabled: true, everyDays: 40, sendTime: "18:00", test: { sent: false, reason: "No email \u2013 sorry" } });
    expect(e.everyDays).toBe(14);
    expect(e.changeEmails).toBeUndefined();
    expect(e.test).toEqual({ sent: false, reason: "No email, sorry" });
    expect(scheduleLine({ enabled: true, everyDays: 7, sendTime: "18:00" })).toMatch(/^Every 7 days at .+\. Each lists the student's next OPD days\.$/);
    expect(scheduleLine({ enabled: false, everyDays: 7, sendTime: "18:00" })).toBe("Off.");
    expect(changeLine({ changeEmails: false, changeEmailsReady: false })).toMatch(/database update/);
    for (const line of [scheduleLine({ enabled: true, everyDays: 1, sendTime: "06:00" }), changeLine({ changeEmails: true })]) expect(line).not.toMatch(DASH);
  });
});

describe("travel partners in one student's OPD", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: "u3" });
  });
  afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

  it("links by roll number with Undo, then unlinks with Undo that links them again", async () => {
    const post = jest.spyOn(api, "post");
    const del = jest.spyOn(api, "del");
    await render(withToast(<AdminOpdStudentScreen />));
    await fireEvent.press(await screen.findByTestId("opd-pair-add", {}, { timeout: 8000 }));
    await fireEvent.changeText(screen.getByTestId("opd-pair-find"), "000142");
    await fireEvent.press(await screen.findByTestId("opd-pair-pick-u5"));
    await wf(() => expect(post).toHaveBeenCalledWith("/clinic/admin/opd/pairs", { cohortId: expect.any(String), userIds: ["u3", "u5"] }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Meera Pillai and Sana Khan travel together. The planner keeps them on the same days when it can."));
    await wf(() => expect(screen.getByText("Travels with Sana Khan")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("opd-pair-unlink"));
    await wf(() => expect(del).toHaveBeenCalledWith("/clinic/admin/opd/pairs/u3", { query: { cohort: expect.any(String) } }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Meera Pillai no longer travels with Sana Khan."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(post).toHaveBeenLastCalledWith("/clinic/admin/opd/pairs", { cohortId: expect.any(String), userIds: ["u3", "u5"] }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone. They travel together again."));
  });
  it("a View Admin sees nothing to change, and nothing when not linked", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdStudentScreen />);
    await wf(() => expect(screen.getByTestId("opd-history")).toBeTruthy());
    expect(screen.queryByTestId("opd-pairs")).toBeNull();
    expect(screen.queryByTestId("opd-pair-add")).toBeNull();
  });
});

describe("OPD emails on the board", () => {
  beforeEach(async () => {
    mock.reset();
    await signInAs("admin@example.com");
  });

  it("switches the schedule email and the changed days email with Undo, and saves every how many days", async () => {
    const put = jest.spyOn(api, "put");
    await render(withToast(<AdminOpdBoardScreen />));
    await fireEvent.press(await screen.findByTestId("board-emails-schedule", {}, { timeout: 8000 }));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), enabled: true }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Schedule emails on."));
    await fireEvent.press(screen.getByTestId("board-emails-change"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), changeEmails: true }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Changed days emails on."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), changeEmails: false }));
    await fireEvent.press(screen.getByTestId("board-emails-every-plus"));
    await fireEvent.press(await screen.findByTestId("board-emails-every-save"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), everyDays: 8 }));
  });
  it("sends a test of the changed days email with a chosen student's days, to me", async () => {
    const put = jest.spyOn(api, "put");
    await render(withToast(<AdminOpdBoardScreen />));
    await fireEvent.press(await screen.findByTestId("board-emails-test", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("board-emails-test-kind-change"));
    await fireEvent.changeText(screen.getByTestId("board-emails-test-find"), "meera");
    await fireEvent.press(await screen.findByTestId("board-emails-test-pick-u3"));
    await fireEvent.press(screen.getByTestId("board-emails-test-send"));
    await wf(() => expect(put).toHaveBeenLastCalledWith("/clinic/admin/opd/email-reminders", { cohortId: expect.any(String), test: true, testKind: "change", testAs: "u3", testTo: "me" }));
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Sent. A test email is on its way to you."));
  });
  it("a View Admin sees the settings but cannot change or test them", async () => {
    await signInAs("viewadmin@example.com");
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.getByTestId("board-emails")).toBeTruthy());
    expect(screen.queryByTestId("board-emails-test")).toBeNull();
    expect(screen.queryByTestId("board-emails-every")).toBeNull();
  });
});
