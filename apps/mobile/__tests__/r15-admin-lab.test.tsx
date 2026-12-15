/**
 * Round 15: Lab work for admins on the phone, read only. The list with its
 * filters (cohort, practical, name), and one student's practical with the
 * numbers, the report and the checklist. A view-only admin reads it too.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { AdminLabRecordScreen, AdminLabScreen, labListItems, labReportLine } from "@/admin/screens/lab";
import { AdminMoreScreen } from "@/admin/screens/more";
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
  it("groups rows under each practical and filters by name on the phone", () => {
    const base = { cohortId: null, cohort: "No cohort", expTitle: "", at: "", mode: "timed", modeLabel: "Timed", usable: true, key: null, runs: 1, report: null, snippet: null };
    const d = { practicals: [{ id: "a", title: "A" }, { id: "b", title: "B" }], rows: [{ ...base, userId: "1", name: "Asha", exp: "a" }, { ...base, userId: "2", name: "Ravi", exp: "a" }] };
    expect(labListItems(d, "", "").map((x) => (x.kind === "head" ? `h:${x.id}:${x.count}` : x.row.name))).toEqual(["h:a:2", "Asha", "Ravi", "h:b:0"]);
    expect(labListItems(d, "rav", "a").map((x) => (x.kind === "head" ? `h:${x.id}` : x.row.name))).toEqual(["h:a", "Ravi"]);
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

  it("More opens Lab work", async () => {
    await render(<AdminMoreScreen />);
    await waitFor(() => expect(screen.getByTestId("more-lab")).toBeTruthy());
  });

  it("lists who did each practical and filters by cohort", async () => {
    await render(<AdminLabScreen />);
    await waitFor(() => expect(screen.getAllByText("Ananya Iyer").length).toBeGreaterThan(0), { timeout: 4000 });
    expect(screen.getByText("Rohan Mehta")).toBeTruthy();
    expect(screen.getByText("2 of 5")).toBeTruthy();
    fireEvent.press(screen.getByText("No cohort"));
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
});
