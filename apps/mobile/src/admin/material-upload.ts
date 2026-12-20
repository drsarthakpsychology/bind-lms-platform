/**
 * A course file (PDF, audio, image) from the phone, through the same byte
 * mover as lecture uploads (src/admin/lecture-upload.ts `phoneIo`): the website
 * checks the file and signs a short-lived storage link, the phone sends the
 * file straight to storage, then the website checks it arrived. The file never
 * passes through the website. The website's own rules (which files, how big)
 * come from the server and are checked here first only to answer sooner.
 *
 * Every message here is shown to the owner: plain words, no status codes.
 */
import { File } from "expo-file-system";

import { ApiFailure } from "@/api/errors";
import type { CourseMaterialBody } from "@/api/contract";
import { phoneIo, type CancelBox, type UploadIo } from "./lecture-upload";

export type PickedFile = { uri: string; name: string; size: number };

/** Server steps (src/admin/ops.ts `materialStep`, bound to one course). */
export type MaterialServer = (body: CourseMaterialBody) => Promise<unknown>;

export const MATERIAL_WORDS = {
  read: "That file could not be read on this phone. Pick it again.",
  failed: "The file did not finish sending. Check your internet and press Try again.",
  refused: "File storage refused the file. Pick it again.",
  cancelled: "Upload cancelled.",
  picker: "The file picker did not open. Try again.",
} as const;

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const MIB = 1024 * 1024;

/** The file's ending ("pdf"), lower case, or "". */
export const extOf = (name: string) => (name.includes(".") ? (name.split(".").pop() ?? "").toLowerCase() : "");

/** Why the website would refuse this file, or null. The same words as the website's check. Pure. */
export function fileProblem(f: { name: string; size: number }, accept: readonly string[], maxBytes: number): string | null {
  if (accept.length && !accept.includes(extOf(f.name))) return `${f.name} is not a file the course can show. Use ${accept.map((x) => x.toUpperCase()).join(", ")}.`;
  if (maxBytes > 0 && f.size > maxBytes) return `${f.name} is ${Math.round(f.size / MIB)} MB. The limit is ${Math.round(maxBytes / MIB)} MB.`;
  if (f.size <= 0) return MATERIAL_WORDS.read;
  return null;
}

/** The phone's own type names for the endings the website takes (the picker filters on them). */
const MIME: Record<string, string> = { pdf: "application/pdf", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
export const mimeTypesFor = (accept: readonly string[]) => {
  const list = [...new Set(accept.map((x) => MIME[x]).filter((x): x is string => Boolean(x)))];
  return list.length ? list : ["*/*"];
};

/** Opens the phone's file picker. Null when the person closed it. */
export async function pickMaterialFile(accept: readonly string[]): Promise<PickedFile | { error: string } | null> {
  try {
    const r = (await File.pickFileAsync({ mimeTypes: mimeTypesFor(accept), multipleFiles: false } as never)) as { canceled: boolean; result: File | File[] | null };
    if (r.canceled || !r.result) return null;
    const f = Array.isArray(r.result) ? r.result[0] : r.result;
    if (!f?.uri) return null;
    const size = typeof f.size === "number" && f.size > 0 ? f.size : 0;
    const name = (f.name || f.uri.split("/").pop() || "file").slice(-200);
    return { uri: f.uri, name, size };
  } catch {
    return { error: MATERIAL_WORDS.picker };
  }
}

async function send(io: UploadIo, ticket: Record<string, unknown>, file: PickedFile, box: CancelBox, onShare: (s: number) => void): Promise<void> {
  const url = ticket.url;
  const headers = obj(ticket.headers);
  if (typeof url !== "string") throw new ApiFailure("server_error", MATERIAL_WORDS.failed);
  const clean = Object.fromEntries(Object.entries(headers).filter((e): e is [string, string] => typeof e[1] === "string"));
  let status: number;
  try {
    status = await io.put(url, file.uri, (b) => onShare(file.size > 0 ? Math.min(1, b / file.size) : 0), box, clean);
  } catch {
    if (box.cancelled) throw new ApiFailure("bad_request", MATERIAL_WORDS.cancelled, 0, { cancelled: true });
    throw new ApiFailure("network", MATERIAL_WORDS.failed);
  }
  if (box.cancelled) throw new ApiFailure("bad_request", MATERIAL_WORDS.cancelled, 0, { cancelled: true });
  if (status < 200 || status >= 300) throw new ApiFailure(status >= 500 ? "network" : "bad_request", status >= 500 ? MATERIAL_WORDS.failed : MATERIAL_WORDS.refused, status);
}

/**
 * Add one file to the course: prepare, send, confirm. A file that did not
 * arrive is taken off the list again (the website does the same), so a failed
 * upload never leaves a broken row. Answers the new material's id.
 */
export async function uploadMaterial(server: MaterialServer, file: PickedFile, onShare: (s: number) => void, box: CancelBox = { cancelled: false, stop: null }, io: UploadIo = phoneIo): Promise<string> {
  const ticket = obj(await server({ step: "prepare", fileName: file.name, size: file.size }));
  const id = typeof ticket.materialId === "string" ? ticket.materialId : "";
  if (!id) throw new ApiFailure("server_error", MATERIAL_WORDS.failed);
  try {
    await send(io, ticket, file, box, onShare);
    await server({ step: "confirm", materialId: id });
  } catch (e) {
    await server({ step: "remove", materialId: id }).catch(() => undefined);
    throw e;
  }
  onShare(1);
  return id;
}

/**
 * Put a new file on a material. The old file is kept until the new one has
 * arrived; if sending fails, the material goes back to the old file.
 */
export async function replaceMaterial(server: MaterialServer, materialId: string, file: PickedFile, onShare: (s: number) => void, box: CancelBox = { cancelled: false, stop: null }, io: UploadIo = phoneIo): Promise<void> {
  const ticket = obj(await server({ step: "replace", materialId, fileName: file.name, size: file.size }));
  const previous = typeof ticket.previous === "string" ? ticket.previous : null;
  try {
    await send(io, ticket, file, box, onShare);
  } catch (e) {
    await server({ step: "replaceFailed", materialId, previous }).catch(() => undefined);
    throw e;
  }
  await server({ step: "replaceDone", materialId, previous });
  onShare(1);
}

/** True when this failure was the person pressing Cancel. */
export const wasCancelled = (e: unknown) => e instanceof ApiFailure && Boolean(e.details.cancelled);

/** "2.4 MB", "640 KB". */
export function fileSizeWords(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes >= MIB) return `${(bytes / MIB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** A web address the website will take (it must start with http:// or https://), or what to fix. Pure. */
export function linkProblem(title: string, url: string): string | null {
  if (!title.trim()) return "Give the link a name.";
  if (!/^https?:\/\/\S+\.\S+/i.test(url.trim())) return "The link must start with http:// or https://.";
  return null;
}
