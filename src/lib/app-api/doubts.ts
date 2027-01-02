import { numberAskIn } from "@/lib/profile-number/store";
import "server-only";
import type { Profile } from "@/lib/auth/session";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { loadDoubt } from "@/lib/doubts/data";
import { doubtsClosed } from "@/lib/doubts/gate";
import type { DoubtThread } from "./contract";
import { ApiFail } from "./respond";

/** The doubt thread as the website's thread page loads it (same visibility rule). With Doubts switched off only one's own private concern opens. */
export async function doubtThread(profile: Profile, id: string): Promise<DoubtThread> {
  const isAdmin = profile.role === "admin";
  if (!isAdmin && (await doubtsClosed(profile, id))) throw new ApiFail("access_block");
  const cohortIds = isAdmin ? [] : (await loadMyCohorts(profile.id)).map((c) => c.id);
  const t = await loadDoubt(id, { userId: profile.id, isAdmin, cohortIds });
  if (!t) throw new ApiFail("not_found");
  if (isAdmin && t.kind === "complaint" && (await numberAskIn(id))) return { ...t, numberAsk: true };
  return t;
}

/** The doubts actions answer `{ error }` in plain words: map them to codes. */
export function doubtError(error: string): ApiFail {
  if (/(sign|log) in/i.test(error)) return new ApiFail("unauthenticated", error);
  if (/is switched off for your account/i.test(error)) return new ApiFail("access_block");
  if (/slow down/i.test(error)) return new ApiFail("rate_limited", error);
  if (/isn't open to you|is gone|isn't on this doubt/i.test(error)) return new ApiFail("not_found", error);
  if (/only the person who asked/i.test(error)) return new ApiFail("forbidden", error);
  if (/isn't set up yet/i.test(error)) return new ApiFail("unavailable", error);
  if (/^Couldn't/i.test(error)) return new ApiFail("server_error", error);
  return new ApiFail("bad_request", error);
}
