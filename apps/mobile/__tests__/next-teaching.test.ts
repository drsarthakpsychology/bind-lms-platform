import type { RosterRow } from "@/clinic/contract";
import type { SessionPage } from "@/next/api/teaching";
import { bodyOf, came, draftFrom, draftProblem, groupsOf, kindFor, phaseOf, rowWords, titleFor, whatOf } from "@/next/teaching/words";

const row = (o: Partial<RosterRow> = {}): RosterRow => ({ studentId: "s", name: "Riya Shah", state: "missing", inAt: null, outAt: null, late: false, manual: false, note: null, leaveAt: null, ...o });
const IN = "2026-12-29T05:32:00.000Z";
const page = (date: string, state: string, status = "scheduled") => ({ session: { date, status }, tracking: { ready: true, state }, roster: [], open: true }) as unknown as SessionPage;

describe("sessions and attendance", () => {
  it("only Kavya ends a session: the clock never does", () => {
    expect(phaseOf(page("2026-12-29", "tracking"), "2026-12-29")).toBe("open");
    expect(phaseOf(page("2026-12-29", "not_started"), "2026-12-29")).toBe("before");
    expect(phaseOf(page("2026-12-29", "ended"), "2026-12-29")).toBe("ended");
    expect(phaseOf(page("2026-12-28", "tracking"), "2026-12-29")).toBe("ended");
    expect(phaseOf(page("2026-12-30", "not_started", "cancelled"), "2026-12-29")).toBe("cancelled");
  });
  it("leave is never missing, online counts as there, and a refused leaving counts as missed", () => {
    expect(groupsOf(row({ state: "leave" }))).toEqual(["leave"]);
    expect(came(row({ online: true }))).toBe(true);
    expect(groupsOf(row({ onlineHeld: true }))).toEqual(["online"]);
    expect(groupsOf(row())).toEqual(["missing"]);
    const l = { at: IN, early: true, reason: "Travel", decision: null };
    expect(groupsOf(row({ inAt: IN, outAt: IN }), l)[0]).toBe("left");
    expect(rowWords(row(), true, { ...l, decision: "absent" })).toContain("counts as missed");
  });
  it("Discussion and Role play live in the name, and come back from it", () => {
    for (const w of ["Discussion", "Class", "Role play"] as const) for (const topic of ["Mood disorders", ""]) {
      const r = whatOf({ title: titleFor(w, topic), kind: kindFor(w, false) });
      expect(r).toEqual({ what: w, topic });
    }
    expect(whatOf({ title: "Case formulation", kind: "class" })).toEqual({ what: "Class", topic: "Case formulation" });
  });
  it("the form says the first fault, and sends nothing of the other place", () => {
    const d = { ...draftFrom(null, "b1", "2026-12-29"), topic: "Mood" };
    expect(draftProblem(d)).toBeNull();
    expect(draftProblem({ ...d, end: d.start })?.at).toBe("end");
    expect(draftProblem({ ...d, online: true })?.at).toBe("link");
    expect(draftProblem({ ...d, weekly: true })?.at).toBe("until");
    expect(bodyOf({ ...d, online: true, place: "Room 2", link: "https://meet.example.com/a" })).toMatchObject({ place: null, link: "https://meet.example.com/a", kind: "online_class", title: "Discussion: Mood" });
  });
});
