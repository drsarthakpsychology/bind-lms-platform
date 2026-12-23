import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uploadPhoto } from "@/lib/prep/written-server";

export const runtime = "nodejs";

const schema = z.object({ image: z.string().min(100).max(4_200_000) });

/** POST /api/app/v1/prep/written/photo {image}: one page of the student's own paper answer, as base64. */
export const POST = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, body, limitWrite }) => {
  const { image } = await body(schema, 4_300_000);
  await limitWrite(`written:photo:${user.profile.id}`, 60, 86_400_000);
  const r = await uploadPhoto(user.profile.id, image);
  if ("error" in r) throw new ApiFail("bad_request", r.error);
  return r;
});
