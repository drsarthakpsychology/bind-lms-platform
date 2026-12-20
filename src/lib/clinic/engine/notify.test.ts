import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0 }));
vi.mock("@/lib/notify/send", () => ({ batchIdFor: (k: string) => `batch:${k}` }));

import { DEFAULT_TIMES } from "../teams";
import { indiaDayStart, studentNotice, type EventRow } from "./notify";
import { instant } from "../time";

const ev = (over: Partial<EventRow>): EventRow => ({ id: "e", cohort_id: "c", user_id: "u", entity: "assignment", action: "added", code: null, from_date: null, from_batch: null, to_date: null, to_batch: null, created_at: "2026-12-14T03:00:00Z", notified_at: null, ...over });

describe("student schedule notices", () => {
  it("moved earlier: was and now, with the time of day", () => {
    const n = studentNotice([ev({ action: "moved", code: "pulled_forward", from_date: "2026-12-12", from_batch: "morning", to_date: "2026-12-08", to_batch: "morning" })], DEFAULT_TIMES)!;
    expect(n.title).toBe("Your OPD day moved earlier");
    expect(n.text).toBe("Was: Sat 12 Dec, morning. Now: Tue 8 Dec, morning, 11 am to 2 pm. Your OPD schedule is tentative and can change.");
  });

  it("finished: the days no longer needed", () => {
    const n = studentNotice([ev({ id: "1", action: "removed", code: "released_done", from_date: "2027-01-11", from_batch: "morning" }), ev({ id: "2", action: "removed", code: "released_done", from_date: "2027-01-09", from_batch: "evening" })], DEFAULT_TIMES)!;
    expect(n.title).toBe("You have finished your OPD cases");
    expect(n.text).toBe("All your cases are done. These days are no longer needed: Sat 9 Jan, Mon 11 Jan.");
  });

  it("several changes in one notice; a day added and taken away again is not mentioned", () => {
    const n = studentNotice(
      [
        ev({ id: "1", action: "added", to_date: "2027-01-11", to_batch: "morning", created_at: "2026-12-14T01:00:00Z" }),
        ev({ id: "2", action: "removed", code: "released_surplus", from_date: "2027-01-19", from_batch: "evening", created_at: "2026-12-14T02:00:00Z" }),
        ev({ id: "3", action: "added", to_date: "2027-01-13", to_batch: "morning", created_at: "2026-12-14T03:00:00Z" }),
        ev({ id: "4", action: "removed", from_date: "2027-01-13", from_batch: "morning", created_at: "2026-12-14T04:00:00Z" }),
      ],
      DEFAULT_TIMES,
    )!;
    expect(n.title).toBe("Your OPD days changed");
    expect(n.text).toBe("Added: Mon 11 Jan, morning. Removed: Tue 19 Jan, evening. Open OPD to see all your days. Your OPD schedule is tentative and can change.");
  });

  it("nothing to say for a pin", () => {
    expect(studentNotice([ev({ action: "pinned", from_date: "2027-01-11", from_batch: "morning" })], DEFAULT_TIMES)).toBeNull();
  });

  it("never uses an en or em dash", () => {
    const all = [
      studentNotice([ev({ action: "added", to_date: "2027-01-11", to_batch: "evening" })], DEFAULT_TIMES)!,
      studentNotice([ev({ action: "removed", code: "removed_away", from_date: "2027-01-11", from_batch: "evening" })], DEFAULT_TIMES)!,
      studentNotice([ev({ action: "removed", from_date: "2027-01-11", from_batch: "evening" })], DEFAULT_TIMES)!,
    ];
    for (const n of all) expect(`${n.title} ${n.text}`).not.toMatch(/[\u2013\u2014]/);
  });

  it("the India day starts at 18:30 UTC the day before", () => {
    expect(indiaDayStart(instant("2026-12-14", "09:00"))).toBe("2026-12-13T18:30:00.000Z");
  });
});
