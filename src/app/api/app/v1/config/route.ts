import { buildConfig, updateFor } from "@/lib/app-api/config";
import { closedNow } from "@/lib/ops/closed";
import { replyLine } from "@/lib/ops/reply-line";
import { ok } from "@/lib/app-api/respond";
import { publishedBuild } from "@/lib/app-download/r2-store";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/config: the minimum app version and the rules the app
 * enforces on the phone. Public, and never refused for an old version (an old
 * app must be able to learn that it is old). A build that sends its number
 * (X-App-Build) also learns whether a newer one can be downloaded.
 */
export async function GET(req: Request) {
  const build = req.headers.get("x-app-build");
  const platform = req.headers.get("x-app-platform");
  const update = build && platform === "android" ? updateFor({ build, platform }, await publishedBuild()) : null;
  const [closed, line] = await Promise.all([closedNow(), replyLine(Date.now()).catch(() => undefined)]);
  return ok({ ...buildConfig(), update, closed, replyLine: line });
}
