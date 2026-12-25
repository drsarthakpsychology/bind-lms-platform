"use server";

/**
 * Website server actions for calls: the same functions as the app routes. Each
 * checks the website session itself: a student acts only for themselves, any
 * admin reads, only the Super Admin writes.
 */
import { revalidatePath } from "next/cache";
import type { Res } from "@/components/clinic/result";
import type { AdminCalls, CallResult, MyCall, MyCalls } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { isSuperAdmin, requireAdmin, requireSession, requireSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";
import * as store from "./store";

async function run<T>(role: "self" | "admin" | "super", fn: (p: Profile) => Promise<T>, write = false): Promise<Res<T>> {
  try {
    const p = role === "super" ? await requireSuperAdmin() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) throw new ApiFail(role === "self" ? "unauthenticated" : "forbidden");
    if (write && !(await rateLimitWrite(`calls:${p.id}`, 20))) throw new ApiFail("rate_limited");
    const data = await fn(p);
    if (write) for (const path of ["/calls", "/admin/calls", "/dashboard"]) revalidatePath(path);
    return { ok: true, data };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("calls action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}
/** Calls are for students; an admin sees the page as students see it, and books nothing. */
const student = (p: Profile) => {
  if (p.role !== "student") throw new ApiFail("forbidden", "Only students book calls.");
  return p.id;
};

export async function loadMyCalls(): Promise<Res<MyCalls>> {
  return run("self", (p) => store.myCalls(clinicDb(), p.id, Date.now()));
}
export async function bookMyCall(body: unknown): Promise<Res<MyCall>> {
  return run("self", (p) => {
    const b = store.bookSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request", "Something is missing. Check your answers.");
    return store.bookCall(clinicDb(), student(p), b.data, Date.now());
  }, true);
}
export async function cancelMyCall(id: unknown): Promise<Res<CallResult>> {
  return run("self", (p) => {
    if (typeof id !== "string" || !isUuid(id)) throw new ApiFail("not_found");
    return store.cancelMyCall(clinicDb(), student(p), id, Date.now());
  }, true);
}
export async function loadAdminCalls(): Promise<Res<AdminCalls>> {
  return run("admin", (p) => store.adminCalls(clinicDb(), isSuperAdmin(p), Date.now()));
}
export async function saveCallSetup(body: unknown): Promise<Res<CallResult>> {
  return run("super", (p) => {
    const b = store.setupSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request", "Check the times and dates.");
    return store.saveSetup(clinicDb(), p.id, b.data, Date.now());
  }, true);
}
export async function decideCall(body: unknown): Promise<Res<CallResult>> {
  return run("super", (p) => {
    const b = store.decideSchema.safeParse(body);
    if (!b.success) throw new ApiFail("bad_request");
    return store.decideCall(clinicDb(), p.id, b.data, Date.now());
  }, true);
}
