"use server";

import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/app-url";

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
