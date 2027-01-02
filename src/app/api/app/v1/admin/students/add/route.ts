import { z } from "zod";
import { addPeopleToCohort, type AddRow } from "@/app/(dashboard)/admin/cohorts/actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { LOGIN_WAITING } from "@/lib/auth/roster";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({
  emails: z.array(z.string().trim().toLowerCase().max(254)).min(1).max(300),
  cohortId: z.string().uuid(),
  scope: z.enum(["full", "lectures_only"]),
  sendEmail: z.boolean(),
  /** Their first day, when it is not today (nothing counts before it). Older apps leave it out. */
  joinsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
  /** Also put them on the OPD list. Older apps leave it out: nothing changes for them. */
  opd: z.boolean().optional(),
});

/** `id`: their account, when it could be read. `waiting`: the login email waits because today's emails are used up. */
type Row = AddRow & { id?: string; waiting?: boolean };

/** The ids are only a help for the next step, so a failed read leaves them out and never hides who was added. */
async function withIds(rows: AddRow[]): Promise<Row[]> {
  const emails = rows.filter((r) => r.outcome !== "failed").map((r) => r.email);
  const ids = new Map<string, string>();
  try {
    const r = emails.length ? await createAdminClient().from("profiles").select("id, email").in("email", emails) : null;
    for (const p of r?.data ?? []) ids.set(String(p.email).toLowerCase(), String(p.id));
  } catch {
    /* without ids */
  }
  return rows.map((r) => ({ ...r, ...(ids.has(r.email) ? { id: ids.get(r.email) } : {}), waiting: !r.mailed && !!r.reason?.includes(LOGIN_WAITING) }));
}

/**
 * POST /api/app/v1/admin/students/add: add one or many students to a cohort
 * by email (the website's addPeopleToCohort): new emails get an account,
 * existing ones join the cohort, and the login link goes out when asked.
 * Super Admin only.
 */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<{ rows: Row[]; invalid: string[]; opd?: "on" | "failed" }> => {
  const b = await body(schema, 64 * 1024);
  await limitWrite(`app:add-student:${user.profile.id}`, 10);
  const r = await addPeopleToCohort(b.cohortId, b.emails.join("\n"), { sendEmail: b.sendEmail, scope: b.scope, joinsOn: b.joinsOn ?? null, opd: b.opd });
  if (r.error) throw new ApiFail(r.error === "Not authorized." ? "forbidden" : "bad_request", r.error);
  return { rows: await withIds(r.rows), invalid: r.invalid, ...(r.opd ? { opd: r.opd } : {}) };
});
