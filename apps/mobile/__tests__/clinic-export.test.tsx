import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as SharingModule from "expo-sharing";
import * as React from "react";
import { Share } from "react-native";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { csvFileName, shareCsvFile } from "@/clinic/admin/csv-share";
import { AdminSessionsScreen } from "@/clinic/admin/sessions";
import { addDays, todayIST } from "@/clinic/logic";
import { render } from "./utils";

const written: { uri: string; text: string }[] = [];
jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = parts.map((p) => (typeof p === "string" ? p : "cache")).join("/");
    }
    get exists() {
      return false;
    }
    delete() {}
    write(text: string) {
      (globalThis as unknown as { __written: { uri: string; text: string }[] }).__written.push({ uri: this.uri, text });
    }
  }
  return { File, Paths: { cache: "cache", document: "document" } };
});
jest.mock("expo-sharing", () => ({ isAvailableAsync: jest.fn(async () => true), shareAsync: jest.fn(async () => undefined) }));
(globalThis as unknown as { __written: typeof written }).__written = written;

const Sharing = SharingModule as unknown as { isAvailableAsync: jest.Mock; shareAsync: jest.Mock };
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });

beforeEach(() => {
  written.length = 0;
  Sharing.isAvailableAsync.mockClear();
  Sharing.shareAsync.mockClear();
});
afterEach(() => jest.restoreAllMocks());

describe("sharing a CSV as a real file", () => {
  it("makes a safe file name", () => {
    expect(csvFileName("2026-11-16 Case formulation.csv")).toBe("2026-11-16 Case formulation.csv");
    expect(csvFileName("a/b:c?.CSV")).toBe("a b c.csv");
    expect(csvFileName("")).toBe("attendance.csv");
  });

  it("writes a .csv file and opens the share sheet with it", async () => {
    const text = jest.spyOn(Share, "share");
    expect(await shareCsvFile({ filename: "2026-11-16 Ward round.csv", csv: "Session,Date\r\n" })).toBe("file");
    expect(written).toEqual([{ uri: "cache/2026-11-16 Ward round.csv", text: "﻿Session,Date\r\n" }]);
    expect(Sharing.shareAsync).toHaveBeenCalledWith("cache/2026-11-16 Ward round.csv", expect.objectContaining({ mimeType: "text/csv" }));
    expect(text).not.toHaveBeenCalled();
  });

  it("falls back to the text where the phone cannot share a file", async () => {
    Sharing.isAvailableAsync.mockResolvedValueOnce(false);
    const text = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction" } as never);
    expect(await shareCsvFile({ filename: "x.csv", csv: "a,b\r\n" })).toBe("text");
    expect(text).toHaveBeenCalledWith({ title: "x.csv", message: "a,b\r\n" });
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
  });
});

describe("Attendance by session: dates and one file for all", () => {
  beforeEach(async () => {
    mock.reset();
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });

  it("asks for the dates shown and shares every session in them as one file", async () => {
    const today = todayIST();
    const from = addDays(today, -30);
    const to = addDays(today, 7);
    const real = api.get.bind(api);
    const get = jest.spyOn(api, "get").mockImplementation((async (path: string, opts?: never) => {
      if (path === "/clinic/admin/attendance/csv") return { filename: "Cohort attendance.csv", csv: "Session\r\nx\r\n", sessions: 4 };
      if (path === "/clinic/admin/attendance/sessions") return { v: 1, cohorts: [], cohortId: "c2", from, to, sessions: [] };
      return real(path, opts);
    }) as never);
    await render(<AdminSessionsScreen />);
    await wf(() => expect(screen.getByTestId("sessions-from")).toBeTruthy());
    expect(screen.getByTestId("sessions-to")).toBeTruthy();
    await wf(() => expect(get).toHaveBeenCalledWith("/clinic/admin/attendance/sessions", { query: expect.objectContaining({ from, to }) }));
    await act(async () => {
      fireEvent.press(screen.getByTestId("sessions-export"));
      fireEvent.press(screen.getByTestId("sessions-export"));
    });
    await wf(() => expect(Sharing.shareAsync).toHaveBeenCalledTimes(1));
    expect(get.mock.calls.filter((c) => c[0] === "/clinic/admin/attendance/csv")).toHaveLength(1);
    expect(get).toHaveBeenCalledWith("/clinic/admin/attendance/csv", { query: expect.objectContaining({ from, to }) });
  });
});
