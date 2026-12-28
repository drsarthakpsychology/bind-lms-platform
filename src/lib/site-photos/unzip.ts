import "server-only";
import AdmZip from "adm-zip";
import { onlyPicture } from "./only-picture";
import { FILE_MAX, FILES_MAX, idOfFile, OPEN_MAX, peopleSchema } from "./rules";

/**
 * Reads the one zip file with the pictures. adm-zip is already in the project;
 * its 0.6 line refuses doubled names, checks each file's sum and never unpacks
 * more than a file says of itself, so what the files say is added up first.
 * Everything is checked before anything is stored: one wrong file refuses the zip.
 */
export type Opened = { files: { name: string; id: string; type: "image/webp" | "image/jpeg"; bytes: Buffer }[]; people: Record<string, string[]> };
export class ZipFault extends Error {}

const PEOPLE = "people.json";
const PEOPLE_MAX = 200_000;
/** What a computer adds by itself. */
const JUNK = /^__MACOSX\/|^\.DS_Store$|^Thumbs\.db$/;
const said = (name: string) => name.replace(/[^\w ./-]/g, "?").slice(0, 60);

/** By the first bytes, never by the name. */
export function pictureType(b: Uint8Array): "image/webp" | "image/jpeg" | null {
  const at = (from: number, word: string) => [...word].every((c, i) => b[from + i] === c.charCodeAt(0));
  if (b.length > 12 && at(0, "RIFF") && at(8, "WEBP")) return "image/webp";
  return b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : null;
}

export function openZip(zip: Buffer): Opened {
  let entries: AdmZip.IZipEntry[];
  try {
    const z = new AdmZip(zip);
    if (z.getEntryCount() > FILES_MAX * 2) throw new ZipFault(`The zip has too many files. ${FILES_MAX} is the most.`);
    entries = z.getEntries().filter((e) => !JUNK.test(e.entryName));
  } catch (e) {
    if (e instanceof ZipFault) throw e;
    throw new ZipFault("This is not a zip file we can open.");
  }
  if (!entries.length) throw new ZipFault("The zip is empty.");
  if (entries.length > FILES_MAX) throw new ZipFault(`The zip has too many files. ${FILES_MAX} is the most.`);
  let total = 0;
  for (const { entryName: name, header } of entries) {
    if (/[\\/]/.test(name)) throw new ZipFault("The pictures must lie directly in the zip, not in a folder.");
    if (name !== PEOPLE && !idOfFile(name)) throw new ZipFault(`We do not know the name of this file: ${said(name)}. Nothing was changed.`);
    if (header.encrypted) throw new ZipFault("The zip has a password. Make one without.");
    if (header.size > (name === PEOPLE ? PEOPLE_MAX : FILE_MAX)) throw new ZipFault(`This file is too large: ${said(name)}. A picture may have 2 MB.`);
    total += Math.max(header.size, header.compressedSize);
  }
  if (total > OPEN_MAX) throw new ZipFault("The files in the zip are too large together.");

  const out: Opened = { files: [], people: {} };
  for (const e of entries) {
    const name = e.entryName;
    let bytes: Buffer;
    try {
      bytes = e.getData();
    } catch {
      throw new ZipFault(`This file is damaged: ${said(name)}. Nothing was changed.`);
    }
    if (name === PEOPLE) {
      let raw: unknown = null;
      try {
        raw = JSON.parse(bytes.toString("utf8"));
      } catch {
        // Said below.
      }
      const list = peopleSchema.safeParse(raw);
      if (!list.success) throw new ZipFault("people.json is not as we need it. For each picture a list of codes such as S07, never a name.");
      out.people = Object.fromEntries(Object.entries(list.data).map(([id, codes]) => [id, [...new Set(codes)].sort()]));
      continue;
    }
    const type = pictureType(bytes);
    if (bytes.length > FILE_MAX || type !== (name.endsWith(".jpg") ? "image/jpeg" : "image/webp")) throw new ZipFault(`This file is not the picture its name says: ${said(name)}. Nothing was changed.`);
    const clean = onlyPicture(bytes, type);
    if (!clean) throw new ZipFault(`This file is damaged: ${said(name)}. Nothing was changed.`);
    out.files.push({ name, id: idOfFile(name)!, type, bytes: clean });
  }
  return out;
}
