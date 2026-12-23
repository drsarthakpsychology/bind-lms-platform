"use server";

import { requireSession } from "@/lib/auth/guards";
import { acceptConduct } from "@/lib/wall/conduct";

/**
 * I agree on the posting rules (Doubts and the wall). `saved` is false until
 * the SQL is pasted, and the page then shows the rules before the next post
 * too. Never stops a post.
 */
export async function agreeToConduct(): Promise<{ saved: boolean }> {
  const me = await requireSession();
  if (!me) return { saved: false };
  return acceptConduct(me.id);
}
