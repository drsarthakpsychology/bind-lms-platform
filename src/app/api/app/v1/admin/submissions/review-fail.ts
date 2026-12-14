import { ApiFail } from "@/lib/app-api/respond";
import { REVIEW_MESSAGES } from "@/app/(dashboard)/admin/submissions/review-words";

/**
 * A reviewer action's error sentence as an app error: not allowed 403,
 * changed since opened 409 (the app shows the words and reloads), the
 * database step not pasted 503 with details.missingStep, a missing note or
 * bad marks 400.
 */
export function reviewFail(error: string): ApiFail {
  if (error === REVIEW_MESSAGES.notAuthorized) return new ApiFail("forbidden", error);
  if (error === REVIEW_MESSAGES.changed) return new ApiFail("conflict", error);
  if (error === REVIEW_MESSAGES.sqlStep) return new ApiFail("unavailable", error, { missingStep: true });
  if (error === REVIEW_MESSAGES.noteNeeded || /^Marks must be/.test(error)) return new ApiFail("bad_request", error);
  return new ApiFail("server_error", error);
}
