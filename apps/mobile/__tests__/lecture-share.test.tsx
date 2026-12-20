/**
 * Lecture sharing in the admin app: exactly which lectures a student has now
 * (with where each comes from), giving and taking away, a cohort's lectures,
 * all saved at once with "Saved", the real count and Undo. Plus Complete /
 * Reopen a cohort, and counts that never show more finished than held.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { adminMock } from "@/admin/mock";
import { lectureShareState } from "@/admin/mock-lecture-share";
import { safeRow, cohortFrom } from "@/admin/safe";
import { personLecturesFrom } from "@/admin/live";
import {
  CohortDone,
  CohortLectures,
  heldMeta,
  StudentLectures,
} from "@/admin/screens/lecture-share";
import { session } from "@/auth";
import { render } from "./utils";

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading")
    await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("counts", () => {
  it("finished never shows more than they have now (no '4 of 4' after 4 were taken away)", () => {
    const r = safeRow({ id: "u", email: "a@x.org", lecturesDone: 4, lecturesAvailable: 1 });
    expect([r.lecturesDone, r.lecturesAvailable]).toEqual([1, 1]);
    const c = cohortFrom({ people: [{ id: "u", done: 4, available: 1 }] }, "c2");
    expect([c.people[0]!.done, c.people[0]!.available]).toEqual([1, 1]);
  });
  it("reads a broken lectures answer without crashing", () => {
    expect(
      personLecturesFrom(
        { held: [{ id: "l", state: "weird", fromCohorts: [null, { id: "c" }] }, {}] },
        "u",
      ),
    ).toMatchObject({
      userId: "u",
      openCount: 1,
      held: [{ id: "l", state: "open", fromCohorts: [{ id: "c", name: "Cohort" }], given: false }],
      others: [],
    });
  });
  it("says where a lecture comes from", () => {
    expect(
      heldMeta({
        id: "l",
        title: "T",
        courseId: "k",
        courseTitle: "Psych",
        week: 2,
        state: "locked",
        fromCohorts: [{ id: "c", name: "Cohort Two" }],
        given: true,
      }),
    ).toBe("Psych · Week 2 · Cohort Two, and given to them · Locked for now");
  });
});

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });
  beforeEach(() => adminMock.reset());

  it("shows the one lecture a Cohort Two student has, gives one, takes it away, and Undo works", async () => {
    await render(<StudentLectures id="u1" name="Ananya Mehta" />);
    expect((await screen.findByTestId("student-lectures-count")).props.children).toBe(
      "Ananya has 1 lecture right now.",
    );
    expect(screen.queryByTestId("take-l1")).toBeNull();
    await fireEvent.press(screen.getByTestId("give-open"));
    await fireEvent.press(screen.getByTestId("give-l3"));
    expect(
      await screen.findByText(/Given: Mood disorders\. Saved\. Ananya now has 2 lectures\./),
    ).toBeTruthy();
    expect(lectureShareState.grants.get("u1")).toEqual(new Set(["l3"]));
    await fireEvent.press(await screen.findByTestId("take-l3"));
    expect(
      await screen.findByText(/Taken away: Mood disorders\. Saved\. Ananya now has 1 lecture\./),
    ).toBeTruthy();
    expect(lectureShareState.grants.get("u1")).toEqual(new Set());
    expect(screen.queryByTestId("held-l3")).toBeNull();
    await fireEvent.press(screen.getByTestId("student-lectures-undo"));
    expect(await screen.findByText(/Undone\. Saved\. Ananya now has 2 lectures\./)).toBeTruthy();
    expect(lectureShareState.grants.get("u1")).toEqual(new Set(["l3"]));
  });

  it("shares a lecture with a cohort and stops, with the saved count and Undo", async () => {
    await render(<CohortLectures id="c2" />);
    expect((await screen.findByTestId("cohort-lectures-count")).props.children.join("")).toBe(
      "1 of 5 lectures shared with Cohort Two.",
    );
    await fireEvent.press(screen.getByTestId("share-l2"));
    expect(
      await screen.findByText(
        /Shared: The mental state examination\. Saved\. Cohort Two now has 2 lectures\./,
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId("cohort-lectures-undo"));
    expect(await screen.findByText(/Undone\. Saved\. Cohort Two now has 1 lecture\./)).toBeTruthy();
    expect([...lectureShareState.links.get("c2")!]).toEqual(["l1"]);
  });

  it("marks a cohort completed and Undo reopens it", async () => {
    await render(<CohortDone id="c2" name="Cohort Two" completed={false} />);
    await fireEvent.press(screen.getByTestId("cohort-complete"));
    expect(await screen.findByText(/Cohort Two is completed/)).toBeTruthy();
    expect(lectureShareState.completed.get("c2")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("cohort-done-undo"));
    await waitFor(() => expect(lectureShareState.completed.get("c2")).toBeNull());
  });
});

describe("as a View Admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  beforeEach(() => adminMock.reset());

  it("sees the list but cannot take lectures away", async () => {
    lectureShareState.grants.set("u1", new Set(["l2"]));
    await render(<StudentLectures id="u1" name="Ananya Mehta" />);
    expect((await screen.findByTestId("student-lectures-count")).props.children).toBe(
      "Ananya has 2 lectures right now.",
    );
    expect(screen.getByTestId("held-l2")).toBeTruthy();
    expect(screen.queryByTestId("take-l2")).toBeNull();
    expect(screen.queryByTestId("give-open")).toBeNull();
  });
});
