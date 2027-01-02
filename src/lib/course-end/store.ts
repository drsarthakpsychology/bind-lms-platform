import "server-only";
import { z } from "zod";
import type { AdminCourseRequest, AdminCourseRequests, CertStanding, CourseFile, CourseLetter, CourseRequest, CourseRequestDecideBody, CourseRequestDecideResult, MyCourseRequests } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { ownsCredential, selectOwnedCredentials } from "@/lib/achievements/owned";
import { appUrl } from "@/lib/app-url";
import { audit } from "@/lib/auth/audit";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import type { Db } from "@/lib/clinic/data";
import { certStandings } from "@/lib/clinic/certificate-attendance";
import { todayOf } from "@/lib/clinic/data";
import { isDate } from "@/lib/clinic/time";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { isHiddenAccount } from "@/lib/people/hidden";
import { removalOf } from "@/lib/people/removal-rules";
import { buildDataCopy } from "./data-copy";
import { draftInternshipLetter, draftLetter } from "./letter";
import { fileName, letterPdf, recordPdf, unprintable } from "./pdf";
import { loadCourseRecord, loadRecordAndHours } from "./record";
import { DATA_OPEN_DAYS, isDone, nextState } from "./rules";
import { FILL_BLANKS, hasBlank, KIND_TITLE } from "./words";

/**
 * Letter, printed certificate and data requests. Every student function takes
 * the verified caller's own id and reads and writes only their rows; the admin
 * functions are called only after the role is checked (routes and actions).
 * Before supabase/migrations_pending/2026_12_23_course_requests.sql is run,
 * reads answer `ready: false` and writes answer "Not switched on yet".
 */

export const NOT_READY = "Not switched on yet.";
type Err = { code?: string; message?: string } | null;
const tableMissing = (e: Err) => Boolean(e) && (e!.code === "42P01" || e!.code === "PGRST205" || /course_request\w*.*(does not exist|schema cache)|could not find the table/i.test(e!.message ?? ""));

type Row = {
  id: string;
  user_id: string;
  kind: CourseRequest["kind"];
  status: CourseRequest["status"];
  step: CourseRequest["step"];
  purpose: string | null;
  addressed_to: string | null;
  needed_by: string | null;
  about: string | null;
  delivery: CourseRequest["delivery"];
  credential_id: string | null;
  decision_note: string | null;
  ready_until: string | null;
  created_at: string;
  updated_at: string;
};

function check(r: { error: Err }): void {
  if (!r.error) return;
  if (tableMissing(r.error)) throw new ApiFail("unavailable", NOT_READY);
  console.error("course requests:", r.error.code, r.error.message);
  throw new ApiFail("server_error");
}

/* ------------------------------------------------------------ what is sent */

const line = (max: number) => z.string().trim().min(1).max(max);
const clientId = z.string().regex(/^[A-Za-z0-9_-]{6,80}$/);
export const askSchema = z.union([
  z.object({ kind: z.literal("letter"), purpose: line(200), addressedTo: line(200), neededBy: z.string().refine(isDate).nullish(), about: line(1500), clientId }).strict(),
  z.object({ kind: z.literal("certificate"), delivery: z.literal("post"), address: line(500), phone: z.string().trim().regex(/^\+?[\d\s()-]{8,25}$/), clientId }).strict(),
  z.object({ kind: z.literal("certificate"), delivery: z.literal("collect"), clientId }).strict(),
  z.object({ kind: z.literal("data"), clientId }).strict(),
]);
export const decideSchema = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "decline", "ready", "printed", "posted", "collected", "take_back"]), note: z.string().trim().max(300).optional() }).strict();
export const letterSchema = z.object({ body: line(6000) }).strict();

/* ---------------------------------------------------------------- student */

const isOpen = (r: Pick<Row, "kind" | "status" | "ready_until">, now: number) => r.kind === "data" && r.status === "ready" && Boolean(r.ready_until) && Date.parse(r.ready_until!) > now;

function toRequest(r: Row, now: number): CourseRequest {
  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    step: r.step ?? null,
    purpose: r.purpose ?? null,
    addressedTo: r.addressed_to ?? null,
    neededBy: r.needed_by ?? null,
    about: r.about ?? null,
    delivery: r.delivery ?? null,
    note: r.decision_note ?? null,
    readyUntil: r.ready_until ?? null,
    canDownload: isOpen(r, now),
    createdAt: r.created_at,
    updatedAt: r.updated_at ?? r.created_at,
  };
}

/** Their newest certificate that was given and still stands, or null. */
async function printable(db: Db, me: { id: string; email: string | null }): Promise<string | null> {
  const r = await selectOwnedCredentials(db as never, "id, credential_id, user_id, recipient_email, type, status, revoked_at, created_at, kind, module_label", me.id, me.email);
  if (r.error) throw new ApiFail("server_error");
  const mine = (r.data ?? []).filter((x) => x.type === "certificate" && x.status === "issued" && !x.revoked_at && ownsCredential(x, me.id, me.email));
  // The one for the whole course comes before one for a module. Older ones say nothing about it: then the newest, as before.
  const whole = (kind: string) => mine.find((x) => (x as { kind?: string | null }).kind === kind && !(x as { module_label?: string | null }).module_label);
  const c = whole("completion") ?? whole("provisional") ?? mine[0];
  return c ? String(c.credential_id) : null;
}

/** What this student has done towards the certificate, or null when it cannot be read (the page then leaves the numbers out). */
async function standingOf(db: Db, userId: string, now: number): Promise<CertStanding | null> {
  try {
    return (await certStandings(db, [userId], now)).get(userId) ?? null;
  } catch {
    return null;
  }
}

export async function myRequests(db: Db, me: { id: string; email: string | null }, now: number): Promise<MyCourseRequests> {
  const r = await db.from("course_requests").select("*").eq("user_id", me.id).order("created_at", { ascending: false }).limit(100);
  if (tableMissing(r.error)) return { v: 1, ready: false, certificate: false, items: [] };
  check(r);
  const [given, standing, own] = await Promise.all([printable(db, me), standingOf(db, me.id, now), db.from("profiles").select("phone").eq("id", me.id).maybeSingle()]);
  const phone = (own.data as { phone?: string | null } | null)?.phone ?? null;
  // A certificate can be asked for at any time; the admin decides.
  return { v: 1, ready: true, certificate: true, given: Boolean(given), standing, ...(phone ? { phone } : {}), items: (r.data as Row[]).filter((x) => x.status !== "withdrawn").map((x) => toRequest(x, now)) };
}

const MAX_OPEN_LETTERS = 5;

export async function askRequest(db: Db, me: { id: string; email: string | null }, body: z.infer<typeof askSchema>, now: number): Promise<CourseRequest> {
  const again = await db.from("course_requests").select("*").eq("user_id", me.id).eq("client_id", body.clientId).maybeSingle();
  check(again);
  if (again.data) return toRequest(again.data as Row, now);

  const at = new Date(now).toISOString();
  const row: Record<string, unknown> = { id: crypto.randomUUID(), user_id: me.id, kind: body.kind, status: "waiting", client_id: body.clientId, created_at: at, updated_at: at };
  if (body.kind === "letter") {
    if (body.neededBy && body.neededBy < todayOf(now)) throw new ApiFail("bad_request", "Pick a date from today on.", { fields: ["neededBy"] });
    const open = await db.from("course_requests").select("id").eq("user_id", me.id).eq("kind", "letter").in("status", ["waiting", "preparing"]);
    check(open);
    if ((open.data ?? []).length >= MAX_OPEN_LETTERS) throw new ApiFail("conflict", "You already have several letters waiting. Ask again when one is ready.");
    Object.assign(row, { purpose: body.purpose, addressed_to: body.addressedTo, needed_by: body.neededBy ?? null, about: body.about });
  } else {
    const open = await db.from("course_requests").select("id").eq("user_id", me.id).eq("kind", body.kind).in("status", ["waiting", "preparing"]).limit(1);
    check(open);
    if ((open.data ?? []).length) throw new ApiFail("conflict", "You have already asked for this. We are on it.");
  }
  if (body.kind === "certificate") {
    // Asked at any time. When it is already given, the request is for the printed copy of it.
    Object.assign(row, { delivery: body.delivery, credential_id: await printable(db, me) });
  }

  const made = await db.from("course_requests").insert(row);
  if (made.error?.code === "23505") {
    // The same form twice at once: answer with the one that was kept.
    const kept = await db.from("course_requests").select("*").eq("user_id", me.id).eq("client_id", body.clientId).maybeSingle();
    if (kept.data) return toRequest(kept.data as Row, now);
    throw new ApiFail("conflict", "You have already asked for this. We are on it.");
  }
  check(made);
  if (body.kind === "certificate" && body.delivery === "post") {
    const addr = await db.from("course_request_addresses").insert({ request_id: row.id, user_id: me.id, address: body.address, phone: body.phone });
    if (addr.error) {
      // Never a request to post with nowhere to post it.
      await db.from("course_requests").delete().eq("id", row.id).eq("user_id", me.id);
      check(addr);
    }
  }
  await tellAdmins(db, me.id, body.kind, String(row.id));
  return toRequest(row as unknown as Row, now);
}

/** A notice in the app for the Super Admins, so a request is not left unseen. No email. Never fails the request. */
async function tellAdmins(db: Db, userId: string, kind: CourseRequest["kind"], id: string): Promise<void> {
  try {
    const [who, admins] = await Promise.all([db.from("profiles").select("name, is_test").eq("id", userId).maybeSingle(), db.from("profiles").select("id").eq("role", "admin").neq("status", "blocked")]);
    const to = ((admins.data ?? []) as { id: string }[]).map((a) => a.id);
    if (who.data?.is_test || !to.length) return;
    const name = String(who.data?.name ?? "").trim() || "A student";
    await sendNotifications({ userIds: to, title: `${name} asked: ${KIND_TITLE[kind].replace("my", "their")}`, html: `<p>Open Letters, certificates, data to answer.</p><p><a href="${appUrl()}/admin/credentials/requests">Open it</a></p>`, sentBy: null, batchId: batchIdFor(`course-request:${id}:new`), link: "/admin/credentials/requests" });
  } catch (e) {
    console.error("course request admin notice failed:", e instanceof Error ? e.message : e);
  }
}

/** The student takes back a request that nobody has started on. */
export async function withdrawRequest(db: Db, userId: string, id: string, now: number): Promise<{ withdrawn: true }> {
  const r = await db.from("course_requests").update({ status: "withdrawn", updated_at: new Date(now).toISOString() }).eq("id", id).eq("user_id", userId).eq("status", "waiting").select("id");
  check(r);
  if (!(r.data ?? []).length) {
    const own = await db.from("course_requests").select("id").eq("id", id).eq("user_id", userId).maybeSingle();
    throw own.data ? new ApiFail("conflict", "We have already started on this one.") : new ApiFail("not_found");
  }
  // The address is only kept while it is needed.
  await db.from("course_request_addresses").delete().eq("request_id", id).eq("user_id", userId);
  return { withdrawn: true };
}

/** The student's own data file, while their approved request is open. Someone else's request is "not found". */
export async function myDataFile(db: Db, me: { id: string; email: string | null; name: string | null }, id: string, now: number, without: Readonly<Record<string, string>> = {}): Promise<{ fileName: string; html: string }> {
  const r = await db.from("course_requests").select("*").eq("id", id).eq("user_id", me.id).eq("kind", "data").maybeSingle();
  check(r);
  const row = r.data as Row | null;
  if (!row || row.user_id !== me.id) throw new ApiFail("not_found");
  if (row.status !== "ready") throw new ApiFail("forbidden", "This is not ready yet.");
  if (!isOpen(row, now)) throw new ApiFail("forbidden", "This download has closed. Ask again for a new copy.");
  const name = me.name?.trim() || "Student";
  return { fileName: fileName("my-data", name, "html"), html: await buildDataCopy(db, { id: me.id, email: me.email, name }, now, without) };
}

export async function recordFile(db: Db, userId: string, now: number): Promise<CourseFile> {
  const r = await loadCourseRecord(db, userId, now);
  return { fileName: fileName("record", r.name, "pdf"), mimeType: "application/pdf", base64: (await recordPdf(r)).toString("base64") };
}

/* ------------------------------------------------------------------ admin */

const DONE_SHOWN = 60;

export async function adminRequests(db: Db, opts: { canWrite: boolean }, now: number): Promise<AdminCourseRequests> {
  const empty: AdminCourseRequests = { v: 1, ready: true, canWrite: opts.canWrite, waiting: [], working: [], done: [] };
  const r = await allRows<Row>(() => db.from("course_requests").select("*").neq("status", "withdrawn").order("created_at").order("id"));
  if (tableMissing(r.error)) return { ...empty, ready: false };
  check(r);
  const rows = r.data ?? [];
  if (!rows.length) return empty;
  const people = await allRowsIn<{ id: string; name: string | null; email: string | null; roll_number: string | null; is_test: boolean | null; status?: string | null; block_reason?: string | null; deleted_at?: string | null }>(rows.map((x) => x.user_id), (c) => db.from("profiles").select("*").in("id", c).order("id"));
  check(people);
  const by = new Map((people.data ?? []).map((p) => [p.id, p]));
  const ids = rows.map((x) => x.id);
  const letters = await allRowsIn<{ request_id: string }>(ids, (c) => db.from("course_request_letters").select("request_id").in("request_id", c).order("request_id"));
  check(letters);
  const saved = new Set((letters.data ?? []).map((l) => l.request_id));
  // Addresses go only to the Super Admin, who posts the certificates.
  const addr = opts.canWrite ? await allRowsIn<{ request_id: string; address: string; phone: string }>(ids, (c) => db.from("course_request_addresses").select("request_id, address, phone").in("request_id", c).order("request_id")) : { data: [], error: null };
  check(addr);
  const addressOf = new Map((addr.data ?? []).map((a) => [a.request_id, { address: a.address, phone: a.phone }]));

  // What each certificate student has done, next to their request.
  const asked = rows.filter((x) => x.kind === "certificate" && !isDone(x)).map((x) => x.user_id);
  const standings = asked.length ? await certStandings(db, asked, now).catch(() => new Map<string, CertStanding>()) : new Map<string, CertStanding>();

  const list: { item: AdminCourseRequest; done: boolean }[] = [];
  for (const x of rows) {
    const p = by.get(x.user_id);
    // Deleted people and test accounts are in no admin list.
    if (!p || removalOf(p) === "deleted" || isHiddenAccount(p)) continue;
    list.push({
      item: { ...toRequest(x, now), userId: x.user_id, name: p.name ?? null, roll: p.roll_number ?? null, address: addressOf.get(x.id) ?? null, credentialId: x.credential_id ?? null, letterSaved: saved.has(x.id), ...(x.kind === "certificate" ? { standing: standings.get(x.user_id) ?? null } : {}) },
      done: isDone(x),
    });
  }
  return {
    ...empty,
    waiting: list.filter((x) => x.item.status === "waiting").map((x) => x.item),
    working: list.filter((x) => !x.done && x.item.status !== "waiting").map((x) => x.item),
    done: list.filter((x) => x.done).map((x) => x.item).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, DONE_SHOWN),
  };
}

/** How many wait for a first answer, for a count on another page. Quiet: 0 before the database step. */
export async function waitingCourseRequests(db: Db): Promise<number> {
  try {
    return (await adminRequests(db, { canWrite: false }, Date.now())).waiting.length;
  } catch {
    return 0;
  }
}

async function loadOne(db: Db, id: string): Promise<Row> {
  const r = await db.from("course_requests").select("*").eq("id", id).neq("status", "withdrawn").maybeSingle();
  check(r);
  if (!r.data) throw new ApiFail("not_found", "That request is no longer there.");
  return r.data as Row;
}

const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** What the student is told. The email copy goes only when something is ready. */
export function noticeFor(r: Pick<Row, "kind" | "delivery">, to: { status: Row["status"]; step: Row["step"] }, note: string | null): { title: string; text: string; email: boolean } | null {
  const what = KIND_TITLE[r.kind];
  if (to.status === "preparing") return { title: `${what}: being prepared`, text: "We have started on your request.", email: false };
  if (to.status === "declined") return { title: `${what}: declined`, text: note ?? "Ask us if you want to know more.", email: false };
  if (to.status !== "ready") return null;
  if (to.step === "posted") return { title: `${what}: posted`, text: "It is on its way to the address you gave.", email: false };
  if (to.step === "collected") return { title: `${what}: collected`, text: "Thank you for coming to collect it.", email: false };
  if (r.kind === "letter") return { title: `${what}: ready`, text: "Your signed letter is ready. Collect it from us.", email: true };
  if (r.kind === "data") return { title: `${what}: ready`, text: `Download it from Letters and certificates in the next ${DATA_OPEN_DAYS} days.`, email: true };
  return { title: `${what}: ready`, text: r.delivery === "post" ? "It is printed. We will post it next." : "It is printed. Come and collect it.", email: true };
}

export async function decideRequest(db: Db, body: CourseRequestDecideBody, admin: { id: string; email: string | null }, now: number): Promise<CourseRequestDecideResult> {
  const row = await loadOne(db, body.id);
  const to = nextState(row, body.decision);
  if (!to) throw new ApiFail("conflict", "This request has moved on. Refresh to see where it is.");
  const note = body.note?.trim() || null;
  if (body.decision === "decline" && !note) throw new ApiFail("bad_request", "Write the reason for the student.", { fields: ["note"] });
  if (body.decision === "ready") {
    const l = await db.from("course_request_letters").select("body").eq("request_id", row.id).maybeSingle();
    check(l);
    if (!l.data) throw new ApiFail("conflict", "Save the letter first.");
    if (hasBlank(String(l.data.body))) throw new ApiFail("conflict", FILL_BLANKS);
  }
  // Approving never gives a certificate: only the admin does, in the studio. Printing needs one that was given.
  let certificate: string | null = null;
  if (body.decision === "printed" && !row.credential_id) {
    const p = await db.from("profiles").select("email").eq("id", row.user_id).maybeSingle();
    check(p);
    certificate = await printable(db, { id: row.user_id, email: (p.data?.email as string | null) ?? null });
    if (!certificate) throw new ApiFail("conflict", "Give the certificate first, then mark it printed.");
  }
  const at = new Date(now).toISOString();
  const patch = {
    ...(certificate ? { credential_id: certificate } : {}),
    status: to.status,
    step: to.step,
    decided_by: admin.id,
    decided_at: at,
    updated_at: at,
    decision_note: to.status === "declined" ? note : null,
    ready_until: row.kind === "data" && to.status === "ready" ? new Date(now + DATA_OPEN_DAYS * 86_400_000).toISOString() : null,
  };
  // Only from the state that was read: two admins at once never both win.
  let q = db.from("course_requests").update(patch).eq("id", row.id).eq("status", row.status);
  q = row.step ? q.eq("step", row.step) : q.is("step", null);
  const saved = await q.select("id");
  if (saved.error?.code === "23505") throw new ApiFail("conflict", "The student has asked again since. Answer the newer request.");
  check(saved);
  if (!(saved.data ?? []).length) throw new ApiFail("conflict", "This request has moved on. Refresh to see where it is.");

  await audit(db as never, { action: `course_request.${body.decision}`, targetType: "course_request", targetId: row.id, details: { kind: row.kind, student: row.user_id, from: row.status, to: to.status, step: to.step }, actor: admin }).catch((e: unknown) => console.error("course request audit failed:", e instanceof Error ? e.message : e));

  const tell = body.decision === "take_back" ? null : noticeFor(row, to, note);
  if (tell) {
    try {
      const sent = await sendNotifications({
        userIds: [row.user_id],
        title: tell.title,
        html: `<p>${escHtml(tell.text)}</p><p><a href="${appUrl()}/me/requests">Letters and certificates</a></p>`,
        sentBy: admin.id,
        alsoEmail: tell.email,
        batchId: batchIdFor(`course-request:${row.id}:${to.status}:${to.step ?? ""}:${at}`),
        link: "/me/requests",
      });
      if (sent.error) console.error("course request notice:", sent.error);
    } catch (e) {
      // The decision stands: the student also sees it on My requests.
      console.error("course request notice failed:", e instanceof Error ? e.message : e);
    }
  }
  return { status: to.status, step: to.step, message: to.message };
}

async function letterRow(db: Db, id: string): Promise<Row> {
  const row = await loadOne(db, id);
  if (row.kind !== "letter") throw new ApiFail("not_found");
  return row;
}

export async function getLetter(db: Db, id: string, now: number): Promise<CourseLetter> {
  const row = await letterRow(db, id);
  const saved = await db.from("course_request_letters").select("body").eq("request_id", id).maybeSingle();
  check(saved);
  const { record, hours } = await loadRecordAndHours(db, row.user_id, now);
  const ask = { purpose: row.purpose ?? "", addressedTo: row.addressed_to ?? "" };
  const drafts = { internship: draftInternshipLetter(record, ask, hours), recommendation: draftLetter(record, ask) };
  return { id, name: record.name, ...ask, neededBy: row.needed_by ?? null, about: row.about ?? "", body: saved.data ? String(saved.data.body) : drafts.internship, saved: Boolean(saved.data), drafts };
}

export async function saveLetter(db: Db, id: string, text: string, admin: { id: string }, now: number): Promise<CourseLetter> {
  const row = await letterRow(db, id);
  if (row.status !== "preparing") throw new ApiFail("conflict", row.status === "ready" ? "This letter is marked ready. Take that back to change it." : "Approve the request first.");
  const bad = unprintable(text);
  if (bad.length) throw new ApiFail("bad_request", `The PDF cannot print these letters: ${bad.slice(0, 10).join(" ")}. Write them in English letters.`);
  const r = await db.from("course_request_letters").upsert({ request_id: id, user_id: row.user_id, body: text, updated_by: admin.id, updated_at: new Date(now).toISOString() }, { onConflict: "request_id" });
  check(r);
  return getLetter(db, id, now);
}

/** The saved letter as a PDF with a blank line to sign. It is never sent to anyone from here. */
export async function letterFile(db: Db, id: string): Promise<CourseFile> {
  const row = await letterRow(db, id);
  const saved = await db.from("course_request_letters").select("body").eq("request_id", id).maybeSingle();
  check(saved);
  if (!saved.data) throw new ApiFail("conflict", "Save the letter first.");
  if (hasBlank(String(saved.data.body))) throw new ApiFail("conflict", FILL_BLANKS);
  const p = await db.from("profiles").select("name").eq("id", row.user_id).maybeSingle();
  check(p);
  const name = String(p.data?.name ?? "").trim() || "student";
  return { fileName: fileName("letter", name, "pdf"), mimeType: "application/pdf", base64: (await letterPdf(name, String(saved.data.body))).toString("base64") };
}
