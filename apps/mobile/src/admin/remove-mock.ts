/**
 * The development and test stand-in for /admin/removal (the real routes are
 * src/app/api/app/v1/admin/removal/... on the website). Never reaches a
 * release build: only the mock transport calls it.
 */
import type { RawRequest, RawResponse } from "@/api/client";
import type { EndBatch, RemovalPerson, RemovalRequest } from "./remove";

type State = { people: RemovalPerson[]; requests: RemovalRequest[]; batches: EndBatch[]; runs: number; /** What the last declined person was told. */ declineReason: string | null };
const fresh = (): State => ({
  batches: [{ id: "c2", name: "Cohort Two", ended: false, people: 12 }, { id: "c1", name: "Cohort One", ended: true, people: 9 }],
  runs: 0,
  declineReason: null,
  people: [
    { id: "me", name: "Owner", email: "admin@example.com", role: "admin", rollNumber: null, state: "active", note: null, removedAt: null, confirmWord: "Owner", certificates: 0, isYou: true },
    { id: "s1", name: "Aanya Sharma", email: "aanya@example.com", role: "student", rollNumber: "VIBHA-000001", state: "active", note: null, removedAt: null, confirmWord: "Aanya Sharma", certificates: 1, isYou: false },
    { id: "s2", name: "Rohan Mehta", email: "rohan@example.com", role: "student", rollNumber: "VIBHA-000002", state: "removed", note: "Left the course", removedAt: "2026-11-20T06:00:00Z", confirmWord: "Rohan Mehta", certificates: 1, isYou: false },
    { id: "v1", name: "Kiran Rao", email: "kiran@example.com", role: "view_admin", rollNumber: null, state: "active", note: null, removedAt: null, confirmWord: "Kiran Rao", certificates: 0, isYou: false },
  ],
  requests: [{ id: "r1", userId: "s1", name: "Aanya Sharma", email: "aanya@example.com", reason: "I finished and no longer need the account.", status: "open", createdAt: "2026-11-21T06:00:00Z", handledAt: null, accountGone: false, confirmWord: "Aanya Sharma", certificates: 0 }],
});
let s = fresh();
export const removeMock = { reset: () => void (s = fresh()), state: () => s };

const ok = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const STAYING = [{ id: "s1", name: "Aanya Sharma", attendance: 12, cases: 3, logs: 0, papers: 0 }];
const norm = (x: string) => x.replace(/\s+/g, " ").trim().toLowerCase();

export function removeRoute(req: RawRequest, role: "admin" | "view_admin"): RawResponse | null {
  const path = req.path.split("?")[0]!;
  if (!path.startsWith("/admin/removal")) return null;
  const body = (req.body ?? {}) as Record<string, unknown>;
  if (req.method === "GET" && path === "/admin/removal") return ok({ people: s.people, requests: s.requests, batches: s.batches, requestsReady: true, activeSupers: 1, canWrite: role === "admin" });
  if (role !== "admin") return fail(403, "forbidden", "Only a Super Admin can do this.");
  const dec = path.match(/^\/admin\/removal\/requests\/([^/]+)\/decline$/);
  if (dec) {
    const r = s.requests.find((x) => x.id === dec[1]);
    if (!r) return fail(404, "not_found", "That request could not be found.");
    if (r.status !== "open") return fail(409, "conflict", "That request was already handled.");
    r.status = "declined";
    s.declineReason = typeof body.reason === "string" ? body.reason : null;
    r.handledAt = new Date().toISOString();
    return ok({ declined: true });
  }
  const b = path.match(/^\/admin\/removal\/batches\/([^/]+)\/(preview|delete)$/);
  if (b) {
    const x = s.batches.find((y) => y.id === b[1]);
    if (!x) return fail(404, "not_found", "That batch could not be found.");
    if (b[2] === "preview") return ok({ word: x.name, students: x.people - 1, stay: 1, counts: [{ label: "Certificates", n: 4 }, { label: "Attendance marks", n: 310 }], staying: STAYING });
    if (norm(String(body.confirmName ?? "")) !== norm(x.name)) return fail(409, "conflict", "The name you typed does not match. Type it exactly as shown.");
    if (body.eraseStaying !== true) return fail(409, "conflict", "Some students keep their account but have attendance or cases in this batch. End the batch and keep the records, or tick the box to erase those too.");
    // Two runs, as a big batch takes on the server.
    s.runs++;
    if (s.runs === 1) return ok({ done: false, left: 3 });
    s.batches = s.batches.filter((y) => y !== x);
    return ok({ done: true, left: 0 });
  }
  const pre = path.match(/^\/admin\/removal\/([^/]+)\/preview$/);
  if (pre) return ok({ word: s.people.find((x) => x.id === pre[1])?.confirmWord ?? "", students: 1, stay: 0, counts: [{ label: "Attendance marks", n: 24 }] });
  const m = path.match(/^\/admin\/removal\/([^/]+)\/(remove|restore|delete)$/);
  if (!m) return null;
  const p = s.people.find((x) => x.id === m[1]);
  if (!p) return fail(404, "not_found", "That person could not be found.");
  if (p.isYou) return fail(409, "conflict", "You cannot remove your own account. Ask another Super Admin.");
  if (m[2] === "remove") {
    if (p.state === "removed") return fail(409, "conflict", "This person is already removed.");
    p.state = "removed";
    p.note = typeof body.note === "string" ? body.note : null;
    p.removedAt = new Date().toISOString();
    return ok({ removed: true });
  }
  if (m[2] === "restore") {
    if (p.state !== "removed") return fail(409, "conflict", "This person still has access. There is nothing to reopen.");
    p.state = "active";
    p.note = null;
    return ok({ restored: true });
  }
  if (norm(String(body.confirmName ?? "")) !== norm(p.confirmWord)) return fail(409, "conflict", "The name you typed does not match. Type it exactly as shown.");
  s.people = s.people.filter((x) => x !== p);
  for (const r of s.requests) if (r.userId === p.id) Object.assign(r, { status: "done", handledAt: new Date().toISOString(), accountGone: true, name: "Deleted account", email: null });
  return ok({ deleted: true });
}
