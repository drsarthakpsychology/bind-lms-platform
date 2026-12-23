import { appRoute } from "@/lib/app-api/route";
import type { WallFeed } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/wall. The class wall is gone (23 Dec 2026). Installed apps (build 304) still open it: they see an empty page, never an error. Nothing in the database was deleted. */
export const GET = appRoute({ auth: "bearer" }, async (): Promise<WallFeed> => ({ posts: [] }));
