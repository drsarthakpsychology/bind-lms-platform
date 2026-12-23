import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { readTry } from "@/lib/prep/written";
import { writtenItem } from "@/lib/prep/written-items";
import { sendToTeacher } from "@/lib/prep/written-server";

export const runtime = "nodejs";

const schema = z.object({ try: z.record(z.string(), z.unknown()) });

/** POST /api/app/v1/prep/written/send {try}: send one try to the teacher, as it is now. */
export const POST = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, body, limitWrite }) => {
  const t = readTry((await body(schema, 256 * 1024)).try);
  const q = t && writtenItem(t.kind, t.item);
  if (!t || !q || q.shape === "line" || q.shape === "points") throw new ApiFail("bad_request", "This answer cannot be sent.");
  await limitWrite(`written:send:${user.profile.id}`, 20, 86_400_000);
  const r = await sendToTeacher(user.profile.id, t, { question: q.question, points: q.points, marks: q.pointMarks });
  if (!r.ok) throw new ApiFail("conflict", r.error);
  return { sent: true };
});
