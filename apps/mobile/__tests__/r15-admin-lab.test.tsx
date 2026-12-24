/**
 * Round 15: Lab work for admins on the phone, read only. The list with its
 * filters (cohort, practical, name), and one student's practical with the
 * numbers, the report and the checklist. A view-only admin reads it too.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { AdminLabMarksScreen, AdminLabRecordScreen, AdminLabScreen, labListItems, labMarkLine, labReportLine } from "@/admin/screens/lab";
import { LearningScreen } from "@/admin/screens/learning";
import { todoHref } from "@/admin/safe";
import { session } from "@/auth";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("lab work rules", () => {
  it("words the report line as the website does", () => {
    expect(labReportLine({ report: null })).toEqual({ text: "No report yet", tone: "quiet" });
    expect(labReportLine({ report: { met: 6, total: 6, hasText: true } })).toEqual({ text: "6 of 6 checks", tone: "ok" });
    expect(labReportLine({ report: { met: 6, total: 6, hasText: false } }).tone).toBe("warn");
  });
  it("groups loaded rows under each practical with the server's counts", () => {
    const base = { cohortId: null, cohort: "No cohort", expTitle: "", at: "", mode: "timed", modeLabel: "Timed", usable: true, key: null, runs: 1, report: null, snippet: null };
    const rows = [{ ...base, userId: "1", name: "Asha", exp: "a" }, { ...base, userId: "2", name: "Ravi", exp: "a" }];
    const d = { practicals: [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }], counts: { a: 250, b: 0, c: 4 } };
    // Every page in: an empty practical says so; one whose rows are on a later page is not drawn yet.
    expect(labListItems(d, rows, "", false).map((x) => (x.kind === "head" ? `h:${x.id}:${x.count}` : x.row.name))).toEqual(["h:a:250", "Asha", "Ravi", "h:b:0"]);
    expect(labListItems(d, rows, "", true).map((x) => (x.kind === "head" ? `h:${x.id}` : x.row.name))).toEqual(["h:a", "Asha", "Ravi"]);
    expect(labListItems(d, rows, "b", false).map((x) => (x.kind === "head" ? `h:${x.id}` : ""))).toEqual(["h:b"]);
  });
  it("a Home to-do for /admin/lab opens the app screen", () => {
    expect(todoHref("/admin/lab")).toEqual({ app: "/admin/lab" });
  });
});

describe("as an admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });
  beforeEach(() => {
    mock.reset();
    params.mockReturnValue({});
  });

  it("Teaching opens Lab work", async () => {
    await render(<LearningScreen />);
    await waitFor(() => expect(screen.getByTestId("learn-lab")).toBeTruthy());
  });

  it("lists who did each practical and filters by cohort", async () => {
    await render(<AdminLabScreen />);
    await waitFor(() => expect(screen.getAllByText("Ananya Iyer").length).toBeGreaterThan(0), { timeout: 4000 });
    expect(screen.getByText("Rohan Mehta")).toBeTruthy();
    expect(screen.getByText("2 of 5")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lab-work-filter"));
    await fireEvent.press(await screen.findByText("No batch"));
    await fireEvent.press(screen.getByTestId("lab-work-filter-apply"));
    await waitFor(() => expect(screen.queryAllByText("Ananya Iyer")).toHaveLength(0));
    expect(screen.getByText("Rohan Mehta")).toBeTruthy();
  });

  it("opens one record with the numbers, the report and the checklist", async () => {
    params.mockReturnValue({ userId: "s-ananya", exp: "stroop" });
    await render(<AdminLabRecordScreen />);
    await waitFor(() => expect(screen.getByTestId("lab-report")).toBeTruthy(), { timeout: 4000 });
    expect(screen.getByText("Average time by condition")).toBeTruthy();
    expect(screen.getByText("Discusses the result")).toBeTruthy();
    expect(screen.getByText("Nothing written.")).toBeTruthy();
    expect(mock.log().every((l) => l.method === "GET")).toBe(true);
  });

  it("a student with no run of the practical shows No record", async () => {
    params.mockReturnValue({ userId: "s-rohan", exp: "mental-rotation" });
    await render(<AdminLabRecordScreen />);
    await waitFor(() => expect(screen.getByTestId("lab-none")).toBeTruthy(), { timeout: 4000 });
    expect(screen.getByText("No record")).toBeTruthy();
  });

  it("hides one experiment and marks it checked, one switch each", async () => {
    await render(<AdminLabMarksScreen />);
    await waitFor(() => expect(screen.getByTestId("lab-mark-stroop")).toBeTruthy(), { timeout: 4000 });
    expect(screen.getAllByText(labMarkLine({ hidden: false, checked: false }))).toHaveLength(3);
    fireEvent.press(screen.getByTestId("lab-mark-stroop"));
    fireEvent.press(await screen.findByTestId("lab-mark-show"));
    await waitFor(() => expect(screen.getByText("Hidden from students · Not checked yet")).toBeTruthy(), { timeout: 4000 });
    await waitFor(() => expect(mock.log().some((l) => l.method === "POST" && l.path.startsWith("/admin/lab/experiments"))).toBe(true));
  });

  it("search asks the server", async () => {
    await render(<AdminLabScreen />);
    await waitFor(() => expect(screen.getByText("Rohan Mehta")).toBeTruthy(), { timeout: 4000 });
    fireEvent.changeText(screen.getByTestId("lab-search"), "rohan");
    await waitFor(() => expect(mock.log().some((l) => l.path.includes("q=rohan"))).toBe(true), { timeout: 4000 });
    await waitFor(() => expect(screen.queryAllByText("Ananya Iyer")).toHaveLength(0), { timeout: 4000 });
  });
});

describe("as a view-only admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  it("can read the list", async () => {
    mock.reset();
    params.mockReturnValue({});
    await render(<AdminLabScreen />);
    await waitFor(() => expect(screen.getByText("Rohan Mehta")).toBeTruthy(), { timeout: 4000 });
  });
  it("sees the experiment marks but cannot change them", async () => {
    mock.reset();
    await render(<AdminLabMarksScreen />);
    await waitFor(() => expect(screen.getByTestId("lab-mark-stroop")).toBeTruthy(), { timeout: 4000 });
    fireEvent.press(screen.getByTestId("lab-mark-stroop"));
    fireEvent.press(await screen.findByTestId("lab-mark-show"));
    expect(mock.log().some((l) => l.method === "POST")).toBe(false);
    expect(screen.queryByText(/^Hidden from students/)).toBeNull();
  });
});
