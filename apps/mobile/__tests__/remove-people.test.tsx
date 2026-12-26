/**
 * Remove people (More > Remove people, and the Access tab of a student):
 * end and keep the records (Reopen undoes it), or delete everything for good
 * (counts first, name typed), deletion requests can be approved or declined, view admins
 * see everything locked.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { RemoveBlock, RemovePeopleScreen } from "@/admin/screens/remove";
import { nameMatches, removalFrom } from "@/admin/remove";
import { removeMock } from "@/admin/remove-mock";
import { emailReportFrom, emailReportLine } from "@/admin/safe";
import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { render } from "./utils";

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

beforeAll(async () => {
  await session.boot();
});

/** Switch to the Students and staff list (pressing again if a tap guard swallowed the first press). */
async function everyone() {
  await screen.findByText("Students and staff");
  await waitFor(() => {
    if (!screen.queryByTestId("remove-search")) fireEvent.press(screen.getByText("Students and staff"));
    expect(screen.getByTestId("remove-search")).toBeTruthy();
  }, { timeout: 3000 });
}
beforeEach(() => {
  mock.reset();
});

describe("pure parts", () => {
  it("matches the typed name like the server", () => {
    expect(nameMatches("  aanya   SHARMA", "Aanya Sharma")).toBe(true);
    expect(nameMatches("Aanya", "Aanya Sharma")).toBe(false);
    expect(nameMatches("", "")).toBe(false);
  });
  it("reads a broken answer without crashing", () => {
    expect(removalFrom(null)).toEqual({ people: [], requests: [], requestsReady: true, activeSupers: 0, canWrite: false, batches: [] });
    expect(removalFrom({ people: [{ id: "x", state: "weird", role: "boss" }] }).people[0]).toMatchObject({ state: "active", role: "student", name: "No name" });
  });
});

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });

  it("opens on the deletion requests, then declines one", async () => {
    await render(<RemovePeopleScreen />);
    expect(await screen.findByText("Asked to delete (1)")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("request-decline-r1"));
    await fireEvent.changeText(await screen.findByTestId("request-decline-reason"), "Your certificate is on its way");
    expect(removeMock.state().requests[0]!.status).toBe("open");
    await fireEvent.press(screen.getByTestId("request-decline-go"));
    await waitFor(() => expect(removeMock.state().requests[0]!.status).toBe("declined"));
    expect(removeMock.state().declineReason).toBe("Your certificate is on its way");
  });

  it("you and Super Admins cannot be picked", async () => {
    await render(<RemovePeopleScreen />);
    await everyone();
    fireEvent.press(await screen.findByTestId("remove-row-me"));
    expect(screen.queryByTestId("remove-pick-access")).toBeNull();
  });

  it("delete stays off until the name is typed, then deletes", async () => {
    await render(<RemoveBlock id="s1" name="Aanya Sharma" />);
    fireEvent.press(await screen.findByTestId("remove-open"));
    fireEvent.press(await screen.findByTestId("remove-pick-delete"));
    // The numbers first, and the certificates go too.
    expect(await screen.findByText("Attendance marks")).toBeTruthy();
    expect(screen.getByText("Removes their certificates. The check page then finds nothing.")).toBeTruthy();
    fireEvent.press(screen.getByTestId("remove-confirm"));
    expect(removeMock.state().people.some((p) => p.id === "s1")).toBe(true);
    fireEvent.changeText(screen.getByTestId("remove-typed"), "aanya sharma");
    await waitFor(() => expect(screen.getByTestId("remove-confirm").props.accessibilityState.disabled).toBe(false));
    fireEvent.press(screen.getByTestId("remove-confirm"));
    await waitFor(() => expect(removeMock.state().people.some((p) => p.id === "s1")).toBe(false));
  });

  it("an unfinished delete opens on Delete (to finish), never Reopen", async () => {
    const p = removeMock.state().people.find((x) => x.id === "s2")!;
    Object.assign(p, { name: "Deleted account (clean-up not finished)", confirmWord: "Deleted account", unfinished: true });
    await render(<RemovePeopleScreen />);
    await everyone();
    fireEvent.press(await screen.findByTestId("remove-row-s2"));
    expect(await screen.findByTestId("remove-typed")).toBeTruthy();
    expect(screen.queryByText("Reopen")).toBeNull();
  });

  it("reads the unfinished mark and the already-sent group", () => {
    expect(removalFrom({ people: [{ id: "x", state: "removed", unfinished: true }] }).people[0]!.unfinished).toBe(true);
    expect(emailReportFrom({ sent: ["A"], queued: [], failed: [], noEmail: [], skipped: [{ name: "B", reason: "already sent" }, { name: "C", reason: "already sent" }] })).toMatchObject({ sent: 1, alreadySent: 2 });
    expect(emailReportLine({ sent: 1, failed: 0, alreadySent: 2 })).toBe("Sent 1, 2 already sent");
  });

  it("a batch: two choices; delete shows the numbers, needs its name, and goes on by itself until it is gone", async () => {
    await render(<RemovePeopleScreen />);
    await waitFor(() => {
      if (!screen.queryByTestId("end-batch-c1")) fireEvent.press(screen.getByText("Batches"));
      expect(screen.getByTestId("end-batch-c1")).toBeTruthy();
    }, { timeout: 3000 });
    fireEvent.press(screen.getByTestId("end-batch-c2"));
    expect(await screen.findByText("End, keep certificates and records")).toBeTruthy();
    fireEvent.press(screen.getByTestId("remove-pick-delete"));
    expect(await screen.findByText("310")).toBeTruthy();
    expect(screen.getByText(/1 person keeps their account/)).toBeTruthy();
    // Who would lose records, by name, with the safe ending offered and a tick of its own.
    expect(screen.getByText("Aanya Sharma: 12 attendance marks, 3 cases")).toBeTruthy();
    expect(screen.getByTestId("staying-keep")).toBeTruthy();
    // One press at a time: two at once leave the test renderer stuck for the tests after this one.
    await fireEvent.changeText(screen.getByTestId("remove-typed"), "cohort two");
    expect(screen.getByTestId("remove-confirm").props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText(/They cannot be brought back/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("staying-tick"));
    await waitFor(() => expect(screen.getByTestId("remove-confirm").props.accessibilityState.disabled).toBe(false));
    fireEvent.press(screen.getByTestId("remove-confirm"));
    await waitFor(() => expect(removeMock.state().batches.map((b) => b.id)).toEqual(["c1"]));
    expect(removeMock.state().runs).toBe(2);
    // The sheet closes and the list is read again before the next test starts.
    await waitFor(() => expect(screen.queryByTestId("end-batch-c2")).toBeNull());
  });

  it("an ended person can be reopened from their page", async () => {
    await render(<RemoveBlock id="s2" name="Rohan Mehta" />);
    fireEvent.press(await screen.findByTestId("remove-restore"));
    fireEvent.press(await screen.findByTestId("remove-confirm"));
    await waitFor(() => expect(removeMock.state().people.find((p) => p.id === "s2")!.state).toBe("active"));
  });
});

describe("as a View Admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  it("sees the list but cannot act", async () => {
    await render(<RemovePeopleScreen />);
    expect(await screen.findByText("Asked to delete (1)")).toBeTruthy();
    expect(screen.queryByTestId("request-decline-r1")).toBeNull();
    await everyone();
    fireEvent.press(await screen.findByTestId("remove-row-s1"));
    expect(screen.queryByTestId("remove-pick-access")).toBeNull();
  });
});

// Runs last: in this file, screens rendered after this flow did not load their list (cause not found yet).
describe("removing from the list", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });
  it("removes access from the list, with the sheet saying what is kept", async () => {
    await render(<RemovePeopleScreen />);
    await everyone();
    fireEvent.press(await screen.findByTestId("remove-row-s1"));
    fireEvent.press(await screen.findByTestId("remove-pick-access"));
    expect(await screen.findByText("Their certificates, which still check as real.")).toBeTruthy();
    fireEvent.changeText(screen.getByTestId("remove-note"), "Left");
    fireEvent.press(screen.getByTestId("remove-confirm"));
    await waitFor(() => expect(removeMock.state().people.find((p) => p.id === "s1")!.state).toBe("removed"));
    // The list reads again after the change.
    expect(await screen.findByText("Ended (2)")).toBeTruthy();
  });
});
