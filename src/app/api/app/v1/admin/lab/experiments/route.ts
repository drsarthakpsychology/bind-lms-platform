import { z } from "zod";
import type { AdminLabMarks } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { webExperimentById } from "@/lib/lab/experiments3";
import { markRows } from "@/lib/lab/marks";
import { readLabMarks, setLabMark } from "@/lib/lab/marks-server";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/lab/experiments: every Lab experiment, hidden or not, checked by a teacher or not. Any admin. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminLabMarks> => {
  const marks = await readLabMarks();
  if (!marks) throw new ApiFail("server_error", "Lab experiments didn't load. Try again.");
  return { v: 1, canWrite: isSuperAdmin(user.profile), items: markRows(marks) };
});

const schema = z
  .object({ id: z.string().min(1).max(40), hidden: z.boolean().optional(), checked: z.boolean().optional() })
  .strict()
  .refine((b) => b.hidden !== undefined || b.checked !== undefined);

/** POST: change one experiment (the website's /admin/lab/experiments). Super Admin only. */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<AdminLabMarks["items"][number]> => {
  const { id, hidden, checked } = await body(schema, 512);
  const e = webExperimentById(id);
  if (!e) throw new ApiFail("not_found");
  await limitWrite(`app:lab-mark:${user.profile.id}`, 60);
  const saved = await setLabMark(id, { ...(hidden === undefined ? {} : { hidden }), ...(checked === undefined ? {} : { checked }) }, { id: user.profile.id, email: user.profile.email ?? null }, "app");
  if (!saved) throw new ApiFail("server_error", "Not saved. Try again.");
  return { id, title: e.title, ...saved };
});
