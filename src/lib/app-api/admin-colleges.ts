import "server-only";
import type { Done } from "@/lib/crm/colleges-store";
import { ApiFail } from "./respond";

/** A college that could not be saved, as the app's answer. */
export function done<T>(r: Done<T>): Omit<T, "error"> {
  if (r.error === null) return r as Omit<T, "error">;
  const f = r as Exclude<Done<T>, { error: null }>;
  const code = f.code === "gone" ? "not_found" : f.code === "twice" ? "conflict" : f.code === "not_ready" ? "unavailable" : f.code === "away" ? "server_error" : "bad_request";
  throw new ApiFail(code, f.error, f.code === "twice" ? { openId: f.openId ?? null } : f.code === "not_ready" ? { missingStep: true } : undefined);
}
