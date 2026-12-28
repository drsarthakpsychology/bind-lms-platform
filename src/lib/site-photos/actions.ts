"use server";

/** The page "Photos" of "Your website". Full admins only, checked here for every call. */
import { updateTag } from "next/cache";
import type { z } from "zod";
import type { Res } from "@/components/clinic/result";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { rateLimitWrite } from "@/lib/rate-limit";
import { hideSchema, showSchema, type SitePhotosAdmin, type ZipSaid } from "./rules";
import * as photos from "./server";

async function run<T>(fn: (p: Profile) => Promise<T>): Promise<Res<T>> {
  try {
    const p = await requireSuperAdmin();
    if (!p) throw new ApiFail("forbidden");
    if (!(await rateLimitWrite(`site-photos:${p.id}`, 60))) throw new ApiFail("rate_limited");
    try {
      return { ok: true, data: await fn(p) };
    } finally {
      // Also after a failure: what was hidden before it must leave the pages at once.
      updateTag(photos.PHOTOS_TAG);
    }
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message };
    console.error("website photos action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}
function parsed<S extends z.ZodType>(schema: S, body: unknown): z.infer<S> {
  const r = schema.safeParse(body);
  if (!r.success) throw new ApiFail("bad_request");
  return r.data;
}

export async function preparePhotosAction(size: unknown): Promise<Res<{ path: string; token: string }>> {
  return run(() => photos.preparePhotos(Number(size)));
}
export async function unpackPhotosAction(path: unknown): Promise<Res<{ said: ZipSaid; now: SitePhotosAdmin }>> {
  return run(async (p) => ({ said: await photos.unpackPhotos(p, path), now: await photos.adminPhotos() }));
}
export async function hidePhotosAction(body: unknown): Promise<Res<{ count: number; now: SitePhotosAdmin }>> {
  return run(async (p) => ({ count: await photos.hidePhotos(p, parsed(hideSchema, body)), now: await photos.adminPhotos() }));
}
export async function showPhotoAction(body: unknown): Promise<Res<{ count: number; now: SitePhotosAdmin }>> {
  return run(async (p) => ({ count: await photos.showPhotos(p, parsed(showSchema, body)), now: await photos.adminPhotos() }));
}
export async function finishHidingAction(): Promise<Res<SitePhotosAdmin>> {
  return run(async () => (await photos.finishHiding(), photos.adminPhotos()));
}
