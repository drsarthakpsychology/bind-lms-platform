import { z } from "zod";

/** The pictures of the public website: names, limits and shapes. Pure, for the server and the browser. */

export const PHOTOS_SQL = "2026_12_28_site_photos.sql";
export const PUBLIC_BUCKET = "site-photos";
export const PRIVATE_BUCKET = "site-photos-private";
/** Same numbers as in the SQL file. */
export const FILE_MAX = 2 * 1024 * 1024;
export const ZIP_MAX = 40 * 1024 * 1024;
/** All files of one zip together, unpacked. */
export const OPEN_MAX = 80 * 1024 * 1024;
export const FILES_MAX = 600;
/** The storage lists at most 1000 files at once: 300 pictures in three sizes stay below. */
export const PHOTOS_MAX = 300;

/** 350-s.webp, 652w-m.webp (the same picture cut another way), p01-l.webp, teacher-1-m.webp, group-s.webp, and share-home.jpg for the previews of shared links. */
const FILE = /^(?:(\d{1,4}[a-z]?|p\d{2}|kavya|(?:teacher|host|group)(?:-\d{1,2})?)-[sml]\.webp|(share-[a-z]{2,16})\.jpg)$/;
/** The number of the picture a file belongs to, or null when we do not know such a name. */
export function idOfFile(name: string): string | null {
  const m = FILE.exec(name);
  return m ? (m[1] ?? m[2])! : null;
}
export const isShare = (id: string) => id.startsWith("share-");
/** The files without which a picture cannot be drawn. */
export const needs = (id: string): string[] => (isShare(id) ? [`${id}.jpg`] : [`${id}-s.webp`, `${id}-l.webp`]);
/** Every picture that is whole among these files. */
export function wholeOnes(files: Iterable<string>): Set<string> {
  const all = new Set(files);
  return new Set([...all].map(idOfFile).filter((id): id is string => id !== null && needs(id).every((f) => all.has(f))));
}

/** S07, T1. Short on purpose: a name does not fit. */
export const CODE_RE = /^[A-Z]{1,2}\d{1,3}$/;
/** people.json: { "350": ["S07", "T1"], "share-home": [] } */
export const peopleSchema = z.record(z.string().max(40), z.array(z.string().regex(CODE_RE)).max(60));

const id = z.string().max(41).regex(/^[a-z0-9]+(-[a-z0-9]+)?$/);
export const hideSchema = z.object({ id, /** Left out: only this picture. */ person: z.string().regex(CODE_RE).optional() }).strict();
export const showSchema = z.object({ id, /** Left out: this picture, whatever hid it. */ person: z.string().regex(CODE_RE).optional(), hiddenAt: z.string().max(40) }).strict();
/** The reason of a picture that was hidden by itself. No code looks like this. */
export const ONLY = "only";
export const zipPath = z.string().regex(/^inbox\/[0-9a-f-]{36}\.zip$/);

export type SitePhoto = { id: string; alt: string; /** An address for the dashboard, null when a file is missing. */ url: string | null; whole: boolean; people: string[]; hiddenAt: string | null; /** Hidden people because of whom it is hidden. */ hiddenFor: string[]; /** The pages it stands on. */ on: string[]; /** Width to height. */ shape: number };
export type SitePhotosAdmin = {
  /** False: the database step is not done. */
  ready: boolean;
  /** Switched off for the whole website (FRONT_PHOTOS=none). */
  off: boolean;
  photos: SitePhoto[];
  /** So many pictures the pages ask for. */
  wanted: number;
  /** Those of them that were never sent, or not in both sizes. */
  missing: { id: string; on: string[] }[];
  /** Hidden, but a file still stands at its old address. */
  loose: string[];
};
export type ZipSaid = { pictures: number; /** New ones that came in hidden, because the person is hidden. */ hidden: string[]; /** Nobody is named for these. */ unnamed: string[] };
