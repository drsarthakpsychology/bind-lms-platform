import type { AdminAlertKind, AdminPushData, AdminPushKind } from "./extra";

/**
 * The admin push notices and where a tap leads:
 *   new_doubt       a student asked a doubt or raised a concern -> that doubt
 *   new_enquiry     someone filled the public enquiry form       -> their pipeline record
 */
export const ADMIN_PUSH: Record<Exclude<AdminPushKind, "falling_behind">, { title: string; about: string; pref: "newDoubt" | "newEnquiry" }> = {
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

/** The admin screen for a tapped admin notice; null when the notice is not an admin one. */
export function adminHrefFromPush(data: unknown): string | null {
  if (!isAdminPush(data)) return null;
  const id = data.id ? encodeURIComponent(data.id) : null;
  switch (data.admin) {
    case "new_doubt":
      return id ? `/admin/doubt/${id}` : "/admin/doubts";
    case "new_enquiry":
      return id ? `/admin/person/${id}` : "/admin/people?tab=enquiries";
    case "session_not_tracked":
      return id ? `/admin/clinic/session/${id}` : "/admin/clinic";
    default:
      return null;
  }
}
