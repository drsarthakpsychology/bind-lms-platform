import { collegeNext, type College, type CollegeChange, type CollegeNote, type CollegePasted, type PastedCollege } from "@/api/contract-crm";
import { addMock, matcher, mockFail, mockOk } from "./hook";
import { at as moment, day, TODAY } from "./people";

/** Invented colleges and numbers, only in the build with invented people. */
const college = (id: string, name: string, over: Partial<College> = {}): College => ({ id, name, city: "North Town", kind: "private_middle", stage: "to_call", score: { need: 2, door: 1, students: 2, distance: 1, money: 1 }, contact: "", role: "", phone: "", email: "", next: null, touched: moment(-3, "12:00"), ...over });
let list: College[] = [
  college("co1", "Example College of Arts", { stage: "mail_sent", next: TODAY, contact: "Ms. Invented", role: "Head of psychology", phone: "9000000002", email: "head@example.com" }),
  college("co2", "Sample Girls College of Science and Commerce", { stage: "meeting", next: day(-1), phone: "9000000003", contact: "Dr. Made Up", score: { need: 2, door: 2, students: 2, distance: 2, money: 1 } }),
  college("co3", "Invented University", { kind: "university", score: { need: null, door: null, students: null, distance: null, money: null } }),
  college("co4", "Sample High School", { kind: "school", city: "South Town", phone: "9000000004" }),
  college("co5", "Example Institute", { stage: "signed", next: day(6), phone: "9000000005" }),
];
const notes: Record<string, CollegeNote[]> = { co2: [{ id: "n1", at: moment(-2, "12:30"), title: "Meeting", body: null }, { id: "n2", at: moment(-2, "12:20"), title: "Call", body: "She asks for a one page agreement and a date in the evening." }] };
const same = (name: string, city: string) => list.find((c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.city.toLowerCase() === city.trim().toLowerCase());
const apply = (c: College, b: CollegeChange): College => {
  const { note, call, stage, next, score, ...rest } = b;
  const to = stage ?? (call === "talked" && c.stage === "to_call" ? "called" : undefined);
  if (call || note) notes[c.id] = [{ id: `n${Date.now()}`, at: new Date().toISOString(), title: call === "talked" ? "Call" : call ? "No answer" : "Note", body: note ?? null }, ...(notes[c.id] ?? [])];
  return { ...c, ...rest, ...(score ? { score: { ...c.score, ...score } } : {}), ...(to ? { stage: to } : {}), next: collegeNext(c.next, { stage: to, next }, TODAY) };
};

addMock("crm", (ask) => {
  const at = matcher(ask);
  const canWrite = ask.side !== "viewadmin";
  if (ask.side !== "admin" && canWrite) return null;
  if (at("GET", "/admin/colleges")) return mockOk({ v: 1, ready: true, items: list, canWrite });
  if (at("GET", "/admin/crm-week")) {
    const back = Number(ask.query.back ?? 0) || 0;
    const monday = -((new Date(`${TODAY}T00:00:00Z`).getUTCDay() + 6) % 7) - 7 * back;
    return mockOk({ v: 1, back, from: day(monday), to: day(monday + 6), failed: [], lines: [{ key: "new", label: "New enquiries", value: "14", sub: "Website 8, Instagram 3, College 2, Event 1" }, { key: "fast", label: "Answered within 2 hours", value: "9 of 11", sub: "From 11 am to 5 pm, as written down here" }, { key: "talks", label: "Talks", value: "10", sub: null }, { key: "paid", label: "Paid", value: "3", sub: "Website 2, Past student 1" }, { key: "colleges", label: "Colleges reached", value: "12", sub: null }, { key: "dates", label: "Colleges with a next day", value: "4", sub: null }, { key: "lost", label: "Most lost because of", value: "Distance", sub: "2 of 3 with a reason" }] });
  }
  if (at("POST", "/admin/colleges/paste")) {
    const b = ask.body as { text: string; save: boolean };
    const seen = new Set<string>();
    const rows = b.text.split("\n").filter((l) => l.trim() && !/^name\b/i.test(l)).map((l, i): PastedCollege => {
      const [name = "", city = "", , contact = "", role = "", phone = "", email = ""] = l.split(/[\t,]/).map((x) => x.trim());
      const key = `${name}|${city}`.toLowerCase();
      const skip = !name ? "no_name" : same(name, city) ? "have" : seen.has(key) ? "twice" : null;
      seen.add(key);
      return { line: i + 1, name, city, kind: null, contact, role, phone, email, note: "", skip };
    });
    const fresh = rows.filter((r) => !r.skip);
    if (b.save) list = [...list, ...fresh.map((r) => college(`co${Date.now()}${r.line}`, r.name, { city: r.city, contact: r.contact, role: r.role, phone: r.phone, email: r.email, kind: null }))];
    return mockOk<CollegePasted>({ rows, fresh: fresh.length, saved: b.save ? fresh.length : 0, cut: 0 });
  }
  if (at("POST", "/admin/colleges")) {
    const b = ask.body as unknown as CollegeChange & { name: string };
    const had = same(b.name, b.city ?? "");
    if (had) return mockFail(409, "conflict", "This college is in the list already.", { openId: had.id });
    const made = apply(college(`co${Date.now()}`, b.name), b);
    list = [...list, made];
    return mockOk({ id: made.id });
  }
  const id = (at("GET", "/admin/colleges/:id") ?? at("POST", "/admin/colleges/:id") ?? at("DELETE", "/admin/colleges/:id"))?.[0];
  if (!id) return null;
  const c = list.find((x) => x.id === id);
  if (!c) return mockFail(404, "not_found", "This college is not in the list any more.");
  if (ask.method === "GET") return mockOk({ v: 1, college: c, notes: notes[id] ?? [], canWrite });
  if (ask.method === "DELETE") {
    list = list.filter((x) => x !== c);
    return mockOk({ deleted: true });
  }
  list = list.map((x) => (x === c ? apply(c, ask.body as CollegeChange) : x));
  return mockOk({ saved: true });
});
