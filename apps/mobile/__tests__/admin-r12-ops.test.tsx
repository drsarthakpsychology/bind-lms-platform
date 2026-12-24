/**
 * Round 12, the owner runs the school from his phone: make and change a
 * cohort, his devices with Sign out other devices, lessons Hidden / Yet to
 * be live / Unlocked with a confirm, the Database updates panel, and the More
 * rows a view-only admin no longer sees.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { AdminCohortScreen, AdminCohortsScreen } from "@/admin/screens/cohorts";
import { AdminDevicesScreen, devicesFootnote } from "@/admin/screens/devices";
import { AdminLessonsScreen, statusChangeWords } from "@/admin/screens/lessons";
import { AdminMoreScreen, AdminTechnicalScreen } from "@/admin/screens/more";
import { AdminSystemScreen } from "@/admin/screens/system";
import { opsMock } from "@/admin/mock-ops";
import { closesLesson, cohortChanges, cohortDatesProblem, cohortNameProblem, devicesFrom, lessonsFrom, lessonTitleProblem, stepsFrom, stepsSummary } from "@/admin/ops";
import { session } from "@/auth";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("round 12 rules", () => {
  it("cohort name and dates", () => {
    expect(cohortNameProblem("  ")).toMatch(/name/);
    expect(cohortNameProblem("Test mode one")).toMatch(/test mode/);
    expect(cohortNameProblem("Cohort Three")).toBeNull();
    expect(cohortDatesProblem("2027-02-01", "2027-01-01")).toMatch(/before/);
    expect(cohortDatesProblem("2027-01-01", "")).toBeNull();
  });
  it("an edit sends only what changed", () => {
    const before = { name: "Cohort Two", status: "active", starts: "2026-11-02", ends: null };
    expect(cohortChanges(before, { name: "Cohort Two ", status: "active", starts: "2026-11-02", ends: "" })).toEqual({});
    expect(cohortChanges(before, { name: "Cohort 2", status: "ended", starts: "", ends: "2027-04-30" })).toEqual({ name: "Cohort 2", status: "ended", startsOn: null, endsOn: "2027-04-30" });
  });
  it("lesson words and rules", () => {
    expect(closesLesson("unlocked", "hidden")).toBe(true);
    expect(closesLesson("hidden", "live")).toBe(false);
    expect(statusChangeWords("Lecture 3", "live", "unlocked")).toMatchObject({ confirm: "Open it", danger: false });
    expect(statusChangeWords("Lecture 3", "unlocked", "hidden").body).toMatch(/progress is kept/);
    // Hidden to Coming soon shows the lecture (with a lock): not a warning, and not called "Lock".
    const show = statusChangeWords("Lecture 3", "hidden", "live");
    expect(show.danger).toBe(false);
    expect(`${show.title} ${show.confirm}`).not.toMatch(/\bLock\b/);
    expect(show.body).toMatch(/with a lock/);
    expect(statusChangeWords("Lecture 3", "unlocked", "live")).toMatchObject({ confirm: "Close it", danger: true });
    expect(lessonTitleProblem(" ")).toMatch(/title/);
    for (const f of ["unlocked", "live", "hidden"] as const) for (const w of ["unlocked", "live", "hidden"] as const) expect(JSON.stringify(statusChangeWords("L", f, w))).not.toMatch(/[\u2013\u2014]/);
  });
  it("reads broken answers without crashing", () => {
    expect(lessonsFrom({ courses: [{ id: "c", lessons: [{ id: "l", status: "weird" }, { title: "no id" }] }] }).courses[0]!.lessons).toEqual([{ id: "l", title: "Lesson", week: null, status: "unlocked", hasVideo: false }]);
    expect(lessonsFrom({ statusReady: false, courses: [{ id: "c", lessons: [{ id: "l", status: "hidden" }] }] }).courses[0]!.lessons[0]!.status).toBe("unlocked");
    expect(devicesFrom(null)).toEqual({ lines: [], browsersReady: true, phonesReady: true });
    expect(stepsFrom({ steps: [{ id: "x", state: "?" }, {}] })).toMatchObject({ waiting: 0, steps: [{ id: "x", state: "unknown", canCheck: true }] });
    expect(devicesFootnote({ browsersReady: false, phonesReady: true })).toMatch(/Browsers/);
    expect(stepsSummary([{ state: "waiting", canCheck: true }])).toMatch(/^1 update is waiting/);
    expect(stepsSummary([{ state: "applied", canCheck: true }])).toBe("Every update is in. Nothing is waiting.");
    expect(stepsSummary([{ state: "unknown", canCheck: false }])).toBe("One update cannot be checked from here.");
  });
});

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });
  beforeEach(() => opsMock.reset());

  it("makes a cohort from the Cohorts screen", async () => {
    await render(<AdminCohortsScreen />);
    await fireEvent.press(await screen.findByTestId("cohort-make"));
    await fireEvent.press(screen.getByTestId("cohort-save"));
    expect(await screen.findByTestId("cohort-error")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("cohort-name"), "Cohort Four");
    await fireEvent.press(screen.getByTestId("cohort-save"));
    await waitFor(() => expect(opsMock.state().cohorts.map((c) => c.name)).toEqual(["Cohort Four"]));
  });

  it("changes a cohort from its page", async () => {
    params.mockReturnValue({ id: "c2" });
    await render(<AdminCohortScreen />);
    await fireEvent.press(await screen.findByTestId("cohort-more"));
    await fireEvent.press(await screen.findByTestId("cohort-edit"));
    expect(await screen.findByTestId("cohort-ends")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("cohort-name"), "");
    await fireEvent.press(screen.getByTestId("cohort-save"));
    expect(await screen.findByText("Give the batch a name.")).toBeTruthy();
  });

  it("signs out other devices after a confirm, and this phone stays", async () => {
    await render(<AdminDevicesScreen />);
    expect(await screen.findByText("You are here")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("devices-sign-out-others"));
    expect(screen.getByText("Sign out other devices?")).toBeTruthy();
    expect(opsMock.state().devices).toHaveLength(3);
    await fireEvent.press(screen.getByTestId("confirm-go"));
    await waitFor(() => expect(opsMock.state().devices.map((d) => d.id)).toEqual(["p1"]));
    expect(await screen.findByText("Only this phone is signed in.")).toBeTruthy();
  });

  it("signs out one other device after a confirm", async () => {
    await render(<AdminDevicesScreen />);
    await fireEvent.press(await screen.findByTestId("device-p2"));
    expect(screen.getByText(/Sign out Old phone/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("confirm-go"));
    await waitFor(() => expect(opsMock.state().devices.map((d) => d.id)).toEqual(["p1", "0123456789abcdef"]));
  });

  it("unlocks a lesson with one tap and a confirm, and renames one", async () => {
    await render(<AdminLessonsScreen />);
    expect(await screen.findByTestId("lessons-more")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    await fireEvent.press(screen.getByTestId("lesson-state-unlocked"));
    expect(screen.getByText(/Open Lecture 3/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("confirm-go"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons[2]!.status).toBe("unlocked"));

    await fireEvent.press(await screen.findByTestId("lesson-l4"));
    await fireEvent.press(screen.getByTestId("lesson-edit"));
    await fireEvent.changeText(screen.getByTestId("lesson-title"), "Lecture 4: Anxiety");
    await fireEvent.press(screen.getByTestId("lesson-save"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons[3]!.title).toBe("Lecture 4: Anxiety"));
  });

  it("showing a hidden lesson as coming soon is not a warning", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l4"));
    await fireEvent.press(screen.getByTestId("lesson-state-live"));
    expect(screen.getByText(/Show Lecture 4: Anxiety disorders as coming soon/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("confirm-go"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons[3]!.status).toBe("live"));
  });

  it("an older server without these routes shows the calm soon state", async () => {
    opsMock.offline(true);
    try {
      await render(<AdminLessonsScreen />);
      expect(await screen.findByTestId("soon")).toBeTruthy();
      await render(<AdminDevicesScreen />);
      expect(await screen.findByTestId("soon")).toBeTruthy();
      await render(<AdminSystemScreen />);
      await screen.findByTestId("admin-system");
      await waitFor(() => expect(screen.queryByTestId("db-steps")).toBeNull());
    } finally {
      opsMock.offline(false);
    }
  });

  it("hiding a lesson asks first and names what happens", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l1"));
    await fireEvent.press(screen.getByTestId("lesson-state-hidden"));
    expect(screen.getByText(/disappears from every student's course/)).toBeTruthy();
    expect(opsMock.state().lessons[0]!.lessons[0]!.status).toBe("unlocked");
  });

  it("System shows which database updates are waiting, with file names", async () => {
    await render(<AdminSystemScreen />);
    expect(await screen.findByTestId("db-steps")).toBeTruthy();
    expect(screen.getByText(/2 updates are waiting/)).toBeTruthy();
    expect(screen.getByText(/Paste the file if it is not done yet/)).toBeTruthy();
    expect(screen.getByText(/2026_12_06_attendance_tracking\.sql/)).toBeTruthy();
  });

  it("More offers the new screens and the people tools", async () => {
    await render(<AdminMoreScreen />);
    for (const id of ["more-cohorts", "more-remove", "more-technical"]) expect(await screen.findByTestId(id)).toBeTruthy();
    await render(<AdminTechnicalScreen />);
    for (const id of ["more-devices", "more-system", "more-test-mode", "more-admins"]) expect(await screen.findByTestId(id)).toBeTruthy();
  });
});

describe("as a view-only admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  beforeEach(() => opsMock.reset());

  it("More hides Remove people and Admins, and keeps Devices", async () => {
    await render(<AdminMoreScreen />);
    expect(await screen.findByTestId("more-technical")).toBeTruthy();
    expect(screen.queryByTestId("more-remove")).toBeNull();
    await render(<AdminTechnicalScreen />);
    expect(await screen.findByTestId("more-devices")).toBeTruthy();
    expect(screen.queryByTestId("more-admins")).toBeNull();
  });

  it("cannot make or change a cohort, or change a lesson", async () => {
    await render(<AdminCohortsScreen />);
    await screen.findByTestId("admin-cohorts");
    expect(screen.queryByTestId("cohort-make")).toBeNull();
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    expect(screen.queryByTestId("lesson-title")).toBeNull();
    expect(screen.queryByTestId("lesson-state-unlocked")).toBeNull();
    expect(screen.getAllByTestId("locked").length).toBeGreaterThan(0);
    expect(opsMock.state().lessons[0]!.lessons[2]!.status).toBe("live");
  });

  it("can still sign out their own other devices", async () => {
    await render(<AdminDevicesScreen />);
    await fireEvent.press(await screen.findByTestId("devices-sign-out-others"));
    await fireEvent.press(screen.getByTestId("confirm-go"));
    await waitFor(() => expect(opsMock.state().devices.map((d) => d.id)).toEqual(["p1"]));
  });

  it("System's database updates show no file names", async () => {
    await render(<AdminSystemScreen />);
    expect(await screen.findByTestId("db-steps")).toBeTruthy();
    expect(screen.queryByText(/\.sql/)).toBeNull();
  });
});
