import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { session } from "@/auth";
import { AdminSessionScreen, markOutcome, QUICK_NOTES } from "@/clinic/admin/session";
import { adminClinicCalls, cohortStore } from "@/clinic/api";
import { clinicMock } from "@/clinic/mock";
import * as S from "@/clinic/safe";
import { toast, ToastHost, TOAST_ACTION_MS } from "@/ds/toast";
import { render } from "./utils";

/**
 * Round 17, marks by hand. The server no longer replaces a time that is
 * already there when no time was typed, and says whether a mark was MADE.
 * The app offers Undo only then; otherwise it says the time was kept. The
 * note is optional, with the usual ones one tap away.
 */

const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  clinicMock.reset();
  cohortStore.set({ id: null });
  params.mockReturnValue({});
  toast.hide();
});

const classToday = () => clinicMock.todaySessions().find((x) => x.kind === "class")!;
const key = (id: string) => `${id}|u-student`;

describe("what the app says after a mark by hand", () => {
  it("offers Undo only when the server says this mark was made", () => {
    expect(markOutcome("Asha", "in", true, false, true)).toEqual({ line: "Asha checked in.", undo: true });
    expect(markOutcome("Asha", "in", false, false, true)).toEqual({ line: "Asha was already in. Their time is kept.", undo: false });
    expect(markOutcome("Asha", "out", false, false, true)).toEqual({ line: "Asha was already checked out. Their time is kept.", undo: false });
    expect(markOutcome("Asha", "in", false, true, true)).toEqual({ line: "Time changed for Asha.", undo: false });
    expect(markOutcome("Asha", "missing", null, false, true)).toEqual({ line: "Marks cleared for Asha.", undo: false });
  });

  it("a check-out can be undone only with the newer attendance tools; an older server that does not say gets no claim and no Undo", () => {
    expect(markOutcome("Asha", "out", true, false, true).undo).toBe(true);
    expect(markOutcome("Asha", "out", true, false, false)).toEqual({ line: "Asha checked out.", undo: false });
    expect(markOutcome("Asha", "in", null, false, true)).toEqual({ line: "Asha marked.", undo: false });
  });

  it("reads `madeMark` and `made` from the server, and null when it sends neither", () => {
    expect(S.handMarkResult({ session: {}, rows: [], madeMark: true }).made).toBe(true);
    expect(S.handMarkResult({ session: {}, rows: [], madeMark: false }).made).toBe(false);
    expect(S.handMarkResult({ session: {}, rows: [] }).made).toBeNull();
    expect(S.bulkResult({ changed: 1, skipped: 0, live: { session: {}, rows: [] }, made: ["a", 3] }).made).toEqual(["a"]);
    expect(S.bulkResult({ changed: 1, skipped: 0, live: { session: {}, rows: [] } }).made).toBeNull();
  });

  it("the list is in name order whatever the case, and carries the roll for the finder", () => {
    const d = S.sessionDetail({ session: {}, rows: [{ userId: "b", name: "dev Shah", roll: "VB-2", status: "in" }, { userId: "a", name: "Asha Rao", roll: "VB-10", status: "in" }, { userId: "c", name: "Zoya", status: "in" }] });
    expect(d.roster.map((r) => r.name)).toEqual(["Asha Rao", "dev Shah", "Zoya"]);
    expect(d.roster[0]!.roll).toBe("VB-10");
    expect(d.roster[2]!.roll).toBeNull();
  });
});

describe("the toast's one button", () => {
  it("shows the button, runs it once and goes; a plain toast has none", async () => {
    const onPress = jest.fn();
    await render(<ToastHost />);
    await act(async () => toast.show("Asha checked in.", { action: { label: "Undo", onPress } }));
    expect(screen.getByTestId("toast").props.children).toBe("Asha checked in.");
    await fireEvent.press(screen.getByTestId("toast-action"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("toast")).toBeNull();
    await act(async () => toast.show("Saved"));
    expect(screen.getByTestId("toast")).toBeTruthy();
    expect(screen.queryByTestId("toast-action")).toBeNull();
    await act(async () => toast.hide());
  });

  it("stays 8 seconds with a button, the usual time without", () => {
    jest.useFakeTimers();
    const set = jest.spyOn(globalThis, "setTimeout");
    try {
      toast.show("Asha checked in.", { action: { label: "Undo", onPress: () => undefined } });
      expect(set.mock.calls.at(-1)![1]).toBe(TOAST_ACTION_MS);
      toast.show("Saved");
      expect(set.mock.calls.at(-1)![1]).toBe(2800);
      toast.show("Still working", 10_000);
      expect(set.mock.calls.at(-1)![1]).toBe(10_000);
      toast.hide();
    } finally {
      set.mockRestore();
      jest.useRealTimers();
    }
  });
});

describe("marking by hand on the session screen", () => {
  const open = async () => {
    const c = classToday();
    params.mockReturnValue({ id: c.id });
    await render(
      <>
        <AdminSessionScreen />
        <ToastHost />
      </>,
    );
    await wf(() => expect(screen.getByTestId("roster-u-student")).toBeTruthy());
    return c;
  };
  const markIn = async () => {
    await fireEvent.press(screen.getByTestId("roster-u-student"));
    await wf(() => expect(screen.getByTestId("mark-save")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("mark-save"));
  };

  it("needs no note; a mark that was made can be undone from the toast", async () => {
    const c = await open();
    delete clinicMock.state().scans[key(c.id)];
    await markIn();
    await wf(() => expect(clinicMock.state().scans[key(c.id)]?.inAt).toBeTruthy());
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Ananya Mehta checked in."));
    await fireEvent.press(screen.getByTestId("toast-action"));
    await wf(() => expect(clinicMock.state().scans[key(c.id)]).toBeUndefined());
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Undone."));
  });

  it("a student who is already in keeps their time, and no Undo is offered", async () => {
    const c = await open();
    // They scanned in after this list was drawn.
    clinicMock.state().scans[key(c.id)] = { inAt: "2026-01-01T03:10:00.000Z", outAt: null, manual: false, note: null };
    await markIn();
    await wf(() => expect(screen.getByTestId("toast").props.children).toBe("Ananya Mehta was already in. Their time is kept."));
    expect(screen.queryByTestId("toast-action")).toBeNull();
    expect(clinicMock.state().scans[key(c.id)]).toMatchObject({ inAt: "2026-01-01T03:10:00.000Z", manual: false });
  });

  it("a quick note is one tap, and a second tap takes it off", async () => {
    const c = await open();
    delete clinicMock.state().scans[key(c.id)];
    const mark = jest.spyOn(adminClinicCalls, "mark");
    try {
      await fireEvent.press(screen.getByTestId("roster-u-student"));
      await wf(() => expect(screen.getByTestId("mark-note-phone-dead")).toBeTruthy());
      expect(QUICK_NOTES).toContain("Phone dead");
      await fireEvent.press(screen.getByTestId("mark-note-no-camera"));
      await fireEvent.press(screen.getByTestId("mark-note-no-camera"));
      expect(screen.getByTestId("mark-note").props.value).toBe("");
      await fireEvent.press(screen.getByTestId("mark-note-phone-dead"));
      expect(screen.getByTestId("mark-note").props.value).toBe("Phone dead");
      await fireEvent.press(screen.getByTestId("mark-save"));
      await wf(() => expect(clinicMock.state().scans[key(c.id)]).toMatchObject({ manual: true, note: "Phone dead" }));
      expect(mark).toHaveBeenCalledWith(c.id, "u-student", "in", "Phone dead");
    } finally {
      mark.mockRestore();
    }
  });
});
