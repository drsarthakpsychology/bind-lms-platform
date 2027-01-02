"use server";

/**
 * The OPD day of a student on the website: what they tapped today, and a tap
 * (the same rules as the app, day-life.ts). Information only, never attendance.
 * And for the admin: every OPD day of a batch with one word for each student.
 */
import { revalidatePath } from "next/cache";
import { requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import type { ClinicAdminDayUndoBody } from "@/lib/app-api/contract";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { adminDayReachedSchema, adminDayUndoSchema, adminReached, adminUndoTap, dayTapSchema, getOpdDay, tapDay } from "./day-life";
import { clinicDb } from "./db";
import { homeWeek } from "./home-week";
import { opdDays } from "./opd-days";
import { idOrNull } from "./schemas";
import { isDate } from "./time";

async function as<T>(role: "self" | "admin" | "super", fn: (userId: string) => Promise<T>): Promise<ClinicActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return role !== "self" ? { ok: false, code: "forbidden", error: MESSAGE.forbidden } : { ok: false, code: "unauthenticated", error: MESSAGE.unauthenticated };
    return { ok: true, data: await fn(p.id) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("clinic day action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

export async function clinicOpdDay() {
  return as("self", (id) => getOpdDay(clinicDb(), id, Date.now()));
}
/** "I have reached", and taking it back. */
export async function clinicTapDay(input: unknown) {
  return as("self", async (id) => {
    const b = dayTapSchema.safeParse(input);
    if (!b.success) throw new ApiFail("bad_request");
    if (!(await rateLimitWrite(`web:clinic-day:${id}`, 30))) throw new ApiFail("rate_limited");
    const day = await tapDay(clinicDb(), id, b.data, Date.now());
    revalidatePath("/clinic");
    return day;
  });
}

/** Every OPD day of the batch, old ones too, with who was on it. Any admin reads. */
export async function clinicOpdDays(cohortId?: string | null) {
  return as("admin", () => opdDays(clinicDb(), typeof cohortId === "string" ? idOrNull(cohortId) : null, Date.now()));
}

/** One week of OPD and sessions for the admin home, old or coming. */
export async function clinicHomeWeek(day?: string | null) {
  return as("admin", () => homeWeek(clinicDb(), typeof day === "string" && isDate(day) ? day : null, Date.now()));
}

/** The admin marks "has reached" for a student today, or takes a tap back. Information only. */
export async function clinicAdminReached(input: unknown, back = false) {
  return as("super", async (id) => {
    const b = back ? adminDayUndoSchema.safeParse({ ...(input as object), what: "reached" }) : adminDayReachedSchema.safeParse(input);
    if (!b.success) throw new ApiFail("bad_request");
    if (!(await rateLimitWrite(`web:clinic-admin:${id}`, 120))) throw new ApiFail("rate_limited");
    const r = await ("what" in b.data ? adminUndoTap(clinicDb(), b.data as ClinicAdminDayUndoBody, Date.now()) : adminReached(clinicDb(), b.data, id, Date.now()));
    revalidatePath("/admin/clinic");
    return r;
  });
}
