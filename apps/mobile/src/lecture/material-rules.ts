import type { Material } from "@/api/contract";
import { config } from "@/lib/config";

/** How a lecture's file opens, and where it is. */
export type MaterialView = "pdf" | "image" | "media" | "link" | "other";

export function viewFor(m: Pick<Material, "kind" | "format" | "url" | "filePath">): MaterialView {
  if (m.kind === "link" || (!m.filePath && m.url)) return "link";
  const f = (m.format ?? "").toLowerCase();
  if (m.kind === "pdf" || f === "pdf") return "pdf";
  if (m.kind === "image" || ["png", "jpg", "jpeg", "webp", "gif"].includes(f)) return "image";
  if (m.kind === "audio" || m.kind === "video" || ["mp3", "m4a", "aac", "wav", "mp4", "mov", "m4v"].includes(f)) return "media";
  return "other";
}

/** The server gives file paths from the site root ("/api/app/v1/materials/1/file"); an older form was relative to the API. */
export function absoluteUrl(path: string, apiUrl = config.apiUrl): string {
  if (/^https?:\/\//.test(path)) return path;
  // From the site root: keep only the server part of the API address. (Not `new URL(path, base)`:
  // React Native's URL glues the two together, so on a phone it doubled /api/app/v1 and every file was missing.)
  if (path.startsWith("/api/")) return (/^https?:\/\/[^/]+/.exec(apiUrl)?.[0] ?? "") + path;
  return apiUrl.replace(/\/$/, "") + path;
}

/** The material's own page on the website (/courses/<course>/materials/<id>); the course list when the course is not known. */
export function materialWebUrl(materialId: string, courseId: string | null | undefined, site = config.site): string {
  const base = site.replace(/\/$/, "");
  return courseId ? `${base}/courses/${encodeURIComponent(courseId)}/materials/${encodeURIComponent(materialId)}` : `${base}/courses`;
}
