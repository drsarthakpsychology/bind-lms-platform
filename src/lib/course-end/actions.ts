"use server";

/**
 * Website server actions for the end-of-course requests: the same functions as
 * the app routes. Each checks the website session itself: a student acts only
 * for themselves, any admin reads, only the Super Admin writes (never in test mode).
 */
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import type { Res } from "@/components/clinic/result";
import type { AdminCourseRequests, CourseLetter, CourseRequest, CourseRequestDecideResult, MyCourseRequests } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { isSuperAdmin, requireAdmin, requireSession, requireSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { rateLimitWrite } from "@/lib/rate-limit";
import * as store from "./store";

async function run<T>(role: "self" | "admin" | "super", fn: (p: Profile) => Promise<T>, perMinute?: number): Promise<Res<T>> {
  try {
    const p = role === "super" ? await requireSuperAdmin() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) throw new ApiFail(role === "self" ? "unauthenticated" : "forbidden");
    if (perMinute && !(await rateLimitWrite(`${role === "self" ? "course-requests" : "course-requests-admin"}:${p.id}`, perMinute))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("course request action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

/** The student's requests, and the admin's list of them, as they are now at the next look. */
function moved<T>(r: Res<T>): Res<T> {
  if (r.ok) {
    revalidatePath("/me/requests");
    revalidatePath("/admin/credentials/requests");
  }
  return r;
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request", "Fill in every box, then send again.");
  return r.data;
}

export async function loadMyRequests(): Promise<Res<MyCourseRequests>> {
  return run("self", (p) => store.myRequests(clinicDb(), p, Date.now()));
}
export async function sendRequest(input: unknown): Promise<Res<CourseRequest>> {
  return moved(await run("self", (p) => store.askRequest(clinicDb(), p, parse(store.askSchema, input), Date.now()), 10));
}
export async function cancelRequest(id: string): Promise<Res<{ withdrawn: true }>> {
  return moved(await run("self", (p) => store.withdrawRequest(clinicDb(), p.id, parse(store.decideSchema.shape.id, id), Date.now()), 10));
}
export async function loadCourseRequests(): Promise<Res<AdminCourseRequests>> {
  return run("admin", (p) => store.adminRequests(clinicDb(), { canWrite: isSuperAdmin(p) }, Date.now()));
}
export async function decideCourseRequest(input: unknown): Promise<Res<CourseRequestDecideResult>> {
  return moved(await run("super", (p) => store.decideRequest(clinicDb(), parse(store.decideSchema, input), { id: p.id, email: p.email }, Date.now()), 120));
}
export async function loadLetter(id: string): Promise<Res<CourseLetter>> {
  return run("admin", () => store.getLetter(clinicDb(), parse(store.decideSchema.shape.id, id), Date.now()));
}
export async function keepLetter(id: string, body: string): Promise<Res<CourseLetter>> {
  return moved(await run("super", (p) => store.saveLetter(clinicDb(), parse(store.decideSchema.shape.id, id), parse(store.letterSchema, { body }).body, { id: p.id }, Date.now()), 120));
}
