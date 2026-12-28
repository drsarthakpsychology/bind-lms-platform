/**
 * The record and the requests on samples (mock builds only). Same routes and
 * rules as the server (docs/app/API_CONTRACT.md): a student reads only their
 * own, the admin moves a request step by step, the data copy opens once the
 * admin approves it. `setCourseEndMock({ ready: false })` answers like a
 * server before the database step.
 */
import type { RawRequest, RawResponse } from "@/api/client";
import type * as W from "@/api/contract";

type Rec = W.AdminCourseRequest & { letter: string | null; clientId: string | null };
const ME = "u1";
const ok = (data: unknown): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: W.ApiErrorCode, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const at = () => new Date().toISOString();
const PDF = "JVBERi0xLjQKJSVFT0YK";
const file = (fileName: string, mimeType = "application/pdf"): W.CourseFile => ({ fileName, mimeType, base64: PDF });

const seedOne = (p: Partial<Rec> & Pick<Rec, "id" | "kind" | "userId" | "name">): Rec => ({
  status: "waiting", step: null, purpose: null, addressedTo: null, neededBy: null, about: null, delivery: null, note: null, readyUntil: null, canDownload: false, createdAt: at(), updatedAt: at(), roll: null, address: null, credentialId: null, letterSaved: false, letter: null, clientId: null, ...p,
});
const seed = (): Rec[] => [
  seedOne({ id: "cr1", kind: "letter", userId: "u2", name: "Rohan Shah", purpose: "Master's in clinical psychology", addressedTo: "The admissions office", about: "I enjoyed the OPD days and want to work with children." }),
  seedOne({ id: "cr2", kind: "certificate", userId: "u2", name: "Rohan Shah", status: "preparing", delivery: "post", credentialId: "VIBHA-DEMO-1", address: { address: "12 Example Road, Ahmedabad 380001", phone: "9876543210" } }),
];
const s = { ready: true, list: seed(), n: 0 };
export function resetCourseEndMock() {
  s.ready = true;
  s.list = seed();
}
export function setCourseEndMock(o: { ready: boolean }) {
  s.ready = o.ready;
}

const record: W.CourseRecord = {
  v: 1, name: "Ananya Mehta", roll: "VIBHA-000123", batch: "Cohort Two", from: "2026-11-05", to: null,
  cases: { done: 6, base: 8, extra: 2 }, attendance: { percent: 82, came: 18, counted: 22 }, assignments: { sent: 3, accepted: 2 },
  tests: { passed: ["Interview and mental state"], total: 9, passMark: 80 }, skills: [{ name: "Clinical interviewing", times: 3 }], madeOn: "2026-12-23",
};
const done = (x: Rec) => x.status === "declined" || (x.status === "ready" && (x.kind !== "certificate" || x.step === "posted" || x.step === "collected"));
const own = (x: Rec): W.CourseRequest => ({ id: x.id, kind: x.kind, status: x.status, step: x.step, purpose: x.purpose, addressedTo: x.addressedTo, neededBy: x.neededBy, about: x.about, delivery: x.delivery, note: x.note, readyUntil: x.readyUntil, canDownload: x.canDownload, createdAt: x.createdAt, updatedAt: x.updatedAt });

function move(x: Rec, d: W.CourseRequestDecision, note: string | null): string | null {
  const to = (status: W.CourseRequestStatus, step: W.CourseRequestStep | null, message: string) => {
    const open = x.kind === "data" && status === "ready";
    Object.assign(x, { status, step, note: status === "declined" ? note : null, readyUntil: open ? new Date(Date.now() + 7 * 86400_000).toISOString() : null, canDownload: open, updatedAt: at() });
    return message;
  };
  if (d === "approve" && x.status === "waiting") return x.kind === "data" ? to("ready", null, "Approved. They can download it now.") : to("preparing", null, "Approved.");
  if (d === "decline" && (x.status === "waiting" || x.status === "preparing")) return to("declined", null, "Declined.");
  if (d === "ready" && x.kind === "letter" && x.status === "preparing" && x.letter) return to("ready", null, "Marked ready.");
  if (d === "printed" && x.kind === "certificate" && x.status === "preparing") return to("ready", "printed", "Marked printed.");
  if ((d === "posted" || d === "collected") && x.step === "printed" && (d === "posted") === (x.delivery === "post")) return to("ready", d, d === "posted" ? "Marked posted." : "Marked collected.");
  if (d === "take_back") {
    if (x.status === "declined" || x.status === "preparing" || (x.status === "ready" && x.kind === "data")) return to("waiting", null, "Waiting again.");
    if (x.step === "posted" || x.step === "collected") return to("ready", "printed", "Taken back.");
    if (x.status === "ready") return to("preparing", null, "Taken back.");
  }
  return null;
}

/** Answers the course-end routes; null for any other path. */
export function courseEndRoute(req: RawRequest, kind: string): RawResponse | null {
  const path = (req.path.split("?")[0] ?? "").replace(/\/+$/, "");
  const body = (req.body ?? {}) as Record<string, unknown>;
  const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : null);
  const admin = kind === "admin" || kind === "viewadmin";
  if (path === "/me/record") return ok(record);
  if (path === "/me/record/pdf") return ok(file("vibha-record.pdf"));
  if (/^\/admin\/students\/[^/]+\/record(\/pdf)?$/.test(path)) return !admin ? fail(403, "forbidden", "You can't do that.") : ok(path.endsWith("/pdf") ? file("vibha-record.pdf") : record);
  if (!path.startsWith("/me/requests") && !path.startsWith("/admin/course-requests")) return null;

  if (path.startsWith("/me/requests")) {
    const [, , , id, what] = path.split("/");
    if (!s.ready) return req.method === "GET" && !id ? ok({ v: 1, ready: false, certificate: false, items: [] }) : fail(503, "unavailable", "Not switched on yet.");
    const mine = s.list.filter((x) => x.userId === ME && x.status !== "withdrawn");
    if (!id && req.method === "GET") return ok({ v: 1, ready: true, certificate: true, given: false, standing: { cases: { done: 7, needed: 8 }, attendance: { percent: 76, needed: 80 }, ready: false }, items: mine.map(own) } satisfies W.MyCourseRequests);
    if (!id && req.method === "POST") {
      const again = mine.find((x) => x.clientId === text("clientId"));
      if (again) return ok(own(again));
      const k = body.kind as W.CourseRequestKind;
      if (k !== "letter" && mine.some((x) => x.kind === k && (x.status === "waiting" || x.status === "preparing"))) return fail(409, "conflict", "You have already asked for this. We are on it.");
      const x = seedOne({ id: `cr-me-${++s.n}`, kind: k, userId: ME, name: "Ananya Mehta", purpose: text("purpose"), addressedTo: text("addressedTo"), neededBy: text("neededBy"), about: text("about"), delivery: body.delivery === "post" || body.delivery === "collect" ? body.delivery : null, credentialId: k === "certificate" ? "VIBHA-DEMO-2" : null, address: body.delivery === "post" ? { address: text("address") ?? "", phone: text("phone") ?? "" } : null, clientId: text("clientId") });
      s.list.unshift(x);
      return ok(own(x));
    }
    const x = mine.find((r) => r.id === id);
    if (!x) return fail(404, "not_found", "Not found.");
    if (what === "file") return x.canDownload ? ok(file("vibha-my-data.html", "text/html")) : fail(403, "forbidden", "This is not ready yet.");
    if (req.method === "DELETE") {
      if (x.status !== "waiting") return fail(409, "conflict", "We have already started on this one.");
      x.status = "withdrawn";
      return ok({ withdrawn: true });
    }
    return null;
  }

  if (!admin) return fail(403, "forbidden", "You can't do that.");
  if (req.method !== "GET" && kind !== "admin") return fail(403, "forbidden", "Only a Super Admin can do this.");
  const canWrite = kind === "admin";
  const list = s.list.filter((x) => x.status !== "withdrawn").map((x) => ({ ...x, address: canWrite ? x.address : null }));
  if (path === "/admin/course-requests") return ok(s.ready ? { v: 1, ready: true, canWrite, waiting: list.filter((x) => x.status === "waiting"), working: list.filter((x) => x.status !== "waiting" && !done(x)), done: list.filter(done) } : { v: 1, ready: false, canWrite, waiting: [], working: [], done: [] });
  if (path === "/admin/course-requests/decide") {
    const x = s.list.find((r) => r.id === body.id);
    if (!x) return fail(404, "not_found", "That request is no longer there.");
    if (body.decision === "decline" && !text("note")) return fail(400, "bad_request", "Write the reason for the student.");
    const message = move(x, body.decision as W.CourseRequestDecision, text("note"));
    return message ? ok({ status: x.status, step: x.step, message }) : fail(409, "conflict", "This request has moved on. Refresh to see where it is.");
  }
  const [, , , id, , pdf] = path.split("/");
  const x = s.list.find((r) => r.id === id && r.kind === "letter");
  if (!x) return fail(404, "not_found", "Not found.");
  if (pdf) return x.letter ? ok(file("vibha-letter.pdf")) : fail(409, "conflict", "Save the letter first.");
  if (req.method === "PUT") {
    x.letter = text("body");
    x.letterSaved = true;
  }
  const drafts = { internship: `Internship letter\n\nTo: ${x.addressedTo}\n\nHours: [Write the hours]`, recommendation: `To: ${x.addressedTo}\n\nI recommend ${x.name} for ${x.purpose}.` };
  return ok({ id: x.id, name: x.name, purpose: x.purpose, addressedTo: x.addressedTo, neededBy: x.neededBy, about: x.about, body: x.letter ?? drafts.internship, saved: !!x.letter, drafts });
}
