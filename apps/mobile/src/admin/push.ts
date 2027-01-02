import type { AdminAlertKind, AdminPushData, AdminPushKind, AdminPushPrefs } from "./extra";

/**
 * The admin push notices and where a tap leads:
 *   new_doubt       a student asked a doubt or raised a concern -> that doubt
 *   new_enquiry     someone filled the public enquiry form       -> their pipeline record
 *   requests_waiting a student asked for leave, OPD leave or online -> Requests
 *   case_pdfs       a student sent a case PDF                    -> Case PDFs
 *   work_sent       a student sent a task or a written answer    -> Work to check
 */
export const ADMIN_PUSH: Record<Exclude<AdminPushKind, "falling_behind">, { title: string; about: string; pref: Exclude<keyof AdminPushPrefs, "fallingBehind"> }> = {
  requests_waiting: { title: "Requests", about: "When a student asks for leave, OPD leave or an online class. Several come as one notice.", pref: "requests" },
  case_pdfs: { title: "Case PDFs", about: "When a student sends a case PDF for you to accept. Several come as one notice.", pref: "casePdfs" },
  work_sent: { title: "Work sent in", about: "When a student sends a task or a written answer. Several come as one notice.", pref: "work" },
  new_doubt: { title: "New doubts and concerns", about: "When a student asks a doubt or raises a concern.", pref: "newDoubt" },
  new_enquiry: { title: "New enquiries", about: "When someone fills the enquiry form on the website.", pref: "newEnquiry" },
};

/**
 * Notices with no switch (so none in ADMIN_PUSH, which lists the switches):
 *   session_not_tracked  a session started and nobody pressed Start tracking -> that session
 */
const ADMIN_ALERTS: readonly AdminAlertKind[] = ["session_not_tracked"];

export function isAdminPush(data: unknown): data is AdminPushData {
  const d = data as Partial<AdminPushData> | null | undefined;
  return !!d && typeof d === "object" && typeof d.admin === "string" && (d.admin in ADMIN_PUSH || (ADMIN_ALERTS as readonly string[]).includes(d.admin));
}

const webOf = (data: unknown): string => String((data as { target?: { web?: unknown } | null } | null)?.target?.web ?? "");

/** The admin screen for a tapped admin notice; null when the notice is not an admin one. */
export function adminHrefFromPush(data: unknown): string | null {
  if (!isAdminPush(data)) return null;
  const id = data.id ? encodeURIComponent(data.id) : null;
  switch (data.admin) {
    case "new_doubt":
      // Without an id it is about the posts students reported.
      return id ? `/admin/doubt/${id}` : /view=reported/.test(webOf(data)) ? "/admin/wall-reports" : "/admin/doubts";
    case "new_enquiry":
      return id ? `/admin/person/${id}` : "/admin/people?tab=enquiries";
    // Their `id` is the batch: it opens with that batch picked.
    case "requests_waiting":
      return `/admin/clinic/requests${id ? `?cohort=${id}` : ""}`;
    case "case_pdfs":
      return `/admin/clinic/papers${id ? `?cohort=${id}` : ""}`;
    case "work_sent":
      return /written/.test(webOf(data)) ? "/admin/written" : "/admin/review";
    case "session_not_tracked":
      return id ? `/admin/clinic/session/${id}` : "/admin/clinic";
    default:
      return null;
  }
}
