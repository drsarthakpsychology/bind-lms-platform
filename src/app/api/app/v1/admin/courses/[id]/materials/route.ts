import { z } from "zod";
import {
  confirmMaterialReplace,
  confirmMaterialUpload,
  createLinkMaterial,
  deleteMaterial,
  prepareMaterialUpload,
  renameMaterial,
  reorderMaterials,
  replaceMaterialFile,
  restoreMaterialPath,
} from "@/app/(dashboard)/admin/courses/[courseId]/materials-actions";
import type { CourseMaterialResult, CourseMaterialRow, CourseMaterialsData, CourseMaterialUpload } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { MATERIAL_FORMATS, MAX_MATERIAL_SIZE_BYTES } from "@/lib/materials";
import { getExtension } from "@/lib/media/registry";
import { createAdminClient } from "@/lib/supabase/server";
import { UUID, assertCourse, failFrom, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

const uuid = z.string().regex(UUID);
const fileName = z.string().trim().min(1).max(300);
const size = z.number().int().positive().max(10 * 1024 * 1024 * 1024);
const previous = z.string().max(600).nullable();
const schema = z.discriminatedUnion("step", [
  z.object({ step: z.literal("prepare"), fileName, size }),
  z.object({ step: z.literal("confirm"), materialId: uuid }),
  z.object({ step: z.literal("link"), title: z.string().trim().min(1).max(200), url: z.string().trim().min(1).max(2000) }),
  z.object({ step: z.literal("rename"), materialId: uuid, title: z.string().trim().min(1).max(200) }),
  z.object({ step: z.literal("order"), ids: z.array(uuid).min(1).max(500) }),
  z.object({ step: z.literal("replace"), materialId: uuid, fileName, size }),
  z.object({ step: z.literal("replaceDone"), materialId: uuid, previous }),
  z.object({ step: z.literal("replaceFailed"), materialId: uuid, previous }),
  z.object({ step: z.literal("remove"), materialId: uuid }),
]);

const GONE = "That file is not there any more. Pull down to refresh.";
const KINDS: readonly CourseMaterialRow["kind"][] = ["document", "slides", "audio", "image", "link"];
const STATES: readonly CourseMaterialRow["status"][] = ["ready", "pending", "failed"];

type Row = { id: string; course_id: string; storage_path: string | null };

/** The material, only when it belongs to this course (a material id from another course is not found). */
async function materialOf(courseId: string, materialId: string): Promise<Row> {
  const { data, error } = await createAdminClient().from("materials").select("id, course_id, storage_path").eq("id", materialId).maybeSingle();
  if (error) throw new ApiFail("server_error");
  const row = data as Row | null;
  if (!row || String(row.course_id) !== courseId) throw new ApiFail("not_found", GONE);
  return row;
}

/** An old file named by the phone: only one of this course's own files, never the one the material uses now. */
function checkPrevious(courseId: string, row: Row, prev: string | null): string | null {
  if (prev === null) return null;
  if (!prev.startsWith(`${courseId}/`) || prev.includes("..") || prev === row.storage_path) throw new ApiFail("bad_request", "That old file does not belong to this material. Pull down to refresh.");
  return prev;
}

/** Where the phone sends the file, and the headers the website's own uploader sends (supabase-js uploadToSignedUrl). */
function signedUpload(path: string, token: string, name: string): { url: string; headers: Record<string, string> } {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) throw new ApiFail("server_error", "File storage is not set up on this site yet. Tell your developer.");
  const url = new URL(`${base.replace(/\/+$/, "")}/storage/v1/object/upload/sign/materials/${path}`);
  url.searchParams.set("token", token);
  const type = MATERIAL_FORMATS[getExtension(name)]?.mimeTypes[0] ?? "application/octet-stream";
  return { url: url.toString(), headers: { apikey: key, authorization: `Bearer ${key}`, "x-upsert": "false", "cache-control": "max-age=3600", "content-type": type } };
}

async function list(courseId: string): Promise<CourseMaterialRow[]> {
  const admin = createAdminClient();
  const cols = "id, title, kind, format, size_bytes, url, sort_order";
  let res = await admin.from("materials").select(`${cols}, status`).eq("course_id", courseId).is("lesson_id", null).order("sort_order", { ascending: true });
  // A database without the status column yet: every file reads as ready.
  if (res.error) res = await admin.from("materials").select(cols).eq("course_id", courseId).is("lesson_id", null).order("sort_order", { ascending: true });
  if (res.error) throw new ApiFail("server_error");
  return ((res.data ?? []) as Record<string, unknown>[]).map((m) => ({
    id: String(m.id),
    title: String(m.title ?? "File"),
    kind: KINDS.includes(m.kind as CourseMaterialRow["kind"]) ? (m.kind as CourseMaterialRow["kind"]) : "document",
    format: typeof m.format === "string" ? m.format : null,
    sizeBytes: typeof m.size_bytes === "number" ? m.size_bytes : null,
    url: m.kind === "link" && typeof m.url === "string" ? m.url : null,
    status: STATES.includes(m.status as CourseMaterialRow["status"]) ? (m.status as CourseMaterialRow["status"]) : "ready",
  }));
}

/**
 * GET /api/app/v1/admin/courses/:id/materials: the course's files and links
 * (the ones not under a lecture), with the website's file rules. A View Admin
 * can read.
 */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<CourseMaterialsData> => {
  const id = idOrNotFound(params.id);
  await assertCourse(id);
  const accept = Object.values(MATERIAL_FORMATS)
    .filter((f) => f.accepted)
    .map((f) => f.ext);
  return { items: await list(id), accept, maxBytes: MAX_MATERIAL_SIZE_BYTES };
});

/**
 * POST /api/app/v1/admin/courses/:id/materials: add a file or a link, rename,
 * reorder, replace a file or remove one, through the website's own material
 * actions (materials-actions.ts). Every material id is checked against this
 * course first; the file itself goes from the phone straight to storage.
 * Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<CourseMaterialUpload | CourseMaterialResult> => {
  const courseId = idOrNotFound(params.id);
  const b = await body(schema, 32 * 1024);
  await limitWrite(`app:course-materials:${user.profile.id}`, 60);
  await assertCourse(courseId);
  switch (b.step) {
    case "prepare": {
      const r = await prepareMaterialUpload(courseId, null, b.fileName, b.size);
      if (!r.ok) failFrom(r.error);
      return { materialId: r.materialId, ...signedUpload(r.path, r.token, b.fileName) };
    }
    case "confirm": {
      const row = await materialOf(courseId, b.materialId);
      if (!row.storage_path) throw new ApiFail("bad_request", "This one is a link, not a file.");
      const r = await confirmMaterialUpload(courseId, row.id, row.storage_path);
      if (r.error) throw new ApiFail("bad_request", "The file did not reach storage. Remove it and add it again.");
      return { done: true, id: row.id };
    }
    case "link": {
      const r = await createLinkMaterial(courseId, null, b.title, b.url);
      if (r.error || !r.id) failFrom(r.error ?? "Could not create the link.");
      return { done: true, id: r.id };
    }
    case "rename": {
      const row = await materialOf(courseId, b.materialId);
      const r = await renameMaterial(courseId, row.id, b.title);
      if (r.error) failFrom(r.error);
      return { done: true, id: row.id };
    }
    case "order": {
      const ids = [...new Set(b.ids)];
      const { data, error } = await createAdminClient().from("materials").select("id").eq("course_id", courseId).in("id", ids);
      if (error) throw new ApiFail("server_error");
      if ((data ?? []).length !== ids.length) throw new ApiFail("not_found", GONE);
      const r = await reorderMaterials(courseId, ids);
      if (r.error) failFrom(r.error);
      return { done: true };
    }
    case "replace": {
      const row = await materialOf(courseId, b.materialId);
      if (!row.storage_path) throw new ApiFail("bad_request", "This one is a link. Remove it and add a file instead.");
      const r = await replaceMaterialFile(courseId, row.id, b.fileName, b.size);
      if (!r.ok) failFrom(r.error);
      return { materialId: row.id, previous: r.oldPath, ...signedUpload(r.path, r.token, b.fileName) };
    }
    case "replaceDone": {
      const row = await materialOf(courseId, b.materialId);
      const r = await confirmMaterialReplace(row.id, checkPrevious(courseId, row, b.previous));
      // The old file staying behind in storage is harmless; only a missing new file is an error.
      if (r.error && /new file/i.test(r.error)) throw new ApiFail("bad_request", "The new file did not reach storage. Pick it again.");
      return { done: true, id: row.id };
    }
    case "replaceFailed": {
      const row = await materialOf(courseId, b.materialId);
      const prev = checkPrevious(courseId, row, b.previous);
      if (!prev) return { done: true, id: row.id };
      const r = await restoreMaterialPath(row.id, prev);
      if (r.error) failFrom(r.error);
      // Back on the old file: check it is still there, which marks the row ready again.
      await confirmMaterialUpload(courseId, row.id, prev);
      return { done: true, id: row.id };
    }
    case "remove": {
      const row = await materialOf(courseId, b.materialId);
      const r = await deleteMaterial(courseId, row.id, row.storage_path);
      if (r.error) failFrom(r.error);
      return { done: true, id: row.id };
    }
  }
});
