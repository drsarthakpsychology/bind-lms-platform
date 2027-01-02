import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { byNext, cameFromOf, collegeNext, dueLine, isDueDay, lostOf, nextWords, scoreOf, stepOf } from "@/lib/app-api/contract-crm";
import { kindOf, readPaste, sameKey, splitPhones } from "./colleges";
import { STAGES, type Person } from "./stages";
import { inCallOrder, inTab } from "./views";
import { answeredFast, openTime } from "./week";

const TODAY = "2027-01-05";
const person = (over: Partial<Person> = {}): Person => ({ key: "k", email: "a@x.co", name: "Asha", phone: null, isStudent: false, isEnquiry: true, stage: "new", followUpAt: null, enquiredAt: "2027-01-04T06:00:00Z", source: "landing", studentId: null, signedIn: false, locked: false, setupDone: false, inviteSentAt: null, emailsSent: 0, opened: false, replied: false, lastContactAt: null, contacted: false, lastSeen: null, paidAt: null, paidAmount: null, cohorts: [], college: null, message: null, ...over });

describe("the six steps", () => {
  it("every saved stage has one, so nobody is lost from the list", () => {
    expect(STAGES.map((s) => [s.id, stepOf({ stage: s.id, paid: false, student: false })])).toEqual([
      ["new", "new"], ["contacted", "talked"], ["call_done", "talked"], ["visit", "visit"], ["fee_shared", "price"], ["joined", "paid"], ["no_reply", "lost"], ["not_interested", "lost"],
    ]);
  });
  it("money or a student account is Paid, whatever stage was left behind", () => {
    expect([stepOf({ stage: "not_interested", paid: true, student: false }), stepOf({ stage: "new", paid: false, student: true })]).toEqual(["paid", "paid"]);
  });
  it("No reply of before has its reason already", () => {
    expect([lostOf("no_reply", null), lostOf("not_interested", null), lostOf("no_reply", "price")]).toEqual(["no_answer", null, "price"]);
  });
  it("where they came from: what was chosen, else the form that brought them", () => {
    expect([cameFromOf("event", "landing"), cameFromOf(null, "landing"), cameFromOf(null, "call form"), cameFromOf(null, "Past student"), cameFromOf(null, "instagram bio"), cameFromOf("nonsense", null)]).toEqual(["event", "website", "website", "past_student", "instagram", "other"]);
  });
});

describe("the next day", () => {
  it("in words", () => {
    expect(["2027-01-05", "2027-01-06", "2027-01-07", "2027-01-04", "2027-01-02", "2027-02-14"].map((d) => nextWords(d, TODAY))).toEqual(["Today", "Tomorrow", "In 2 days", "1 day late", "3 days late", "14 Feb"]);
  });
  it("late first, today, then no day, then the coming days", () => {
    expect(["2027-01-09", null, "2027-01-05", "2027-01-01"].sort((a, b) => byNext(a, b, TODAY))).toEqual(["2027-01-01", "2027-01-05", null, "2027-01-09"]);
    expect([isDueDay(null, TODAY), isDueDay("2027-01-06", TODAY)]).toEqual([false, false]);
  });
  it("the line for Today has numbers and no name", () => {
    expect([dueLine(1, 0), dueLine(3, 2), dueLine(0, 0)]).toEqual(["1 person to call today", "3 people and 2 colleges to call today", ""]);
  });
  it("the list: a new enquiry stands with today, a lost one with a day comes back", () => {
    const late = person({ name: "late", followUpAt: "2027-01-02T03:30:00Z", stage: "fee_shared" });
    const fresh = person({ name: "fresh", newEnquiry: true });
    const quiet = person({ name: "quiet", stage: "call_done" });
    const soon = person({ name: "soon", followUpAt: "2027-01-08T03:30:00Z" });
    expect(inCallOrder([soon, quiet, fresh, late], TODAY).map((p) => p.name)).toEqual(["late", "fresh", "quiet", "soon"]);
    const lost = person({ stage: "no_reply" });
    expect([inTab(lost, "open", TODAY), inTab({ ...lost, followUpAt: "2027-01-05T03:30:00Z" }, "open", TODAY), inTab(lost, "lost", TODAY)]).toEqual([false, true, true]);
  });
});

describe("colleges", () => {
  it("score from five answers; an open one counts 0, none at all is no score", () => {
    const none = { need: null, door: null, students: null, distance: null, money: null };
    expect([scoreOf(none), scoreOf({ ...none, need: 2 }), scoreOf({ need: 2, door: 2, students: 2, distance: 2, money: 2 })]).toEqual([null, 2, 10]);
  });
  it("Resting comes back after three months, No never", () => {
    expect([collegeNext("2027-01-05", { stage: "resting" }, TODAY), collegeNext("2027-01-05", { stage: "no" }, TODAY), collegeNext("2027-01-05", { stage: "called" }, TODAY), collegeNext(null, { stage: "resting", next: "2027-02-01" }, TODAY)]).toEqual(["2027-04-06", null, "2027-01-05", "2027-02-01"]);
  });
  it("the same name in the same city is the same college, however it is written", () => {
    expect(sameKey("St. Example's  College", "Sample City")).toBe(sameKey("st examples college", " sample city "));
    expect(sameKey("Example College", "North Town")).not.toBe(sameKey("Example College", "South Town"));
  });
  it("vowel signs are letters of the name, accents are not", () => {
    expect(sameKey("કલા કોલેજ", "")).not.toBe(sameKey("કલા કાલેજ", ""));
    expect(sameKey("કોલેજ", "")).toBe("કોલેજ".normalize("NFKD") + "|");
    expect(sameKey("Examplé College", "")).toBe(sameKey("Example College", ""));
  });
  it("without words above the columns a name is a person, also when it begins like a kind", () => {
    const { rows } = readPaste("Example College,North Town,Govind Example,Head\nSample College,South Town,Govt. aided,Ms. Invented", new Set());
    expect(rows.map((r) => [r.kind, r.contact, r.role])).toEqual([[null, "Govind Example", "Head"], ["government", "Ms. Invented", ""]]);
  });
  it("two numbers in one field: the first is the number, the other goes to the note", () => {
    expect([splitPhones("90000 00001 / 90000 00002"), splitPhones("079/26301234"), splitPhones("079/26301234, 9000000001"), splitPhones("9000000001/02")]).toEqual([
      { phone: "90000 00001", others: "90000 00002" }, { phone: "079/26301234", others: "" }, { phone: "079/26301234", others: "9000000001" }, { phone: "9000000001/02", others: "" },
    ]);
    const named = readPaste("Name\tPhone\tNotes\nExample College\t9000000001/9000000002\tBig", new Set()).rows[0];
    expect(named).toMatchObject({ phone: "9000000001", note: "Other number: 9000000002. Big" });
    expect(readPaste("Name\tPhone\tEmail\nExample College\tNA\ta@x.in; b@x.in", new Set()).rows[0]).toMatchObject({ phone: "", email: "", note: "NA. a@x.in; b@x.in" });
    expect(readPaste("Example College\tNorth Town\t9000000001/9000000002", new Set()).rows[0]).toMatchObject({ phone: "9000000001", contact: "", note: "Other number: 9000000002" });
  });
  it("kinds in plain words", () => {
    expect(["Private high fee", "private", "Govt. aided", "University", "Distance", "school", "trust"].map(kindOf)).toEqual(["private_high", "private_middle", "government", "university", "distance", "school", null]);
  });
  it("reads a sheet with words above the columns, in any order", () => {
    const { rows } = readPaste("City\tCollege name\tMobile\tContact person\tType\nNorth Town\tExample College\t90000 00001\tDr. Invented\tGovt\nNorth Town\texample college\t\t\t\n\tNo City College\t\t\ttrust\nNorth Town\t\t\t\t", new Set());
    expect(rows.map((r) => [r.name, r.city, r.kind, r.phone, r.contact, r.note, r.skip])).toEqual([
      ["Example College", "North Town", "government", "90000 00001", "Dr. Invented", "", null],
      ["example college", "North Town", null, "", "", "", "twice"],
      ["No City College", "", null, "", "", "trust", null],
      ["", "North Town", null, "", "", "", "no_name"],
    ]);
  });
  it("reads a CSV with quotes, and rows without words above them", () => {
    const { rows } = readPaste('"Example College, North Campus",North Town,Private,Ms. Invented,Head,+91 90000 00002,head@example.com\r\nSample School,South Town', new Set([sameKey("Sample School", "South Town")]));
    expect(rows[0]).toMatchObject({ name: "Example College, North Campus", city: "North Town", kind: "private_middle", contact: "Ms. Invented", role: "Head", phone: "+91 90000 00002", email: "head@example.com", skip: null });
    expect(rows[1]).toMatchObject({ name: "Sample School", skip: "have" });
  });
  it("says how many rows did not fit", () => {
    expect(readPaste(Array.from({ length: 503 }, (_, i) => `Example ${i}, Town`).join("\n"), new Set()).cut).toBe(3);
  });
});

describe("answered within two hours, from 11 to 5", () => {
  const at = (d: string, t: string) => Date.parse(`${d}T${t}:00+05:30`);
  it("the night does not count", () => {
    expect(openTime(at("2027-01-04", "16:30"), at("2027-01-05", "11:45")) / 60000).toBe(75);
    expect(openTime(at("2027-01-04", "20:00"), at("2027-01-05", "09:00"))).toBe(0);
  });
  it("counts who was answered in time, leaves out who can still be, and who was added by hand", () => {
    const asked = (email: string, t: string, source = "landing") => person({ email, source, enquiredAt: new Date(at("2027-01-04", t)).toISOString() });
    const acts = [{ email: "fast@x.co", kind: "call", body: "Talked", at: at("2027-01-04", "12:30") }, { email: "slow@x.co", kind: "whatsapp", body: "", at: at("2027-01-04", "16:00") }];
    const list = [asked("fast@x.co", "12:00"), asked("slow@x.co", "12:00"), asked("never@x.co", "12:00"), asked("open@x.co", "16:30"), asked("hand@x.co", "12:00", "WhatsApp")];
    expect(answeredFast(list, acts, at("2027-01-04", "16:45"))).toEqual({ fast: 1, of: 3 });
    // Asked again today: the first question counts, and that one was answered late.
    expect(answeredFast([{ ...asked("fast@x.co", "12:00"), firstEnquiredAt: "2027-01-03T06:30:00Z" }], acts, at("2027-01-04", "16:45"))).toEqual({ fast: 0, of: 1 });
    expect(answeredFast([asked("open@x.co", "16:30")], [], at("2027-01-04", "16:45"))).toBeNull();
  });
});
