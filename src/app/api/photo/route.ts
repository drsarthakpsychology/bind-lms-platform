import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth/guards";
import { isSameOrigin } from "@/lib/media/same-origin";
import { photoIndex } from "@/lib/profile-photo/store";

export const runtime = "nodejs";

/** GET /api/photo: the profile photos this person may see (person id to version). */
export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  const me = await requireSession();
  if (!me) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ photos: await photoIndex(me) }, { headers: { "Cache-Control": "private, no-store" } });
}
