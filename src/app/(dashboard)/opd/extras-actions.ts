"use server";

/** The student's "I'm interested" toggle for extra days. A student only ever acts for themselves. */
import { revalidatePath } from "next/cache";
import type { ApiErrorCode, ClinicMyOpdExtras } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireSession } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { clinicDb } from "@/lib/clinic/db";
import { setInterest } from "@/lib/clinic/extras";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";

export type MyExtrasResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string };

async function run<T>(fn: (p: Profile) => Promise<T>): Promise<MyExtrasResult<T>> {
  try {
    const p = await requireSession();
    if (!p) return { ok: false, code: "unauthenticated", error: MESSAGE.unauthenticated };
    if (!(await rateLimitWrite(`web:clinic-extras:${p.id}`, 30))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message && e.message !== MESSAGE[e.code] ? e.message : MESSAGE[e.code] };
    console.error("my extra days failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

export async function saveInterest(extraId: unknown, interested: boolean): Promise<MyExtrasResult<ClinicMyOpdExtras>> {
  if (typeof extraId !== "string" || !isUuid(extraId)) return { ok: false, code: "not_found", error: "That extra day was not found." };
  const r = await run((p) => setInterest(clinicDb(), p.id, extraId, Boolean(interested), Date.now()));
  if (r.ok) revalidatePath("/opd");
  return r;
}
