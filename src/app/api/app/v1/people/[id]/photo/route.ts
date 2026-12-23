import { z } from "zod";
import { isSuperAdmin } from "@/lib/auth/guards";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { PHOTO_MAX_BYTES } from "@/lib/profile-photo/rules";
import { photoFile, photoResponse, savePhoto } from "@/lib/profile-photo/store";
import { scopeForProfile } from "@/lib/test-mode/server";

export const runtime = "nodejs";

/** GET /api/app/v1/people/:id/photo?s=1: the picture (s=1: the small one). */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, query }) => photoResponse(await photoFile(user.profile, params.id, query.get("s") === "1")));

const BASE64_MAX = Math.ceil((PHOTO_MAX_BYTES * 4) / 3) + 8;
const schema = z.object({ image: z.string().min(100).max(BASE64_MAX) });

/** PUT /api/app/v1/people/:id/photo { image: base64 }: the person's own photo, or anyone's for the main admin. */
export const PUT = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }) => {
  const own = user.profile.id === params.id;
  if (!own && (!isSuperAdmin(user.profile) || (await scopeForProfile(user.profile))?.as === "admin")) throw new ApiFail("forbidden");
  await limitWrite(`photo:${user.profile.id}`, 20);
  const { image } = await body(schema, BASE64_MAX + 200);
  const r = await savePhoto(params.id, user.profile, Buffer.from(image, "base64"));
  if (!r.ok) throw new ApiFail(r.later ? "server_error" : "bad_request", r.error);
  return { version: r.version };
});
