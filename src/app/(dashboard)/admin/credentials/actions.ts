"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { appUrl } from "@/lib/app-url";
import { localDate } from "@/lib/clinic/time";
import { generateCredentialPdf } from "@/lib/achievements/pdf";
import { putCredentialAsset, newCredentialId } from "@/lib/achievements/storage";
import { emailCustomCertificate, notifyCredential } from "@/lib/achievements/notify";
import { CUSTOM_SIGNATORY, cleanEmail, cleanPhone } from "@/lib/achievements/linkedin";
import { getObjectBufferR2 } from "@/lib/media/r2";
import { awardBadgeManually, type ManualAwardReport } from "@/lib/achievements/manual-award";

export type CustomCertInput = {
  userId: string;
  /** Printed name: defaults to the student's name, editable. */
  studentName: string;
  title: string;
  heading?: string;
  lead?: string;
  description?: string;
  /** Issue date (yyyy-mm-dd), defaults to today. */
  issuedOn?: string;
  /** Use the signature saved on this certificate type (optional). */
  signatureFrom?: string | null;
  /** Send the student a notification + email (the in-app one always goes). */
  email: boolean;
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
type Admin = ReturnType<typeof createAdminClient>;

/** One certificate type per custom title (kept off the automatic badge list). */
async function customAchievement(admin: Admin, title: string, description?: string | null): Promise<{ id: string } | { error: string }> {
  const s = `custom-${slug(title)}`;
  const { data: found } = await admin.from("achievements").select("id").eq("slug", s).maybeSingle();
  if (found) return { id: found.id as string };
  const ins = await admin
    .from("achievements")
    .insert({ slug: s, type: "certificate", title, description: description?.trim() || null, requirements: {}, enabled: false, tone: "lime" })
    .select("id")
    .single();
  if (ins.error) return { error: ins.error.message.includes("relation") ? "Achievements aren't set up in the database yet." : ins.error.message };
  return { id: ins.data.id as string };
}

/** The signature image saved on a certificate type (optional). */
async function loadSignature(admin: Admin, achievementId?: string | null): Promise<{ signaturePng: Buffer | null; signaturePath: string | null }> {
  if (!achievementId) return { signaturePng: null, signaturePath: null };
  const { data: sig } = await admin.from("achievements").select("signature_asset_path").eq("id", achievementId).maybeSingle();
  const signaturePath = (sig?.signature_asset_path as string | null) ?? null;
  const signaturePng = signaturePath ? await getObjectBufferR2(process.env.R2_BUCKET_NAME ?? "", signaturePath).catch(() => null) : null;
  return { signaturePng, signaturePath };
}

/** Today in India (a certificate made just after midnight there carries that day, not yesterday). */
const todayIst = () => localDate(Date.now());
const validDate = (d?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d ?? "") ? d! : todayIst());

/**
 * Credentials → Issue a certificate: design one for a specific student, the
 * printed name, the title, a short description and the date: preview it, and
 * issue it. It gets a credential ID, a public verify page, a PDF, and appears
 * on the student's Achievements page; the notification (and email, if ticked)
 * goes out like any other certificate.
 */
export async function issueCustomCertificate(input: CustomCertInput): Promise<{ error: string | null; credentialId?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Only the Super Admin can issue certificates." };
  const title = input.title.trim().slice(0, 120);
  const name = input.studentName.trim().slice(0, 80);
  if (!title) return { error: "Give the certificate a title." };
  if (!name) return { error: "Type the name to print." };
  const admin = createAdminClient();
  const { data: student } = await admin.from("profiles").select("id, email, roll_number").eq("id", input.userId).maybeSingle();
  if (!student) return { error: "Student not found." };

  const ach = await customAchievement(admin, title, input.description);
  if ("error" in ach) return { error: ach.error };
  const { signaturePng, signaturePath } = await loadSignature(admin, input.signatureFrom);

  const credentialId = newCredentialId();
  const issuedOn = validDate(input.issuedOn);
  const pdf = await generateCredentialPdf({
    studentName: name,
    title,
    issuedAt: issuedOn,
    credentialId,
    signaturePng,
    rollNumber: (student.roll_number as string | null) ?? null,
    heading: input.heading?.trim() || null,
    lead: input.lead?.trim() || null,
    description: input.description?.trim() || null,
    signatory: CUSTOM_SIGNATORY,
  });
  const key = `certificates/${credentialId}.pdf`;
  await putCredentialAsset(key, pdf, "application/pdf");
  const now = new Date().toISOString();
  const { error } = await admin.from("credentials").insert({
    credential_id: credentialId,
    user_id: input.userId,
    achievement_id: ach.id,
    type: "certificate",
    status: "issued",
    student_name: name,
    reason: input.description?.trim() || null,
    issued_at: new Date(`${issuedOn}T12:00:00+05:30`).toISOString(),
    approved_at: now,
    approved_by: me.id,
    issued_by: me.id,
    signature_asset_path: signaturePath,
    pdf_storage_path: key,
  });
  if (error) return { error: error.message };
  await audit(admin, { action: "certificate.custom_issued", targetType: "credential", targetId: credentialId, details: { user_id: input.userId, title }, actor: me });
  await notifyCredential({
    userId: input.userId,
    email: input.email && student.email ? String(student.email) : null,
    name,
    type: "certificate",
    title,
    credentialId,
  }).catch(() => {});
  revalidatePath("/admin/credentials");
  revalidatePath("/admin/achievements");
  revalidatePath(`/admin/students/${input.userId}`);
  return { error: null, credentialId };
}

/** Preview the certificate PDF before issuing (nothing is saved). */
export async function previewCustomCertificate(input: Omit<CustomCertInput, "email">): Promise<{ error: string | null; dataUrl?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const admin = createAdminClient();
  const { data: student } = await admin.from("profiles").select("roll_number").eq("id", input.userId).maybeSingle();
  const pdf = await generateCredentialPdf({
    studentName: input.studentName.trim() || "Student name",
    title: input.title.trim() || "Certificate title",
    issuedAt: validDate(input.issuedOn),
    credentialId: "PREVIEW",
    signaturePng: null,
    rollNumber: (student?.roll_number as string | null) ?? null,
    heading: input.heading?.trim() || null,
    lead: input.lead?.trim() || null,
    description: input.description?.trim() || null,
    signatory: CUSTOM_SIGNATORY,
  });
  return { error: null, dataUrl: `data:application/pdf;base64,${pdf.toString("base64")}` };
}

export type AnyoneCertInput = {
  name: string;
  email: string;
  phone?: string;
  title: string;
  /** What the person did: printed on the certificate and the verify page. */
  paragraph: string;
  heading?: string;
  lead?: string;
  /** yyyy-mm-dd, defaults to today (IST). */
  issuedOn?: string;
  signatureFrom?: string | null;
  /** Email the certificate to them (default on). */
  email_it: boolean;
};

function checkAnyone(input: AnyoneCertInput): { error: string } | { name: string; email: string; phone: string | null; title: string; paragraph: string } {
  const name = input.name.trim().replace(/\s+/g, " ").slice(0, 80);
  const title = input.title.trim().slice(0, 120);
  const paragraph = input.paragraph.trim().replace(/\s+/g, " ").slice(0, 600);
  const email = cleanEmail(input.email);
  if (!name) return { error: "Type their name." };
  if (!email) return { error: "Type a real email address." };
  if (!title) return { error: "Give the certificate a title." };
  if (!paragraph) return { error: "Write a few lines about what they did." };
  const phone = input.phone?.trim() ? cleanPhone(input.phone) : null;
  if (input.phone?.trim() && !phone) return { error: "That phone number doesn't look right." };
  return { name, email, phone, title, paragraph };
}

/**
 * Credentials → For anyone: a certificate for someone who may not be a
 * student (a volunteer, a guest speaker). They get a certificate only, no
 * login, no account. If the email belongs to a student, it is linked to them
 * too and shows on their Achievements page.
 */
export async function issueCertificateToAnyone(input: AnyoneCertInput): Promise<{ error: string | null; credentialId?: string; linkedStudent?: string | null; emailNote?: string | null }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Only the Super Admin can issue certificates." };
  const v = checkAnyone(input);
  if ("error" in v) return { error: v.error };
  const admin = createAdminClient();

  const { data: student } = await admin.from("profiles").select("id, name, roll_number").ilike("email", v.email.replace(/[\\%_]/g, (c) => `\\${c}`)).limit(1).maybeSingle();
  const ach = await customAchievement(admin, v.title, null);
  if ("error" in ach) return { error: ach.error };
  const { signaturePng, signaturePath } = await loadSignature(admin, input.signatureFrom);

  const credentialId = newCredentialId();
  const issuedOn = validDate(input.issuedOn);
  const pdf = await generateCredentialPdf({
    studentName: v.name,
    title: v.title,
    issuedAt: issuedOn,
    credentialId,
    signaturePng,
    rollNumber: null,
    heading: input.heading?.trim() || "Certificate of Appreciation",
    lead: input.lead?.trim() || "is recognised for",
    description: v.paragraph,
    signatory: CUSTOM_SIGNATORY,
  });
  const key = `certificates/${credentialId}.pdf`;
  try {
    await putCredentialAsset(key, pdf, "application/pdf");
  } catch {
    return { error: "The PDF was not saved. Try again in a minute." };
  }
  const now = new Date().toISOString();
  const studentId = (student?.id as string | undefined) ?? null;
  const { error } = await admin.from("credentials").insert({
    credential_id: credentialId,
    user_id: studentId,
    achievement_id: ach.id,
    type: "certificate",
    status: "issued",
    student_name: v.name,
    recipient_name: v.name,
    recipient_email: v.email,
    recipient_phone: v.phone,
    reason: v.paragraph,
    issued_at: new Date(`${issuedOn}T12:00:00+05:30`).toISOString(),
    approved_at: now,
    approved_by: me.id,
    issued_by: me.id,
    signature_asset_path: signaturePath,
    pdf_storage_path: key,
  });
  if (error) {
    const missing = /recipient_|column|null value in column "user_id"|violates not-null/i.test(error.message);
    return { error: missing ? "The database needs an update before you can do this (2026_11_custom_credentials.sql)." : error.message };
  }
  await audit(admin, { action: "certificate.custom_issued", targetType: "credential", targetId: credentialId, details: { recipient: v.email, user_id: studentId, title: v.title }, actor: me });

  let emailNote: string | null = null;
  const mail = await emailCustomCertificate({
    userId: studentId,
    email: input.email_it ? v.email : null,
    name: v.name,
    title: v.title,
    credentialId,
    issuedOn,
    paragraph: v.paragraph,
    pdf,
    sentBy: me.id,
  }).catch((e: unknown) => ({ sent: false, error: e instanceof Error ? e.message : "Email failed." }));
  if (input.email_it && !mail.sent) emailNote = mail.error ?? "Email not sent.";

  revalidatePath("/admin/credentials");
  if (studentId) revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/achievements");
  return { error: null, credentialId, linkedStudent: (student?.name as string | null) ?? (studentId ? v.email : null), emailNote };
}

/** Preview the "for anyone" certificate PDF (nothing is saved or sent). */
export async function previewCertificateToAnyone(input: Omit<AnyoneCertInput, "email_it">): Promise<{ error: string | null; dataUrl?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const pdf = await generateCredentialPdf({
    studentName: input.name.trim() || "Their name",
    title: input.title.trim() || "Certificate title",
    issuedAt: validDate(input.issuedOn),
    credentialId: "PREVIEW",
    signaturePng: null,
    rollNumber: null,
    heading: input.heading?.trim() || "Certificate of Appreciation",
    lead: input.lead?.trim() || "is recognised for",
    description: input.paragraph.trim().slice(0, 600) || null,
    signatory: CUSTOM_SIGNATORY,
  });
  return { error: null, dataUrl: `data:application/pdf;base64,${pdf.toString("base64")}` };
}

/**
 * Certificates, Issue, Badge: give a badge by hand to one student or many.
 * Someone who already holds it is skipped. Super Admin only, audited.
 */
export async function awardBadge(achievementId: string, userIds: string[]): Promise<ManualAwardReport> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Only the Super Admin can give badges.", awarded: [], skipped: [] };
  const report = await awardBadgeManually(createAdminClient(), { id: me.id, email: me.email }, achievementId, userIds);
  revalidatePath("/admin/credentials/issued");
  revalidatePath("/achievements");
  for (const a of report.awarded) revalidatePath(`/admin/students/${a.userId}`);
  return report;
}
const MEMBERSHIP_SLUG = "membership-vibha-member";

export type CredentialSummary = {
  credential_id: string;
  title: string;
  type: "badge" | "certificate";
  category: "membership" | "academic";
  status: string;
  issued_at: string | null;
  verifyUrl: string;
};

export type StudentCredentialRow = {
  id: string;
  name: string;
  roll_number: string | null;
  cohort: string | null;
  membership: CredentialSummary | null;
  academic: CredentialSummary[];
  total: number;
  latest: string | null;
};

function verifyUrl(id: string) {
  return `${appUrl()}/verify/${id}`;
}

async function loadRegister() {
  const admin = createAdminClient();

  const { data: students } = await admin
    .from("profiles")
    .select("id, name, email, roll_number, cohort_members(cohort_id, cohorts(name))")
    .eq("role", "student")
    .neq("is_test", true)
    .order("roll_number", { ascending: true, nullsFirst: false });

  const ids = (students ?? []).map((s) => s.id as string);
  const { data: creds } = ids.length
    ? await admin
        .from("credentials")
        .select("credential_id, user_id, type, status, issued_at, is_public, achievements(slug, title)")
        .in("user_id", ids)
        .order("issued_at", { ascending: false, nullsFirst: false })
    : { data: [] };

  // cohort name is nested: cohort_members[0].cohorts.name
  const rows: StudentCredentialRow[] = (students ?? []).map((s) => {
    const member = (Array.isArray((s as { cohort_members?: unknown }).cohort_members) ? ((s as { cohort_members: unknown[] }).cohort_members[0] as { cohorts?: { name?: string } } | undefined) : undefined);
    const cohortName = member?.cohorts?.name ?? null;
    const mine = (creds ?? []).filter((c) => c.user_id === s.id);
    const summaries: CredentialSummary[] = mine.map((c) => {
      const a = Array.isArray(c.achievements) ? c.achievements[0] : c.achievements;
      const slug = (a?.slug as string) ?? "";
      return {
        credential_id: c.credential_id as string,
        title: (a?.title as string) ?? "Credential",
        type: (c.type as "badge" | "certificate") ?? "badge",
        category: slug === MEMBERSHIP_SLUG ? "membership" : "academic",
        status: c.status as string,
        issued_at: (c.issued_at as string) ?? null,
        verifyUrl: verifyUrl(c.credential_id as string),
      };
    });
    const membership = summaries.find((c) => c.category === "membership") ?? null;
    const academic = summaries.filter((c) => c.category === "academic");
    const latest = summaries.reduce<string | null>((acc, c) => (!acc || (c.issued_at ?? "") > acc ? (c.issued_at ?? acc) : acc), null);
    return {
      id: s.id as string,
      name: (s.name as string) || (s.email as string) || "Student",
      roll_number: (s.roll_number as string) ?? null,
      cohort: cohortName,
      membership,
      academic,
      total: summaries.length,
      latest,
    };
  });

  return rows;
}

export async function listStudentCredentials(opts: {
  search?: string;
  cohort?: string;
  type?: string;
  status?: string;
  sort?: string;
  page?: number;
}): Promise<{ rows: StudentCredentialRow[]; total: number; cohorts: string[] }> {
  const me = await requireAdmin();
  if (!me) return { rows: [], total: 0, cohorts: [] };

  const all = await loadRegister();
  const q = (opts.search ?? "").trim().toLowerCase();

  let filtered = all.filter((r) => {
    if (q) {
      const byName = r.name.toLowerCase().includes(q);
      const byRoll = (r.roll_number ?? "").toLowerCase().includes(q);
      const byCred = r.membership?.credential_id.toLowerCase().includes(q) || r.academic.some((c) => c.credential_id.toLowerCase().includes(q));
      if (!byName && !byRoll && !byCred) return false;
    }
    if (opts.cohort && opts.cohort !== "all" && r.cohort !== opts.cohort) return false;
    if (opts.type && opts.type !== "all") {
      const has = opts.type === "membership" ? !!r.membership : r.academic.length > 0;
      if (!has) return false;
    }
    if (opts.status && opts.status !== "all") {
      const has = (r.membership?.status === opts.status) || r.academic.some((c) => c.status === opts.status);
      if (!has) return false;
    }
    return true;
  });

  const sort = opts.sort ?? "roll";
  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "name":
        return a.name.localeCompare(b.name);
      case "roll":
        return (a.roll_number ?? "￿").localeCompare(b.roll_number ?? "￿");
      case "latest":
        return (b.latest ?? "").localeCompare(a.latest ?? "");
      case "count":
        return b.total - a.total;
      default:
        return 0;
    }
  });

  const page = Math.max(1, opts.page ?? 1);
  const size = 50;
  const start = (page - 1) * size;
  const rows = filtered.slice(start, start + size);
  const cohorts = Array.from(new Set(all.map((r) => r.cohort).filter((c): c is string => !!c))).sort();

  return { rows, total: filtered.length, cohorts };
}

export async function exportCredentialsCsv(): Promise<string> {
  const me = await requireAdmin();
  if (!me) return "";

  const all = await loadRegister();
  const header = ["Student name", "Roll number", "Cohort", "Credential title", "Category", "Credential ID", "Issue date", "Status", "Verification URL"];
  const lines: string[] = [header.join(",")];

  for (const r of all) {
    const creds = r.membership ? [r.membership, ...r.academic] : r.academic;
    for (const c of creds) {
      const cells = [
        r.name,
        r.roll_number ?? "",
        r.cohort ?? "",
        c.title,
        c.category === "membership" ? "Membership" : c.type === "certificate" ? "Certificate" : "Badge",
        c.credential_id,
        c.issued_at ? new Date(c.issued_at).toISOString().slice(0, 10) : "",
        c.status,
        c.verifyUrl,
      ];
      lines.push(cells.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    }
  }

  return lines.join("\n");
}
