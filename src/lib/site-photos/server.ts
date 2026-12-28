import "server-only";
import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";
import type { z } from "zod";
import { DOOR, ownPhotos, PHOTOS, type PhotoId, type PhotoPlace } from "@/components/front/photos";
import { mapLimit } from "@/lib/map-limit";
import { ApiFail } from "@/lib/app-api/respond";
import { auditQuietly } from "@/lib/auth/audit";
import { once } from "@/lib/idempotency";
import { isMissing } from "@/lib/ops/pending-steps";
import { createAdminClient } from "@/lib/supabase/server";
import { idOfFile, isShare, ONLY, PHOTOS_MAX, PRIVATE_BUCKET, PUBLIC_BUCKET, wholeOnes, ZIP_MAX, zipPath, type hideSchema, type showSchema, type SitePhotosAdmin, type ZipSaid } from "./rules";
import { openZip, ZipFault } from "./unzip";

/**
 * The pictures of the public website (table and folders of
 * 2026_12_28_site_photos.sql). The public pages call sitePhotos() and nothing
 * else; every other function is for a full admin, which the caller checks.
 *
 * The row says whether a picture may be shown, the folder whether it can be. A
 * hidden one is written down first and moved afterwards, so whatever breaks in
 * between, the pages are without it.
 */
export const PHOTOS_TAG = "site-photos";
export const NOT_READY = "This starts once the database update is run.";
const FAILED = "That did not work. Try again in a minute.";
/**
 * How many seconds a browser or a copy on the way may keep a picture. Without it
 * the storage says one hour. The storage keeps this with the file when it is moved,
 * and drops its own copies of a moved file within a minute.
 */
const KEEP = "60";
const HIDDEN = "hidden";
const INBOX = "inbox";
const AT_ONCE = 8;

type Db = ReturnType<typeof createAdminClient>;
type Row = { id: string; people: string[]; shown: boolean; hidden_at: string | null; hidden_for: string[] };
type Actor = { id: string; email?: string | null };
type Place = "public" | "private";
type Files = Record<Place, Set<string>>;
type Fault = { code?: string; message?: string } | null;

function check(error: Fault): void {
  if (!error) return;
  if (isMissing(error) || /bucket not found/i.test(error.message ?? "")) throw new ApiFail("unavailable", NOT_READY, { reason: "not_ready" });
  console.error("site photos:", error.message);
  throw new ApiFail("server_error", FAILED);
}

async function readRows(db: Db): Promise<Row[]> {
  const { data, error } = await db.from("site_photos").select("id, people, shown, hidden_at, hidden_for").order("id").limit(1000);
  check(error);
  return (data ?? []) as Row[];
}

const pathIn = (place: Place, file: string) => (place === "public" ? file : `${HIDDEN}/${file}`);
const storeOf = (db: Db, place: Place) => db.storage.from(place === "public" ? PUBLIC_BUCKET : PRIVATE_BUCKET);

async function filesIn(db: Db, place: Place): Promise<Set<string>> {
  const { data, error } = await storeOf(db, place).list(place === "public" ? "" : HIDDEN, { limit: 1000 });
  check(error);
  return new Set((data ?? []).map((f) => f.name).filter((n) => idOfFile(n)));
}
async function allFiles(db: Db): Promise<Files> {
  const [open, shut] = await Promise.all([filesIn(db, "public"), filesIn(db, "private")]);
  return { public: open, private: shut };
}

/** Puts every file of these pictures into one place. False when one is still at the other. */
async function bring(db: Db, ids: ReadonlySet<string>, to: Place): Promise<boolean> {
  const from: Place = to === "public" ? "private" : "public";
  const left = async () => [...(await filesIn(db, from))].filter((f) => ids.has(idOfFile(f)!));
  // One after the other: a file that a second press has just moved is then never taken for a double and removed.
  const there = await filesIn(db, to);
  const done = await mapLimit(await left(), AT_ONCE, async (file) => {
    const { error } = there.has(file)
      ? await storeOf(db, from).remove([pathIn(from, file)])
      : await storeOf(db, from).move(pathIn(from, file), pathIn(to, file), { destinationBucket: to === "public" ? PUBLIC_BUCKET : PRIVATE_BUCKET });
    if (error) console.error("site photos: not moved:", error.message);
    return !error;
  });
  // Not moved can also mean: a second press was quicker.
  return done.every(Boolean) || !(await left()).length;
}
/** Every hidden picture leaves the public folder. */
async function settle(db: Db): Promise<boolean> {
  return bring(db, new Set((await readRows(db)).filter((r) => !r.shown).map((r) => r.id)), "private");
}
const NOT_MOVED = "The website does not show it any more, but its old address still works. Press Finish hiding.";

const log = (db: Db, by: Actor, what: "sent" | "hidden" | "shown", id: string | null, pictures: number) =>
  auditQuietly(db, { action: `site_photo.${what}`, targetType: "site_photo", targetId: id, details: { pictures }, actor: { id: by.id, email: by.email ?? null } });

/* ------------------------------------------------------------ admin side */

const publicUrl = () => `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/${PUBLIC_BUCKET}`;
const altOf = (id: string) => PHOTOS[id as PhotoId]?.alt ?? (isShare(id) ? "The preview of a shared link." : "");
const SHARE = "share-home";
const shapeOf = (id: string) => (isShare(id) ? 1200 / 630 : PHOTOS[id as PhotoId] ? PHOTOS[id as PhotoId].size[0] / PHOTOS[id as PhotoId].size[1] : 1);
const byNumber = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

export async function adminPhotos(): Promise<SitePhotosAdmin> {
  const db = createAdminClient();
  const off = process.env.FRONT_PHOTOS === "none";
  // Loaded here: places.ts draws on the pages, and the pages on this file.
  const places = (await import("./places")).photoPlaces();
  const on = (id: string) => (id === SHARE ? ["Shared links"] : (places.get(id as PhotoId) ?? []));
  const wanted = [...[...places.keys()].filter((id) => PHOTOS[id].agreed), SHARE].sort(byNumber).map((id) => ({ id, on: on(id) }));
  let rows: Row[];
  try {
    rows = await readRows(db);
  } catch (e) {
    if (e instanceof ApiFail && e.code === "unavailable") return { ready: false, off, photos: [], wanted: wanted.length, missing: wanted, loose: [] };
    throw e;
  }
  const files = await allFiles(db);
  const whole = { public: wholeOnes(files.public), private: wholeOnes(files.private) };
  const face = (id: string) => (isShare(id) ? `${id}.jpg` : `${id}-s.webp`);
  const shut = rows.map((r) => face(r.id)).filter((f) => files.private.has(f));
  const signed = shut.length ? await storeOf(db, "private").createSignedUrls(shut.map((f) => pathIn("private", f)), 600) : { data: [], error: null };
  const links = new Map((signed.data ?? []).map((s, i) => [shut[i]!, s.signedUrl || null]));
  const photos = rows
    .map((r) => {
      const f = face(r.id);
      return { id: r.id, alt: altOf(r.id), url: files.public.has(f) ? `${publicUrl()}/${f}` : (links.get(f) ?? null), whole: whole[r.shown ? "public" : "private"].has(r.id), people: r.people, hiddenAt: r.hidden_at, hiddenFor: r.hidden_for.filter((x) => x !== ONLY), on: on(r.id), shape: shapeOf(r.id) };
    })
    .sort((a, b) => byNumber(a.id, b.id));
  const loose = photos.filter((p) => p.hiddenAt && [...files.public].some((f) => idOfFile(f) === p.id));
  return { ready: true, off, photos, wanted: wanted.length, missing: wanted.filter(({ id }) => !whole.public.has(id) && !whole.private.has(id)), loose: loose.map((p) => p.id) };
}

/** A place for one zip file: the browser sends it straight to the private folder, with an address that works once. */
export async function preparePhotos(size: number): Promise<{ path: string; token: string }> {
  if (!(size > 0) || size > ZIP_MAX) throw new ApiFail("too_large", "The zip must be smaller than 40 MB.");
  const db = createAdminClient();
  await readRows(db);
  const store = storeOf(db, "private");
  // A zip that never got unpacked leaves after an hour.
  const { data: old } = await store.list(INBOX, { limit: 100 });
  const stale = (old ?? []).filter((f) => f.created_at && Date.parse(f.created_at) < Date.now() - 3_600_000).map((f) => `${INBOX}/${f.name}`);
  if (stale.length) await store.remove(stale);
  const { data, error } = await store.createSignedUploadUrl(`${INBOX}/${randomUUID()}.zip`);
  check(error);
  return { path: data!.path, token: data!.token };
}

/** Unpacks the zip that was sent. A second press with the same zip gets the first answer. */
export async function unpackPhotos(by: Actor, rawPath: unknown): Promise<ZipSaid> {
  const path = zipPath.safeParse(rawPath);
  if (!path.success) throw new ApiFail("bad_request");
  const db = createAdminClient();
  return once({ key: path.data.slice(6, -4), userId: by.id, scope: "site-photos", db }, async () => {
    const store = storeOf(db, "private");
    const { data, error } = await store.download(path.data);
    if (error || !data) throw new ApiFail("not_found", "The zip did not arrive. Choose it again.");
    try {
      if (data.size > ZIP_MAX) throw new ApiFail("too_large", "The zip must be smaller than 40 MB.");
      return await takeIn(db, by, openZip(Buffer.from(await data.arrayBuffer())));
    } catch (e) {
      throw e instanceof ZipFault ? new ApiFail("bad_request", e.message) : e;
    } finally {
      await store.remove([path.data]).catch(() => undefined);
    }
  });
}

async function takeIn(db: Db, by: Actor, zip: ReturnType<typeof openZip>): Promise<ZipSaid> {
  const rows = new Map((await readRows(db)).map((r) => [r.id, r]));
  const sent = [...new Set(zip.files.map((f) => f.id))];
  if (new Set([...rows.keys(), ...sent]).size > PHOTOS_MAX) throw new ApiFail("too_large", `There can be ${PHOTOS_MAX} pictures at most.`);
  // Hidden people: a new picture of them comes in hidden too.
  const gone = new Set([...rows.values()].flatMap((r) => r.hidden_for).filter((c) => c !== ONLY));

  const stamp = new Date().toISOString();
  // The preview of a shared link is the ward door once more: it is looked at whenever the door is.
  const touched = new Set([...sent, ...Object.keys(zip.people).filter((id) => rows.has(id)), ...(sent.includes(DOOR) || zip.people[DOOR] ? [SHARE].filter((id) => rows.has(id)) : [])]);
  const peopleOf = (id: string) => zip.people[id] ?? rows.get(id)?.people ?? [];
  const whyOf = (id: string): string[] => [...new Set([...(rows.get(id)?.hidden_for ?? []), ...peopleOf(id).filter((c) => gone.has(c)), ...(id === SHARE ? whyOf(DOOR) : [])])];
  const next = [...touched].map((id) => {
    const was = rows.get(id);
    const why = whyOf(id);
    const shown = was?.shown ?? true;
    return { id, people: peopleOf(id), why, isNew: !was, hide: why.length > (was?.hidden_for.length ?? 0), open: shown && !why.length, wasOpen: shown };
  });
  // First whatever must be hidden, then the new rows, then the files: a public file always has a row, so it can be hidden. A page shows a picture only when it is whole.
  const hide = next.filter((n) => n.hide);
  let moved = false;
  try {
    await mapLimit(hide, AT_ONCE, async (n) => {
      const row = { people: n.people, shown: false, hidden_at: stamp, hidden_by: by.id, hidden_for: n.why };
      check((await (n.isNew ? db.from("site_photos").upsert({ id: n.id, ...row }, { onConflict: "id" }) : db.from("site_photos").update(row).eq("id", n.id))).error);
    });
    const fresh = next.filter((n) => n.isNew && !n.hide).map((n) => ({ id: n.id, people: n.people }));
    if (fresh.length) check((await db.from("site_photos").upsert(fresh, { onConflict: "id", ignoreDuplicates: true })).error);
    await mapLimit(next.filter((n) => !n.isNew && !n.hide && zip.people[n.id]), AT_ONCE, async (n) => check((await db.from("site_photos").update({ people: n.people }).eq("id", n.id)).error));
    const open = new Set(next.filter((n) => n.open).map((n) => n.id));
    // Every upload is waited for, also after one has failed: none may arrive after the last look below.
    const faults = await mapLimit(zip.files, AT_ONCE, async (f) => {
      const place: Place = open.has(f.id) ? "public" : "private";
      return storeOf(db, place).upload(pathIn(place, f.name), f.bytes, { contentType: f.type, cacheControl: KEEP, upsert: true }).then((r) => r.error, (e: unknown) => ({ message: String(e) }));
    });
    // A middle size that did not come again belongs to the old picture.
    const names = new Set(zip.files.map((f) => f.name));
    const old = sent.map((id) => `${id}-m.webp`).filter((f) => !names.has(f) && idOfFile(f));
    for (const place of ["public", "private"] as const) if (old.length) check((await storeOf(db, place).remove(old.map((f) => pathIn(place, f)))).error);
    check(faults.find(Boolean) ?? null);
  } finally {
    // Somebody may have pressed Hide while the files were on their way. Also after a failure, whose own error is the one that is said.
    moved = await settle(db).catch(() => false);
  }
  await log(db, by, "sent", null, sent.length);
  if (!moved) throw new ApiFail("server_error", "The pictures are in, but a hidden one still stands at its old address. Press Finish hiding.");
  return { pictures: sent.length, hidden: hide.filter((n) => n.wasOpen).map((n) => n.id).sort(byNumber), unnamed: next.filter((n) => !n.people.length).map((n) => n.id).sort(byNumber) };
}

/** The ward door and the preview of a shared link, which is made of it, go together. */
const withShare = (rows: Row[], ids: string[]) => (ids.includes(DOOR) && !ids.includes(SHARE) && rows.some((r) => r.id === SHARE) ? [...ids, SHARE] : ids);
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Writes the new reasons of each row, unless it has changed since it was read. Those that had changed come back. */
async function reasons(db: Db, by: Actor, rows: Row[], next: (r: Row) => string[]): Promise<string[]> {
  const late = await mapLimit(rows, AT_ONCE, async (r) => {
    const why = next(r);
    const hidden = why.length > 0;
    const q = db.from("site_photos").update({ shown: !hidden, hidden_at: hidden ? new Date().toISOString() : null, hidden_by: hidden ? by.id : null, hidden_for: why }).eq("id", r.id);
    const { data, error } = await (r.hidden_at ? q.eq("hidden_at", r.hidden_at) : q.eq("shown", true)).select("id");
    check(error);
    return (data ?? []).length ? null : r.id;
  });
  return late.filter((id): id is string => id !== null);
}

/** One picture, or every picture with this person in it, leaves the website and the public folder. Pressing twice changes nothing more. */
export async function hidePhotos(by: Actor, b: z.infer<typeof hideSchema>): Promise<number> {
  const db = createAdminClient();
  let rows = await readRows(db);
  const it = rows.find((r) => r.id === b.id);
  if (!it || (b.person && !it.people.includes(b.person))) throw new ApiFail("not_found", "This has changed in the meantime. Refresh the page.");
  const ids = withShare(rows, b.person ? rows.filter((r) => r.people.includes(b.person!)).map((r) => r.id) : [b.id]);
  const why = b.person ?? ONLY;
  const news = rows.some((r) => r.shown && ids.includes(r.id));
  // Hidden ones get the new time too: a "show again" that is under way for one of them then fails.
  let left = ids;
  for (let turn = 0; left.length; turn++) {
    if (turn === 5) throw new ApiFail("conflict", FAILED);
    if (turn) rows = await readRows(db);
    left = await reasons(db, by, rows.filter((r) => left.includes(r.id)), (r) => [...new Set([...r.hidden_for, why])]);
  }
  if (news) await log(db, by, "hidden", b.id, ids.length);
  if (!(await bring(db, new Set(ids), "private"))) throw new ApiFail("server_error", NOT_MOVED);
  return ids.length;
}

/**
 * Back on the website: first the files, then the word. One picture, or every
 * picture of a person; there, what was hidden by itself or for somebody else
 * stays hidden. Says how many came back.
 */
export async function showPhotos(by: Actor, b: z.infer<typeof showSchema>): Promise<number> {
  const db = createAdminClient();
  const rows = await readRows(db);
  const it = rows.find((r) => r.id === b.id);
  if (!it) throw new ApiFail("not_found", "This has changed in the meantime. Refresh the page.");
  if (it.shown) return 0;
  const changed = new ApiFail("conflict", "Somebody hid this picture again a moment ago. Refresh the page.");
  if (it.hidden_at !== b.hiddenAt) throw changed;
  const ids = b.person ? rows.filter((r) => r.hidden_for.includes(b.person!)).map((r) => r.id) : withShare(rows, [b.id]);
  // The preview was hidden with the door, and comes back with it: only what hid the door is taken away.
  const next = (r: Row) => (b.person ? r.hidden_for.filter((x) => x !== b.person) : r.id === b.id ? [] : r.hidden_for.filter((x) => !it.hidden_for.includes(x)));
  const touched = rows.filter((r) => ids.includes(r.id) && !r.shown && !same(next(r), r.hidden_for));
  const open = touched.filter((r) => !next(r).length).map((r) => r.id);
  if (!(await bring(db, new Set(open), "public"))) {
    await settle(db);
    throw new ApiFail("server_error", FAILED);
  }
  const late = await reasons(db, by, touched, next).catch(async (e) => (await settle(db), Promise.reject(e)));
  if (late.length) {
    // Hidden again meanwhile: it goes back. A second press of the same button finds it shown and is left alone.
    await settle(db);
    const now = await readRows(db);
    if (now.some((r) => late.includes(r.id) && open.includes(r.id) && !r.shown)) throw changed;
  }
  if (open.length) await log(db, by, "shown", b.id, open.length);
  return open.length;
}

export async function finishHiding(): Promise<void> {
  if (!(await settle(createAdminClient()))) throw new ApiFail("server_error", NOT_MOVED);
}

/* ----------------------------------------------------------- public side */

async function readPublic(): Promise<string[]> {
  const db = createAdminClient();
  try {
    const [rows, files] = await Promise.all([readRows(db), filesIn(db, "public")]);
    const whole = wholeOnes(files);
    return rows.filter((r) => r.shown && whole.has(r.id)).flatMap((r) => (files.has(`${r.id}-m.webp`) ? [r.id, `${r.id}-m`] : [r.id]));
  } catch (e) {
    if (e instanceof ApiFail && e.code === "unavailable") return [];
    throw e;
  }
}
/** Kept until something changes here, and looked at again every ten minutes. */
const kept = unstable_cache(readPublic, ["site-photos-v2"], { tags: [PHOTOS_TAG], revalidate: 600 });
const WAIT_MS = 2500;

/**
 * The pictures the public pages may show. Undefined: they take them from the
 * folder on this computer, or show none (photos.ts). Never throws. When it
 * cannot be read there are none: an older list could hold a hidden one.
 */
export async function sitePhotos(): Promise<PhotoPlace | undefined> {
  if (ownPhotos()) return undefined;
  let have: string[] = [];
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    have = await Promise.race([kept(), new Promise<never>((_, no) => (t = setTimeout(() => no(new Error("too slow")), WAIT_MS)))]);
  } catch (e) {
    console.warn("site photos: not read, none are shown:", e instanceof Error ? e.message : e);
  } finally {
    clearTimeout(t);
  }
  return { base: publicUrl(), have };
}
