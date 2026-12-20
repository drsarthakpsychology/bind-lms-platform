/**
 * The simpler clinic (20 Dec 2026): the student's frequent actions one tap
 * from the clinic screen, and the admin's OPD steps each with one plain line.
 */
import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import { hubLines } from "@/clinic/admin/opd-hub";
import { ScheduleScreen } from "@/clinic/screens/schedule";
import { render } from "./utils";

jest.mock("@/api/prefetch", () => ({ ...jest.requireActual("@/api/prefetch"), go: jest.fn() }));

const DASH = /[\u2013\u2014]/;

describe("student clinic: one tap each", () => {
  it("scan, case paper, my OPD and leave sit at the top", async () => {
    await render(<ScheduleScreen />);
    for (const [id, to] of [["scan", "/clinic/scan"], ["papers", "/clinic/papers"], ["opd", "/clinic/opd"], ["leave", "/clinic/leave"]] as const) {
      await fireEvent.press(screen.getByTestId(`clinic-quick-${id}`));
      expect(go).toHaveBeenLastCalledWith(to);
    }
  });
});

describe("admin OPD steps: one line each", () => {
  it("says where each step stands, never asking the internship length", () => {
    const l = hubLines({ onList: 23, filled: 18, waiting: 5, round: { status: "published", open: false, closesAt: "", endDate: "2027-01-10", leads: 4 }, requests: 2 });
    expect(l.list).toBe("23 students");
    expect(l.choices).toBe("18 filled, 5 waiting");
    expect(l.arrange).toBe("4 leads");
    expect(l.schedule).toMatch(/^Published till /);
    expect(l.requests).toBe("2 waiting");
    const older = hubLines({ onList: null, filled: null, waiting: null, round: null, requests: null });
    expect(older.choices).toBe("Morning or evening, days away");
    expect(older.schedule).toBe("Not made yet");
    for (const w of [...Object.values(l), ...Object.values(older)]) {
      expect(w).not.toMatch(DASH);
      expect(w).not.toMatch(/internship|length/i);
    }
  });
});
