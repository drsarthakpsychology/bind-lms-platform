"use server";

/**
 * Website server actions for My team and Team updates (the same operations as
 * /api/app/v1/clinic/team and /clinic/admin/team-updates). Students act only
 * as themselves, any admin reads, only the Super Admin replies or removes.
 */
import type { z } from "zod";
import { requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { clinicDb } from "./db";
import { idOrNull, isUuid } from "./schemas";
import { teamPostSchema, teamReplySchema, teamShareSchema } from "./team-schemas";
import * as t from "./team-updates";

type Role = "self" | "admin" | "super";

async function run<T>(role: Role, fn: (p: Profile) => Promise<T>): Promise<ClinicActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return { ok: false, code: role === "self" ? "unauthenticated" : "forbidden", error: role === "self" ? MESSAGE.unauthenticated : MESSAGE.forbidden };
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("clinic team updates action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request");
  return r.data;
}
const id = (v: unknown): string => {
  if (typeof v !== "string" || !isUuid(v)) throw new ApiFail("not_found");
  return v;
};
const limit = async (p: Profile) => {
  if (!(await rateLimitWrite(`web:team:${p.id}`, 20))) throw new ApiFail("rate_limited");
};

/* student */
export async function teamPageAction() {
  return run("self", (p) => t.teamPage(clinicDb(), p.id, null, Date.now()));
}
export async function teamShareAction(share: boolean) {
  return run("self", async (p) => (await limit(p), t.setShare(clinicDb(), p.id, parse(teamShareSchema, { share }).share, null, Date.now())));
}
export async function teamPostAction(text: string) {
  return run("self", async (p) => (await limit(p), t.postUpdate(clinicDb(), p.id, parse(teamPostSchema, { text }).text, null, Date.now())));
}
export async function teamEditAction(updateId: string, text: string) {
  return run("self", async (p) => (await limit(p), t.editUpdate(clinicDb(), p.id, id(updateId), parse(teamPostSchema, { text }).text, null, Date.now())));
}
export async function teamDeleteAction(updateId: string) {
  return run("self", async (p) => (await limit(p), t.deleteUpdate(clinicDb(), p.id, id(updateId), null, Date.now())));
}
export async function teamReplyAction(updateId: string, body: { text: string; memberId?: string }) {
  return run("self", async (p) => (await limit(p), t.reply(clinicDb(), p.id, id(updateId), parse(teamReplySchema, body), null, Date.now())));
}

/* admin */
export async function teamUpdatesAdminAction(filter: { cohort?: string | null; team?: string | null; q?: string | null }) {
  return run("admin", (p) =>
    t.adminUpdates(clinicDb(), p.id, { cohort: idOrNull(filter.cohort ?? null), team: idOrNull(filter.team ?? null), q: String(filter.q ?? "").slice(0, 100) }, Date.now()),
  );
}
export async function teamAdminReplyAction(updateId: string, body: { text: string; memberId?: string }) {
  return run("super", async (p) => (await t.adminReply(clinicDb(), p.id, id(updateId), parse(teamReplySchema, body), Date.now()), true));
}
export async function teamAdminRemoveAction(kind: "update" | "reply", messageId: string) {
  return run("super", async (p) => (await t.adminRemove(clinicDb(), p.id, kind === "reply" ? "reply" : "update", id(messageId), Date.now()), true));
}
