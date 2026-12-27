import { sessionDetail } from "@/clinic/safe";
import type { RosterRow } from "@/clinic/contract";
import type { SessionPage } from "@/next/api/teaching";
import { backWords, bodyOf, came, draftFrom, draftProblem, groupsOf, kindFor, phaseOf, rowWords, titleFor, whatOf } from "@/next/teaching/words";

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
  it("who typed the code stands beside who scanned it, and both are simply in", () => {
    const typed = row({ state: "in", inAt: IN, how: "typed" });
    expect(groupsOf(typed)).toEqual(["in", "typed"]);
    expect(rowWords(typed, false)).toBe("In at 11:02 am, typed the code");
    expect(rowWords(row({ state: "in", inAt: IN, how: "scanned" }), false)).toBe("In at 11:02 am, scanned");
    // By hand, from an older server, or online: nothing is said.
    expect(rowWords(row({ state: "in", inAt: IN }), false)).toBe("In at 11:02 am");
    expect(groupsOf(row({ online: true, how: "typed", inAt: IN }))).not.toContain("typed");
  });
  it("pressed Leave and came back: each time, quietly on the line", () => {
    const r = sessionDetail({ session: {}, rows: [{ userId: "u", name: "A", status: "in", inAt: IN, backs: [{ left: "2026-12-28T11:40:00Z", back: "2026-12-28T11:43:00Z" }] }] }).roster[0]!;
    expect(backWords(r)).toBe(". Pressed Leave at 5:10 pm, came back at 5:13 pm");
    expect(backWords(row())).toBe("");
  });
  it("the mark of a file that came before stays with the papers of an OPD day", () => {
    const visit = { state: "waiting", cases: 1, paperId: "p1", files: [] };
    const read = (v: object) => sessionDetail({ session: {}, rows: [{ userId: "u", name: "A", status: "upcoming", visit: v }] }).roster[0]!.visit?.same;
    expect(read({ ...visit, same: "The same file as on 3 December" })).toBe("The same file as on 3 December");
    expect(read(visit)).toBeUndefined();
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
