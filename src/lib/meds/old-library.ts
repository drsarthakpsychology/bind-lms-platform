import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { isAdminLike } from "@/lib/auth/guards";
import { medForSlug } from "./slug";

/**
 * The older medicine library (/tools/psychopharm) is closed to students: its
 * medicines moved to /practice/medicines in our own words. Its data and pages
 * stay for the admin editor. A student with an old link lands on the same
 * medicine in the main library, or on the list.
 */
export async function studentsToMainLibrary(slug?: string): Promise<void> {
  const session = await getSession();
  if (session.status === "ok" && isAdminLike(session.profile)) return;
  const med = slug ? medForSlug(slug) : undefined;
  redirect(med ? `/practice/medicines/${med.id}` : "/practice/medicines");
}
