import { z } from "zod";
import {
  cancelVideoUpload,
  finishVideoUpload,
  listVideoUploadParts,
  signVideoUploadParts,
  startVideoUpload,
  videoUploadArrived,
} from "@/app/(dashboard)/admin/courses/[courseId]/actions";
import type { LectureUploadExists, LectureUploadParts, LectureUploadSigned, LectureUploadStart } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { failFrom, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

const key = z.string().min(1).max(400);
const uploadId = z.string().min(1).max(1024);
const schema = z.discriminatedUnion("step", [
  z.object({ step: z.literal("start"), fileName: z.string().trim().min(1).max(300), size: z.number().int().positive(), contentType: z.string().max(100) }),
  z.object({ step: z.literal("sign"), key, uploadId, parts: z.array(z.number().int().min(1).max(10000)).min(1).max(12) }),
  z.object({ step: z.literal("list"), key, uploadId }),
  z.object({ step: z.literal("finish"), key, uploadId, partCount: z.number().int().min(1).max(10000) }),
  z.object({ step: z.literal("exists"), key }),
  z.object({ step: z.literal("cancel"), key, uploadId }),
]);

/**
 * POST /api/app/v1/admin/courses/:id/upload: the website's lecture upload
 * steps, one body per step. Each answers short-lived signed links or a
 * yes or no; the video itself goes from the phone straight to video storage
 * and never passes through here. Same checks as the website (Super Admin,
 * the key belongs to this course, part numbers in range). Super Admin only.
 */
export const POST = appRoute<{ id: string }>(
  { auth: "superAdmin" },
  async ({ user, params, body, limitWrite }): Promise<LectureUploadStart | LectureUploadSigned | LectureUploadParts | LectureUploadExists | { cancelled: boolean } | { finished: true }> => {
    const courseId = idOrNotFound(params.id);
    const b = await body(schema, 8 * 1024);
    // A 4 GB lecture is about 250 parts, signed a few at a time: allow that pace, but not more.
    await limitWrite(`app:upload:${b.step === "start" ? "start" : "step"}:${user.profile.id}`, b.step === "start" ? 20 : 240);
    switch (b.step) {
      case "start": {
        const r = await startVideoUpload(courseId, b.fileName, b.size, b.contentType);
        if (!r.ok) failFrom(r.error);
        return r.mode === "single" ? { mode: "single", url: r.url, key: r.key } : { mode: "parts", key: r.key, uploadId: r.uploadId, partSize: r.partSize, partCount: r.partCount };
      }
      case "sign": {
        const r = await signVideoUploadParts(courseId, b.key, b.uploadId, b.parts);
        if (!r.ok) failFrom(r.error);
        return { urls: Object.fromEntries(Object.entries(r.urls).map(([n, u]) => [String(n), u])) };
      }
      case "list": {
        const r = await listVideoUploadParts(courseId, b.key, b.uploadId);
        if (!r.ok) failFrom(r.error);
        return { parts: r.parts };
      }
      case "finish": {
        const r = await finishVideoUpload(courseId, b.key, b.uploadId, b.partCount);
        if (!r.ok) failFrom(r.error);
        return { finished: true };
      }
      case "exists": {
        const r = await videoUploadArrived(courseId, b.key);
        if (!r.ok) failFrom(r.error);
        return { exists: r.exists };
      }
      case "cancel": {
        const r = await cancelVideoUpload(courseId, b.key, b.uploadId);
        return { cancelled: r.ok };
      }
    }
  },
);
