import { File } from "expo-file-system";

import { sizeOf, type PickedPdf } from "./papers";

/** Pick one PDF from Files. Null when the person closed the picker. */
export async function pickPdf(): Promise<PickedPdf | null> {
  const r = (await File.pickFileAsync({ mimeTypes: ["application/pdf"], multipleFiles: false } as never)) as { canceled: boolean; result: File | File[] | null };
  if (r.canceled || !r.result) return null;
  const f = Array.isArray(r.result) ? r.result[0] : r.result;
  if (!f) return null;
  const picked = { uri: f.uri, name: f.name, size: typeof f.size === "number" ? f.size : null };
  // No size from the picker: read it from the file itself before checking and sending.
  const t = (f as { type?: unknown; mimeType?: unknown }).type ?? (f as { mimeType?: unknown }).mimeType;
  return { ...picked, size: sizeOf(picked), mimeType: typeof t === "string" ? t : null };
}
