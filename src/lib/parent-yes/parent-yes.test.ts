// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const w = vi.hoisted(() => ({ role: "admin", testMode: false, db: null as unknown, files: new Map<string, Uint8Array>(), revalidated: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => void w.revalidated++ }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: { id: "00000000-0000-4000-8000-00000000000a", email: "admin@example.com", role: w.role } }) }));
vi.mock("@/lib/test-mode/server", () => ({ adminInTestMode: async () => w.testMode }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => w.db }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { GET } from "@/app/api/admin/students/[id]/parent-yes/[yes]/route";
import { prepareParentFile, saveParentAge, saveParentYes, withdrawParentYes } from "./actions";
import { checkYes, fileKind, gapOf, isEighteen, ownFile, parentState, readMonth, studentRow, type YesForm } from "./rules";
import { loadParentCard, loadParentGaps, myParentRow, NO_STEP } from "./store";

const S = "00000000-0000-4000-8000-000000000001";
const S2 = "00000000-0000-4000-8000-000000000002";
const ADMIN = "00000000-0000-4000-8000-00000000000a";
const FILE = `${S}/11111111-1111-4111-8111-111111111111.pdf`;
const PDF = new TextEncoder().encode("%PDF-1.7 invented");
const NOW = Date.parse("2026-12-28T06:00:00Z");
const form: YesForm = { name: "Invented Parent", relation: "mother", phone: "98765 43210", signedOn: "2026-12-20", cameAs: "paper", photos: "no" };
let db: TestDb;
let n = 0;
const key = () => `key-number-${++n}`;
const save = (over: Partial<YesForm> = {}, more: { file?: string | null; keepFile?: boolean; key?: string } = {}) => saveParentYes(S, { form: { ...form, ...over }, file: null, keepFile: false, key: key(), ...more });
const yeses = () => db.tables.parent_consents!;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  Object.assign(w, { role: "admin", testMode: false, files: new Map(), revalidated: 0 });
  db = makeTestDb(
    { profiles: [{ id: S, role: "student", status: "active" }, { id: S2, role: "student", status: "active" }, { id: ADMIN, role: "admin", name: "Owner" }], parent_age_answers: [], parent_consents: [], idempotency_keys: [], admin_audit_log: [] },
    [],
    { idempotency_keys: [["user_id", "scope", "key"]] },
  );
  w.db = Object.assign(db, {
    storage: {
      from: (b: string) => {
        expect(b).toBe("parent-consents");
        return {
          createSignedUploadUrl: async (path: string) => ({ data: { path, token: "t" }, error: null }),
          createSignedUrl: async (path: string, s: number) => ({ data: { signedUrl: `https://files.example.test/${path}?s=${s}` }, error: null }),
          download: async (p: string) => (w.files.has(p) ? { data: new Blob([w.files.get(p)! as BlobPart]), error: null } : { data: null, error: { message: "Object not found" } }),
          list: async () => ({ data: [], error: null }),
          remove: async (ps: string[]) => (ps.forEach((p) => w.files.delete(p)), { error: null }),
        };
      },
    },
  });
});

describe("the states", () => {
  const age = { under18: true, turns18: "2027-01-01" };
  it("follows the answers, the newest yes and the 18th birthday", () => {
    expect(parentState(null, null, "2026-12-28")).toBe("not_asked");
    expect(parentState({ under18: false, turns18: null }, null, "2026-12-28")).toBe("adult");
    expect(parentState(age, null, "2026-12-28")).toBe("missing");
    expect(parentState(age, { withdrawn: true }, "2026-12-28")).toBe("withdrawn");
    expect(parentState(age, { withdrawn: false }, "2026-12-28")).toBe("signed");
    expect([gapOf("missing"), gapOf("withdrawn"), gapOf("not_asked"), gapOf("signed"), gapOf("turned_18"), gapOf("adult")]).toEqual(["missing", "missing", "ask", null, null, null]);
  });
  it("counts somebody as 18 when the whole month is over, also over the new year", () => {
    expect(isEighteen("2027-01-01", "2027-01-31")).toBe(false);
    expect(isEighteen("2027-01-01", "2027-02-01")).toBe(true);
    expect(isEighteen("2026-12-01", "2027-01-01")).toBe(true);
    expect(parentState(age, null, "2027-02-01")).toBe("turned_18");
  });
  it("the student is asked, then told once they are 18, then left alone", () => {
    expect(studentRow(age, null, "2026-12-28")).toBe("ask");
    expect(studentRow(age, { withdrawn: false }, "2026-12-28")).toBeNull();
    expect(studentRow(age, null, "2027-02-10")).toBe("turned_18");
    expect(studentRow(age, { withdrawn: false }, "2027-02-10")).toBeNull();
    expect(studentRow(age, null, "2027-06-01")).toBeNull();
    expect(studentRow(null, null, "2026-12-28")).toBeNull();
  });
  it("takes a month only when they were 16 or older", () => {
    expect(readMonth("3", "2027", "2026-12-28")).toEqual({ ok: true, turns18: "2027-03-01" });
    expect(readMonth("12", "2028", "2026-12-28").ok).toBe(true);
    for (const [m, y] of [["1", "2029"], ["13", "2027"], ["", "2027"], ["3", "27"], ["3", "2009"]]) expect(readMonth(m!, y!, "2026-12-28").ok, `${m}/${y}`).toBe(false);
  });
  it("asks for every answer, photos apart, and a file unless it is paper", () => {
    expect(checkYes(form, "2026-12-28", false)).toMatchObject({ ok: true, value: { phone: "9876543210", photosOk: false } });
    for (const bad of [{ name: "" }, { relation: "uncle" }, { relation: "toString" }, { phone: "12" }, { signedOn: "2026-12-29" }, { signedOn: "" }, { cameAs: "" }, { photos: "" }, { cameAs: "scan" }]) expect(checkYes({ ...form, ...bad }, "2026-12-28", false).ok, JSON.stringify(bad)).toBe(false);
  });
  it("knows a file by its first bytes and only takes the student's own folder", () => {
    expect(fileKind(PDF)).toBe("pdf");
    expect(fileKind(new TextEncoder().encode("<html>"))).toBeNull();
    expect(ownFile(FILE, S)).toBe(true);
    for (const p of [FILE.replace(S, S2), `${S}/../${S2}/x.pdf`, `${S}/x.pdf`, null]) expect(ownFile(p, S)).toBe(false);
  });
});

describe("who may", () => {
  it.each([["view_admin", false], ["student", false], ["admin", true]])("%s (test mode %s) can neither write nor open", async (role, testMode) => {
    Object.assign(w, { role, testMode });
    expect((await saveParentAge(S, { answer: "no" })).error).toBe("Not authorized.");
    expect((await save()).error).toBe("Not authorized.");
    expect((await withdrawParentYes(S, S, "reason")).error).toBe("Not authorized.");
    expect((await prepareParentFile(S, { type: "application/pdf", size: 10 })).ok).toBe(false);
    expect((await GET(new Request("https://x.test"), { params: Promise.resolve({ id: S, yes: S }) })).status).toBe(403);
    expect(db.log).toEqual([]);
  });
});

describe("recording", () => {
  beforeEach(async () => {
    expect(await saveParentAge(S, { answer: "yes", month: "3", year: "2027" })).toEqual({ error: null });
  });

  it("keeps the month only, never a day, and logs nothing that says what it is", async () => {
    expect(db.tables.parent_age_answers).toEqual([expect.objectContaining({ user_id: S, under_18: true, turns_18: "2027-03-01", updated_by: ADMIN })]);
    await save();
    expect(db.tables.admin_audit_log!.map((l) => l.action)).toEqual(["person.private_record", "person.private_record"]);
    expect(JSON.stringify(db.tables.admin_audit_log)).not.toMatch(/Invented|98765|parent|under|2027/i);
    expect(w.revalidated).toBe(2);
    expect(await saveParentAge(S, { answer: "not_asked" })).toEqual({ error: null });
    expect(db.tables.parent_age_answers).toEqual([]);
  });

  it("a double press writes one yes; a refused form can be corrected with the same key", async () => {
    const k = key();
    expect((await save({ name: "" }, { key: k })).error).toMatch(/name/);
    expect(await Promise.all([save({}, { key: k }), save({}, { key: k })])).toEqual([{ error: null }, { error: null }]);
    expect(yeses()).toHaveLength(1);
    expect(yeses()[0]).toMatchObject({ user_id: S, recorded_by: ADMIN, photos_ok: false, file_path: null });
  });

  it("takes a real file from their own folder only, and keeps it through a change", async () => {
    expect((await save({ cameAs: "scan" }, { file: FILE.replace(S, S2) })).error).toMatch(/did not arrive/);
    expect((await save({ cameAs: "scan" }, { file: FILE })).error).toMatch(/did not arrive/);
    w.files.set(FILE, new TextEncoder().encode("<script>"));
    expect((await save({ cameAs: "scan" }, { file: FILE })).error).toMatch(/not a photo or a PDF/);
    expect(w.files.size).toBe(0);
    w.files.set(FILE, PDF);
    expect(await save({ cameAs: "scan" }, { file: FILE })).toEqual({ error: null });
    vi.setSystemTime(NOW + 60_000);
    expect(await save({ cameAs: "scan", photos: "yes" }, { keepFile: true })).toEqual({ error: null });
    expect(yeses().map((r) => [r.file_path, r.photos_ok])).toEqual([[FILE, false], [FILE, true]]);
    const res = await GET(new Request("https://x.test"), { params: Promise.resolve({ id: S, yes: String(yeses()[0]!.id) }) });
    // The row's id is a made up uuid, so the route finds it; the link lives five minutes and is never kept.
    expect([res.status, res.headers.get("cache-control")]).toEqual([302, "private, no-store"]);
    expect(res.headers.get("location")).toBe(`https://files.example.test/${FILE}?s=300`);
    expect((await GET(new Request("https://x.test"), { params: Promise.resolve({ id: S2, yes: String(yeses()[0]!.id) }) })).status).toBe(404);
  });

  it("a withdrawal needs a reason, keeps the row, and a second press changes nothing", async () => {
    await save();
    const id = String(yeses()[0]!.id);
    expect((await withdrawParentYes(S, id, " ")).error).toMatch(/why/);
    expect(await withdrawParentYes(S, id, "Changed their mind")).toEqual({ error: null });
    vi.setSystemTime(NOW + 60_000);
    expect(await withdrawParentYes(S, id, "Again")).toEqual({ error: null });
    expect(yeses()[0]).toMatchObject({ withdraw_reason: "Changed their mind", withdrawn_at: new Date(NOW).toISOString() });
    expect(await loadParentCard(S)).toMatchObject({ ready: true, state: "withdrawn", list: [{ recordedBy: "Owner", withdrawn: { by: "Owner", reason: "Changed their mind" } }] });
    expect(await myParentRow({ id: S, role: "student" })).toBe("ask");
    // A new yes counts again; the old one cannot be withdrawn a second time by mistake.
    await save();
    expect(await loadParentCard(S)).toMatchObject({ state: "signed" });
    expect((await withdrawParentYes(S, id, "Old one")).error).toMatch(/changed in the meantime/);
    expect(await myParentRow({ id: S, role: "student" })).toBeNull();
  });

  it("counts the gaps for the list: missing and not asked apart", async () => {
    expect(await loadParentGaps([S, S2])).toEqual({ [S]: "missing", [S2]: "ask" });
    await save();
    expect(await loadParentGaps([S, S2])).toEqual({ [S2]: "ask" });
  });

  it("refuses a yes for somebody not marked under 18, an admin, or a deleted account", async () => {
    expect((await saveParentYes(S2, { form, file: null, keepFile: false, key: key() })).error).toMatch(/under 18/);
    expect((await saveParentAge(ADMIN, { answer: "no" })).error).toMatch(/could not be found/);
    db.tables.profiles![1]!.block_reason = "[deleted]";
    expect((await saveParentAge(S2, { answer: "no" })).error).toMatch(/could not be found/);
  });
});

describe("before the database step", () => {
  it("says so on the card, shows nothing elsewhere, and saves nothing", async () => {
    db.missing.add("parent_age_answers").add("parent_consents");
    expect(await loadParentCard(S)).toEqual({ ready: false, why: "step" });
    expect(await loadParentGaps([S])).toBeNull();
    expect(await myParentRow({ id: S, role: "student" })).toBeNull();
    expect((await saveParentAge(S, { answer: "no" })).error).toBe(NO_STEP);
    expect((await save()).error).toBe(NO_STEP);
    expect(await prepareParentFile(S, { type: "application/pdf", size: 10 })).toEqual({ ok: false, error: NO_STEP });
  });
});
