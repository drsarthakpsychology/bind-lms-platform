import { z } from "zod";
import { loadDefaultForPage, saveTaskDefaultAction } from "@/app/(dashboard)/admin/courses/[courseId]/task-default-actions";
import type { TaskDefaultData, TaskDefaultSetup } from "@/lib/app-api/contract";
import { isSuperAdmin } from "@/lib/auth/guards";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { TaskDefault } from "@/lib/course/task-default";

export const runtime = "nodejs";

// The app's copy and the website's are one shape: a change to either fails here.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const sameShape: Same<TaskDefaultSetup, Omit<TaskDefault, "kind"> & { kind: Exclude<TaskDefault["kind"], "quiz"> }> = true;
void sameShape;

/** The caps match what the website keeps (taskDefaultFrom); its own check then runs in the action. */
const schema = z
  .object({
    value: z
      .object({
        on: z.boolean(),
        kind: z.enum(["linkedin", "link", "text", "file", "custom"]),
        parts: z.array(z.enum(["text", "link", "file"])).max(3),
        dueHours: z.number().finite().min(-1e9).max(1e9).nullable(),
        allowLate: z.boolean(),
        required: z.boolean(),
        lockWatched: z.boolean(),
        instructions: z.string().max(4000),
      })
      .strict(),
  })
  .strict();

const asSetup = (d: TaskDefault): TaskDefaultSetup => ({ ...d, kind: d.kind === "quiz" ? "linkedin" : d.kind });

/**
 * GET /api/app/v1/admin/task-default: the "Default task" every new lecture
 * starts with (the website's loadDefaultForPage). Any admin reads it.
 */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<TaskDefaultData> => ({ value: asSetup(await loadDefaultForPage()), canWrite: isSuperAdmin(user.profile) }));

/**
 * PUT /api/app/v1/admin/task-default: save it (the website's
 * saveTaskDefaultAction). Lectures already uploaded do not change. Super Admin only.
 */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<TaskDefaultData> => {
  const b = await body(schema, 16 * 1024);
  await limitWrite(`app:task-default:${user.profile.id}`, 20);
  const r = await saveTaskDefaultAction(b.value);
  if (r.error) {
    if (/not authori[sz]ed/i.test(r.error)) throw new ApiFail("forbidden", r.error);
    throw new ApiFail("bad_request", r.error);
  }
  return { value: asSetup(r.saved ?? (await loadDefaultForPage())), canWrite: true };
});
