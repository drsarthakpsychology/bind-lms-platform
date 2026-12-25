import { File } from "expo-file-system";

import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { config } from "@/lib/config";
import { put } from "@/lecture/handin";

/**
 * Sends a case PDF to the place the server gave. Some networks cannot reach
 * the file storage at all: then the same file goes through our own website in
 * pieces, as on the website (its paper-upload.ts).
 */
export const road = { stallMs: 12_000 };
/** The storage could not be reached from here: the next files go through the website at once. */
let blocked = false;
export const forgetRoad = () => void (blocked = false);

const AWAY = "A file could not be sent. Check your internet and try again.";

export async function putPaper(uri: string, prep: Pick<W.ClinicOpdPaperUpload, "uploadUrl" | "headers" | "backup">, onShare: (share: number) => void): Promise<void> {
  if (!blocked || !prep.backup) {
    try {
      return await put(uri, prep, onShare, prep.backup ? road.stallMs : undefined);
    } catch (e) {
      if (!prep.backup) throw e;
    }
  }
  const { path, partBytes } = prep.backup;
  const all = await new File(uri).bytes();
  const of = Math.max(1, Math.ceil(all.length / partBytes));
  for (let part = 0; part < of; part++) {
    let res: Response;
    try {
      res = await fetch(`${config.apiUrl.replace(/\/api\/.*$/, "")}${path}&part=${part}&of=${of}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: all.slice(part * partBytes, (part + 1) * partBytes) as unknown as BodyInit });
    } catch {
      throw new ApiFailure("network", AWAY);
    }
    if (!res.ok) throw new ApiFailure(res.status >= 500 ? "server_error" : "bad_request", "A file could not be sent. Try again.", res.status);
    onShare((part + 1) / of);
  }
  blocked = true;
}
