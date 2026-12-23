import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { needsDay, owedDays } from "./needs-day";

const T = "2026-12-24";
const owe = (userId: string, date: string) => ({ userId, date, batch: "morning" as const });

describe("students who need an OPD day", () => {
  it("each student once with the days owed; a visit put in by hand answers one", () => {
    const owed = [owe("a", "2027-01-05"), owe("a", "2026-12-30"), owe("b", "2026-12-28")];
    expect([...owedDays(owed, [], T)]).toEqual([["b", ["2026-12-28"]], ["a", ["2026-12-30", "2027-01-05"]]]);
    expect([...owedDays(owed, [{ userId: "b", date: "2026-12-29" }, { userId: "a", date: "2026-12-20" }], T).keys()]).toEqual(["a"]);
  });
  it("reads the published schedule, leaves out people who are gone, and never fails the page", async () => {
    const rows: Record<string, unknown[]> = { clinic_opd_rounds: [{ status: "published", plan: { needsDay: [owe("a", "2026-12-30"), owe("gone", "2026-12-30")] } }], clinic_opd_assignments: [] };
    const db = { from: (t: string) => { const q: Record<string, unknown> = { then: (f: (r: unknown) => unknown) => Promise.resolve({ data: rows[t], error: null }).then(f) }; for (const k of ["select", "eq", "in", "order"]) q[k] = () => q; return q; } } as never;
    expect(await needsDay(db, "c", [{ userId: "a", name: "Asha" }], T)).toEqual([{ userId: "a", name: "Asha", dates: ["2026-12-30"] }]);
    expect(await needsDay({ from: () => { throw new Error("down"); } } as never, "c", [], T)).toEqual([]);
  });
});
