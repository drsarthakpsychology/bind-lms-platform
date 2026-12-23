import { NextResponse, type NextRequest } from "next/server";
import { requireSession, requireSuperAdmin } from "@/lib/auth/guards";
import { isSameOrigin } from "@/lib/media/same-origin";
import { PHOTO_MAX_BYTES } from "@/lib/profile-photo/rules";
import { askForClearer, photoFile, photoLater, photoResponse, savePhoto } from "@/lib/profile-photo/store";
import { rateLimitWrite } from "@/lib/rate-limit";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ userId: string }> };
const say = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** GET /api/photo/:userId?s=1: the picture (s=1: the small one), for the person, the admins and their OPD team only. */
export async function GET(request: NextRequest, ctx: Ctx) {
  if (!isSameOrigin(request)) return say({ error: "Forbidden origin." }, 403);
  const me = await requireSession();
  if (!me) return say({ error: "Not signed in." }, 401);
  return photoResponse(await photoFile(me, (await ctx.params).userId, request.nextUrl.searchParams.get("s") === "1"));
}

/** PUT /api/photo/:userId with the picture as the body: the person's own photo, or anyone's for the main admin. */
export async function PUT(request: NextRequest, ctx: Ctx) {
  if (!isSameOrigin(request)) return say({ error: "Forbidden origin." }, 403);
  const { userId } = await ctx.params;
  const me = await requireSession();
  if (!me) return say({ error: "Please sign in again." }, 401);
  if (me.id !== userId && !(await requireSuperAdmin())) return say({ error: "You can't change this photo." }, 403);
  if (!(await rateLimitWrite(`photo:${me.id}`, 20))) return say({ error: "Wait a minute and try again.", later: true }, 429);
  if (Number(request.headers.get("content-length") ?? 0) > PHOTO_MAX_BYTES) return say({ error: "That photo is too large. Try another one." }, 413);
  const r = await savePhoto(userId, me, Buffer.from(await request.arrayBuffer()));
  return r.ok ? say({ version: r.version }) : say({ error: r.error, later: r.later }, r.later ? 500 : 400);
}

/** POST /api/photo/:userId?do=later (own upload failed: carry on today) or ?do=again (admin: ask for a clearer one). */
export async function POST(request: NextRequest, ctx: Ctx) {
  if (!isSameOrigin(request)) return say({ error: "Forbidden origin." }, 403);
  const { userId } = await ctx.params;
  const act = request.nextUrl.searchParams.get("do");
  if (act === "later") {
    const me = await requireSession();
    if (!me || me.id !== userId) return say({ error: "Please sign in again." }, 401);
    return (await photoLater(me.id)) ? say({ ok: true }) : say({ error: "That did not go through. Try again." }, 500);
  }
  if (act === "again") {
    const admin = await requireSuperAdmin();
    if (!admin) return say({ error: "You can't do that." }, 403);
    const r = await askForClearer(userId, admin);
    return r.error ? say({ error: r.error }, 400) : say({ ok: true });
  }
  return say({ error: "Unknown request." }, 400);
}
