/**
 * Adaptive OPD on Today and in the admin's Clinic tools: one quiet stone with
 * the next planned day and papers to upload (only when there is something),
 * and one way into the OPD board, without a new tab.
 */
import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import type { ClinicToday } from "@/clinic/contract";
import { setPhoneOffsetForTest } from "@/clinic/logic";
import { TodayBlockView } from "@/clinic/today";
import { render } from "./utils";

jest.mock("@/api/prefetch", () => ({ ...jest.requireActual("@/api/prefetch"), go: jest.fn() }));

const DAY: ClinicToday = { date: "2026-12-20", note: null, sessions: [], opd: null, logsDue: 0, leavesLeft: 3 };

afterEach(() => {
  setPhoneOffsetForTest(null);
  (go as jest.Mock).mockClear();
});

describe("Today: adaptive OPD", () => {
  it("shows the next planned day and the papers to upload in one stone", async () => {
    setPhoneOffsetForTest(330);
    await render(<TodayBlockView d={{ ...DAY, opdPlan: { status: "scheduled", next: { date: "2026-12-22", batch: "morning", start: "11:00", end: "14:00" }, casesDone: 3, casesRequired: 7, papersDue: 2 } }} />);
    expect(screen.getByText("Next OPD: Tue 22 Dec, morning, 11 am to 2 pm")).toBeTruthy();
    expect(screen.getByText("Case papers to upload: 2")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("today-opd-plan"));
    expect(go).toHaveBeenCalledWith("/clinic/opd");
  });
  it("only papers: the stone opens the papers", async () => {
    await render(<TodayBlockView d={{ ...DAY, opdPlan: { status: "finished", next: null, casesDone: 7, casesRequired: 7, papersDue: 1 } }} />);
    await fireEvent.press(screen.getByTestId("today-opd-plan"));
    expect(go).toHaveBeenCalledWith("/clinic/papers");
  });
  it("nothing to say, or an older server: no stone", async () => {
    await render(<TodayBlockView d={{ ...DAY, opdPlan: { status: "waiting", next: null, casesDone: 0, casesRequired: 7, papersDue: 0 } }} />);
    expect(screen.queryByTestId("today-opd-plan")).toBeNull();
    await render(<TodayBlockView d={DAY} />);
    expect(screen.queryByTestId("today-opd-plan")).toBeNull();
  });
  it("today's planned day is not shown twice", async () => {
    await render(<TodayBlockView d={{ ...DAY, opd: { batch: "evening", start: "17:00", end: "20:00", place: null, sessionId: null }, opdPlan: { status: "scheduled", next: { date: "2026-12-20", batch: "evening", start: "17:00", end: "20:00" }, casesDone: 3, casesRequired: 7, papersDue: 0 } }} />);
    expect(screen.queryByTestId("today-opd-plan")).toBeNull();
    expect(screen.getByTestId("today-opd")).toBeTruthy();
  });
});
