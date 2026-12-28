import { useQuery } from "@tanstack/react-query";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { api } from "@/auth";
import { toast } from "@/lib/toast";
import { onRealSignOut } from "@/lib/real-sign-out";

/**
 * The end of the course: the one page record, and requests for a letter, a
 * printed certificate or a copy of the data. Student keys start with
 * "course-end"; admin keys with "admin", so one refresh after an action brings
 * every admin screen up to date. Answers are read here, so an odd one never
 * breaks a screen.
 */
const enc = encodeURIComponent;
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const maybe = <T extends string>(v: unknown, list: readonly T[]): T | null => (list.includes(v as T) ? (v as T) : null);

export function readRecord(v: unknown): W.CourseRecord {
  const r = obj(v);
  const part = <T,>(x: unknown, read: (o: Record<string, unknown>) => T): T | null => (x && typeof x === "object" ? read(obj(x)) : null);
  return {
    v: 1,
    name: str(r.name, "Student"),
    roll: strOr(r.roll),
    batch: strOr(r.batch),
    from: strOr(r.from),
    to: strOr(r.to),
    cases: part(r.cases, (c) => ({ done: num(c.done), base: num(c.base), extra: num(c.extra) })),
    attendance: part(r.attendance, (a) => ({ percent: num(a.percent), came: num(a.came), counted: num(a.counted) })),
    assignments: part(r.assignments, (a) => ({ sent: num(a.sent), accepted: num(a.accepted) })),
    tests: part(r.tests, (t) => ({ passed: arr<string>(t.passed).map((x) => String(x)), total: num(t.total), passMark: num(t.passMark) })),
    skills: arr(r.skills).map((s) => ({ name: str(obj(s).name), times: num(obj(s).times) })).filter((s) => s.name),
    madeOn: str(r.madeOn),
  };
}

export function readRequest(v: unknown): W.CourseRequest {
  const r = obj(v);
  return {
    id: str(r.id),
    kind: oneOf(r.kind, ["letter", "certificate", "data"] as const, "letter"),
    status: oneOf(r.status, ["waiting", "preparing", "ready", "declined", "withdrawn"] as const, "waiting"),
    step: maybe(r.step, ["printed", "posted", "collected"] as const),
    purpose: strOr(r.purpose),
    addressedTo: strOr(r.addressedTo),
    neededBy: strOr(r.neededBy),
    about: strOr(r.about),
    delivery: maybe(r.delivery, ["post", "collect"] as const),
    note: strOr(r.note),
    readyUntil: strOr(r.readyUntil),
    canDownload: bool(r.canDownload),
    createdAt: str(r.createdAt),
    updatedAt: str(r.updatedAt),
  };
}
function readStanding(v: unknown): W.CertStanding | null {
  if (!v || typeof v !== "object") return null;
  const r = obj(v);
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  const cases = r.cases ? obj(r.cases) : null;
  const attendance = r.attendance ? obj(r.attendance) : null;
  return { cases: cases ? { done: n(cases.done), needed: n(cases.needed) } : null, attendance: attendance ? { percent: n(attendance.percent), needed: n(attendance.needed) } : null, ready: bool(r.ready) };
}
export function readMine(v: unknown): W.MyCourseRequests {
  const r = obj(v);
  return { v: 1, ready: bool(r.ready), certificate: bool(r.certificate), given: bool(r.given), standing: readStanding(r.standing), ...(str(r.phone) ? { phone: str(r.phone) } : {}), items: arr(r.items).map(readRequest).filter((x) => x.id) };
}
export function readAdmin(v: unknown): W.AdminCourseRequests {
  const r = obj(v);
  const list = (x: unknown) =>
    arr(x)
      .map((i): W.AdminCourseRequest => {
        const o = obj(i);
        const a = o.address && typeof o.address === "object" ? obj(o.address) : null;
        return { ...readRequest(i), userId: str(o.userId), name: strOr(o.name), roll: strOr(o.roll), address: a ? { address: str(a.address), phone: str(a.phone) } : null, credentialId: strOr(o.credentialId), letterSaved: bool(o.letterSaved), standing: readStanding(o.standing) };
      })
      .filter((i) => i.id);
  return { v: 1, ready: bool(r.ready), canWrite: bool(r.canWrite), waiting: list(r.waiting), working: list(r.working), done: list(r.done) };
}
export function readLetter(v: unknown): W.CourseLetter {
  const r = obj(v);
  const d = r.drafts ? obj(r.drafts) : null;
  return { id: str(r.id), name: str(r.name, "Student"), purpose: str(r.purpose), addressedTo: str(r.addressedTo), neededBy: strOr(r.neededBy), about: str(r.about), body: str(r.body), saved: bool(r.saved), ...(d ? { drafts: { internship: str(d.internship), recommendation: str(d.recommendation) } } : {}) };
}

/** An older server has no such page yet: the same calm "not switched on yet". */
async function soft<T>(ask: () => Promise<unknown>, read: (v: unknown) => T): Promise<T> {
  try {
    return read(await ask());
  } catch (e) {
    if (e instanceof ApiFailure && (e.code === "not_found" || e.code === "unavailable")) return read({ ready: false });
    throw e;
  }
}

export const courseEndKeys = {
  record: ["course-end", "record"] as const,
  mine: ["course-end", "requests"] as const,
  admin: ["admin", "course-requests"] as const,
  letter: (id: string) => ["admin", "course-letter", id] as const,
};
export const useMyRecord = () => useQuery({ queryKey: courseEndKeys.record, queryFn: async () => readRecord(await api.get<unknown>("/me/record")) });
export const useMyRequests = () => useQuery({ queryKey: courseEndKeys.mine, queryFn: () => soft(() => api.get<unknown>("/me/requests"), readMine) });
export const useCourseRequests = () => useQuery({ queryKey: courseEndKeys.admin, queryFn: () => soft(() => api.get<unknown>("/admin/course-requests"), readAdmin) });
export const useLetter = (id: string) => useQuery({ queryKey: courseEndKeys.letter(id), queryFn: async () => readLetter(await api.get<unknown>(`/admin/course-requests/${enc(id)}/letter`)), enabled: id.length > 0 });

export const courseEndCalls = {
  ask: async (body: W.CourseRequestBody) => readRequest(await api.post<unknown>("/me/requests", body)),
  cancel: (id: string) => api.del<{ withdrawn: true }>(`/me/requests/${enc(id)}`),
  decide: async (body: W.CourseRequestDecideBody): Promise<W.CourseRequestDecideResult> => {
    const r = obj(await api.post<unknown>("/admin/course-requests/decide", body));
    const x = readRequest(r);
    return { status: x.status, step: x.step, message: str(r.message, "Saved.") };
  },
  keepLetter: async (id: string, body: string) => readLetter(await api.put<unknown>(`/admin/course-requests/${enc(id)}/letter`, { body })),
  recordFile: () => api.get<W.CourseFile>("/me/record/pdf"),
  dataFile: (id: string) => api.get<W.CourseFile>(`/me/requests/${enc(id)}/file`),
  letterFile: (id: string) => api.get<W.CourseFile>(`/admin/course-requests/${enc(id)}/letter/pdf`),
  studentRecordFile: (id: string) => api.get<W.CourseFile>(`/admin/students/${enc(id)}/record/pdf`),
};

/** The same id on a second try, so a form that did arrive is not stored twice. */
export const requestFormId = (): string => `cr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/* ------------------------------------------------------------------ files */

/** Files made for the share sheet. Private, so the last ones go before a new one is made and when the account signs out. */
const made = new Set<string>();
function clearFiles() {
  for (const uri of made) {
    try {
      const f = new File(uri);
      if (f.exists) f.delete();
    } catch {
      /* already gone */
    }
  }
  made.clear();
}
onRealSignOut(clearFiles);

/** Fetch a file from inside the app and open the phone's sheet to save, print or send it. False when it did not work (the reason is shown). */
export async function openCourseFile(ask: () => Promise<W.CourseFile>): Promise<boolean> {
  try {
    const got = obj(await ask());
    const base64 = str(got.base64);
    if (!base64) throw new Error("empty file");
    const name = str(got.fileName, "vibha.pdf").replace(/[^A-Za-z0-9._-]/g, "") || "vibha.pdf";
    clearFiles();
    const f = new File(Paths.cache, name);
    if (f.exists) f.delete();
    f.create();
    made.add(f.uri);
    f.write(base64, { encoding: "base64" });
    await Sharing.shareAsync(f.uri, { mimeType: str(got.mimeType, "application/pdf") });
    return true;
  } catch (e) {
    toast.show(e instanceof ApiFailure ? messageOf(e) : "Could not open the file. Try again.");
    return false;
  }
}
