import { describe, expect, it } from "vitest";
import { listPrefs, listTaking, timePrefOf } from "./round-list";

describe("OPD list answers as round answers", () => {
  it("maps shift, single dates away and stretches (Sundays skipped, admin blocks count as days off)", () => {
    const m = listPrefs({
      students: [
        { user_id: "a", shift: "morning", on_list: true },
        { user_id: "b", shift: "both", on_list: true },
        { user_id: "c", shift: null, on_list: true },
      ],
      away: [
        { user_id: "a", date: "2027-01-04", kind: "away" },
        { user_id: "a", date: "2027-01-05", kind: "blocked" },
      ],
      // 2027-01-09 is a Saturday, 2027-01-10 a Sunday.
      ranges: [
        { user_id: "a", from_date: "2027-01-09", to_date: "2027-01-11", status: "approved" },
        { user_id: "b", from_date: "2027-01-12", to_date: "2027-01-12", status: "declined" },
      ],
    });
    expect(m.get("a")).toMatchObject({ time_pref: "morning", unavailable: ["2027-01-04", "2027-01-05", "2027-01-09", "2027-01-11"] });
    expect(m.get("b")).toMatchObject({ time_pref: "either", unavailable: [] });
    expect(m.has("c")).toBe(false);
  });

  it("keeps only dates inside the window and only ticked students once the list is in use", () => {
    const m = listPrefs({
      students: [
        { user_id: "a", shift: "evening", on_list: true },
        { user_id: "b", shift: "morning", on_list: null },
      ],
      away: [
        { user_id: "a", date: "2027-01-04", kind: "away" },
        { user_id: "a", date: "2027-03-04", kind: "away" },
      ],
      ranges: [],
      from: "2027-01-01",
      to: "2027-02-28",
    });
    expect(m.get("a")?.unavailable).toEqual(["2027-01-04"]);
    expect(m.has("b")).toBe(false);
  });

  it("no list in use means everyone takes part", () => {
    expect(listTaking([{ user_id: "a", shift: "morning", on_list: null }])).toBeNull();
    expect([...(listTaking([{ user_id: "a", shift: "morning", on_list: true }, { user_id: "b", shift: null, on_list: false }]) ?? [])]).toEqual(["a"]);
    expect(timePrefOf("both")).toBe("either");
  });
});
