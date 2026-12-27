import type { ClinicOpdAvailability } from "@/api/contract";
import { onceStretches, submitAll, type SubmitDeps } from "@/clinic/opd-form-logic";

const A = { shift: null, away: [], blocked: [], canEdit: true, canEditDetails: true, editableFrom: "2026-12-29", openDates: [], ranges: [] } as unknown as ClinicOpdAvailability;
const span = { key: "2027-01-04", from: "2027-01-04", to: "2027-01-20" };
const old = { key: "old", id: "r0", from: "2027-02-01", to: "2027-02-10", status: "approved" };
const input = { a: A, base: { days: [], spans: [old] }, s: { shift: "morning" as const, draft: { days: [], spans: [span] }, allDays: false, weekdays: [], fixedDay: null, fixedWhy: "" }, more: { weekdays: [], minWeekdays: 0, fixedDay: false }, round: null } as unknown as Parameters<typeof submitAll>[0];

/** The server: refuses a stretch that is there already and one that is gone already. */
function server(failTime: number) {
  const there = new Set(["r0"]);
  let left = failTime;
  return {
    there,
    save: jest.fn(async (b: object) => {
      if ("shift" in b && left-- > 0) throw new Error("No connection.");
    }),
    addRange: jest.fn(async () => {
      if (there.has("r1")) throw new Error("You have marked these days already.");
      there.add("r1");
      return { range: { id: "r1", status: "pending" } };
    }),
    removeRange: jest.fn(async (id: string) => {
      if (!there.delete(id)) throw new Error("That is not there any more.");
    }),
  } satisfies SubmitDeps & { there: Set<string> };
}

describe("choosing OPD days, when a part of it fails", () => {
  it("the first time of day goes last, and Submit again adds and takes off nothing twice", async () => {
    const d = server(1);
    const once = onceStretches();
    expect(await submitAll(input, await once(d, [span]))).toMatchObject({ ok: false });
    expect(d.save.mock.calls.map(([b]) => "shift" in b)).toEqual([false, true]);
    // The long time away still says that it waits for a yes.
    expect(await submitAll(input, await once(d, [span]))).toEqual({ ok: true, waits: true });
    expect(d.addRange).toHaveBeenCalledTimes(1);
    expect(d.removeRange).toHaveBeenCalledTimes(1);
    expect([...d.there]).toEqual(["r1"]);
  });
  it("a stretch unmarked after the failure comes off again", async () => {
    const d = server(1);
    const once = onceStretches();
    await submitAll(input, await once(d, [span]));
    await once(d, []);
    expect([...d.there]).toEqual([]);
  });
  it("a change of an answer that is there sends the time with the days, once", async () => {
    const d = server(0);
    await submitAll({ ...input, a: { ...A, shift: "evening" } as ClinicOpdAvailability }, d);
    expect(d.save).toHaveBeenCalledTimes(1);
    expect(d.save).toHaveBeenCalledWith({ shift: "morning", away: [] });
  });
});
