import type { MyCall, MyCalls } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { bookCall, bookSchema, myCalls } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";

export const runtime = "nodejs";

/** GET /api/app/v1/me/calls: the free times, my call and my earlier ones. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<MyCalls> => myCalls(clinicDb(), user.profile.id, Date.now()));

/** POST /api/app/v1/me/calls: book one free time. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<MyCall> => {
  const b = await body(bookSchema, 8192);
  if (user.profile.role !== "student") throw new ApiFail("forbidden", "Only students book calls.");
  await limitWrite(`calls:${user.profile.id}`, 20);
  return bookCall(clinicDb(), user.profile.id, b, Date.now());
});
