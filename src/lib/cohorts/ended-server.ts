import "server-only";
import { getSession } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { isEndedOnly } from "./ended";

/**
 * For student pages: true when the signed-in student's every batch has ended.
 * Their lectures, resources, certificates and history stay open; only asking
 * for new things (leave, online attendance) is hidden. False for anyone else
 * and whenever it cannot be read.
 */
export async function myBatchEnded(): Promise<boolean> {
  try {
    const s = await getSession();
    if (s.status !== "ok" || (s.profile.role !== "student" && s.profile.role !== "alumni")) return false;
    return await isEndedOnly(createAdminClient(), s.profile.id);
  } catch {
    return false;
  }
}
