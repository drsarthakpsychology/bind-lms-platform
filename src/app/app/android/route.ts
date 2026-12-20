import { rateLimitWrite } from "@/lib/rate-limit";
import { readPublishedApk, signApkUrl } from "@/lib/app-download/r2-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Downloads per address per 10 minutes. Generous: a whole class on one Wi-Fi still fits (R2 does not charge for downloads). */
const DOWNLOAD_LIMIT = 60;
const WINDOW_MS = 10 * 60 * 1000;

/**
 * /app/android: the Android app download, no sign-in needed. Sends the phone
 * to a 5-minute link for the newest published APK. When nothing is published
 * yet it goes to /app, which says the app will be here soon.
 */
export async function GET(req: Request): Promise<Response> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  // A counter that cannot be reached lets the download through.
  if (!(await rateLimitWrite(`apk-download:${ip}`, DOWNLOAD_LIMIT, WINDOW_MS))) {
    return new Response("Too many downloads from here. Wait a few minutes and try again.", {
      status: 429,
      headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "600", "cache-control": "no-store" },
    });
  }

  const latest = await readPublishedApk();
  if (!latest) {
    return new Response(null, { status: 307, headers: { location: new URL("/app", req.url).toString(), "cache-control": "no-store" } });
  }
  let url: string;
  try {
    url = await signApkUrl(latest.key);
  } catch {
    return new Response(null, { status: 307, headers: { location: new URL("/app", req.url).toString(), "cache-control": "no-store" } });
  }
  return new Response(null, { status: 302, headers: { location: url, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
