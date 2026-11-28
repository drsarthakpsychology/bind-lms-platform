import { clinicKeys, clinicQo, isForDay } from "@/clinic/api";
import type { ClinicToday } from "@/clinic/contract";

const day = (date: string): ClinicToday => ({ date, note: null, sessions: [], opd: null, logsDue: 0, leavesLeft: null });

describe("clinic 'today' is never yesterday (app-5)", () => {
  it("the saved answer is kept per day, so yesterday's is a different entry", () => {
    expect(clinicKeys.today("2026-12-01")).not.toEqual(clinicKeys.today("2026-12-02"));
    expect(clinicQo.today("2026-12-02").queryKey).toEqual(["clinic", "today", "2026-12-02"]);
    // Still under "clinic", so a refresh after a scan reaches it.
    expect(clinicKeys.today()[0]).toBe("clinic");
  });

  it("an answer for another day is not shown as today", () => {
    expect(isForDay(day("2026-12-01"), "2026-12-02")).toBe(false);
    expect(isForDay(day("2026-12-02"), "2026-12-02")).toBe(true);
    expect(isForDay(undefined, "2026-12-02")).toBe(false);
  });
});
