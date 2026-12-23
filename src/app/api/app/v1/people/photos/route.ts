import type { PeoplePhotos } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { photoIndex } from "@/lib/profile-photo/store";

export const runtime = "nodejs";

/** GET /api/app/v1/people/photos: the profile photos this account may see (person id to version). */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<PeoplePhotos> => ({ photos: await photoIndex(user.profile) }));
