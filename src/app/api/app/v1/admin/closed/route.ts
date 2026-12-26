import type { AdminClosed } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { closedBodySchema, loadClosed, setClosed } from "@/lib/ops/closed-admin";

export const runtime = "nodejs";

/** GET: is the app closed for students, how many use it now, and what runs. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AdminClosed> => loadClosed(Date.now()));

/** PUT { closed: true, message, backAt?, anyway? } or { closed: false }. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<AdminClosed> => {
  const b = await body(closedBodySchema, 4096);
  await limitWrite(`app:closed:${user.profile.id}`, 20);
  return setClosed({ id: user.profile.id, email: user.profile.email }, b, Date.now());
});
