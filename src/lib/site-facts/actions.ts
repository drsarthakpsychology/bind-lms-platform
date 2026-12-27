"use server";

/** The website's own way to the same functions as the app routes. Any admin reads, only a super admin writes. */
import { updateTag } from "next/cache";
import type { z } from "zod";
import type { Res } from "@/components/clinic/result";
import type { MyWordsPage, SiteFactsAdmin, StudentWordsAdmin } from "@/lib/app-api/contract-site";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { isSuperAdmin, requireAdmin, requireSession, requireSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";
import { WORDS_TAG } from "./forget-words";
import * as facts from "./server";
import * as words from "./student-words";

/** who: "admin" reads, "super" writes, "self" is the student on the own page. Only writes count towards the limit. */
async function run<T>(who: "admin" | "super" | "self", write: boolean, fn: (p: Profile) => Promise<T>): Promise<Res<T>> {
  try {
    const p = who === "self" ? await requireSession() : who === "super" ? await requireSuperAdmin() : await requireAdmin();
    if (!p) throw new ApiFail(who === "self" ? "unauthenticated" : "forbidden");
    if (write && !(await rateLimitWrite(`site-facts:${p.id}`, 40))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("website facts action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}
function parsed<S extends z.ZodType>(schema: S, body: unknown): z.infer<S> {
  const r = schema.safeParse(body);
  if (!r.success) throw new ApiFail("bad_request");
  return r.data;
}

export async function loadFacts(): Promise<Res<SiteFactsAdmin>> {
  return run("admin", false, (p) => facts.adminFacts(isSuperAdmin(p)));
}
export async function saveFactAction(body: unknown): Promise<Res<SiteFactsAdmin>> {
  return run("super", true, async (p) => {
    const r = await facts.saveFact(p, parsed(facts.factSchema, body));
    updateTag(facts.FACTS_TAG);
    return r;
  });
}
export async function undoFactAction(body: unknown): Promise<Res<SiteFactsAdmin>> {
  return run("super", true, async (p) => {
    const r = await facts.undoFact(p, parsed(facts.factUndoSchema, body));
    updateTag(facts.FACTS_TAG);
    return r;
  });
}
export async function loadWords(): Promise<Res<StudentWordsAdmin>> {
  return run("admin", false, (p) => words.adminWords(isSuperAdmin(p)));
}
export async function setAskingAction(body: unknown): Promise<Res<StudentWordsAdmin>> {
  return run("super", true, (p) => words.setAsking(p, parsed(words.askSchema, body)));
}
export async function decideWordsAction(id: unknown, body: unknown): Promise<Res<StudentWordsAdmin>> {
  return run("super", true, async (p) => {
    if (typeof id !== "string" || !isUuid(id)) throw new ApiFail("not_found");
    const r = await words.decideWords(p, id, parsed(words.decideWordsSchema, body));
    updateTag(WORDS_TAG);
    return r;
  });
}

/* The student's own page: only ever their own words. */
export async function loadMyWords(): Promise<Res<MyWordsPage>> {
  return run("self", false, (p) => words.myWords(p));
}
export async function myWordsAskedAction(): Promise<Res<MyWordsPage>> {
  return run("self", true, (p) => words.markAsked(p));
}
export async function saveMyWordsAction(body: unknown): Promise<Res<MyWordsPage>> {
  return run("self", true, (p) => words.saveMyWords(p, parsed(words.myWordsSchema, body)));
}
export async function answerMyWordsAction(body: unknown): Promise<Res<MyWordsPage>> {
  return run("self", true, (p) => words.answerShortened(p, parsed(words.answerSchema, body)));
}
export async function takeBackMyWordsAction(): Promise<Res<MyWordsPage>> {
  return run("self", true, (p) => words.takeBackWords(p));
}
