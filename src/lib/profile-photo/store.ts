import "server-only";
import { randomUUID } from "node:crypto";
import { auditQuietly } from "@/lib/auth/audit";
import { allRows } from "@/lib/db/all-rows";
import { waitingUntil } from "@/lib/cohorts/joining";
import { isEndedOnly } from "@/lib/cohorts/ended";
import { createAdminClient } from "@/lib/supabase/server";
import { scopeForProfile } from "@/lib/test-mode/server";
import type { Profile } from "@/lib/auth/session";
import { cleanPhoto } from "./image";
import { examPage, freePage, indiaDay, maySeePhoto, pageAlreadyOpen, PHOTO_BUCKET, photoApplies, photoAsk, type PhotoAsk, type PhotoRead, type PhotoRow } from "./rules";

/** Reads and writes of profile photos (service role; callers pass a signed-in person). */

const COLS = "path, version, ask_again_at, later_on, later_count";
type Who = { id: string; role: string; scope?: string | null };
type Saved = { ok: true; version: string } | { ok: false; error: string; /** The failure was real and not the picture's fault: the student may carry on today. */ later: boolean };

/** Students seen with a good photo in the last few minutes, so most app requests need no extra read. */
const fine = new Map<string, number>();
const FINE_MS = 5 * 60_000;
export function forgetPhotoCheck(userId?: string): void {
  if (userId) fine.delete(userId);
  else fine.clear();
}

export async function readPhoto(userId: string): Promise<PhotoRead> {
  try {
    const { data, error } = await createAdminClient().from("profile_photos").select(COLS).eq("user_id", userId).maybeSingle();
    return error ? { known: false, row: null } : { known: true, row: (data as PhotoRow | null) ?? null };
  } catch {
    return { known: false, row: null };
  }
}

/** Must this person add a photo? A student whose batches have all ended is never asked. */
export async function photoAskFor(p: Who, now = Date.now()): Promise<PhotoAsk> {
  if (!photoApplies(p) || (fine.get(p.id) ?? 0) > now) return null;
  const read = await readPhoto(p.id);
  const ask = photoAsk(p, read, now);
  if (!ask) {
    if (read.row?.path && !read.row.ask_again_at) fine.set(p.id, now + FINE_MS);
    return null;
  }
  // Rare from here on (only while a photo is missing): ended students, students whose first day is still to come
  // ("you do not need to do anything until that day") and the admin's test student are left alone.
  const [ended, test, startsOn] = await Promise.all([isEndedOnly(createAdminClient(), p.id).catch(() => true), scopeForProfile(p as Profile).catch(() => null), waitingUntil(createAdminClient(), p.id, now).catch(() => null)]);
  return ended || test || startsOn ? null : ask;
}

/** An exam of theirs is still open. When that cannot be read, yes: an exam is never cut off. */
async function examOpen(userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient().from("prep_mock_attempts").select("id").eq("user_id", userId).is("submitted_at", null).limit(1);
  return error ? true : (data ?? []).length > 0;
}

export type PagePhoto = { ask: NonNullable<PhotoAsk>; /** This page stays open; the photo waits for the next one. */ wait: boolean } | null;

/** The website's gate, for the page being opened. */
export async function photoForPage(p: Who, h: { pathname: string; dest: string | null; referer: string | null; stepShown?: boolean }): Promise<PagePhoto> {
  const ask = await photoAskFor(p);
  if (!ask) return null;
  const wait = freePage(h.pathname) || pageAlreadyOpen(h) || (examPage(h.pathname) && (await examOpen(p.id)));
  return { ask, wait };
}

const bucket = () => createAdminClient().storage.from(PHOTO_BUCKET);
const files = (path: string) => [`${path}.jpg`, `${path}-s.jpg`];

/** Check, clean and keep a photo for `userId`. The old one is removed only when the new one is in. */
export async function savePhoto(userId: string, by: { id: string; email?: string | null }, input: Buffer): Promise<Saved> {
  const clean = await cleanPhoto(input);
  if (!clean.ok) return { ok: false, error: clean.error, later: Boolean(clean.ours) };
  const failed = { ok: false, error: "The photo did not save. Try again.", later: true } as const;
  const db = createAdminClient();
  const before = await readPhoto(userId);
  if (!before.known) return failed;
  const oldPath = before.row?.path ?? null;
  const version = randomUUID().slice(0, 8);
  const path = `${userId}/${version}`;
  const [full, small] = files(path);
  const put = await Promise.all([
    bucket().upload(full, clean.full, { contentType: "image/jpeg", upsert: false }),
    bucket().upload(small, clean.small, { contentType: "image/jpeg", upsert: false }),
  ]).catch(() => null);
  if (!put || put.some((r) => r.error)) {
    await bucket().remove([full, small]).catch(() => undefined);
    return failed;
  }
  const { error } = await db.from("profile_photos").upsert({ user_id: userId, path, version, updated_at: new Date().toISOString(), updated_by: by.id, ask_again_at: null, later_on: null }, { onConflict: "user_id" });
  if (error) {
    await bucket().remove([full, small]).catch(() => undefined);
    return failed;
  }
  forgetPhotoCheck(userId);
  if (oldPath) await bucket().remove(files(oldPath)).catch(() => undefined);
  if (by.id !== userId) await auditQuietly(db, { action: "person.photo_set", targetType: "profile", targetId: userId, actor: { id: by.id, email: by.email ?? null } });
  return { ok: true, version };
}

/** The upload failed: let the student carry on for the rest of today (India). */
export async function photoLater(userId: string, now = Date.now()): Promise<boolean> {
  const { known, row } = await readPhoto(userId);
  if (!known) return true; // nobody is asked then
  const day = indiaDay(now);
  if (row?.later_on === day) return true;
  const { error } = await createAdminClient().from("profile_photos").upsert({ user_id: userId, later_on: day, later_count: (row?.later_count ?? 0) + 1 }, { onConflict: "user_id" });
  return !error;
}

/** Admin: ask for a clearer photo at their next visit. */
export async function askForClearer(userId: string, by: { id: string; email?: string | null }): Promise<{ error: string | null }> {
  const { known, row } = await readPhoto(userId);
  if (!known) return { error: "Photos are not set up yet." };
  if (!row?.path) return { error: "They have no photo yet. They are asked for one at their next visit." };
  const db = createAdminClient();
  const { error } = await db.from("profile_photos").update({ ask_again_at: new Date().toISOString(), later_on: null }).eq("user_id", userId);
  if (error) return { error: "That did not save. Try again." };
  forgetPhotoCheck(userId);
  await auditQuietly(db, { action: "person.photo_asked_again", targetType: "profile", targetId: userId, actor: { id: by.id, email: by.email ?? null } });
  return { error: null };
}

/** The other people in the viewer's OPD team or pair. */
async function teammates(viewerId: string): Promise<Set<string>> {
  const db = createAdminClient();
  const out = new Set<string>();
  const [t, p] = await Promise.all([db.from("clinic_team_members").select("team_id").eq("user_id", viewerId), db.from("clinic_opd_pairs").select("pair_id").eq("user_id", viewerId)]);
  const teams = (t.data ?? []).map((r) => r.team_id as string);
  const pairs = (p.data ?? []).map((r) => r.pair_id as string);
  const [tm, pm] = await Promise.all([
    teams.length ? db.from("clinic_team_members").select("user_id").in("team_id", teams) : null,
    pairs.length ? db.from("clinic_opd_pairs").select("user_id").in("pair_id", pairs) : null,
  ]);
  for (const r of [...(tm?.data ?? []), ...(pm?.data ?? [])]) out.add(r.user_id as string);
  return out;
}

/** One person's picture for this viewer; null when there is none or it is not theirs to see (the two look the same from outside). */
export async function photoFile(viewer: { id: string; role: string }, personId: string, small: boolean): Promise<ArrayBuffer | null> {
  if (!/^[0-9a-f-]{36}$/i.test(personId)) return null;
  if (!maySeePhoto(viewer, personId, new Set()) && !maySeePhoto(viewer, personId, await teammates(viewer.id))) return null;
  const { row } = await readPhoto(personId);
  if (!row?.path) return null;
  const { data, error } = await bucket().download(files(row.path)[small ? 1 : 0]);
  return error || !data ? null : data.arrayBuffer();
}

/** Every photo this viewer may see: person id to version. */
export async function photoIndex(viewer: { id: string; role: string }): Promise<Record<string, string>> {
  const db = createAdminClient();
  const staff = viewer.role === "admin" || viewer.role === "view_admin";
  try {
    type R = { user_id: string; version: string | null };
    const r = staff
      ? await allRows<R>(() => db.from("profile_photos").select("user_id, version").not("path", "is", null).order("user_id"))
      : await db.from("profile_photos").select("user_id, version").in("user_id", [viewer.id, ...(await teammates(viewer.id))]);
    return Object.fromEntries(((r.data ?? []) as R[]).filter((r) => r.version).map((r) => [r.user_id, r.version as string]));
  } catch {
    return {};
  }
}

/** A picture as an HTTP answer, for the website and the app alike. */
export function photoResponse(bytes: ArrayBuffer | null): Response {
  if (!bytes) return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  // The address carries the version, so a new photo is a new address.
  return new Response(bytes, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" } });
}
