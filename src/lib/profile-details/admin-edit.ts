import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { auditQuietly } from "@/lib/auth/audit";
import { removalOf } from "@/lib/people/removal-rules";
import { normalizeMobile } from "@/lib/phone";
import { EMPTY_DETAILS, LABELS, checkDetails, type Details } from "./fields";

/**
 * An admin changing a student's personal details for them (web and app). The
 * same eight fields and checks as the student's own form. The sign-in email
 * and roll number change in admin-sign-in.ts; the role and ids never do. The history row names the fields that
 * changed, never the old or new values.
 */

/** One history for everything an admin changes about a student (also admin-sign-in.ts). */
export const DETAILS_ACTION = "student.details_edit";
const ACTION = DETAILS_ACTION;
const FIELD_WORDS: Record<string, string> = { ...LABELS, email: "Sign-in email", roll_number: "Roll number" };
const KEYS = Object.keys(EMPTY_DETAILS) as (keyof Details)[];
const EXTRA_KEYS = ["city", "state", "qualification", "institution", "occupation"] as const;

export type DetailsChange = { at: string; by: string; fields: string[] };
export type EditableDetails = {
  email: string;
  rollNumber: string | null;
  values: Details;
  /** False when the student has not filled their form: name and mobile can be saved alone. */
  hasDetails: boolean;
  lastChange: DetailsChange | null;
};
export type SaveResult =
  | { ok: true; changed: string[]; logged: boolean; values: Details }
  | { ok: false; code: "not_found" | "invalid" | "failed"; message: string; errors?: Partial<Record<keyof Details, string>> };

type Person = { email: string; roll: string | null; name: string | null; mobile: string | null; row: Partial<Details> | null };

/** A student (or alumni) account that still exists; admins cannot be edited here. */
async function loadPerson(db: SupabaseClient, userId: string): Promise<Person | null | "failed"> {
  const [p, d] = await Promise.all([
    db.from("profiles").select("id, email, name, role, status, block_reason, mobile_number, roll_number").eq("id", userId).maybeSingle(),
    db.from("student_details").select(KEYS.join(", ")).eq("user_id", userId).maybeSingle(),
  ]);
  // A failed read must not look like an empty form: saving it would wipe what is there.
  if (p.error || d.error) return "failed";
  const x = p.data as { email?: string | null; name?: string | null; role?: string | null; status?: string | null; block_reason?: string | null; mobile_number?: string | null; roll_number?: string | null } | null;
  if (!x || (x.role !== "student" && x.role !== "alumni") || removalOf(x) === "deleted") return null;
  return { email: String(x.email ?? ""), roll: x.roll_number ?? null, name: x.name ?? null, mobile: x.mobile_number ?? null, row: (d.data as Partial<Details> | null) ?? null };
}

/** What the form starts with. */
function current(p: Person): Details {
  if (!p.row) return { ...EMPTY_DETAILS, full_name: p.name ?? "", phone: p.mobile ?? "" };
  const v = Object.fromEntries(KEYS.map((k) => [k, String(p.row?.[k] ?? "")])) as Details;
  // Numbers changed in Settings before both places were written together: the account has the newer one,
  // the number every list shows. (A number outside India was once kept in the form only, so that one stays.)
  const account = normalizeMobile(p.mobile ?? "");
  if (account && !v.phone.trim().startsWith("+") && account !== normalizeMobile(v.phone)) v.phone = account;
  return v;
}

export async function lastDetailsChange(db: SupabaseClient, userId: string): Promise<DetailsChange | null> {
  const { data, error } = await db
    .from("admin_audit_log")
    .select("actor_email, created_at, details")
    .eq("action", ACTION)
    .eq("target_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  const fields = (data.details as { fields?: unknown } | null)?.fields;
  return {
    at: String(data.created_at ?? ""),
    by: String(data.actor_email ?? "an admin"),
    fields: (Array.isArray(fields) ? fields : []).map((k) => FIELD_WORDS[String(k)] ?? String(k)),
  };
}

export async function loadEditableDetails(db: SupabaseClient, userId: string): Promise<EditableDetails | null> {
  const p = await loadPerson(db, userId);
  if (!p || p === "failed") return null;
  return { email: p.email, rollNumber: p.roll, values: current(p), hasDetails: Boolean(p.row), lastChange: await lastDetailsChange(db, userId) };
}

type Checked = { ok: true; value: Details; full: boolean } | { ok: false; errors: Partial<Record<keyof Details, string>> };

/**
 * The student form's checks. A student who has not filled the form yet can
 * have just the name and mobile changed (the rest left empty); only what
 * changed is checked then.
 */
function check(raw: Partial<Details>, before: Details, hasRow: boolean): Checked {
  const t = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
  if (!hasRow && EXTRA_KEYS.every((k) => !t(raw[k]))) {
    const value: Details = { ...before, full_name: t(raw.full_name), phone: t(raw.phone) };
    const errors: Partial<Record<keyof Details, string>> = {};
    if (value.full_name !== before.full_name && (value.full_name.length < 3 || value.full_name.length > 80 || !/\s/.test(value.full_name))) errors.full_name = "Write their first and last name.";
    if (value.phone !== before.phone) {
      const n = normalizeMobile(value.phone);
      if (!n) errors.phone = value.phone ? "Enter a mobile number. Outside India, start with + and the country code." : "Enter a mobile number.";
      else value.phone = n;
    }
    return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value, full: false };
  }
  const r = checkDetails(raw);
  if (!r.ok) return { ok: false, errors: r.errors };
  if (r.value.phone !== before.phone && r.value.state === "Outside India" && !normalizeMobile(r.value.phone)?.startsWith("+")) {
    return { ok: false, errors: { phone: "Start with + and the country code." } };
  }
  return { ok: true, value: r.value, full: true };
}

const NOT_SAVED = "Not saved. Try again in a minute.";

/** Save for a student. The caller has already checked that the actor may write. */
export async function saveStudentDetails(db: SupabaseClient, actor: { id: string; email: string | null }, userId: string, raw: Partial<Details>): Promise<SaveResult> {
  const p = await loadPerson(db, userId);
  if (p === "failed") return { ok: false, code: "failed", message: NOT_SAVED };
  if (!p) return { ok: false, code: "not_found", message: "This student could not be found." };
  const before = current(p);
  const r = check(raw, before, Boolean(p.row));
  if (!r.ok) return { ok: false, code: "invalid", message: "Some details need fixing.", errors: r.errors };
  // Country is only asked outside India, so it is not a change of its own inside India.
  const changed = KEYS.filter((k) => r.value[k] !== before[k] && !(k === "country" && !before.country));
  if (!changed.length) return { ok: true, changed: [], logged: true, values: before };

  if (r.full) {
    // confirmed_at is left alone: a student who never confirmed is still asked to check what was filled in.
    const { error } = await db.from("student_details").upsert({ user_id: userId, ...r.value, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) return { ok: false, code: "failed", message: NOT_SAVED };
  }
  // The account row carries the name and mobile that the admin lists show.
  const account: { name?: string; mobile_number?: string } = {};
  if (changed.includes("full_name")) account.name = r.value.full_name;
  if (changed.includes("phone")) {
    const n = normalizeMobile(r.value.phone);
    if (n) account.mobile_number = n;
  }
  if (Object.keys(account).length) {
    const { error } = await db.from("profiles").update(account).eq("id", userId);
    if (error) return { ok: false, code: "failed", message: r.full ? "Only part was saved. Press Save again." : NOT_SAVED };
  }
  const logged = await auditQuietly(db, { action: ACTION, targetType: "user", targetId: userId, actor, details: { fields: changed } });
  return { ok: true, changed: changed.map((k) => LABELS[k]), logged, values: r.value };
}
