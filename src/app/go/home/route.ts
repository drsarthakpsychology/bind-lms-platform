import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { isAdminLike } from "@/lib/auth/guards";
import { FRONT_LIVE } from "@/lib/front/live";

/**
 * Where the VIBHA logo goes from public pages: signed-in people go to their
 * dashboard (both admin roles to /admin), everyone else to the homepage.
 * "#visitor" tells the new homepage (public/front/site.js) not to send an ended
 * sign-in back here; it takes the word out of the address at once.
 */
export async function GET(request: NextRequest) {
  const session = await getSession();
  const to = session.status === "ok" ? (isAdminLike(session.profile) ? "/admin" : "/dashboard") : FRONT_LIVE ? "/#visitor" : "/";
  return NextResponse.redirect(new URL(to, request.url));
}
